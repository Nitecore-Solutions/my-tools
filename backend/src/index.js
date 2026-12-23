'use strict';

const config = require('./config');
const { createApp } = require('./server');

const app = createApp();
app.ready.then((info) => {
  app.listen(config.port, () => {
    console.log(`Bharat Job Tool API on http://localhost:${config.port}`);
    console.log(`storage: ${require('./services/storage').provider} · database: ${info.mode}`);
  });
});
