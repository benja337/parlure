// Diseño elegido en diseno/elecciones.json: botones que hablan, flecos, comillas, lápiz, papelitos, nudos, eco y nieve.
// Todo se dibuja midiendo el botón real, sin escalar: así queda nítido con cualquier texto y en cualquier pantalla.
'use strict';
const Dis = (() => {
  const NS = 'http://www.w3.org/2000/svg', vistos = {}, COL = ['ocre', 'cielo', 'rojo', 'lana', 'azul2', 'cielo'];
  const nuevo = (t, at, en) => { const e = document.createElementNS(NS, t); Object.keys(at).forEach(k => e.setAttribute(k, at[k])); if (en) en.appendChild(e); return e; };
  const capa = (b, W, H, c) => { const s = nuevo('svg', { class: 'dib ' + c, viewBox: `0 0 ${W} ${H}`, width: W, height: H, 'aria-hidden': 'true' }); b.insertBefore(s, b.firstChild); return s; };
  // f(0..1); se corta sola si la pantalla cambió
  function anima(el, ms, f, sigue) {
    if (quieto()) return f(1); let t0 = 0;
    const p = t => { if (!el.isConnected) return; t0 = t0 || t; const k = (t - t0) / ms; if (k < 1) f(k); else { f(1); if (!sigue) return; t0 = t; } requestAnimationFrame(p); }; requestAnimationFrame(p);
  }
  const ancho = b => { const r = document.createRange(); r.selectNodeContents(b); return r.getBoundingClientRect().width; };

  // cordón de lana: sombra, hebra y la luz de sus dos cabos torcidos
  function cordon(s, col, w) { const g = nuevo('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, s), l = [['var(--sombra)', w, 'translate(.6 1.7)', ''], [`var(--${col})`, w, '', ''], ['rgba(255,255,255,.34)', w * .42, `translate(${-w * .12} ${-w * .14})`, `${(w * .5).toFixed(1)} ${(w * 1.1).toFixed(1)}`], ['rgba(4,14,44,.26)', w * .34, `translate(${w * .14} ${w * .2})`, `${(w * .4).toFixed(1)} ${(w * 1.2).toFixed(1)}`]].map(x => nuevo('path', { style: `stroke:${x[0]}`, 'stroke-width': x[1].toFixed(2), transform: x[2] || 'translate(0 0)', 'stroke-dasharray': x[3] || 'none' }, g)); return d => l.forEach(p => p.setAttribute('d', d)); }
  const ruido = i => { const x = Math.sin(i * 91.7 + 13.1) * 43758.5; return x - Math.floor(x); }; // siempre igual: el dibujo no tiembla al redibujar

  // Silueta de voz: el borde son las barras de sonido de su palabra (vocales anchas, consonantes angostas)
  function voz(b, W, H, txt) {
    const A = b.classList.contains('grande') ? 21 : 13, s = capa(b, W, H, 'd-voz'), caja = nuevo('path', { d: `M5 ${A}H${W - 5}Q${W} ${A} ${W} ${A + 5}V${H - A - 5}Q${W} ${H - A} ${W - 5} ${H - A}H5Q0 ${H - A} 0 ${H - A - 5}V${A + 5}Q0 ${A} 5 ${A}Z`, style: 'fill:url(#g-rojo)' }, s), p = nuevo('path', { style: 'fill:#d8203e' }, s), p2 = nuevo('path', { style: 'fill:#ab0a24' }, s), l = txt.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '').slice(0, 12) || 'a', paso = b.classList.contains('grande') ? 9 : 7.5, n = Math.max(12, Math.round((W - 6) / paso)), an = (W - 6) / n, g = an * .30, am = [];
    for (let i = 0; i < n; i++) { const q = i / n * l.length, c = l[q | 0], v = /[aeiouy]/.test(c) ? 1 : /[sfzhjv]/.test(c) ? .36 : .6, orilla = Math.min(1, .35 + Math.min(i, n - 1 - i) / 5); am.push(A * v * orilla * (.42 + .58 * Math.sin((q % 1) * Math.PI)) * (.8 + .2 * ruido(i + c.charCodeAt(0)))); }
    const f = x => x.toFixed(1), dib = k => { let abajo = ''; p.setAttribute('d', am.map((a, i) => { const d = i / n - k * 1.4 + .2, h = Math.min(A - .5, Math.max(g, a * (k > 0 && k < 1 ? .35 + 1.3 * Math.exp(-d * d * 40) : 1))), x = 3 + (i + .5) * an, h2 = Math.max(g, h * (.82 + .18 * ruido(i + 40))); abajo += `M${f(x - g)} ${H - A - 1}V${f(H - A + h2 - g)}a${f(g)} ${f(g)} 0 0 0 ${f(2 * g)} 0V${H - A - 1}z`; return `M${f(x - g)} ${A + 1}V${f(A - h + g)}a${f(g)} ${f(g)} 0 0 1 ${f(2 * g)} 0V${A + 1}z`; }).join('')); p2.setAttribute('d', abajo); };
    dib(0); return z => anima(p, 1000, dib, z);
  }
  // Flecos: cordones que nacen de la costura, se tensan y caen
  function flecos(b, W, H, tw) {
    const f = Math.max(13, Math.min(46, (W - tw - 30) / 2)), s = capa(b, W, H, 'd-fle'), n = Math.max(4, Math.round(H / 9.5)), h = []; 
    [0, 1].forEach(l => { for (let i = 0; i < n; i++) h.push([cordon(s, COL[(i + l * 2) % 6], 3.9), l, i]); });
    nuevo('rect', { class: 'cu', style: 'fill:url(#g-azul)', x: f, y: 0, width: W - 2 * f, height: H, rx: 5 }, s); nuevo('rect', { class: 'cos', x: f + 5, y: 5, width: W - 2 * f - 10, height: H - 10, rx: 2.5 }, s);
    const dib = t => h.forEach(([p, l, i]) => { const z = ruido(i + l * 20), y = 6 + i * (H - 12) / (n - 1), s1 = l ? 1 : -1, c = 1 - t, lar = (f - 3) * (.7 + .24 * t + z * .28 * c), cae = c * (4 + z * 9) * f / 46, yf = Math.min(cae, H - 3 - y); p(`M${l ? W - f - 3 : f + 3} ${y.toFixed(1)}c${(s1 * lar * .35).toFixed(1)} ${(-cae * .55).toFixed(1)} ${(s1 * lar * .72).toFixed(1)} ${(-cae * .1).toFixed(1)} ${(s1 * lar).toFixed(1)} ${yf.toFixed(1)}`); });
    dib(0); return () => anima(s, 800, k => dib(k < .15 ? k / .15 : k < .45 ? 1 : k < 1 ? Math.max(-.35, Math.cos((k - .45) * 14) * Math.exp(-(k - .45) * 7)) * (1 - k) * 1.8 : 0));
  }
  // Comillas francesas: trazo de pluma, grueso al centro y fino en las puntas; se abren al tocar
  function comillas(b, W, H, tw) {
    const s = capa(b, W, H, 'd-com'), x = Math.max(1, (W - tw) / 2 - 27), y = H / 2, una = q => `M${q + 9} ${y - 11}Q${q + 4.5} ${y - 5} ${q} ${y + .3}Q${q + 5} ${y + 5} ${q + 9.4} ${y + 10.6}Q${q + 7.4} ${y + 4.6} ${q + 5.4} ${y}Q${q + 7} ${y - 5.4} ${q + 9} ${y - 11}Z`;
    const l = nuevo('path', { d: una(x + 1) + una(x + 10) }, s), gr = nuevo('g', {}, s), re = nuevo('path', { d: una(x + 1) + una(x + 10), transform: `matrix(-1 0 0 1 ${W} 0)` }, gr);
    return () => anima(s, 520, k => { const d = Math.sin(k * Math.PI) * Math.min(12, x); l.setAttribute('transform', `translate(${-d} 0)`); gr.setAttribute('transform', `translate(${d} 0)`); });
  }
  // Lápiz del profesor: dos pasadas que no calzan del todo, como a mano
  function lapiz(b) {
    const W = b.offsetWidth, H = b.offsetHeight, x = v => (v * W).toFixed(1), y = v => (v * (H - 6) + 3).toFixed(1), s = capa(b, W, H, 'd-lap');
    [[`M${x(.70)} ${y(.10)}C${x(.44)} ${y(-.03)} ${x(.05)} ${y(.03)} ${x(.018)} ${y(.48)}C${x(-.005)} ${y(.9)} ${x(.3)} ${y(1)} ${x(.56)} ${y(.97)}C${x(.82)} ${y(.95)} ${x(1.005)} ${y(.84)} ${x(.982)} ${y(.45)}C${x(.96)} ${y(.07)} ${x(.62)} ${y(-.02)} ${x(.34)} ${y(.09)}`, 3.1, 1], [`M${x(.66)} ${y(.05)}C${x(.40)} ${y(.0)} ${x(.035)} ${y(.09)} ${x(.028)} ${y(.52)}C${x(.02)} ${y(.93)} ${x(.33)} ${y(.96)} ${x(.57)} ${y(.99)}C${x(.8)} ${y(.98)} ${x(.985)} ${y(.88)} ${x(.975)} ${y(.5)}`, 1.5, .5]].forEach((q, i) => {
      const p = nuevo('path', { d: q[0], 'stroke-width': q[1], opacity: q[2] }, s), L = p.getTotalLength(); p.style.strokeDasharray = L; anima(p, 440 + i * 200, k => { p.style.strokeDashoffset = L * (1 - k) * (1 - k); }); });
  }
  // Nudos: una cuerda; cada paso listo deja un nudo
  function nudos(e) {
    const n = +e.dataset.n, de = +e.dataset.de, W = Math.min(680, e.offsetWidth), H = 38, u = (W - 24) / de, r = Math.min(1, u / 50), s = capa(e, W, H, 'd-nud'), p = cordon(s, 'rojo', 5.4);
    const dib = q => { let d = 'M-2000 28'; for (let i = 0; i < de; i++) { const x = 12 + u * (i + .5), k = i < n - 1 ? 1 : i === n - 1 ? q : 0, a = 21 * k * Math.max(.6, r), o = 14 * r; d += `L${x - o * 1.3} ${28 + Math.sin(i * 2.1) * .8}C${x + o * .8} 28 ${x + o * (.3 + 1.1 * k)} ${28 - a} ${x} ${28 - a}S${x - o * (.8 + .6 * k)} 28 ${x + o * 1.3} 28`; } p(d + `L${W + 2000} 28`); };
    const c = V.v + V.id + n; if (vistos.nudo === c) return dib(1); vistos.nudo = c; anima(s, 420, dib);
  }
  // Orilla de paneles y ejemplos: hilos sueltos, cada uno con su largo
  function orilla(e) {
    const W = e.offsetWidth, H = e.offsetHeight, s = capa(e, W, H, 'd-ori'), n = Math.round(W / 7.4), P = COL.map(() => ['', '']); if (!W) return;
    for (let i = 0; i < n; i++) { const x = (i + .5) * W / n, a = 8 + ruido(i) * 6, b2 = 8 + ruido(i + 70) * 6, z = (ruido(i + 9) - .5) * 5, q = P[(i * 5 + (i / 7 | 0)) % 6]; q[0] += `M${x.toFixed(1)} 2q${(-z * .3).toFixed(1)} ${(-a * .5).toFixed(1)} ${z.toFixed(1)} ${(-a).toFixed(1)}`; q[1] += `M${x.toFixed(1)} ${H - 2}q${(z * .4).toFixed(1)} ${(b2 * .5).toFixed(1)} ${(-z).toFixed(1)} ${b2.toFixed(1)}`; }
    P.forEach((q, i) => cordon(s, COL[i], 2.7)(q[0] + q[1]));
  }
  const botones = new WeakMap(); let antes = '';
  function vestir(raiz, redibuja) {
    const viejos = raiz.querySelectorAll('.dib'); for (let i = 0; i < viejos.length; i++) viejos[i].remove();
    const l = Array.from(raiz.querySelectorAll('.b')).map(b => ({ b, W: b.offsetWidth, H: b.offsetHeight, tw: ancho(b), t: b.textContent })), k = V.v + V.paso + l.map(x => x.t).join('|'), estrena = k !== antes && !redibuja; antes = k; // primero medir todo, después dibujar
    l.forEach(x => { if (!x.W) return; const c = x.b.classList, f = c.contains('rojo') ? voz(x.b, x.W, x.H, x.t) : c.contains('azul') ? flecos(x.b, x.W, x.H, x.tw) : comillas(x.b, x.W, x.H, x.tw); botones.set(x.b, f); const a = x.b.dataset.a; if (c.contains('rojo') && ((a === 'grabar' && X.g === 'on') || (a === 'rapdilo' && X.oye))) f(true); else if (estrena && !c.contains('claro')) f(); });
    raiz.querySelectorAll('.ops:not(.pap) .ok,.ops:not(.pap) .sel').forEach(lapiz); raiz.querySelectorAll('.nud').forEach(nudos); raiz.querySelectorAll('.hablar,.disco,.modelo').forEach(orilla);
  }
  const toca = e => { const b = e.target.closest && e.target.closest('.b'), f = b && botones.get(b); if (f && !b.disabled) f(); };
  document.addEventListener('pointerdown', toca); document.addEventListener('mouseover', e => { const b = e.target.closest && e.target.closest('.b'); if (b && !b.contains(e.relatedTarget)) toca(e); });
  let t = 0; const otra = () => { clearTimeout(t); t = setTimeout(() => vestir(document.getElementById('main'), 1), 120); };
  window.addEventListener('resize', otra); if (document.fonts && document.fonts.ready) document.fonts.ready.then(otra);
  // La frase se escribe: el avance de la lección es una frase que se llena de tinta
  function tinta(fr, n, de) {
    const L = fr.length, a = Math.round(L * Math.max(0, n - 1) / de), z = Math.round(L * n / de), c = fr + n, est = vistos.tinta !== c; vistos.tinta = c; let i = 0;
    return `<i class="tinta" role="img" aria-label="Paso ${n} de ${de}">${fr.split(' ').map(w => { const r = `<span>${w.split('').map(q => { const s = i < z ? (est && i >= a ? 'ya va' : 'ya') : ''; i++; return `<b class="${s}">${q}</b>`; }).join('')}</span>`; i++; return r; }).join(' ')}</i>`;
  }
  // Eco: la palabra resuena hacia afuera
  const eco = w => `<svg class="eco" viewBox="0 0 360 130" aria-hidden="true">${[['azul', 58], ['cielo', 43], ['ocre', 28], ['rojo', 14]].map((c, i) => `<text x="180" y="82" style="stroke:var(--${c[0]});stroke-width:${c[1]};animation-delay:${(3 - i) * .07}s">${w}</text>`).join('')}<text class="ef" x="180" y="82">${w}</text></svg>`;
  // Nieve: una sola capa detrás de todo, solo en la portada y al terminar
  const n = document.getElementById('nieve'); n.innerHTML = Array.from({ length: 24 }, (_, i) => `<i style="left:${(i * 37) % 100}%;width:${3 + i % 4 * 2}px;height:${3 + i % 4 * 2}px;animation-duration:${14 + i % 5 * 4}s;animation-delay:-${(i * 2.7).toFixed(1)}s"></i>`).join('');
  return { vestir, tinta, eco };
})();
// Recortes de papel: cada sección con su ícono, cortado a tijera
const RECORTE = { 'ir:rol': 'award', 'ir:fuentes': 'info', 'kparte:3': 'users', 'kparte:1': 'mic', 'kparte:2': 'pencil-line', 'ir:infoq': 'info', 'ir:ciudad': 'home', 'ir:caso': 'target', 'ir:sits': 'mic', 'ir:escribir': 'pencil-line', 'ir:mots': 'book', 'ir:regs': 'users', 'ir:avance': 'award', 'ir:sync': 'refresh', 'ir:ayuda': 'volume-2', 'ir:sons': 'ear', 'ir:oral': 'mic', 'ir:dictado': 'ear', 'ir:repaso': 'repeat', 'ir:afinar': 'target', 'ir:quiz': 'award', 'ir:infoexa': 'info', 'ir:cred': 'info' };
const CORTES = ['M3 1.5L43 4.2 40.6 42.8 1.2 40.5Z', 'M1 5L41.5 1 43.2 39.6 4.6 43Z', 'M4.6 3.2L42.6 1 43 42.6 1.2 41Z', 'M1.2 1L43 3.6 41.2 41.4 3.8 43Z'];
const recorte = (a, ok) => { const p = a.split(':'), k = p[0] + ':' + p[1], n = ok ? 'check' : RECORTE[k] || { 'ir:quiz': 'award', 'ir:sit': 'users', 'ir:son': 'ear', 'ir:tarea': 'pencil-line' }[k], c = (k.length + k.charCodeAt(k.length - 1)) % 4; return n && (RECORTE[k] || ok !== undefined) ? `<i class="rec rc${c}"><svg class="pap-r" viewBox="0 0 44 44" aria-hidden="true"><path d="${CORTES[c]}"/><path class="filo" d="${CORTES[c]}"/></svg><svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONOS[n]}</svg></i>` : ''; };
