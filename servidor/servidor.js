// Servicio de la app en el PC: la muestra, guarda el avance en una carpeta y lo combina con el teléfono o la tablet.
// Reciclado de Nexo IA (sync/servidor.js). Diferencia: el código de 4 cifras se usa UNA vez para emparejar; después cada aparato
// tiene su propia llave y se sincroniza solo cuando está en la misma Wi-Fi y la app del PC está abierta.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const APP = path.join(__dirname, '..', 'app');
global.CURSO = require(path.join(APP, 'js', 'datos.js')).CURSO;
const { Guardado } = require(path.join(APP, 'js', 'motor.js')), { ordenarIPs } = require('./red.js');
const PUERTO = +process.env.PUERTO || CURSO.puerto, DIR = process.env.PARLURE_DIR || path.join(process.env.APPDATA || os.homedir(), CURSO.nombre);
const F = path.join(DIR, 'avance.json'), F_AP = path.join(DIR, 'aparatos.json'), D_BK = path.join(DIR, 'respaldos');
fs.mkdirSync(D_BK, { recursive: true });
const leer = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return null; } };
const escribir = (f, t) => { fs.writeFileSync(f + '.tmp', t); fs.renameSync(f + '.tmp', f); }; // nunca queda un archivo a medias
const log = t => { try { fs.appendFileSync(path.join(DIR, 'registro.log'), new Date().toISOString() + '  ' + t + '\n'); } catch (e) { } };
const dia = () => { const d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
function estado() {
  const s = leer(F); if (Guardado.valida(s)) return Object.assign(Guardado.vacio(), s);
  if (fs.existsSync(F)) { // dañado: se aparta y se usa el respaldo más nuevo que sirva
    try { fs.copyFileSync(F, F + '.danado'); } catch (e) { }
    for (const n of fs.readdirSync(D_BK).sort().reverse()) { const r = leer(path.join(D_BK, n)); if (Guardado.valida(r)) { log('avance dañado: se recuperó ' + n); return Object.assign(Guardado.vacio(), r); } }
  }
  return Guardado.vacio();
}
function combinar(nuevo) {
  const m = Guardado.combinar(estado(), Object.assign(Guardado.vacio(), nuevo)), t = JSON.stringify(m); escribir(F, t); escribir(path.join(D_BK, 'avance-' + dia() + '.json'), t);
  fs.readdirSync(D_BK).filter(n => /^avance-.*\.json$/.test(n)).sort().slice(0, -30).forEach(n => { try { fs.unlinkSync(path.join(D_BK, n)); } catch (e) { } }); return m;
}
const aparatos = () => leer(F_AP) || {}, resumen = t => crypto.createHash('sha256').update(String(t)).digest('hex');

// ─── emparejar: ventana de 5 minutos y 5 intentos en total ───
let codigo = '', hasta = 0, fallos = 0;
const abierta = () => !!codigo && Date.now() < hasta && fallos < 5;
const ips = () => { const o = [], r = os.networkInterfaces(); Object.keys(r).forEach(n => r[n].forEach(x => { if (x.family === 'IPv4' && !x.internal) o.push({ nombre: n, ip: x.address }); })); return ordenarIPs(o); };

// ─── se apaga solo cuando se cierra la app (sin contar el rato en que el PC estuvo suspendido) ───
let vivo = Date.now(), rev = Date.now(); const OCIO = +process.env.PARLURE_OCIO || 10 * 60e3;
setInterval(() => { const a = Date.now(); if (a - rev > 120e3) vivo = a; rev = a; if (a - vivo > OCIO) process.exit(0); }, Math.min(20e3, OCIO / 2));

const TIPO = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };
function archivo(q, r, p) {
  const f = path.join(APP, p === '/' ? 'index.html' : p); if (f.indexOf(APP + path.sep) !== 0) { r.writeHead(403); return r.end(); }
  fs.readFile(f, (e, b) => {
    if (e) { r.writeHead(404); return r.end('No existe'); }
    const h = { 'Content-Type': TIPO[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache', 'Accept-Ranges': 'bytes' }, m = /^bytes=(\d+)-(\d*)$/.exec(q.headers.range || '');
    if (m && +m[1] < b.length) { const z = Math.min(m[2] ? +m[2] : b.length - 1, b.length - 1); h['Content-Range'] = `bytes ${m[1]}-${z}/${b.length}`; h['Content-Length'] = z - m[1] + 1; r.writeHead(206, h); return r.end(b.slice(+m[1], z + 1)); } // Safari pide el audio por partes
    h['Content-Length'] = b.length; r.writeHead(200, h); r.end(b);
  });
}
const di = (r, n, o) => { r.writeHead(n, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); r.end(JSON.stringify(o)); };
const cuerpo = (q, cb) => { const p = []; let n = 0; q.on('data', c => { n += c.length; if (n > 8e6) q.destroy(); else p.push(c); }); q.on('end', () => { let j = null; try { j = JSON.parse(Buffer.concat(p).toString('utf8')); } catch (e) { } cb(j); }); };
const srv = http.createServer((q, r) => {
  let p; try { p = decodeURIComponent(q.url.split('?')[0]); } catch (e) { r.writeHead(400); return r.end(); }
  if (p.indexOf('/api/') !== 0) return archivo(q, r, p);
  const ip = (q.socket.remoteAddress || '').replace('::ffff:', ''), prueba = process.env.PARLURE_PRUEBA && q.headers['x-remoto'];
  // «local» = la app abierta en este PC. Se exige el nombre localhost y una cabecera propia: así otra página web no puede hacerse pasar por ella.
  const local = !prueba && (ip === '127.0.0.1' || ip === '::1') && /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(q.headers.host || '') && q.headers['x-parlure'] === '1';
  const quien = String(q.headers['x-aparato'] || 'Aparato').replace(/[^\wÀ-ÿ .-]/g, '').slice(0, 30);
  if (p === '/api/hola') { if (local) vivo = Date.now(); return di(r, 200, { app: CURSO.id, v: 1, pc: os.hostname() }); }
  if (local) {
    vivo = Date.now();
    if (p === '/api/info') return di(r, 200, { ips: ips(), codigo: abierta() ? codigo : '', queda: abierta() ? Math.round((hasta - Date.now()) / 1000) : 0, carpeta: DIR, aparatos: Object.keys(aparatos()).map(k => { const a = aparatos()[k]; return { id: k, n: a.n, t: a.t }; }) });
    if (p === '/api/ventana' && q.method === 'POST') { codigo = String(crypto.randomInt(1000, 10000)); hasta = Date.now() + 5 * 60e3; fallos = 0; return di(r, 200, { ok: 1 }); }
    if (p === '/api/olvidar' && q.method === 'POST') return cuerpo(q, j => { const a = aparatos(); if (j) delete a[j.id]; escribir(F_AP, JSON.stringify(a)); di(r, 200, { ok: 1 }); });
  }
  if (p === '/api/parear' && q.method === 'POST') return cuerpo(q, j => {
    if (!abierta()) return di(r, 423, { error: 'cerrada' });
    if (!j || String(j.codigo) !== codigo) { fallos++; log('código incorrecto desde ' + ip); return di(r, 401, { error: 'codigo' }); }
    const llave = crypto.randomBytes(24).toString('hex'), a = aparatos(); a[resumen(llave)] = { n: quien, t: Date.now() }; escribir(F_AP, JSON.stringify(a)); codigo = ''; log('emparejado: ' + quien); di(r, 200, { llave, pc: os.hostname() });
  });
  if (p === '/api/avance') {
    const id = resumen(q.headers['x-llave'] || ''), ap = aparatos(); if (!local && !ap[id]) return di(r, 401, { error: 'llave' });
    if (q.method === 'GET') return di(r, 200, { estado: estado() });
    if (q.method === 'POST') return cuerpo(q, j => {
      if (!Guardado.valida(j)) return di(r, 400, { error: 'datos' });
      try { const m = combinar(j); if (!local) { const a = aparatos(); if (a[id]) { a[id].t = Date.now(); a[id].n = quien; escribir(F_AP, JSON.stringify(a)); } log('sincronizado: ' + quien); } di(r, 200, { estado: m }); } catch (e) { log('no se pudo guardar: ' + e.message); di(r, 500, { error: 'disco' }); }
    });
  }
  di(r, 404, { error: 'no existe' });
});
srv.on('error', e => { if (e.code === 'EADDRINUSE') { console.log('Ya estaba funcionando.'); process.exit(0); } throw e; });
srv.listen(PUERTO, () => { log('servicio iniciado'); console.log('\n  ' + CURSO.nombre + ' está funcionando: http://localhost:' + PUERTO + '\n  Se apaga sola unos minutos después de cerrar la app.\n'); });
