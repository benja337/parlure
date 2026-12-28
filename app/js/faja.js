// La faja de la portada entra como tela: se teje de izquierda a derecha, ondula y se asienta. Tocarla la mueve.
// Se dibuja en franjas finas sobre el mismo azul de la foto y, al terminar, queda la imagen fija de siempre.
'use strict';
const Faja = (() => {
  const FONDO = '#0b3f93', PASO = 3; let img = null, lista = false, ini = 0, dura = 1900, toque = null, corre = 0;
  const cargar = () => { if (img) return; img = new Image(); img.onload = () => { lista = true; mira(); }; img.src = 'img/portada.jpg'; };
  const abierta = () => !document.getElementById('portada'), suave = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  // mismo lugar y tamaño que el fondo de CSS, para que el relevo no se note
  function medidas(e) {
    const s = getComputedStyle(e), W = e.clientWidth, H = e.clientHeight, t = s.backgroundSize.split(' '), p = s.backgroundPosition.split(' '), r = img.naturalWidth / img.naturalHeight, n = (v, de) => (/%$/.test(v) ? parseFloat(v) / 100 * de : parseFloat(v));
    let w, h; if (t[0] === 'auto') { h = n(t[1], H); w = h * r; } else { w = n(t[0], W); h = w / r; }
    const q = (v, libre) => { const m = /^calc\((-?[\d.]+)% ([+-]) ([\d.]+)px\)$/.exec(v); return m ? m[1] / 100 * libre + (m[2] === '-' ? -1 : 1) * m[3] : n(v, libre); };
    return { W, H, w, h, x: q(p[0], W - w), y: q(p[1] || '50%', H - h) };
  }
  function pinta(c, m, t, tq) {
    const g = c.getContext('2d'), d = c.width / m.W, k = img.naturalWidth / m.w; g.setTransform(d, 0, 0, d, 0, 0); g.globalAlpha = 1; g.fillStyle = FONDO; g.fillRect(0, 0, m.W, m.H);
    const orilla = Math.max(150, m.W * .42), f = suave(t / (dura * .72)) * (m.W + orilla), A = Math.min(15, m.H * .055), calma = Math.exp(-t / 620);
    g.setTransform(1, 0, 0, 1, 0, 0); const paso = Math.max(1, Math.round(PASO * d)); // franjas en píxeles enteros: si se montan o quedan a medias se ven rayas
    for (let px = 0; px < c.width; px += paso) {
      const x = px / d;
      const s = suave((f - x) / orilla); if (s <= .002) break;
      let y = (1 - s) * A * 1.5 + Math.sin(x * .0125 - t * .0062) * A * calma * s; // cae a su sitio y la onda se apaga
      if (tq) { const q = Math.abs(x - tq.x), z = (performance.now() - tq.t) / 1000, l = z * 620 - q; if (l > 0) y += Math.sin(l * .03) * 10 * Math.exp(-z * 2.6) * Math.min(1, l / 60) * Math.exp(-q / 520); }
      const sx = (x - m.x) * k; if (sx < 0 || sx >= img.naturalWidth) continue; const an = Math.min(paso, c.width - px);
      g.globalAlpha = s; g.drawImage(img, sx, 0, Math.min(an / d * k, img.naturalWidth - sx), img.naturalHeight, px, (m.y + y) * d, an, m.h * d);
    }
  }
  function mira() {
    const e = document.querySelector('.lana'); if (!e) { corre = 0; return; } cargar();
    if (quieto()) { e.classList.add('fija'); return; }
    if (!abierta() || !lista) return; if (!ini) ini = performance.now(); if (!corre) { corre = 1; cuadro(); }
  }
  function cuadro() {
    const e = document.querySelector('.lana'); if (!e) { corre = 0; return; } const t = performance.now() - ini, tv = toque && performance.now() - toque.t < 1900;
    if (t >= dura && !tv) { toque = null; corre = 0; e.classList.add('fija'); const c = e.querySelector('canvas'); if (c) c.remove(); return; }
    let c = e.querySelector('canvas'); const m = medidas(e), d = Math.min(2, window.devicePixelRatio || 1), W = Math.round(m.W * d), H = Math.round(m.H * d);
    if (!c) { c = document.createElement('canvas'); e.appendChild(c); } if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } e.classList.remove('fija');
    pinta(c, m, t, tv ? toque : null); requestAnimationFrame(cuadro);
  }
  document.addEventListener('abierta', mira);
  document.addEventListener('pointerdown', ev => { const e = ev.target.closest && ev.target.closest('.lana'); if (!e || !lista || quieto()) return; toque = { x: ev.clientX - e.getBoundingClientRect().left, t: performance.now() }; if (!corre) { corre = 1; cuadro(); } });
  return { mira, otra() { ini = 0; toque = null; dura = abierta() && lista ? 1500 : 1900; } };
})();
