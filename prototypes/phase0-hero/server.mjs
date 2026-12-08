import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SITE_ROOT = path.resolve(__dirname, '../..');
const PORT = Number(process.env.PORT || 4325);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.json': 'application/json; charset=utf-8',
};

function resolveFile(urlPath) {
  const clean = decodeURIComponent(urlPath.split('?')[0]);
  if (clean === '/' || clean === '/index.html') {
    return path.join(__dirname, 'index.html');
  }
  if (clean.startsWith('/vendor/three/')) {
    return path.join(SITE_ROOT, 'node_modules/three/build', clean.slice('/vendor/three/'.length));
  }
  if (clean.startsWith('/fonts/')) {
    return path.join(SITE_ROOT, 'public/fonts', clean.slice('/fonts/'.length));
  }
  if (clean.startsWith('/images/')) {
    return path.join(SITE_ROOT, 'public/images', clean.slice('/images/'.length));
  }
  return path.join(__dirname, clean.replace(/^\/+/, ''));
}

const server = http.createServer((req, res) => {
  const filePath = resolveFile(req.url || '/');
  const allowedRoots = [
    path.resolve(__dirname),
    path.resolve(SITE_ROOT, 'node_modules/three/build'),
    path.resolve(SITE_ROOT, 'public/fonts'),
    path.resolve(SITE_ROOT, 'public/images'),
  ];
  const resolved = path.resolve(filePath);
  if (!allowedRoots.some((root) => resolved.startsWith(root))) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(resolved, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found: ' + (req.url || '/'));
      return;
    }
    const ext = path.extname(resolved).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    res.end(data);
  });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Acrelate Phase 0 Hero Prototype Lab running at http://127.0.0.1:${PORT}/`);
});
