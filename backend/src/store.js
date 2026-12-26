'use strict';

const fs = require('node:fs');
const crypto = require('node:crypto');
const dns = require('node:dns');
const config = require('./config');

let Job = null;
let mongoose = null;

function readFile() {
  try {
    const raw = fs.readFileSync(config.jobFile, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeFile(jobs) {
  const payload = JSON.stringify(jobs.slice(-2000), null, 2);
  try {
    fs.mkdirSync(require('node:path').dirname(config.jobFile), { recursive: true });
    fs.writeFileSync(config.jobFile, payload);
  } catch {
    // Read-only serverless filesystem: fall back to /tmp for the local mode.
    fs.writeFileSync(require('node:path').join(require('node:os').tmpdir(), 'jobs.json'), payload);
  }
}

async function connectMongo() {
  const opts = {
    dbName: config.mongo.dbName,
    serverSelectionTimeoutMS: 8000,
    maxPoolSize: 5,
  };
  try {
    await mongoose.connect(config.mongo.uri, opts);
  } catch (err) {
    // Some Windows/VPN setups point Node's c-ares resolver at 127.0.0.1,
    // which refuses SRV queries even though the OS resolver works fine.
    if (err.code === 'ECONNREFUSED' && /querySrv/i.test(err.message || '')) {
      console.warn('[store] local DNS refused SRV lookup; retrying Atlas with public DNS');
      dns.setServers(['8.8.8.8', '1.1.1.1']);
      await mongoose.connect(config.mongo.uri, opts);
      return;
    }
    throw err;
  }
}

async function init() {
  if (!config.mongo.enabled) return { mode: 'local-json' };
  mongoose = require('mongoose');
  await connectMongo();
  const schema = new mongoose.Schema({
    jobId: { type: String, unique: true, index: true, required: true },
    toolId: { type: String, index: true, required: true },
    status: { type: String, default: 'done' },
    fields: { type: Object, default: {} },
    outputs: { type: Array, default: [] },
    result: { type: Object, default: null },
    error: { type: String, default: null },
    createdAt: { type: Date, default: Date.now, index: true },
  });
  Job = mongoose.model('Job', schema, 'jobs');
  return { mode: 'mongodb' };
}

async function create(record) {
  const doc = { jobId: crypto.randomUUID(), createdAt: new Date().toISOString(), ...record };
  if (Job) {
    const saved = await Job.create(doc);
    return toPlain(saved);
  }
  const jobs = readFile();
  jobs.push(doc);
  writeFile(jobs);
  return doc;
}

async function findById(jobId) {
  if (Job) {
    const found = await Job.findOne({ jobId }).lean();
    return found ? toPlain(found) : null;
  }
  return readFile().find((j) => j.jobId === jobId) || null;
}

async function list(limit = 50) {
  if (Job) {
    const rows = await Job.find().sort({ createdAt: -1 }).limit(limit).lean();
    return rows.map(toPlain);
  }
  return readFile().slice(-limit).reverse();
}

async function count() {
  if (Job) return Job.countDocuments();
  return readFile().length;
}

function toPlain(doc) {
  if (!doc) return null;
  const out = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  if (out._id) out._id = String(out._id);
  if (out.createdAt instanceof Date) out.createdAt = out.createdAt.toISOString();
  return out;
}

async function close() {
  if (mongoose) await mongoose.disconnect();
}

module.exports = { init, create, findById, list, count, close, mode: () => (Job ? 'mongodb' : 'local-json') };
