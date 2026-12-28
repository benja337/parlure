// node pruebas/unitarias.js
'use strict';
const path = require('path'), fs = require('fs'), J = f => path.join(__dirname, '..', 'app', 'js', f);
global.FSRS = require(J('fsrs.umd.js'));
const mem = {}; global.localStorage = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; }, key: i => Object.keys(mem)[i], get length() { return Object.keys(mem).length; } };
const D = require(J('datos.js')); global.CURSO = D.CURSO; global.SITS = D.SITS; global.TACHES = D.TACHES; const N = require(J('nivel2.js')), C = require(J('citoyen.js')); const M = require(J('motor.js')), G = M.Guardado; let mal = 0, n = 0;
const ok = (t, c, x) => { n++; if (!c) mal++; console.log((c ? 'OK   ' : 'FALLA ') + t + (c || x === undefined ? '' : ' -> ' + JSON.stringify(x))); };
const pct = (a, b) => M.comparar(a, b).pct;
ok('idéntica = 100, sin importar mayúsculas, puntos ni apóstrofo', pct("bonjour j’ai froid", "Bonjour! J'ai froid.") === 100);
ok('sin tilde baja poco', pct('je suis fatiguee', 'Je suis fatiguée.') >= 90 && pct('je suis fatiguee', 'Je suis fatiguée.') < 100);
ok('vacía = 0 y otra cosa = bajo', pct('', 'Bonjour') === 0 && pct('hola como estas', "J'ai mal à la gorge") < 20);
const V = D.SITS.reduce((a, s) => a.concat(s.l.filter(l => l.q === 's').map(l => [s.id, l])), []);
ok('cada variante aceptada da 100', V.every(v => (v[1].alt || []).every(a => M.mejor(a, [v[1].fr].concat(v[1].alt)).pct === 100)));
{ const Guardado = require(J('motor.js')).Guardado, X = '"><img src=x onerror=alert(1)>', con = f => { const s = Guardado.vacio(); f(s); return Guardado.valida(s); };
  ok('copia con código escondido: se rechaza', !con(s => { s.meta = { d: X, t: 1 }; }) && !con(s => { s.sit.bail = { pct: X, f: '' }; }) && !con(s => { s.dias[X] = {}; }) && !con(s => { s.tar[X] = { txt: 'a' }; }) && !con(s => { s.pos = { v: X }; }));
  ok('copia normal: se acepta, aunque el texto escrito lleve comillas', con(s => { s.meta = { d: '2027-01-10', t: 1 }; s.tar.bail = { txt: 'Il dit "oui" < 3', t: 1 }; s.nom = { v: 'Ana', t: 1 }; })); }
{ const Guardado = require(J('motor.js')).Guardado, a = Guardado.vacio(), b = Guardado.vacio(); a.nom = { v: 'Ana', t: 1 }; b.nom = { v: 'Eva', t: 2 }; ok('nombre: gana el más nuevo y no se pierde', Guardado.combinar(a, b).nom.v === 'Eva' && Guardado.combinar(b, a).nom.v === 'Eva' && Guardado.combinar(a, Guardado.vacio()).nom.v === 'Ana'); }
ok('frases de Camila: pista y traducción', V.every(v => v[1].p && v[1].es));
ok('empieza la otra persona y se turnan', D.SITS.every(s => s.l.every((l, i) => l.q === (i % 2 ? 's' : 'o'))));
const fr = D.SITS.reduce((a, s) => a.concat(s.l.reduce((b, l) => b.concat([l.fr], l.alt || []), [])), []).concat(D.TACHES.map(t => t.mod), D.SONS.map(s => s.fr));
ok('tipografía de Quebec: sin espacio antes de ! ?', fr.every(x => !/\s[!?]/.test(x)));
const falsos = fr.map(x => [x, M.revisarTexto(x, D.REGLAS)]).filter(x => x[1].length); ok('el revisor no acusa frases correctas', !falsos.length, falsos.slice(0, 3));
ok('el revisor detecta errores típicos', [['Je suis 34 ans'], ["J'ai allé au magasin"], ['je ai froid'], ['la problème'], ['un email'], ['Je suis tres contente'], ['Ça va ?']].every(x => M.revisarTexto(x[0], D.REGLAS).length === 1), ['Je suis 34 ans', "J'ai allé au magasin", 'je ai froid', 'la problème', 'un email', 'Je suis tres contente', 'Ça va ?'].map(x => M.revisarTexto(x, D.REGLAS).length));
let c = M.Repasos.nueva(new Date(2026, 0, 1)), t = new Date(2026, 0, 1), dias = []; for (let i = 0; i < 5; i++) { c = M.Repasos.calificar(c, 3, t); const d = new Date(c.due); dias.push(Math.round((d - t) / 864e5)); t = d; }
ok('repasos cada vez más separados', dias[4] > dias[2] && dias[4] > 10, dias);
const s = G.vacio(); s.sit.cafe = { pct: 60, f: '2026-01-01' }; s.cards.a = { fr: 'x', es: 'y', c: M.Repasos.nueva() }; const z = JSON.parse(JSON.stringify(s)); z.sit.cafe.pct = 90; z.son.u = { pct: 70, f: '2026-01-02' }; z.cards.a.c = M.Repasos.calificar(z.cards.a.c, 3);
const u = G.combinar(s, z), w = G.combinar(z, s); ok('combinar no pierde nada, en cualquier orden y repetido', u.sit.cafe.pct === 90 && u.son.u && u.cards.a.c.reps === 1 && JSON.stringify(u) === JSON.stringify(G.combinar(u, z)) && w.cards.a.c.reps === 1);
G.guardar(u); mem[G.CLAVE] = '{"v":1,"sit":{'; const rec = G.cargar(); ok('archivo dañado: recupera la copia del día', rec.sit.cafe && rec.sit.cafe.pct === 90 && !!G.recuperado);
for (let i = 1; i < 20; i++) mem[G.CLAVE + ':2025-01-' + ('0' + i).slice(-2)] = '{}'; G.guardar(u); ok('guarda solo las últimas copias diarias', G.copias().length === G.DIAS);
ok('rechaza archivos ajenos', ![null, [], {}, { v: 1 }, { v: 1, sit: {}, son: {}, tar: {}, dias: {}, cards: { a: 1 } }].some(x => G.valida(x)));
const sw = fs.readFileSync(path.join(__dirname, '../app/sw.js'), 'utf8').match(/BASE = \[(.*?)\]/s)[1].match(/'([^']+)'/g).map(x => x.slice(1, -1)); ok('sin internet: todos los archivos existen', sw.every(f => f === './' || fs.existsSync(path.join(__dirname, '../app', f))), sw);
// ─── nivel avanzado y ciudadanía ───
const P = C.PREGS; ok('preguntas: 100 o más, sin repetir, con explicación', P.length >= 100 && new Set(P.map(p => p.q)).size === P.length && P.every(p => p.exp.length > 10), P.length);
ok('opciones distintas; 2 o 4 por pregunta', P.every(p => new Set(p.ops).size === p.ops.length && [2, 4].indexOf(p.ops.length) >= 0), P.filter(p => p.ops.length !== 4 && p.ops.length !== 2).map(p => p.id));
const larga = P.filter(p => p.ops.length === 4 && p.ops.slice(1).every(o => o.length < p.ok.length * .72)).map(p => p.id); ok('la correcta no se delata por larga', larga.length < 8, larga);
const frs = P.reduce((a, p) => a.concat([p.q, p.exp], p.ops), []).concat(C.ENTREVUE.reduce((a, e) => a.concat(e), []), N.FAUTES.reduce((a, f) => a.concat(f.bien), [])); ok('tipografía de Quebec también en el examen', !frs.some(x => /\s[!?]/.test(x)), frs.filter(x => /\s[!?]/.test(x)));
let ex = 1; for (let i = 0; i < 300; i++) { const x = C.armarSimulacro(); if (x.length !== 20 || new Set(x.map(q => q.id)).size !== 20 || x.some(q => q.ops.indexOf(P.find(p => p.id === q.id).ok) < 0) || new Set(x.map(q => q.id.replace(/\d+/, ''))).size !== C.TEMAS.length) ex = 0; } ok('300 simulacros: 20 preguntas distintas y de todos los temas', ex);
const vis = {}; P.forEach((p, i) => { vis[p.id] = { n: i === 5 ? 0 : 2, t: 1000 + i }; }); delete vis[P[9].id]; const el = C.elegir(P, vis, 3); ok('primero lo fallado, luego lo nuevo, después lo más antiguo', el[0].id === P[5].id && el[1].id === P[9].id && el[2].id === P[0].id, el.map(x => x.id));
ok('correcciones: la frase mala no pasa y la buena da 100', N.FAUTES.every(f => N.CATS[f.cat] && f.bien.every(b => pct(b, b) === 100 && pct(f.mal, b) < 100)));
const malas = N.FAUTES.map(f => [f.bien[0], M.revisarTexto(f.bien.join(' '), D.REGLAS)]).filter(x => x[1].length); ok('el revisor no acusa las correcciones', !malas.length, malas);
const a1 = G.vacio(), b1 = G.vacio(); a1.exa.x = { n: 3, t: 5 }; b1.exa.x = { n: 0, t: 9 }; b1.sims[7] = { ok: 15, t: 7 }; a1.tar.t = { txt: 'texto largo', t: 1 }; b1.tar.t = { txt: 'corto', t: 2 }; a1.pos = { v: 'sit', id: 'cafe', t: 1 }; b1.pos = { v: '', t: 2 }; a1.meta = { d: '2027-01-01', t: 1 };
const m1 = G.combinar(a1, b1), m2 = G.combinar(b1, a1); ok('sincronizar: gana lo más nuevo, sin resucitar lo borrado', [m1, m2].every(m => m.exa.x.n === 0 && m.sims[7].ok === 15 && m.tar.t.txt === 'corto' && m.pos.v === '' && m.meta.d === '2027-01-01'));
const viejo = { v: 1, sit: {}, son: {}, tar: {}, cards: {}, dias: {}, reg: 0, pos: null }; ok('acepta avances de la primera beta', G.valida(viejo) && !!G.combinar(viejo, a1).exa.x && !!G.combinar(a1, viejo).exa.x);
// ─── examen de la OQLF ───
const E = require(J('soins.js')), dist = l => new Set(l).size === l.length;
ok('casos: 4 completos, con ficha, dos colegas, consigna y entrevista', E.CASOS.length >= 4 && E.CASOS.every(k => k.ctx && k.mia.cles.length >= 3 && k.col.length === 2 && k.col.every(c => c.q[1].length === 3 && dist(c.q[1])) && k.pts.length === 3 && k.pro && k.ent.qs.length === 4));
ok('informes de ejemplo: largo del examen, sin copiar el caso y con todo lo pedido', E.CASOS.every(k => { const n = k.mod.split(/\s+/).length; return n >= 150 && n <= 215 && !E.copiado(k.mod, k, M.trozos) && k.ele.every(e => e[1].test(k.mod)) && (k.mod.match(E.ENLACES) || []).length >= 4; }));
ok('informes de ejemplo: el revisor no les inventa errores', E.CASOS.every(k => !E.RSALUD.concat(D.REGLAS).some(r => r[0].test(k.mod) && !console.log(k.id, k.mod.match(r[0])[0]))));
ok('detecta un texto copiado de la ficha', !!E.copiado('Je pense que ' + E.CASOS[0].mia.txt.slice(0, 120), E.CASOS[0], M.trozos));
ok('preguntas de enfermería: sin repetir, tres alternativas y explicación', E.SPREGS.length >= 30 && dist(E.SPREGS.map(p => p.q)) && E.SPREGS.every(p => p.ops.length === 3 && dist(p.ops) && p.exp.length > 10));
ok('errores de enfermería: lo corregido difiere de lo malo', E.FSALUD.every(f => f.bien.every(b => b !== f.mal)) && dist(E.FSALUD.map(f => f.id)));
const Q = require(J('rapida.js')), T = E.SSITS.concat(E.PSITS, D.SITS.filter(s => E.SSITS.concat(E.PSITS).indexOf(s) < 0)), FT = N.FAUTES.concat(E.FSALUD, E.PFAUTES).filter((f, i, l) => l.indexOf(f) === i);
const tip = {}; let rm = '';
E.CARGOS.forEach(cg => { const rol = cg.id, m = E.materia(rol), DD = { elegir: C.elegir, FAUTES: FT.filter(f => E.delCargo(f, rol)), PREGS: m.PREGS, SITS: T.filter(s => E.delCargo(s, rol)), SONS: D.SONS, MOTS: D.MOTS, APARTE: E.APARTE, PRO: m };
  for (let i = 0; i < 300; i++) { const st = G.vacio(); if (i % 2) st.cards.cafe2 = { fr: 'Non merci, ça va être tout.', es: 'No, gracias, eso sería todo.', c: M.Repasos.nueva(new Date(Date.now() - 1e6)) }; const l = Q.armarRapida(DD, st, { voz: i % 3 > 0 });
    if (l.length < 11 || l.length > 14) rm = rol + ' largo ' + l.length; if (i % 2 && !l.some(e => e.id === 'cafe2')) rm = 'no trae lo que toca repasar'; if (i % 3 === 0 && l.some(e => e.k === 'oye' || e.k === 'dilo')) rm = 'pide oír sin voz';
    if (rol !== 'pab' && rol !== 'nose' && l.some(e => /^(p\d|embauche|lever|signaler)/.test(String(e.id)) || /^(ptac|pnot)/.test(String(e.id)))) rm = rol + ' recibe cosas de ayudante';
    l.forEach(e => { tip[e.k] = 1; if (e.ops && (new Set(e.ops).size !== e.ops.length || e.ops.indexOf(e.ok) < 0)) rm = 'opciones ' + e.id; if (e.k === 'orden' && (e.vale.indexOf(Q.plano(e.ok)) < 0 || e.fi.slice().sort().join() !== e.ok.split(' ').sort().join())) rm = 'fichas ' + e.id; }); } });
ok('1200 lecciones, 300 por cargo: completas, propias del cargo y sin pedir audio si no hay voz', !rm && Object.keys(tip).length === 7, rm || Object.keys(tip).join());
// ─── ayudante y contenido correcto ───
const todas = E.SPREGS.concat(E.PPREGS); ok('preguntas de ayudante: 18 o más, sin repetir, tres alternativas', E.PPREGS.length >= 18 && dist(todas.map(p => p.q)) && E.PPREGS.every(p => p.ops.length === 3 && dist(p.ops)));
ok('ids sin repetir entre errores, conversaciones y tareas', dist(FT.map(f => f.id)) && dist(T.map(s => s.id)) && dist(D.TACHES.concat(E.PTACHES).filter((t, i, l) => l.indexOf(t) === i).map(t => t.id)));
ok('alternativas ajenas: existen y son respuestas de Camila', E.APARTE.every(k => { const m = /^(.*?)(\d+)$/.exec(k), s = T.find(x => x.id === m[1]); return s && s.l[+m[2]] && s.l[+m[2]].q === 's'; }), E.APARTE.filter(k => { const m = /^(.*?)(\d+)$/.exec(k), s = T.find(x => x.id === m[1]); return !(s && s.l[+m[2]] && s.l[+m[2]].q === 's'); }));
const ORD = T.reduce((a, s) => a.concat(s.l.filter(l => l.ord).map(l => l)), []); ok('los otros órdenes usan las mismas palabras', ORD.length >= 4 && ORD.every(l => Q.ordenes(l).length > l.ord.length), ORD.filter(l => Q.ordenes(l).length <= l.ord.length).map(l => l.fr));
const buenas = T.reduce((a, s) => a.concat(s.l.reduce((b, l) => b.concat([l.fr], l.alt || [], l.ord || []), [])), []).concat(E.PTACHES.map(t => t.mod), E.CASOS.reduce((a, k) => a.concat([k.mod, k.pro, k.mia.ej]), []), FT.reduce((a, f) => a.concat(f.bien), []), ["Je me demande si elle pourrait marcher.", "Je ne sais pas si j'aurais dû appeler.", 'Savez-vous si il pleut?'.replace('si il', "s'il")]);
const acusa = buenas.map(x => [x, M.revisarTexto(x, D.REGLAS.concat(E.RSALUD))]).filter(x => x[1].length); ok('ningún revisor acusa francés correcto', !acusa.length, acusa.slice(0, 4));
ok('ningún revisor calla la condición mal hecha', M.revisarTexto("Si elle aurait mal, elle sonnerait.", E.RSALUD).length === 1 && M.revisarTexto("Demain, si j'aurais le temps, je viendrais.", D.REGLAS).length === 1);
const fr2 = buenas.concat(todas.reduce((a, p) => a.concat([p.q], p.ops), []), P.reduce((a, p) => a.concat([p.q, p.exp], p.ops), [])); ok('tipografía: comillas y dos puntos a la manera de Quebec', !fr2.some(x => /\s[!?]|«[^\u00a0]|[^\u00a0]»|[a-zà-ÿ»]:\s/.test(x)), fr2.filter(x => /\s[!?]|«[^\u00a0]|[^\u00a0]»|[a-zà-ÿ»]:\s/.test(x)).slice(0, 4));
const r1 = G.vacio(), r2 = G.vacio(); r1.rol = { id: 'aux', t: 5 }; r2.rol = { id: 'pab', t: 9 }; ok('el cargo viaja entre aparatos y gana el último', G.combinar(r1, r2).rol.id === 'pab' && G.combinar(r2, r1).rol.id === 'pab' && G.combinar(r1, viejo).rol.id === 'aux' && G.combinar(viejo, r1).rol.id === 'aux');
{ const ids = E.SSITS.concat(E.PSITS, D.SITS, D.SONS || [], D.TACHES, N.FAUTES || [], C.PREGS || [], E.SPREGS || [], E.PPREGS || []).map(x => String(x.id)); ok('ningún identificador propio lleva < > ni comillas (se rechazaría el avance)', ids.length > 60 && ids.every(x => !/[<>"]/.test(x) && x !== 'undefined'), ids.filter(x => /[<>"]|undefined/.test(x)).slice(0, 5)); }
const orden = fs.readFileSync(path.join(__dirname, '../app/index.html'), 'utf8').match(/js\/[\w.]+\.js/g).filter(f => !/fsrs/.test(f)); let choca = ''; try { new (require('vm').Script)(orden.map(f => fs.readFileSync(path.join(__dirname, '../app', f), 'utf8').replace(/^'use strict';/m, '')).join('\n;')); } catch (e) { choca = String(e); } ok('los archivos no se pisan nombres entre sí', !choca, choca);
console.log(`\n${n - mal}/${n} pruebas`); process.exit(mal ? 1 : 0);
