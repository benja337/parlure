// Guarda la app para usarla sin internet. Subir VER en cada cambio. «reload» pide los archivos a la red: sin eso podría mezclar versiones.
const VER = 'parlure-11';
const BASE = ['./', 'index.html', 'estilo.css', 'manifest.json', 'js/marca.js', 'js/fsrs.umd.js', 'js/iconos.js', 'js/voces.js', 'js/datos.js', 'js/motor.js', 'js/citoyen.js', 'js/nivel2.js', 'js/sync.js', 'js/rapida.js', 'js/soins.js', 'js/caso.js', 'js/diseno.js', 'js/faja.js', 'js/app.js', 'fuentes/AtkinsonHyperlegibleNext.woff2', 'fuentes/BricolageGrotesque.woff2', 'img/cinta.png', 'img/cinta-42.png', 'img/cinta-84.png', 'img/portada.jpg', 'img/icono-180.png', 'img/icono-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VER).then(c => c.addAll(BASE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.indexOf('parlure-') === 0 && x !== VER).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.indexOf('/api/') === 0 || /\.mp3$/.test(u.pathname)) return; // el audio va directo: Safari lo pide por partes
  // en el PC el servicio está al lado: siempre lo más nuevo, y la copia solo si no responde
  if (/^(localhost|127\.0\.0\.1)$/.test(u.hostname)) return e.respondWith(fetch(e.request).catch(() => caches.match(e.request, { ignoreSearch: true })));
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
