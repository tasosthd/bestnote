'use strict';
// Zero-dependency static server. Railway sets PORT automatically.
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const ROOT = path.join(__dirname, 'public');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8'
};

const server = http.createServer((req, res) => {
  const headers = {
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'same-origin',
    'X-Frame-Options': 'SAMEORIGIN'
  };

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch {
    res.writeHead(400, headers);
    return res.end('Bad request');
  }

  if (pathname === '/healthz') {
    res.writeHead(200, { ...headers, 'Content-Type': 'text/plain' });
    return res.end('ok');
  }

  if (pathname.endsWith('/')) pathname += 'index.html';
  const file = path.normalize(path.join(ROOT, pathname));
  if (file !== ROOT && !file.startsWith(ROOT + path.sep)) {
    res.writeHead(403, headers);
    return res.end('Forbidden');
  }

  const send = (f, status) => {
    fs.readFile(f, (err, data) => {
      if (err) {
        res.writeHead(404, { ...headers, 'Content-Type': 'text/plain' });
        return res.end('Not found');
      }
      const ext = path.extname(f).toLowerCase();
      res.writeHead(status, {
        ...headers,
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=3600'
      });
      res.end(req.method === 'HEAD' ? undefined : data);
    });
  };

  fs.stat(file, (err, st) => {
    if (!err && st.isFile()) return send(file, 200);
    // SPA-style fallback for extension-less routes
    if (!path.extname(pathname)) return send(path.join(ROOT, 'index.html'), 200);
    send(file, 404);
  });
});

server.listen(PORT, '0.0.0.0', () => console.log('Notes running on port ' + PORT));
