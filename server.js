'use strict';

const express = require('express');
const fs = require('node:fs');
const path = require('node:path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const DIST_DIR = path.join(__dirname, 'dist');

app.disable('x-powered-by');

app.get('/sw.js', (_req, res) => {
  res.set('Cache-Control', 'no-cache');
  res.set('Service-Worker-Allowed', '/');
  res.type('application/javascript; charset=utf-8');
  res.sendFile(path.join(DIST_DIR, 'sw.js'));
});

app.get('/manifest.webmanifest', (_req, res) => {
  res.type('application/manifest+json; charset=utf-8');
  res.sendFile(path.join(DIST_DIR, 'manifest.webmanifest'));
});

app.use(express.static(DIST_DIR, {
  index: 'index.html',
  dotfiles: 'ignore'
}));

app.use((req, res) => {
  if (req.method === 'GET' && req.accepts('html') && !path.extname(req.path)) {
    const indexPath = path.join(DIST_DIR, 'index.html');
    if (fs.existsSync(indexPath)) {
      res.type('text/html; charset=utf-8');
      return res.sendFile(indexPath);
    }
  }
  return res.status(404).end();
});

app.listen(PORT, HOST, () => {
  process.stdout.write(`Salro Manual listening on http://${HOST}:${PORT}\n`);
});
