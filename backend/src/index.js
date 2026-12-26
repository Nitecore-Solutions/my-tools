'use strict';

const config = require('./config');
const { createApp } = require('./server');
const store = require('./store');

const app = createApp();
app.ready.then((info) => {
  app.listen(config.port, () => {
    const db = info.mode === 'unavailable' ? `${store.mode()} (fallback)` : info.mode;
    console.log(`Nitecore Studio API on http://localhost:${config.port}`);
    console.log(`storage: ${require('./services/storage').provider} · database: ${db}`);
  });
});
