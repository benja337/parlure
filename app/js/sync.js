// Sincronización y diferencias entre aparatos. El avance siempre se combina: nunca se reemplaza.
'use strict';
const Nat = window.Android || null; // puente de la app de Android
const ES_PC = !Nat && /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const ES_IOS = !Nat && (/iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1));
const APARATO = Nat ? 'Android' : ES_PC ? 'este PC' : ES_IOS ? 'iPhone' : 'este aparato';
const Sync = {
  K: CURSO.id + '-sync', c: {}, estado: '', yendo: false, cola: false, t: 0, alCambiar: () => 0,
  iniciar() { try { this.c = JSON.parse(localStorage.getItem(this.K) || '{}'); } catch (e) { this.c = {}; } },
  recordar() { try { localStorage.setItem(this.K, JSON.stringify(this.c)); } catch (e) { } },
  puede() { return ES_PC || !!Nat; },
  // En Android las llamadas salen por la app (no por la página): una página segura no puede hablar con el PC por http
  pedir(host, metodo, ruta, datos, ms) {
    const cab = { 'Content-Type': 'application/json', 'X-Parlure': '1', 'X-Aparato': Nat && Nat.nombre ? Nat.nombre() : 'PC', 'X-Llave': this.c.llave || '' };
    if (Nat) return new Promise((ok, mal) => { const id = 'r' + (++this.t); (window.__red = window.__red || {})[id] = (n, txt) => { delete window.__red[id]; let j = null; try { j = JSON.parse(txt); } catch (e) { } if (!n) mal(new Error('red')); else ok({ n, j: j || {} }); }; Nat.pedir(id, metodo, 'http://' + host + ':' + CURSO.puerto + ruta, JSON.stringify(cab), datos ? JSON.stringify(datos) : '', ms || 8000); });
    const p = fetch(ruta, { method: metodo, headers: cab, body: datos ? JSON.stringify(datos) : undefined, cache: 'no-store' }).then(r => r.json().then(j => ({ n: r.status, j })));
    return Promise.race([p, new Promise((_, mal) => setTimeout(() => mal(new Error('red')), ms || 8000))]);
  },
  ahora() { // devuelve '' si salió bien, o el motivo
    if (ES_PC ? false : !(this.c.llave && this.c.host)) return Promise.resolve('sinpc');
    if (this.yendo) { this.cola = true; return Promise.resolve(''); }
    this.yendo = true;
    const fin = m => { this.yendo = false; this.estado = m; if (!m) { this.c.t = Date.now(); this.recordar(); } this.alCambiar(m); if (this.cola) { this.cola = false; return this.ahora(); } return m; };
    return this.pedir(this.c.host, 'POST', '/api/avance', S).then(r => {
      if (r.n === 401) return 'llave'; if (r.n !== 200 || !Guardado.valida(r.j.estado)) return 'pc';
      S = Guardado.combinar(S, r.j.estado); guardaOk = Guardado.guardar(S); return ''; // lo hecho mientras viajaba también cuenta
    }).catch(() => 'red').then(fin);
  },
  pronto() { if (!ES_PC) return; clearTimeout(this.p); this.p = setTimeout(() => this.ahora(), 1500); },
  buscar() { return new Promise(ok => { window.__hallado = h => { window.__hallado = null; ok(h || ''); }; Nat.buscar(CURSO.puerto, CURSO.id); }); },
  parear(host, codigo) {
    return this.pedir(host, 'POST', '/api/parear', { codigo }).then(r => {
      if (r.n === 200 && r.j.llave) { this.c = { host, llave: r.j.llave, pc: r.j.pc }; this.recordar(); return this.ahora(); }
      return r.n === 423 ? 'cerrada' : r.n === 401 ? 'codigo' : 'pc';
    }).catch(() => 'red');
  },
  // callado: si no hay PC cerca, no molesta. Si el PC cambió de dirección, lo busca una vez.
  callado() { if (!this.puede()) return; this.ahora().then(m => { if (m === 'red' && Nat && !this.busco) { this.busco = 1; this.buscar().then(h => { if (h && h !== this.c.host) { this.c.host = h; this.recordar(); this.ahora(); } }); } }); },
};
Sync.MOTIVO = { red: 'No encontré el PC. Tiene que estar encendido, con Parlure abierta y en la misma Wi-Fi.', codigo: 'Ese código no es. Míralo de nuevo en el PC.', cerrada: 'El código venció. Pide uno nuevo en el PC.', llave: 'Este aparato ya no está conectado al PC. Conéctalo otra vez.', pc: 'El PC respondió algo que no entiendo. ¿Tiene la última versión?', sinpc: 'Falta conectar con el PC.' };

// ─── Android: la voz, el oído y los archivos los pone la app, porque su navegador interno no los trae ───
if (Nat) {
  Object.assign(Voz, {
    estado() { return Nat.vozEstado(CURSO.region); },
    leer(txt, op) { return new Promise(ok => { let fin = 0; const id = 'v' + Date.now() + Math.random(), cerrar = r => { if (!fin) { fin = 1; clearTimeout(t); delete window.__tts[id]; ok(r); } }, t = setTimeout(() => cerrar(false), 4000 + txt.length * 180); (window.__tts = window.__tts || {})[id] = cerrar; Nat.decir(id, txt, CURSO.region, op.lento ? .65 : .95, op.voz || 0); }); },
  });
  const parar = Voz.parar; Voz.parar = function () { parar.call(this); Nat.callar(); };
  Oido.hay = Nat.oidoHay();
  Oido.escuchar = function (cb) { Voz.parar(); let fin = 0; const acabar = (t, e) => { if (fin) return; fin = 1; clearTimeout(r); window.__oido = null; cb(t, e); }, r = setTimeout(() => { Nat.oidoFin(); acabar('', 'mudo'); }, 15000); window.__oido = acabar; Nat.oido(CURSO.region); };
  Oido.cerrar = function () { if (window.__oido) { window.__oido = null; Nat.oidoFin(); } };
  // segunda copia del avance en un archivo interno de la app
  const g = Guardado.guardar; Guardado.guardar = function (s) { const a = g.call(this, s), b = Nat.escribir('avance.json', JSON.stringify(s)); return a || b; };
  const c = Guardado.cargar; Guardado.cargar = function () { const s = c.call(this); let x = null; try { x = JSON.parse(Nat.leer('avance.json')); } catch (e) { } if (!this.valida(x)) return s; if (this.recuperado) this.recuperado = ''; this.ok = true; return this.combinar(s, Object.assign(this.vacio(), x)); };
}
Sync.iniciar();
