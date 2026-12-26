'use strict';

const express = require('express');
const multer = require('multer');
const config = require('../config');
const catalog = require('../catalog');
const store = require('../store');
const storage = require('../services/storage');
const { processTool } = require('../services/processors');

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: config.maxUploadBytes, files: 12, fields: 40 },
});

const httpError = (message, status = 400) => Object.assign(new Error(message), { status });
const asyncRoute = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

router.get('/tools', (req, res) => {
  const { category, q, tag } = req.query;
  res.json({
    tools: catalog.list({ category, q, tag }),
    categories: catalog.categories,
    quickFilters: catalog.quickFilters,
    meta: catalog.typingLessons.length ? { typingLessons: catalog.typingLessons.length } : {},
  });
});

router.get('/tools/:id', (req, res, next) => {
  const tool = catalog.get(req.params.id);
  if (!tool) return next(httpError('Tool not found', 404));
  res.json({ tool });
});

router.get('/catalog/extras', (_req, res) => {
  res.json({
    typingLessons: catalog.typingLessons,
    idCardTemplates: catalog.idCardTemplates,
    bioDataTemplates: catalog.bioDataTemplates,
    bannerIcons: catalog.bannerIcons,
    resumeDesigns: catalog.resumeDesigns,
  });
});

router.post('/tools/:id', upload.any(), asyncRoute(async (req, res) => {
  const id = req.params.id;
  const tool = catalog.get(id);
  if (!tool) throw httpError('Tool not found', 404);

  const files = {};
  for (const f of req.files || []) {
    (files[f.fieldname] ||= []).push({ buffer: f.buffer, originalname: f.originalname, mimetype: f.mimetype, size: f.size });
  }
  const body = { ...req.body };
  if (tool.fixedFormat) body.format = tool.fixedFormat;

  // Enforce compulsory fields declared in the catalog so empty submissions are rejected.
  const missing = (tool.fields || []).find((f) => {
    if (f.required === false) return false;
    const filled = f.type === 'upload'
      ? (files[f.key]?.length || 0) > 0
      : String(body[f.key] ?? '').trim() !== '';
    return !filled;
  });
  if (missing) throw httpError(`${missing.label.replace(/:$/, '')} is required`, 400);

  const started = Date.now();
  const processed = await processTool(id, { files, body });
  const outputs = [];
  for (const o of processed.outputs || []) {
    const stored = await storage.uploadBuffer(o.buffer, {
      ext: o.ext,
      folder: id,
      name: o.name.replace(/\.[^.]+$/, ''),
      baseUrl: `${req.protocol}://${req.get('host')}`,
    });
    outputs.push({ name: o.name, url: stored.url, publicId: stored.publicId, bytes: stored.bytes, mime: stored.mime, provider: stored.provider });
  }
  const job = await store.create({
    toolId: id,
    status: 'done',
    fields: Object.fromEntries(Object.entries(body).filter(([k]) => !k.startsWith('data:')).map(([k, v]) => [k, String(v).slice(0, 200)])),
    outputs,
    result: processed.result || null,
    durationMs: Date.now() - started,
  });
  res.json({ jobId: job.jobId, toolId: id, status: 'done', outputs, result: processed.result || null, durationMs: job.durationMs });
}));

router.get('/jobs/:jobId', asyncRoute(async (req, res) => {
  const job = await store.findById(req.params.jobId);
  if (!job) throw httpError('Job not found', 404);
  res.json({ job });
}));

router.get('/history', asyncRoute(async (req, res) => {
  const limit = Math.min(100, Number(req.query.limit) || 50);
  const [items, total] = await Promise.all([store.list(limit), store.count()]);
  res.json({ items, total });
}));

router.get('/health', asyncRoute(async (_req, res) => {
  res.json({
    ok: true,
    service: 'nitecore-studio-api',
    storage: storage.provider,
    database: store.mode(),
    tools: catalog.tools.length,
    uptime: process.uptime(),
  });
}));

module.exports = router;
