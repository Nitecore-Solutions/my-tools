'use strict';

const express = require('express');
const cors = require('cors');
const path = require('node:path');
const config = require('./config');
const store = require('./store');
const routes = require('./routes/tools');

function createApp() {
  const app = express();
  const allow = config.corsOrigins.includes('*') ? true : config.corsOrigins;
  app.use(cors({ origin: allow, methods: ['GET', 'POST', 'OPTIONS'], allowedHeaders: ['Content-Type'] }));
  app.use(express.json({ limit: '5mb' }));
  app.use(express.urlencoded({ extended: true, limit: '5mb' }));
  app.use('/files', express.static(config.uploadDir, {
    fallthrough: true,
    maxAge: '1d',
    setHeaders: (res, filePath) => res.setHeader('Content-Disposition', `attachment; filename="${path.basename(filePath)}"`),
  }));

  app.ready = store.init().catch((err) => {
    console.error('[store] init failed:', err.message);
    return { mode: 'unavailable' };
  });

  app.use('/api', routes);
  app.get('/', (_req, res) => res.json({ name: 'Nitecore Studio API', docs: '/api/health', tools: '/api/tools' }));

  app.use((req, res) => res.status(404).json({ error: 'Not found', path: req.path }));
  app.use((err, _req, res, _next) => {
    const isBadFile = /unsupported image format|Input buffer contains/i.test(err.message || '');
    const status = err.status || (err.name === 'MulterError' || isBadFile ? 400 : 500);
    if (status >= 500) console.error('[error]', err);
    res.status(status).json({ error: err.message || 'Internal server error', ...(err.name === 'MulterError' ? { code: err.code } : {}) });
  });
  return app;
}

module.exports = { createApp };
