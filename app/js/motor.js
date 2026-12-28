// Motor: corrección de frases, voz, grabación y repasos. Sin dependencias de pantalla.
'use strict';
const R = { // reciclado de Nexo IA (core.js)
  pick: a => a[Math.floor(Math.random() * a.length)],
  shuffle: a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; },
};
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sinTilde = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe');
// "J'ai" → ["j'", "ai"]: así un error en una parte no marca toda la palabra
const trozos = s => s.toLowerCase().replace(/[’‘`´]/g, "'").replace(/'/g, "' ").replace(/[^a-zà-ÿœ0-9' ]+/g, ' ').split(/\s+/).filter(x => x && x !== "'");

// Alinea lo escrito con el modelo. Devuelve {pct, partes:[{w, e}]} con e = ok | tilde | falta | sobra
function comparar(dicho, modelo) {
  const a = trozos(dicho), b = trozos(modelo), n = a.length, m = b.length, T = [];
  const v = (x, y) => (x === y ? 1 : sinTilde(x) === sinTilde(y) ? .8 : 0);
  for (let i = 0; i <= n; i++) { T.push([]); for (let j = 0; j <= m; j++) T[i][j] = !i || !j ? 0 : Math.max(T[i - 1][j], T[i][j - 1], v(a[i - 1], b[j - 1]) ? T[i - 1][j - 1] + v(a[i - 1], b[j - 1]) : 0); }
  const partes = []; let i = n, j = m;
  while (i || j) {
    const s = i && j ? v(a[i - 1], b[j - 1]) : 0;
    if (s && T[i][j] === T[i - 1][j - 1] + s) { partes.unshift({ w: b[j - 1], e: s === 1 ? 'ok' : 'tilde' }); i--; j--; }
    else if (j && (!i || T[i][j - 1] >= T[i - 1][j])) { partes.unshift({ w: b[j - 1], e: 'falta' }); j--; }
    else { partes.unshift({ w: a[i - 1], e: 'sobra' }); i--; }
  }
  return { pct: Math.round(100 * T[n][m] / Math.max(n, m, 1)), partes };
}
function mejor(dicho, modelos) { return modelos.map(m => Object.assign(comparar(dicho, m), { modelo: m })).reduce((x, y) => (y.pct > x.pct ? y : x)); }
function revisarTexto(t, reglas) { return reglas.filter(r => r[0].test(t)).map(r => ({ cita: t.match(r[0])[0].replace(/^[^a-zà-ÿ¿¡!?]+/i, '').trim(), exp: r[1] })); }

// Repasos: algoritmo FSRS (biblioteca ts-fsrs, MIT)
const Repasos = {
  f: null,
  motor() { return this.f || (this.f = FSRS.fsrs({ request_retention: .9 })); },
  nueva(ahora) { return JSON.parse(JSON.stringify(FSRS.createEmptyCard(ahora || new Date()))); },
  calificar(c, nota, ahora) { return JSON.parse(JSON.stringify(this.motor().next(c, ahora || new Date(), nota).card)); },
};

// ─── Guardado ───
// Mismas ideas que Nexo IA (merge.js): combinar nunca pierde avance, copia diaria y formato con versión.
const Guardado = {
  CLAVE: (typeof CURSO !== 'undefined' ? CURSO.id : 'curso') + '1', ok: true, recuperado: '', DIAS: 7,
  vacio: () => ({ v: 1, sit: {}, son: {}, tar: {}, cards: {}, exa: {}, fin: {}, sims: {}, meta: null, rol: null, nom: null, reg: 0, dias: {}, pos: null }),
  // una copia ajena podría traer código escondido: las claves y los valores que la app muestra tal cual no pueden llevar < > ni comillas
  limpia(n) {
    const mal = x => typeof x === 'string' ? /[<>"]/.test(x) : !!x && typeof x === 'object' && Object.keys(x).some(k => /[<>"]/.test(k) || mal(x[k])), sucias = o => !!o && Object.keys(o).some(k => /[<>"]/.test(k));
    return !['sit', 'son', 'exa', 'fin', 'sims', 'dias', 'pos', 'meta', 'rol', 'reg'].some(k => mal(n[k])) && !['tar', 'cards'].some(k => sucias(n[k]));
  },
  valida(n) { return !!n && this.limpia(n) && n.v === 1 && ['sit', 'son', 'tar', 'cards', 'dias'].every(k => n[k] && typeof n[k] === 'object' && !Array.isArray(n[k])) && Object.keys(n.cards).every(k => n.cards[k] && typeof n.cards[k].fr === 'string' && n.cards[k].c && !isNaN(new Date(n.cards[k].c.due))); },
  combinar(a, b) {
    const o = this.vacio(), claves = k => Array.from(new Set(Object.keys(a[k] || {}).concat(Object.keys(b[k] || {}))));
    ['sit', 'son'].forEach(k => claves(k).forEach(i => { const x = a[k][i], y = b[k][i]; o[k][i] = !x || !y ? x || y : { pct: Math.max(x.pct, y.pct), f: x.f > y.f ? x.f : y.f }; }));
    claves('tar').forEach(i => { const x = a.tar[i], y = b.tar[i], nue = !x || !y ? 0 : (y.t || 0) - (x.t || 0) || (y.txt || '').length - (x.txt || '').length; o.tar[i] = !x || !y ? x || y : Object.assign({}, nue > 0 ? y : x, x.ok || y.ok ? { ok: 1 } : {}); });
    ['exa', 'fin', 'sims'].forEach(k => claves(k).forEach(i => { const x = (a[k] || {})[i], y = (b[k] || {})[i]; o[k][i] = !x || !y ? x || y : y.t > x.t ? y : x; }));
    o.meta = ((b.meta && b.meta.t) || 0) > ((a.meta && a.meta.t) || 0) ? b.meta : a.meta || null;
    o.rol = ((b.rol && b.rol.t) || 0) > ((a.rol && a.rol.t) || 0) ? b.rol : a.rol || null;
    o.nom = ((b.nom && b.nom.t) || 0) > ((a.nom && a.nom.t) || 0) ? b.nom : a.nom || null;
    claves('cards').forEach(i => { const x = a.cards[i], y = b.cards[i], t = c => (c.c.last_review ? +new Date(c.c.last_review) : 0); o.cards[i] = !x || !y ? x || y : t(y) > t(x) ? y : x; });
    claves('dias').forEach(i => { const x = a.dias[i] || {}, y = b.dias[i] || {}; o.dias[i] = { seg: Math.max(x.seg || 0, y.seg || 0), hecho: Object.assign({}, x.hecho, y.hecho) }; });
    o.reg = a.reg || b.reg; o.pos = ((b.pos && b.pos.t) || 0) > ((a.pos && a.pos.t) || 0) ? b.pos : a.pos; return o;
  },
  copias() { const o = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.indexOf(this.CLAVE + ':') === 0) o.push(k); } return o.sort().reverse(); },
  leer(k) { try { const x = JSON.parse(localStorage.getItem(k)); return this.valida(x) ? Object.assign(this.vacio(), x) : null; } catch (e) { return null; } },
  cargar() {
    try {
      const crudo = localStorage.getItem(this.CLAVE), s = this.leer(this.CLAVE); if (s) return s;
      if (crudo) { localStorage.setItem('parlure-danado', crudo); for (const k of this.copias()) { const c = this.leer(k); if (c) { this.recuperado = k.split(':')[1]; return c; } } }
    } catch (e) { this.ok = false; }
    return this.vacio();
  },
  guardar(s) {
    try {
      const t = JSON.stringify(s), d = new Date(), hoy = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
      localStorage.setItem(this.CLAVE, t);
      try { localStorage.setItem(this.CLAVE + ':' + hoy, t); this.copias().slice(this.DIAS).forEach(k => localStorage.removeItem(k)); } catch (e) { this.copias().slice(1).forEach(k => localStorage.removeItem(k)); }
      return true;
    } catch (e) { return false; }
  },
};

if (typeof window !== 'undefined') {
  // ─── Voz modelo: grabación real si existe; si no, la voz del aparato ───
  const synth = window.speechSynthesis;
  window.Voz = {
    turno: 0, audio: null,
    region(x) { return x.lang.replace('_', '-').toLowerCase() === CURSO.region.toLowerCase(); },
    lista() { if (!synth) return []; const v = synth.getVoices().filter(x => x.lang.slice(0, 2).toLowerCase() === CURSO.lang), ca = v.filter(x => this.region(x)), l = ca.length ? ca : v, buena = x => (/natural|premium|enhanced|mejorada|améliorée/i.test(x.name) ? 1 : 0); return l.sort((a, b) => buena(b) - buena(a)); },
    estado() { const l = this.lista(); return !l.length ? 'nada' : this.region(l[0]) ? 'bien' : 'otra'; },
    parar() { this.turno++; if (synth) synth.cancel(); if (this.audio) { this.audio.pause(); this.audio = null; } },
    sonar(src) { return new Promise((ok, mal) => {
      const a = this.audio = new Audio(src); let fin = 0; const t = setTimeout(() => cerrar(mal), 9000);
      const cerrar = f => { if (!fin) { fin = 1; clearTimeout(t); f(); } };
      a.onended = () => cerrar(ok); a.onpause = () => cerrar(ok); a.onerror = () => cerrar(mal);
      const p = a.play(); if (p) p.catch(() => cerrar(mal));
    }); },
    leer(txt, op) { return new Promise(ok => {
      if (!synth) return ok(false);
      const l = this.lista(), u = new SpeechSynthesisUtterance(txt); u.lang = CURSO.region;
      if (l.length) { u.voice = l[(op.voz || 0) % l.length]; u.lang = u.voice.lang; }
      u.rate = op.lento ? .65 : .92; u.pitch = op.voz && l.length < 2 ? .85 : 1;
      let fin = 0; const cerrar = r => { if (!fin) { fin = 1; clearTimeout(t); ok(r); } };
      const t = setTimeout(() => cerrar(false), 3500 + txt.length * 160); // Safari a veces no avisa que terminó
      u.onend = () => cerrar(true); u.onerror = () => cerrar(false);
      this.u = u; synth.speak(u); // se guarda la referencia: si no, Safari la descarta a mitad de frase
    }); },
    async di(txt, op) {
      op = op || {}; this.parar(); const mio = this.turno, real = typeof VOCES !== 'undefined' && !op.lento && VOCES[txt];
      if (real && (!/^http/.test(real) || navigator.onLine !== false)) { try { await this.sonar(real); return mio === this.turno; } catch (e) { if (mio !== this.turno) return false; } }
      await this.leer(txt, op); return mio === this.turno;
    },
    async todo(lineas, alEmpezar) { // conversación completa con dos voces
      let mio = null;
      for (let i = 0; i < lineas.length; i++) {
        if (mio !== null && mio !== this.turno) return false;
        if (alEmpezar) alEmpezar(i);
        const p = this.di(lineas[i].fr, { voz: lineas[i].q === 's' ? 0 : 1 }); mio = this.turno;
        if (!await p) return false; await new Promise(r => setTimeout(r, 350));
      }
      return true;
    },
  };
  if (synth) { synth.getVoices(); if (synth.addEventListener) synth.addEventListener('voiceschanged', () => document.dispatchEvent(new Event('voces'))); }

  // ─── Grabarse y escucharse. El audio queda en la memoria del teléfono y se borra al salir ───
  window.Grab = {
    rec: null, url: null, pide: 0,
    puede() { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder); },
    async empezar(alTerminar) {
      Voz.parar(); const mio = ++this.pide;
      const st = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (mio !== this.pide) { st.getTracks().forEach(t => t.stop()); return false; }
      const tipo = ['audio/mp4', 'audio/webm'].filter(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t))[0];
      const r = this.rec = new MediaRecorder(st, tipo ? { mimeType: tipo } : {}), ch = [];
      r.ondataavailable = e => { if (e.data.size) ch.push(e.data); };
      r.onstop = () => { st.getTracks().forEach(t => t.stop()); clearTimeout(r.tope); this.rec = null; if (mio !== this.pide) return; if (this.url) URL.revokeObjectURL(this.url); this.url = URL.createObjectURL(new Blob(ch, { type: r.mimeType || 'audio/mp4' })); alTerminar(); };
      r.start(); r.tope = setTimeout(() => this.parar(), 20000); return true;
    },
    parar() { if (this.rec && this.rec.state !== 'inactive') this.rec.stop(); },
    olvidar() { this.pide++; this.parar(); if (this.url) URL.revokeObjectURL(this.url); this.url = null; },
  };

  // ─── Qué entendió el teléfono (extra: Safari puede fallar y la app sigue igual) ───
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  window.Oido = {
    hay: !!SR, r: null,
    escuchar(cb) {
      Voz.parar(); this.cerrar(); let fin = 0, txt = ''; const r = this.r = new SR(); r.lang = CURSO.region; r.continuous = false; r.interimResults = true;
      const acabar = err => { if (fin) return; fin = 1; clearTimeout(t); this.r = null; cb(txt, err); };
      const t = setTimeout(() => { acabar(txt ? '' : 'mudo'); try { r.abort(); } catch (e) { } }, 12000);
      r.onresult = e => { txt = Array.from(e.results).map(x => x[0].transcript).join(' '); };
      r.onerror = e => acabar(e.error || 'error'); r.onend = () => acabar(txt ? '' : 'mudo');
      try { r.start(); } catch (e) { acabar('error'); }
    },
    cerrar() { if (this.r) { const r = this.r; this.r = null; r.onresult = r.onerror = r.onend = null; try { r.abort(); } catch (e) { } } },
  };
}
if (typeof module !== 'undefined') module.exports = { comparar, mejor, revisarTexto, trozos, Repasos, Guardado, esc, R };
