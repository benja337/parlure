// Muestra propuestas.html y guarda lo elegido en elecciones.json, que Claude lee después. Solo responde a este PC.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), F = path.join(__dirname, 'elecciones.json'), P = +process.env.PUERTO || 8792;
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if ([`localhost:${P}`, `127.0.0.1:${P}`].indexOf(q.headers.host) < 0) { r.writeHead(403); return r.end(); }
  if (u === '/elecciones') { r.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); return fs.readFile(process.env.SALIDA || F, (e, b) => r.end(e ? '{}' : b)); }
  if (u === '/guardar' && q.method === 'POST' && q.headers['x-parlure']) { let s = ''; q.on('data', d => { s += d; if (s.length > 2e5) q.destroy(); }); return q.on('end', () => { try { const j = JSON.parse(s), f = process.env.SALIDA || F; fs.writeFileSync(f + '.tmp', JSON.stringify(j, null, 1)); fs.renameSync(f + '.tmp', f); r.writeHead(200); r.end('ok'); } catch (e) { r.writeHead(400); r.end(); } }); }
  const f = path.join(R, u === '/' ? 'diseno/propuestas.html' : u); // solo lo que la página necesita
  if (![path.join(R, 'diseno') + path.sep, path.join(R, 'app') + path.sep].some(d => f.indexOf(d) === 0) || !T[path.extname(f)]) { r.writeHead(404); return r.end(); }
  fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'Content-Type': T[path.extname(f)], 'Cache-Control': 'no-cache' }); r.end(e ? '' : b); });
}).on('error', () => process.exit(0)).listen(P, '127.0.0.1');
