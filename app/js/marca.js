// Marca: globo con la cruz de Quebec y la hoja de Canadá. Aparece al abrir, en las cabeceras, al acertar, al terminar y al pie.
'use strict';
const HOJA_D = 'm-90 2030 45-863a95 95 0 0 0-111-98l-859 151 116-320a65 65 0 0 0-20-73l-941-762 212-99a65 65 0 0 0 34-79l-186-572 542 115a65 65 0 0 0 73-38l105-247 423 454a65 65 0 0 0 111-57l-204-1052 327 189a65 65 0 0 0 91-27l332-652 332 652a65 65 0 0 0 91 27l327-189-204 1052a65 65 0 0 0 111 57l423-454 105 247a65 65 0 0 0 73 38l542-115-186 572a65 65 0 0 0 34 79l212 99-941 762a65 65 0 0 0-20 73l116 320-859-151a95 95 0 0 0-111 98l45 863z';
const HOJA = `<svg class="hoja" viewBox="-2100 -2100 4200 4200" aria-hidden="true"><path d="${HOJA_D}"/></svg>`;
const LOGO = `<svg class="logo" viewBox="0 0 160 164" aria-hidden="true"><g class="lg-globo"><path d="M34 8h92a26 26 0 0 1 26 26v70a26 26 0 0 1-26 26H78l-32 25q-6 4-6-3v-22h-6a26 26 0 0 1-26-26V34A26 26 0 0 1 34 8z" fill="#0a4fb0"/><path d="M71 8h18v122H71zM8 60h144v18H8z" fill="#fff"/></g><g class="lg-disco"><circle cx="80" cy="69" r="43" fill="#fff"/></g><g class="lg-hoja"><path transform="translate(80 69) scale(.0168)" d="${HOJA_D}" fill="#c8102e"/></g></svg>`;
// las otras dos marcas elegidas: la hoja hecha de barras de sonido (donde se habla) y las dos voces unidas (en las conversaciones)
const VOZHOJA = `<svg class="vozhoja" viewBox="0 0 160 160" aria-hidden="true"><clipPath id="ch"><path transform="translate(80 82) scale(.036)" d="${HOJA_D}"/></clipPath><g clip-path="url(#ch)">${Array.from({ length: 13 }, (_, i) => `<rect x="${4 + i * 12}" y="0" width="7.5" height="160" style="animation-delay:-${(i * 5 % 13) * .09}s"/>`).join('')}</g></svg>`;
const UNION = '<svg class="logo union" viewBox="0 22 160 118" aria-hidden="true"><path d="M14 30h56v56H14z" fill="#fff"/><path d="M90 30h56v56H90z" fill="#e23a50"/><path d="M42 102c14 28 62 28 76 0" fill="none" stroke="#e0a030" stroke-width="13" stroke-linecap="round"/></svg>';
// los WebView de Android anteriores a Chrome 88 dejan pálidos los botones en punta: ahí van rectos
if (window.Android && +(/Chrome\/(\d+)/.exec(navigator.userAgent) || [0, 99])[1] < 88) document.documentElement.className = 'rectos';
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// hojas que caen: solo al terminar algo, nunca encima de una pregunta
function caenHojas(n) {
  if (quieto()) return; const viejo = document.getElementById('hojas'); if (viejo) viejo.remove();
  const c = document.createElement('div'); c.id = 'hojas'; c.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < n; i++) c.innerHTML += `<i style="left:${(i + .2 + Math.random() * .6) * 100 / n}%;animation-delay:${(Math.random() * .9).toFixed(2)}s;animation-duration:${(2.1 + Math.random() * 1.1).toFixed(2)}s;font-size:${18 + Math.random() * 20 | 0}px">${HOJA}</i>`;
  document.body.appendChild(c); setTimeout(() => c.remove(), 4400);
}
// Al abrir: la hoja cae y se posa, brota el globo, se teje la cinta y el logo vuela a su sitio en la cabecera. Se salta tocando.
(() => {
  const p = document.getElementById('portada'); let vista = 0;
  try { vista = sessionStorage.getItem(CURSO.id + '-portada'); sessionStorage.setItem(CURSO.id + '-portada', '1'); } catch (e) { }
  const avisa = () => document.dispatchEvent(new Event('abierta'));
  if (vista || quieto()) { p.remove(); return; }
  p.innerHTML = `<div class="po-c">${LOGO}<b>${CURSO.nombre.split('').map((l, i) => `<i style="animation-delay:${1.25 + i * .045}s">${l}</i>`).join('')}</b><span>${CURSO.lema}</span></div><div class="po-cinta"></div>`;
  let fin = 0; const salir = () => {
    if (fin) return; fin = 1; const a = p.querySelector('.logo'), b = document.querySelector('.nom .logo');
    if (a && b) { const x = a.getBoundingClientRect(), y = b.getBoundingClientRect(); if (x.width) { a.style.transform = `translate(${y.left + y.width / 2 - x.left - x.width / 2}px,${y.top + y.height / 2 - x.top - x.height / 2}px) scale(${y.width / x.width})`; } }
    p.className = 'sale'; setTimeout(() => { p.id = 'portada-sale'; p.remove(); avisa(); }, 560);
  };
  p.addEventListener('click', salir); document.addEventListener('keydown', salir, { once: true }); setTimeout(salir, 2900);
})();
