// Lección rápida: solo tocar. Mezcla todo el curso en unos 13 ejercicios cortos; lo fallado vuelve al final.
// Se arma sin tocar la pantalla para poder probarla sola (pruebas/unitarias.js).
'use strict';
const fichas = fr => fr.replace(/\s*[.!?]+$/, '').split(/\s+/);
// mismas fichas en otro orden que también es francés correcto
const plano = s => fichas(s).join(' ').toLowerCase().replace(/[,.;:!?]/g, '');
const ordenes = l => { const k = s => plano(s).split(' ').sort().join(' '); return [l.fr].concat((l.alt || []).concat(l.ord || []).filter(x => k(x) === k(l.fr))).map(plano); };
function armarRapida(D, S, o) { // D: datos del curso; o: {voz, habla, azar, ahora}
  const r = o.azar || Math.random, mez = a => a.map(x => [r(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]), por = {};
  const PRO = D.PRO || {}, corta = fr => { const n = fichas(fr).length; return n >= 3 && n <= 8 && !/[.!?;:«»].*\s/.test(fr.replace(/\s*[.!?]+$/, '')); };
  por.cual = (PRO.FAUTES ? D.elegir(PRO.FAUTES, S.fin, 2, r).concat(D.elegir(D.FAUTES.filter(f => PRO.FAUTES.indexOf(f) < 0), S.fin, 1, r)) : D.elegir(D.FAUTES, S.fin, 3, r)).map(f => ({ k: 'cual', id: f.id, ops: mez([f.mal, f.bien[0]]), ok: f.bien[0], di: f.bien[0], exp: f.exp, mal: f.mal }));
  por.exa = D.elegir(D.PREGS.filter(p => p.q.length <= 95 && p.ops.every(x => x.length <= 62)), S.exa, 2, r).map(p => ({ k: 'exa', id: p.id, t: p.q, ops: p.ops.length === 2 ? p.ops.slice().sort().reverse() : mez([p.ok].concat(mez(p.ops.filter(x => x !== p.ok)).slice(0, 2))), ok: p.ok, exp: p.exp }));
  const mias = []; D.SITS.forEach(s => s.l.forEach((l, i) => { if (l.q === 's' && i && s.l[i - 1].q === 'o') mias.push({ s, i, l, de: s.l[i - 1].fr }); }));
  const largas = mias.filter(m => m.l.fr.length > 28 && m.l.fr.length < 100);
  por.resp = (PRO.SITS ? mez(largas.filter(m => PRO.SITS.indexOf(m.s) >= 0)).slice(0, 1) : []).concat(mez(largas.filter(m => m.s.niv === 2 && (PRO.SITS || []).indexOf(m.s) < 0))).slice(0, 2).map(m => ({ k: 'resp', id: m.s.id + m.i, t: m.de, ops: mez([m.l.fr].concat(mez(largas.filter(x => x.s !== m.s && x.s.ic !== m.s.ic && (!D.APARTE || D.APARTE.indexOf(x.s.id + x.i) >= 0)).map(x => x.l.fr).filter((f, i, l) => f !== m.l.fr && l.indexOf(f) === i)).slice(0, 2))), ok: m.l.fr, di: m.l.fr, exp: m.l.n || m.l.es }));
  const vale = {}; D.SITS.forEach(s => s.l.filter(l => l.q === 's').forEach((l, i) => { vale[s.id + i] = ordenes(l); }));
  const toca = Object.keys(S.cards).filter(c => new Date(S.cards[c].c.due) <= (o.ahora || new Date()) && corta(S.cards[c].fr) && S.cards[c].es.indexOf('Corrige:') !== 0).map(c => ({ card: c, fr: S.cards[c].fr, es: S.cards[c].es, vale: vale[c] }));
  const nuevas = mez([].concat.apply([], D.SITS.map(s => s.l.filter(l => l.q === 's').map((l, i) => ({ card: s.id + i, fr: l.fr, es: l.es, vale: ordenes(l) })))).filter(x => corta(x.fr) && !S.cards[x.card]));
  por.orden = mez(toca).concat(nuevas).slice(0, 2).map(x => ({ k: 'orden', id: x.card, t: x.es, fr: x.fr, fi: mez(fichas(x.fr)), ok: fichas(x.fr).join(' '), vale: x.vale || [plano(x.fr)], di: x.fr, exp: x.fr }));
  const parecen = (a, b) => { const p = s => s.toLowerCase().split(/[^a-zà-ÿ]+/).filter(w => w.length > 4), q = p(b); return p(a).some(w => q.indexOf(w) >= 0); };
  por.mot = [].concat.apply([], [PRO.MOTS || D.MOTS, D.MOTS].map(l => mez(l).slice(0, 1).map(m => ({ k: 'mot', id: m[0], t: m[0], ops: mez([m[1]].concat(mez(l.filter(x => x !== m && !parecen(x[1], m[1]))).slice(0, 2).map(x => x[1]))), ok: m[1], di: m[2], exp: m[2] }))));
  por.oye = !o.voz ? [] : mez(D.SONS.filter(s => s.pares)).slice(0, 2).map(s => { const p = s.pares[Math.floor(r() * s.pares.length)], w = p[r() < .5 ? 0 : 1]; return { k: 'oye', id: s.id, ops: p, ok: w, suena: w, exp: p.join(' / ') }; });
  por.dilo = !o.voz ? [] : mez(mias.filter(m => m.l.fr.length < 60)).slice(0, 1).map(m => ({ k: 'dilo', id: m.s.id + m.i, t: m.l.fr, es: m.l.es }));
  return ['cual', 'mot', 'oye', 'exa', 'orden', 'resp', 'cual', 'exa', 'oye', 'orden', 'cual', 'resp', 'mot', 'dilo'].map(k => por[k].shift()).filter(Boolean);
}
if (typeof module !== 'undefined') module.exports = { armarRapida, fichas, plano, ordenes };
