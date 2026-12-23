'use strict';

const path = require('node:path');
require('dotenv').config();

const env = process.env;
const toBool = (v, fallback = false) => {
  if (v === undefined || v === '') return fallback;
  return ['1', 'true', 'yes', 'on'].includes(String(v).toLowerCase());
};

const cloudName = env.CLOUDINARY_CLOUD_NAME || '';
const apiKey = env.CLOUDINARY_API_KEY || '';
const apiSecret = env.CLOUDINARY_API_SECRET || '';
const mongoUri = env.MONGODB_URI || '';
const publicBase = (env.PUBLIC_BASE_URL || `http://localhost:${env.PORT || 4000}`).replace(/\/$/, '');

module.exports = {
  env: env.NODE_ENV || 'development',
  port: Number(env.PORT || 4000),
  publicBase,
  maxUploadBytes: Number(env.MAX_UPLOAD_MB || 10) * 1024 * 1024,
  dataDir: path.resolve(__dirname, '..', 'data'),
  uploadDir: path.resolve(__dirname, '..', 'data', 'uploads'),
  jobFile: path.resolve(__dirname, '..', 'data', 'jobs.json'),
  corsOrigins: (env.CORS_ORIGINS || '*').split(',').map((s) => s.trim()).filter(Boolean),
  mongo: {
    uri: mongoUri,
    dbName: env.MONGODB_DB || 'bharat_job_tool',
    enabled: Boolean(mongoUri),
  },
  cloudinary: {
    cloudName,
    apiKey,
    apiSecret,
    folder: env.CLOUDINARY_FOLDER || 'bharat-job-tool',
    enabled: Boolean(cloudName && apiKey && apiSecret),
  },
  rateLimit: {
    windowMs: Number(env.RATE_LIMIT_WINDOW_MS || 60_000),
    max: Number(env.RATE_LIMIT_MAX || 300),
  },
  isDev: toBool(env.DEV_FALLBACK, true),
};
