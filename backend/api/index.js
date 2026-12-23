'use strict';

// Vercel serverless entry point. Everything is routed here by vercel.json.
const { createApp } = require('../src/server');
const app = createApp();

module.exports = async (req, res) => {
  await app.ready;
  return app(req, res);
};
