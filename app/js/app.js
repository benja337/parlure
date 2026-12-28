// Pantallas de Parlure
'use strict';
const $ = s => document.querySelector(s), main = $('#main');
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONOS[n]}</svg>`;
const dia = d => { d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
let S = Guardado.cargar(), guardaOk = Guardado.ok;
// ─── cargo: cambia el examen, las palabras y las conversaciones ───
const rol = () => (S.rol && S.rol.id) || '', cargo = () => CARGOS.find(c => c.id === rol()), mio = l => l.filter(x => delCargo(x, rol())), mat = () => materia(rol());
// ─── lo que la app da por sabido ───
// Las frases guardadas se ponen al día con el curso: si una se corrigió, el repaso no sigue enseñando la vieja.
const VIGENTE = {}; SITS.forEach(s => s.l.filter(x => x.q === 's').forEach((l, i) => { VIGENTE[s.id + i] = { fr: l.fr, es: l.es, ok: [l.fr].concat(l.alt || [], l.ord || []) }; })); FAUTES.forEach(f => { VIGENTE[f.id] = { fr: f.bien[0], es: 'Corrige: «' + f.mal + '»', ok: f.bien }; }); SONS.forEach(s => { VIGENTE['son' + s.id] = { fr: s.fr, es: s.fes, ok: [s.fr] }; });
function alDia() { Object.keys(S.cards).forEach(k => { const f = VIGENTE[k], c = S.cards[k]; if (!f || (c.fr === f.fr && c.es === f.es)) return; if (c.fr !== f.fr) delete c.ok; c.fr = f.fr; c.es = f.es; }); }
const vale = id => (VIGENTE[id] || { ok: [S.cards[id].fr] }).ok;
// un acierto suma solo si el anterior fue otro día: acertar dos veces seguidas es memoria de un minuto
function anota(g, id, ok) { const a = S[g][id], t = Date.now(), n = a ? a.n : 0; S[g][id] = { n: !ok ? 0 : n && dia(new Date(a.t)) === dia() ? n : n + 1, t }; }
const practicada = s => !!S.sit[s.id] && S.sit[s.id].pct >= 80;
const recuerda = s => { const n = s.l.filter(x => x.q === 's').length; let k = 0; for (let i = 0; i < n; i++) if (S.cards[s.id + i] && S.cards[s.id + i].ok) k++; return [k, n]; }, confirmada = s => { const r = recuerda(s); return r[0] >= r[1] * .75; };
alDia();
function guardar() { alDia(); guardaOk = Guardado.guardar(S); Sync.pronto(); }
const nada = () => ({ v: '', t: Date.now() }); // «no hay nada a medias», con hora, para que otro aparato no lo resucite
const hoy = () => { const k = dia(); return S.dias[k] || (S.dias[k] = { seg: 0, hecho: {} }); };
function hecho(que) { hoy().hecho[que] = 1; guardar(); }
const vencidas = () => Object.keys(S.cards).filter(k => new Date(S.cards[k].c.due) <= new Date()).sort((a, b) => new Date(S.cards[a].c.due) - new Date(S.cards[b].c.due));
function tarjeta(id, fr, es) { if (!S.cards[id]) S.cards[id] = { fr, es, c: Repasos.nueva(new Date(Date.now() + 72e6)) }; }

// Aviso breve: uno solo a la vez, se cierra tocándolo o deslizándolo, y nunca tapa los botones. Lo rutinario (guardar) no avisa.
let avT = 0;
function avisar(txt, accion, fn) {
  clearTimeout(avT); const c = $('#aviso'); c.innerHTML = `<div class="globito"><span>${esc(txt)}</span>${accion ? `<button id="avA">${accion}</button>` : ''}<button id="avX" aria-label="Cerrar aviso">${ic('x')}</button></div>`;
  const cerrar = () => { clearTimeout(avT); c.innerHTML = ''; }, g = c.firstChild; let y0 = null;
  $('#avX').onclick = cerrar; if (accion) $('#avA').onclick = () => { cerrar(); fn(); };
  g.addEventListener('touchstart', e => { y0 = e.touches[0]; }, { passive: true });
  g.addEventListener('touchend', e => { const t = e.changedTouches[0]; if (y0 && Math.abs(t.clientX - y0.clientX) + Math.abs(t.clientY - y0.clientY) > 30) cerrar(); });
  if (!accion) avT = setTimeout(cerrar, 4000);
}
let V = { v: S.rol ? 'hoy' : 'rol' }, X = {}; // V = pantalla; X = datos pasajeros de esa pantalla
function recordar() {
  if (V.v === 'sit' && V.paso < 4) S.pos = { v: 'sit', id: V.id, paso: V.paso, k: X.k || 0, sum: (X.sum || 0) - (X.r && !X.r.nada ? X.r.pct : 0), t: Date.now() };
  else if (V.v === 'sit' && S.pos && S.pos.v) S.pos = nada(); else return;
  guardar();
}
function retomar() { const p = S.pos; if (!p || !p.v) return; ir('sit', p.id, p.paso); X = { k: p.k, sum: p.sum }; pintar(); }
function ir(v, id, paso) { Voz.parar(); Grab.olvidar(); Oido.cerrar(); const h0 = $('#hojas'); if (h0) h0.remove(); V = { v, id, paso: paso || 0 }; X = {}; if (v === 'hoy') Faja.otra(); pintar(); entrar(); window.scrollTo(0, 0); const h = main.querySelector('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
const entrar = () => { main.className = ''; void main.offsetWidth; main.className = 'entra'; };
const btn = (a, txt, cls, extra) => `<button class="b ${cls || ''}" data-a="${a}" ${extra || ''}>${txt}</button>`;
const oir = (fr, txt, lento) => `<button class="oir" data-di="${esc(fr)}" ${lento ? 'data-lento="1"' : ''} ${txt ? '' : `aria-label="Escuchar: ${esc(fr)}"`}>${ic('volume-2')}${txt ? `<span>${txt}</span>` : ''}</button>`;
const barra = (volver, t, n, de) => `</div><div class="cab"><div><button class="vol" data-a="${volver}" aria-label="Volver">${ic('chevron-left')}</button><span>${t}</span>${de ? `<small>${n} de ${de}</small>` : ''}${V.v === 'sit' ? UNION : LOGO}</div>${de ? '' : '<div class="cinta"></div>'}</div>${de ? `<i class="nud" role="img" aria-label="Paso ${n} de ${de}" data-n="${n}" data-de="${de}"></i>` : ''}<div class="cont">`;
const tapa = (t, sub, sola) => `<header class="tapa ${sola ? 'sola' : ''}"><div><p class="nom">${LOGO}${CURSO.nombre}</p><h1>${t}</h1><p>${sub}</p></div>${sola ? '' : '<div class="cinta"></div>'}</header>`;
const SELLO = `<p class="sello">${HOJA}<span>${CURSO.nombre}. ${CURSO.lema}</span></p>`;
const fila = (a, t, sub, em, lang, ico) => `<li><button data-a="${a}">${recorte(a, ico ? false : undefined)}<span><b ${lang ? `lang="${CURSO.lang}"` : ''}>${t}</b><small>${sub}</small></span>${em ? `<em>${em}</em>` : ''}${ic('chevron-right')}</button></li>`;
const fin = (t, txt) => `<div class="fin">${LOGO}<h1>${t}</h1>${txt}</div>`;
const ops = (l, ok, el, a, lang) => `<div class="ops">${l.map((o, j) => `<button lang="${lang || CURSO.lang}" data-a="${a}:${j}" class="${el === undefined ? '' : o === ok ? 'ok' : el === j ? 'mal' : ''}" ${el !== undefined ? 'disabled' : ''}><span>${esc(o)}</span>${el === j && o === ok ? HOJA : ''}</button>`).join('')}</div>`;
const pie = h => `<div class="pie">${h}</div>`;
const nota = t => t ? `<p class="nota">${ic('lightbulb')}<span>${esc(t)}</span></p>` : '';

// ─── corrección en pantalla ───
function verDif(r) { return `<p class="dif" lang="${CURSO.lang}">${r.partes.map(p => `<span class="${p.e}">${esc(p.w)}</span>${p.w.slice(-1) === "'" ? '' : ' '}`).join('')}</p>`; }
const LEY = '<p class="ley"><span class="ok">bien</span> <span class="tilde">falta la tilde</span> <span class="falta">faltó</span> <span class="sobra">sobra o es distinto</span></p>';
const campo = ph => `<label class="lab" for="resp">${ph}</label><textarea id="resp" lang="${CURSO.region}" rows="2" autocapitalize="sentences" autocorrect="off" autocomplete="off" spellcheck="false">${esc(X.txt || '')}</textarea>
  <div class="tildes">${CURSO.tildes.map(c => `<button data-c="${c}" lang="${CURSO.lang}">${c}</button>`).join('')}</div>`;

// ─── cuadro para hablar ───
function hablar(fr, libre) { // libre: respuesta abierta, no se compara palabra por palabra
  const g = X.g || 'nada';
  let h = `<div class="hablar ${g === 'on' ? 'suena' : ''}">${VOZHOJA}`;
  if (!Grab.puede()) h += '<p class="aviso">Aquí no se puede grabar. Dilo en voz alta igual: es lo que más sirve.</p>';
  else h += `<div class="mic">${btn('grabar', ic(g === 'on' ? 'stop' : 'mic') + `<span>${g === 'on' ? 'Terminar' : g === 'si' ? 'Grabar otra vez' : 'Grabar mi voz'}</span>`, g === 'on' ? 'rojo' : 'azul')}</div>`;
  if (g === 'si') h += `<div class="comp"><p>${libre ? 'Escúchate: ¿respondiste lo que te preguntaron?, ¿sonó seguro?' : 'Escucha los dos y compáralos: ¿misma melodía?, ¿mismas vocales?'}</p><div class="fila">${oir(fr, libre ? 'Un ejemplo' : 'Modelo')}<button class="oir" data-a="mia">${ic('play')}<span>Mi voz</span></button></div></div>`;
  if (g === 'mal') h += '<p class="aviso">No se pudo usar el micrófono. Revisa el permiso del micrófono en los ajustes.</p>';
  if (Oido.hay && !libre && g !== 'on') h += `<button class="lnk" data-a="oido" ${X.oye ? 'disabled' : ''}>${X.oye ? 'Escuchando, habla ahora…' : 'Probar si el aparato me entiende'}</button>`;
  if (X.oido) h += X.oido.err ? '<p class="aviso">El reconocimiento de voz no respondió. Sigue con tu grabación.</p>' : `<p class="ent">Entendió: <b lang="${CURSO.lang}">${esc(X.oido.txt)}</b></p>${verDif(X.oido.r)}<p class="ley">Mide si se entiende la frase, no tu acento.</p>`;
  return h + '</div>';
}

// ─── Hoy ───
const rota = (l, visto, f) => l.find(x => !visto[x.id] && f(x)) || l.filter(f)[Math.floor(Date.now() / 864e5) % l.filter(f).length], n2 = x => x.niv === 2;
const listas = tema => tema ? PREGS.concat(SPREGS, PPREGS).filter(p => p.tema === tema) : mat().PREGS, sabe = p => (S.exa[p.id] || { n: 0 }).n >= 2;
function plan() {
  const v = vencidas().length, h = hoy().hecho, out = [];
  const cv = casoVivo(); out.push({ k: 'caso', a: cv ? 'ir:caso:' + cv.id : 'kparte:3', t: cv ? 'Seguir con el caso' : 'Una entrevista', d: cv ? casoDe(cv.id).es : 'Respondes a un paciente o a su familia', ok: h.caso && !cv });
  if (v || h.repaso) out.push({ k: 'repaso', a: 'ir:repaso', t: 'Repasar', d: v ? `${Math.min(v, 15)} ${v === 1 ? 'frase que toca' : 'frases que tocan'} hoy` : 'Al día', ok: !v });
  out.push({ k: 'afinar', a: 'ir:afinar', t: 'Afinar el francés', d: 'Ocho errores que delatan al hispanohablante', ok: h.afinar });
  const si = rota(mio(SITS), S.sit, n2); out.push({ k: 'sit', a: 'ir:sit:' + si.id, t: 'Una conversación', d: si.es, ok: h.sit });
  out.push({ k: 'exa', a: 'ir:quiz', t: rol() === 'pab' ? 'Lenguaje del trabajo' : 'Lenguaje de enfermería', d: 'Diez preguntas cortas', ok: h.exa });
  const ta = rota(mio(TACHES), S.tar, n2), so = rota(SONS, S.son, () => true), par = Math.floor(Date.now() / 864e5) % 2;
  if ((par && !h.son) || h.tar) out.push({ k: 'tar', a: 'ir:tarea:' + ta.id, t: 'Escribir', d: ta.t, ok: h.tar }); else out.push({ k: 'son', a: 'ir:son:' + so.id, t: 'Un sonido', d: `${so.t}: ${so.es.toLowerCase()}`, ok: h.son });
  out.forEach(x => { if (x.ok && x.k !== 'repaso') x.d = 'Hecho hoy. Toca para otro.'; });
  return out;
}
const txtFecha = dp => dp === null ? 'Ponla cuando te citen' : dp > 1 ? `Faltan ${dp} días` : dp === 1 ? 'Falta 1 día' : dp === 0 ? 'Es hoy. Bonne chance!' : 'Ya pasó';
const simVivo = () => { try { const x = JSON.parse(localStorage.getItem(CURSO.id + '-sim')); return x && x.p && x.p.length ? x : null; } catch (e) { return null; } };
const simGuarda = x => { try { if (x) localStorage.setItem(CURSO.id + '-sim', JSON.stringify(x)); else localStorage.removeItem(CURSO.id + '-sim'); } catch (e) { } };
const faltan = x => Math.max(0, Math.ceil((x.ini + EXAMEN.min * 60e3 - Date.now()) / 1000)), mmss = s => Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2);
const diasPara = () => { if (!S.meta || !S.meta.d) return null; const p = S.meta.d.split('-'), h = new Date(); return Math.round((new Date(+p[0], p[1] - 1, +p[2]) - new Date(h.getFullYear(), h.getMonth(), h.getDate())) / 864e5); };
const vistas = {
  // Primera vez: una pregunta, un toque. Después queda en «Más».
  rol() {
    const pri = !S.rol, SUB = { aux: 'Examen de la Office (OQLF)', pab: 'Prueba Ev@lang y entrevista de trabajo', inf: 'Examen de la Office (OQLF)', nose: 'Practicas de todo hasta que lo sepas' };
    const nom = `<label class="lab" for="nom">Tu nombre (opcional)</label><input class="txt" id="nom" maxlength="24" autocomplete="given-name" autocapitalize="words" value="${esc((S.nom && S.nom.v) || '')}">`;
    const ios = pri && ES_IOS && !navigator.standalone ? `<div class="aviso"><b>Primero, instálala:</b> toca Compartir en Safari y elige «Agregar a inicio». Después ábrela desde su ícono: ahí se guarda tu avance.</div>` : '';
    const l = `<ul class="cargos">${CARGOS.map(c => `<li><button data-a="rol:${c.id}" aria-pressed="${rol() === c.id}"><span><b>${c.t}</b>${c.fr ? `<i lang="${CURSO.lang}">${c.fr}</i>` : ''}<small>${SUB[c.id]}</small></span>${rol() === c.id ? ic('check') : ic('chevron-right')}</button></li>`).join('')}</ul><p class="ent cambio">${pri ? 'Lo puedes cambiar cuando quieras, en «Más».' : 'Tu avance se queda igual.'}</p>`;
    return pri ? tapa('¿Para qué cargo te preparas?', 'Así practicas lo que te van a pedir.') + `<div class="cont">${ios}${nom}${l}</div>` : `<div class="cont">${barra('ir:mas', 'Tu nombre y cargo')}<h1>¿Para qué cargo te preparas?</h1>${nom}${l}</div>`;
  },
  // Portada: una sola cosa que hacer. Todo lo demás está en «Más».
  hoy() {
    const h = hoy().hecho, st = Voz.estado(), dp = diasPara(), pos = S.pos && S.pos.v && SITS.find(x => x.id === S.pos.id);
    return `<section class="heroe"><div><p class="nom">${LOGO}${CURSO.nombre}</p><h1 lang="${CURSO.lang}">${S.nom && S.nom.v ? esc(CURSO.saludo.replace('!', ', ' + S.nom.v + '!')) : CURSO.saludo}</h1>${dp > 0 ? `<p>${dp === 1 ? 'Falta 1 día' : `Faltan ${dp} días`} para tu examen.</p>` : ''}</div><div class="lana" role="img" aria-label="Ceinture fléchée, cinturón tejido de Quebec"></div><svg class="banco" viewBox="0 0 1200 90" preserveAspectRatio="none" aria-hidden="true"><path class="b2" d="M0 46C150 10 300 18 470 40S800 74 960 44 1130 20 1200 30V90H0Z"/><path d="M0 62C180 36 330 40 520 60S860 84 1010 62 1150 44 1200 50V92H0Z"/></svg></section>
    <div class="cont ya">${btn('ir:rap', `<span lang="${CURSO.lang}">${h.rap ? 'Encore!' : 'On y va!'}</span><small>${h.rap ? 'Otra lección corta' : 'Lección corta, solo tocar'}</small>`, 'rojo ancho grande')}
    ${pos ? btn('retomar', `Terminar la conversación<small>${pos.es}</small>`, 'claro ancho') : ''}
    ${ES_PC && Sync.estado === 'red' ? '<p class="aviso">La carpeta de respaldo no responde. Tu avance sigue guardado en esta ventana. Cierra Parlure y ábrela desde su ícono.</p>' : ''}
    ${st !== 'bien' ? `<button class="aviso tocable" data-a="ir:ayuda">${CURSO.avisoVoz[st]}</button>` : ''}
    ${guardaOk ? '' : '<p class="aviso">Este navegador no está guardando tu avance. Sal del modo privado.</p>'}</div>`;
  },
  mas() {
    return tapa('Más', 'Para cuando tengas más tiempo.') + `<div class="cont"><h2>Hoy te conviene</h2><ol class="plan">${plan().map(x => `<li><button data-a="${x.a}" class="${x.ok ? 'ok' : ''}">${recorte(x.a, !!x.ok)}<span><b>${x.t}</b><small>${x.d}</small></span>${ic('chevron-right')}</button></li>`).join('')}</ol>
    <h2>Todo el curso</h2><ul class="lista">${fila('ir:sits', 'Hablar', 'Conversaciones y sonidos')}${fila('ir:escribir', 'Escribir', 'Correcciones, dictado y textos')}${fila('ir:mots', 'Palabras', 'Del hospital y de la calle')}${fila('ir:regs', 'Tres formas de decirlo', 'Entre amigos, normal y por escrito')}${fila('ir:ciudad', 'Ciudadanía', 'El otro examen, por si lo necesitas')}</ul>
    <h2>Tú</h2><ul class="lista">${fila('ir:rol', 'Tu nombre y cargo', cargo() ? cargo().t : 'Elegir')}${fila('ir:avance', 'Tu avance', 'Lo que ya puedes hacer, copias y créditos')}${fila('ir:sync', 'Mis aparatos', 'Llevar tu avance a otro aparato')}${fila('ir:ayuda', 'Voz y teclado', 'Dejar a punto este aparato')}${fila('ir:fuentes', 'Qué tan seguro es esto', 'Qué se revisó y qué falta')}</ul>${SELLO}</div>`;
  },
  // ─── lección rápida: tocar y seguir ───
  rap() {
    if (!X.q) { X.q = armarRapida({ elegir, FAUTES: mio(FAUTES), PREGS: mat().PREGS, SITS: mio(SITS), SONS, MOTS, APARTE, PRO: mat() }, S, { voz: Voz.estado() !== 'nada' }); X.k = 0; X.bien = 0; X.tot = X.q.length; }
    const e = X.q[X.k], de = X.q.length, res = X.el !== undefined, bien = res && X.el === 1; if (!X.fr) X.fr = CURSO.animo[Math.floor(Math.random() * CURSO.animo.length)];
    let h = `</div><div class="cab cab-r"><div><button class="vol" data-a="ir:hoy" aria-label="Salir de la lección">${ic('x')}</button>${Dis.tinta(X.fr, Math.min(X.k + (res && bien ? 1 : 0), de), de)}</div></div><div class="cont">`;
    if (!e) return `<div class="cont">${h}${fin(X.bien === X.tot ? 'Sans faute!' : 'Bien joué!', `<p class="lema" lang="${CURSO.lang}">«&nbsp;${X.fr}&nbsp;»</p><p>${X.bien} de ${X.tot} a la primera.</p>`)}${pie(btn('ir:hoy', 'Listo', 'claro') + btn('ir:rap', 'Otra', 'rojo'))}</div>`;
    const alt = l => `<div class="ops rap ${e.k === 'cual' || e.k === 'exa' ? '' : 'pap'}">${e.ops.map((x, j) => `<button lang="${l || CURSO.lang}" data-a="rapop:${j}" class="${!res ? '' : x === e.ok ? 'ok' : X.j === j ? 'mal' : ''}" ${res ? 'disabled' : ''}><span>${esc(x)}</span>${bien && x === e.ok ? HOJA : ''}</button>`).join('')}</div>`;
    if (e.k === 'cual') h += `<h1>¿Cuál escribirías?</h1>${alt()}`;
    if (e.k === 'exa') h += `<h1 class="preg" lang="${CURSO.lang}">${esc(e.t)}</h1>${alt()}`;
    if (e.k === 'mot') h += `<p class="ent">¿Qué es?</p><h1 class="frase" lang="${CURSO.lang}">${esc(e.t)}</h1>${alt('es')}`;
    if (e.k === 'resp') h += `<h1>¿Qué respondes?</h1><div class="chat"><div class="o"><button class="globo" data-di="${esc(e.t)}" data-voz="1">${ic('volume-2')} <span lang="${CURSO.lang}">${esc(e.t)}</span></button></div></div>${alt()}`;
    if (e.k === 'oye') h += `<h1>¿Cuál oyes?</h1><div class="disco"><button class="b azul" data-di="${esc(e.suena)}">${ic('volume-2')}<span>Otra vez</span></button></div>${alt().replace('class="ops rap pap"', 'class="ops rap pap dosc"')}`;
    if (e.k === 'orden') { const u = X.u || []; h += `<h1>${esc(e.t)}</h1><div class="linea" lang="${CURSO.lang}">${u.map((f, j) => `<button data-a="rapsaca:${j}" ${res ? 'disabled' : ''}>${esc(e.fi[f])}</button>`).join('')}</div><div class="fichas" lang="${CURSO.lang}">${e.fi.map((w, j) => `<button data-a="rapfi:${j}" ${u.indexOf(j) >= 0 || res ? 'disabled' : ''}>${esc(w)}</button>`).join('')}</div>${res ? `<p class="modelo" lang="${CURSO.lang}">${esc(e.fr)}</p>${bien ? '' : '<p class="ent">Puede haber otro orden correcto. Este es el más natural.</p>'}` : ''}`; }
    if (e.k === 'dilo') h += `<div class="di ${X.oye ? 'suena' : ''}">${VOZHOJA}<p class="ent">Dilo en voz alta</p></div><h1 class="frase" lang="${CURSO.lang}">${esc(e.t)}</h1><p class="ent">${esc(e.es)}</p><div class="fila">${oir(e.t, 'Escuchar')}</div>${X.oyo ? `<p class="ent" role="status">Entendí: <b lang="${CURSO.lang}">${esc(X.oyo)}</b></p>` : ''}`;
    if ((e.k === 'oye' || e.k === 'dilo') && !res) h += `<button class="lnk" data-a="rapmudo:${e.k}">${e.k === 'oye' ? 'Ahora no puedo oír' : 'Ahora no puedo hablar'}</button>`;
    if (res && !bien && e.exp && e.k !== 'orden') h += `<p class="nota" role="status">${ic('lightbulb')}<span ${e.k === 'exa' || e.k === 'oye' || e.k === 'mot' ? `lang="${CURSO.lang}"` : ''}>${esc(e.exp)}</span></p>`;
    if (res && !bien) h += pie(btn('rapsig', 'Seguir', 'azul ancho'));
    else if (e.k === 'dilo' && !res) h += pie(Oido.hay ? btn('rapdilo', X.oye ? 'Te escucho…' : ic('mic') + `<span>${X.oyo ? 'Otra vez' : 'Decirlo'}</span>`, 'rojo', X.oye ? 'disabled' : '') + (X.oyo || X.err ? btn('rapya', 'Seguir', 'azul') : '') : btn('rapya', 'Ya lo dije', 'azul ancho'));
    if (bien) h += Dis.eco(CURSO.exacto[X.k % CURSO.exacto.length]);
    return `<div class="cont">${h}</div>`;
  },
  sits() {
    const li = n => `<ul class="lista">${mio(SITS).filter(s => s.niv === n).map(s => fila('ir:sit:' + s.id, s.t, s.es, confirmada(s) ? ic('check') : S.sit[s.id] ? S.sit[s.id].pct + '%' : '', 1)).join('')}</ul>`;
    return tapa('Hablar', 'Primero escuchas, después respondes tú.') + `<div class="cont"><h2>Con matices</h2>${li(2)}<h2>Pronunciación</h2><ul class="lista">${fila('ir:sons', 'Sonidos', 'Los que más cuestan viniendo del español de Chile')}${fila('ir:oral', 'Preguntas en voz alta', 'Tu vida en Canadá y temas de la guía')}</ul><h2>Para calentar</h2>${li(1)}${SELLO}</div>`;
  },
  sit() {
    const s = SITS.find(x => x.id === V.id), ps = s.l.filter(x => x.q === 's'), pasos = ['Escucha', 'Entiende', 'Repite', 'Tu turno', 'Listo'];
    let h = barra('ir:sits', pasos[V.paso], V.paso + 1, 5);
    if (V.paso === 0) {
      h += `<h1 lang="${CURSO.lang}">${s.t}</h1><p class="ent">Escucha sin leer. No importa si se te escapan palabras: busca la idea.</p>${s.aviso ? `<p class="aviso">${s.aviso}</p>` : ''}
      <div class="disco">${btn('conv', ic(X.son ? 'stop' : 'play') + `<span>${X.son ? 'Parar' : 'Escuchar la conversación'}</span>`, 'azul')}<div class="puntos">${s.l.map((l, i) => `<i class="${l.q} ${X.son && X.i === i ? 'on' : ''}"></i>`).join('')}</div></div>
      <h2>${s.preg[0]}</h2><div class="ops">${(X.ops || (X.ops = R.shuffle(s.preg[1]))).map((o, i) => `<button data-a="preg:${i}" class="${X.el === undefined ? '' : o === s.preg[1][0] ? 'ok' : X.el === i ? 'mal' : ''}" ${X.el !== undefined ? 'disabled' : ''}>${o}</button>`).join('')}</div>`;
      if (X.el !== undefined) h += `<p class="ent" role="status">${X.ops[X.el] === s.preg[1][0] ? '¡Eso! Captaste lo importante.' : 'Casi. Lo vas a ver en el texto ahora.'}</p>` + pie(btn('paso', 'Ver el texto', 'azul ancho'));
      else h += pie(btn('paso', 'Prefiero ver el texto', 'claro ancho'));
    } else if (V.paso === 1) {
      h += `<h1>Ahora con texto</h1><p class="ent">Toca una frase para oírla. ${X.es ? '' : 'Trata de entender antes de ver el español.'}</p><button class="lnk" data-a="es">${X.es ? 'Ocultar' : 'Mostrar'} el español</button>
      <div class="chat">${s.l.map(l => `<div class="${l.q}"><button class="globo" data-di="${esc(l.fr)}" data-voz="${l.q === 's' ? 0 : 1}"><span lang="${CURSO.lang}">${esc(l.fr)}</span>${X.es ? `<small>${esc(l.es)}</small>` : ''}</button>${nota(l.n)}</div>`).join('')}</div>` + pie(btn('paso', 'Practicar mis frases', 'azul ancho'));
    } else if (V.paso === 2) {
      const i = X.k || 0, l = ps[i];
      h += `<h1 class="frase" lang="${CURSO.lang}">${esc(l.fr)}</h1><p class="ent">${esc(l.es)}</p><div class="fila">${oir(l.fr, 'Normal')}${oir(l.fr, 'Lento', 1)}</div><p class="ent">Escucha, y repite copiando la melodía completa, no palabra por palabra.</p>${hablar(l.fr)}`
        + pie(`<span class="cuenta">${i + 1} de ${ps.length}</span>` + btn('sigrep', i + 1 < ps.length ? 'Siguiente frase' : 'Mi turno de hablar', 'azul'));
    } else if (V.paso === 3) {
      const i = X.k || 0, l = ps[i], ant = s.l[s.l.indexOf(l) - 1];
      h += `<h1>Te toca responder</h1><div class="chat">${ant ? `<div class="o"><button class="globo" data-di="${esc(ant.fr)}" data-voz="1">${ic('volume-2')} <span lang="${CURSO.lang}">${X.ver || X.r ? esc(ant.fr) : 'Toca para oír lo que te dicen'}</span></button>${X.ver || X.r ? '' : '<button class="lnk" data-a="ver">Leer la frase</button>'}</div>` : ''}</div>
      <p class="pista">${esc(l.p)}</p>`;
      if (!X.r) h += `<p class="ent">Dilo en voz alta primero. Después escríbelo, o díctalo con el micrófono del teclado en francés.</p>${campo('Tu respuesta en francés')}` + pie(btn('nose', 'No me sale', 'claro') + btn('revisar', 'Revisar', 'azul'));
      else h += resultado(l) + pie(btn('sigturno', i + 1 < ps.length ? 'Seguir' : 'Terminar', 'azul ancho'));
    } else {
      const r = S.sit[s.id];
      h += `<div class="fin">${LOGO}<h1 lang="${CURSO.lang}">Bien joué!</h1><p>${confirmada(s) ? esc(s.puedo) : r.pct >= 80 ? 'Hoy te salió. Queda confirmada cuando la recuerdes otro día, sin ayuda.' : `Vas en ${r.pct}%. Con 80% queda como practicada.`}</p><p class="ent">Guardé tus ${ps.length} frases. Vuelven en tu repaso desde mañana.</p></div>` + pie(btn('ir:hoy', 'Volver a hoy', 'azul ancho'));
    }
    if (V.paso > 0 && V.paso < 4) h += '<button class="lnk" data-a="denuevo">Empezar esta conversación de nuevo</button>';
    return `<div class="cont">${h}</div>`;
  },
  sons() {
    return `<div class="cont">${barra('ir:sits', 'Sonidos')}<h1>Sonidos</h1><p class="ent">Los que más cuestan viniendo del español de Chile. Primero el oído, después la boca.</p><ul class="lista">${SONS.map(s => `<li><button data-a="ir:son:${s.id}"><span><b lang="${CURSO.lang}">${s.t}</b><small>${s.es}</small></span>${S.son[s.id] ? `<em>${S.son[s.id].pct}%</em>` : ''}${ic('chevron-right')}</button></li>`).join('')}</ul></div>`;
  },
  son() {
    const s = SONS.find(x => x.id === V.id); let h = barra('ir:sons', ['Cómo se hace', '¿Cuál oyes?', 'Dilo tú'][V.paso], V.paso + 1, 3);
    if (V.paso === 0) {
      h += `<h1>${s.es}</h1><ol class="como">${s.como.map(c => `<li>${esc(c)}</li>`).join('')}</ol>`
        + (s.regla ? `<h2>Escucha</h2><div class="fila">${s.si.slice(0, 5).map(w => oir(w, w)).join('')}</div><p class="aviso">La voz del teléfono no siempre hace este sonido. Fíjate también en cómo hablan tus vecinos.</p>` : `<h2>Compara</h2><div class="pares">${s.pares.map(p => `<div>${oir(p[0], p[0])}${oir(p[1], p[1])}</div>`).join('')}</div>`)
        + pie(btn('paso', s.regla ? 'Practicar la regla' : 'Probar mi oído', 'azul ancho'));
    } else if (V.paso === 1) {
      if (!X.q) X.q = s.regla ? R.shuffle(s.si.concat(s.no)).slice(0, 10).map(w => ({ w, ops: ['Sí cambia', 'No cambia'], ok: s.si.indexOf(w) >= 0 ? 0 : 1 })) : R.shuffle(s.pares.concat(s.pares)).map(p => { const k = Math.random() < .5 ? 0 : 1; return { w: p[k], ops: p, ok: k }; });
      const i = X.k || 0, q = X.q[i];
      h += s.regla ? `<h1 class="frase" lang="${CURSO.lang}">${q.w}</h1><p class="ent">¿La «t» o la «d» suena «ts» o «dz» en Quebec?</p>` : `<h1>¿Cuál oyes?</h1><div class="disco"><button class="b azul" data-di="${esc(q.w)}" data-voz="${i % 2}">${ic('volume-2')}<span>Escuchar</span></button></div>`;
      h += `<div class="ops dosc">${q.ops.map((o, j) => `<button lang="${s.regla ? 'es' : 'fr'}" data-a="oidoq:${j}" class="${X.el === undefined ? '' : j === q.ok ? 'ok' : j === X.el ? 'mal' : ''}" ${X.el !== undefined ? 'disabled' : ''}>${o}</button>`).join('')}</div>`;
      h += X.el !== undefined ? `<p class="ent" role="status">${X.el === q.ok ? '¡Bien!' : s.regla ? 'No. Mira la vocal que viene justo después.' : 'Era la otra. Escúchalas seguidas:'}</p>${s.regla || X.el === q.ok ? '' : `<div class="fila">${q.ops.map(o => oir(o, o)).join('')}</div>`}` + pie(`<span class="cuenta">${i + 1} de ${X.q.length}</span>` + btn('sigoido', 'Seguir', 'azul')) : `<p class="cuenta">${i + 1} de ${X.q.length}</p>`;
    } else h += `${X.pct === undefined ? '' : `<p class="ent">Acertaste ${X.pct}%. ${X.pct >= 80 ? 'Hoy lo distinguiste.' : 'Vale la pena repetirlo mañana.'}</p>`}<h1 class="frase" lang="${CURSO.lang}">${esc(s.fr)}</h1><p class="ent">${esc(s.fes)}</p><div class="fila">${oir(s.fr, 'Normal')}${oir(s.fr, 'Lento', 1)}</div>${hablar(s.fr)}` + pie(btn('finson', 'Terminar', 'azul ancho'));
    return `<div class="cont">${h}</div>`;
  },
  escribir() {
    const li = n => mio(TACHES).filter(t => t.niv === n).map(t => fila('ir:tarea:' + t.id, t.t, `${t.pasos.length} partes, desde ${t.min} palabras`, S.tar[t.id] && S.tar[t.id].ok ? ic('check') : '')).join('');
    const cs = Object.keys(CATS).map(c => { const l = mio(FAUTES).filter(f => f.cat === c), v = l.filter(f => S.fin[f.id]), m = v.filter(f => S.fin[f.id].n === 0); return { c, v: v.length, m: m.length }; }).filter(x => x.m).sort((x, y) => y.m - x.m);
    return tapa('Escribir', 'Corregir lo que se pega del español, y escribir de verdad.') + `<div class="cont">${btn('ir:afinar', 'Afinar: ocho frases', 'rojo ancho', 'style="margin-top:20px"')}${cs.length ? `<p class="ent" style="margin-top:20px">Lo que más te cuesta por ahora: ${cs.slice(0, 2).map(x => CATS[x.c].toLowerCase()).join(' y ')}. Vuelve primero.</p>` : ''}
    <h2>Textos con peso</h2><ul class="lista">${li(2)}</ul><h2>Más cortos</h2><ul class="lista">${fila('ir:dictado', 'Dictado', 'Cinco frases de tus conversaciones')}${li(1)}</ul>${SELLO}</div>`;
  },
  afinar() {
    if (!X.q) X.q = elegir(mio(FAUTES), S.fin, 8);
    const i = X.k || 0, f = X.q[i]; let h = barra('ir:escribir', 'Afinar', Math.min(i + 1, X.q.length), X.q.length);
    if (!f) return `<div class="cont">${h}${fin(`${X.bien || 0} de ${X.q.length}`, `<p>${(X.bien || 0) === X.q.length ? 'Ni una se te escapó.' : 'Las que fallaste vuelven en tu repaso.'}</p>`)}${pie(btn('ir:hoy', 'Volver a hoy', 'azul ancho'))}</div>`;
    if (X.txt === undefined) X.txt = f.mal;
    h += `<h1>Corrige esta frase</h1><p class="pista" lang="${CURSO.lang}">${esc(f.mal)}</p>`;
    if (!X.r) h += `${X.pis ? `<p class="nota">${ic('lightbulb')}<span>Fíjate en: ${CATS[f.cat].toLowerCase()}.</span></p>` : '<button class="lnk" data-a="pista">Dame una pista</button>'}${campo('Corrígela aquí')}` + pie(btn('nofin', 'No lo veo', 'claro') + btn('revfin', 'Revisar', 'azul'));
    else h += `<div role="status"><h2 class="bien">${X.r.pct === 100 ? HOJA : ''}${X.r.pct === 100 ? 'Exacto' : X.r.nada ? 'Así se dice' : 'Todavía no'}</h2>${X.r.nada || X.r.pct === 100 ? '' : verDif(X.r) + LEY}<p class="modelo" lang="${CURSO.lang}">${esc(X.r.modelo)}</p>${oir(X.r.modelo, 'Escuchar y repetir')}<p class="nota">${ic('lightbulb')}<span><b>${CATS[f.cat]}.</b> ${esc(f.exp)}</span></p>${X.r.nada || X.r.pct === 100 ? '' : '<p class="ent">Puede haber otras correcciones válidas que la app no conoce.</p>'}</div>` + pie(btn('sigfin', 'Seguir', 'azul ancho'));
    return `<div class="cont">${h}</div>`;
  },
  // ─── ciudadanía ───
  ciudad() {
    const sims = Object.keys(S.sims).sort(), ult3 = sims.slice(-3).reverse(), sab = PREGS.filter(sabe).length, viv = simVivo(), dp = diasPara();
    return tapa('Ciudadanía', 'Por si más adelante la pides.') + `<div class="cont"><div class="dato"><div><b>${EXAMEN.n}</b>preguntas</div><div><b>${EXAMEN.min}</b>minutos, sin pausa</div><div><b>${EXAMEN.pasa}</b>buenas para aprobar</div></div>
    ${viv && faltan(viv) ? btn('ir:simul', `Volver al simulacro<small>El tiempo sigue corriendo</small>`, 'rojo ancho') : btn('empezar', 'Empezar un simulacro', 'rojo ancho')}
    ${ult3.length ? `<h2>Tus últimos simulacros</h2><ul class="puedo">${ult3.map(t => { const x = S.sims[t]; return `<li class="${x.ok >= EXAMEN.pasa ? 'ok' : ''}"><i>${x.ok >= EXAMEN.pasa ? ic('check') : ''}</i><span><b>${x.ok} de ${x.de}</b><small>${new Date(+t).toLocaleDateString('es-CL', { day: 'numeric', month: 'long' })}, en ${Math.max(1, Math.round(x.seg / 60))} min</small></span></li>`; }).join('')}</ul>` : ''}
    <h2>Estudiar por tema</h2><p class="ent">Dominas ${sab} de ${PREGS.length}. Una pregunta cuenta cuando la aciertas en dos días distintos.</p><ul class="lista temas">${TEMAS.map(t => { const l = listas(t.id), n = l.filter(sabe).length; return `<li><button data-a="ir:quiz:${t.id}"><span><b lang="${CURSO.lang}">${t.t}</b><i class="av"><b style="width:${Math.round(100 * n / l.length)}%"></b></i></span><em style="margin-left:16px">${n}/${l.length}</em>${ic('chevron-right')}</button></li>`; }).join('')}</ul>
    <h2>Lo que conviene saber</h2><ul class="lista">${fila('ir:infoexa', 'Cómo es el examen de verdad', 'Requisitos, intentos y qué equipo usar')}${fila('ir:oral', 'Preguntas en voz alta', 'Por si te citan a una entrevista')}</ul>${SELLO}</div>`;
  },
  quiz() {
    const ciu = V.id && TEMAS.some(t => t.id === V.id), sale = ciu ? 'ir:ciudad' : 'ir:examen';
    if (!X.q) { X.q = elegir(listas(V.id), S.exa, 10); X.o = X.q.map(p => p.ops.length === 2 ? p.ops.slice().sort().reverse() : R.shuffle(p.ops)); }
    const i = X.k || 0, p = X.q[i]; let h = barra(sale, V.id ? TEMAS.concat(SOINS_T, PTEMAS).find(t => t.id === V.id).t : 'Tu trabajo', Math.min(i + 1, X.q.length), X.q.length);
    if (!p) return `<div class="cont">${h}${fin(`${X.bien || 0} de ${X.q.length}`, `<p>${(X.bien || 0) >= X.q.length * .75 ? 'Muy bien. Las que fallaste vuelven primero.' : 'Las que fallaste vuelven primero.'}</p>`)}${pie(btn(sale, 'Otros temas', 'claro') + btn('ir:quiz' + (V.id ? ':' + V.id : ''), 'Diez más', 'azul'))}</div>`;
    h += `<h1 class="preg" lang="${CURSO.lang}">${esc(p.q)}</h1><div class="fila">${oir(p.q, 'Escuchar')}</div>${ops(X.o[i], p.ok, X.el, 'resp')}`;
    if (X.el !== undefined) h += `<p class="nota" role="status">${ic('lightbulb')}<span lang="${CURSO.lang}">${esc(p.exp)}</span></p>` + pie(btn('sigquiz', 'Seguir', 'azul ancho'));
    return `<div class="cont">${h}</div>`;
  },
  simul() {
    const x = simVivo(); if (!x) return vistas.ciudad(); const i = x.i || 0, q = x.p[i], p = PREGS.find(y => y.id === q.id), n = x.p.filter(y => y.r !== undefined).length;
    return `<div class="cont">${barra('ir:ciudad', `<b class="reloj" id="reloj">${mmss(faltan(x))}</b>`, i + 1, x.p.length)}<h1 class="preg" lang="${CURSO.lang}">${esc(p.q)}</h1><div class="ops">${q.ops.map((o, j) => `<button lang="${CURSO.lang}" data-a="simr:${j}" aria-pressed="${q.r === j}" class="${q.r === j ? 'sel' : ''}"><span>${esc(o)}</span></button>`).join('')}</div>
    <div class="mapa">${x.p.map((y, j) => `<button data-a="simi:${j}" class="${y.r !== undefined ? 'r' : ''} ${j === i ? 'on' : ''}" aria-label="Pregunta ${j + 1}${y.r !== undefined ? ', respondida' : ''}">${j + 1}</button>`).join('')}</div>${X.conf ? `<p class="aviso" role="status">Te faltan ${x.p.length - n} por responder. Las vacías cuentan como malas.</p>` : ''}
    ${pie(i + 1 < x.p.length ? btn('entregar', X.conf ? 'Entregar igual' : 'Entregar', 'claro') + btn('simi:' + (i + 1), 'Siguiente', 'azul') : btn('entregar', X.conf ? 'Entregar igual' : 'Entregar', 'rojo ancho'))}</div>`;
  },
  simfin() {
    const x = X.x; if (!x) return vistas.ciudad(); const ok = X.ok, mal = x.p.map(q => ({ q, p: PREGS.find(y => y.id === q.id) })).filter(y => y.q.ops[y.q.r] !== y.p.ok), pasa = ok >= EXAMEN.pasa;
    return `<div class="cont">${barra('ir:ciudad', 'Resultado')}<div class="fin">${LOGO}<p class="nota-g">${ok}<small> de ${x.p.length}</small></p><h1>${pasa ? 'Pasaste este ensayo' : 'Todavía no'}</h1><p>${pasa ? 'Son preguntas nuestras, no las oficiales. Para el examen, estudia también la guía completa.' : `Se aprueba con ${EXAMEN.pasa}. Te ${EXAMEN.pasa - ok === 1 ? 'faltó 1' : `faltaron ${EXAMEN.pasa - ok}`}.`}${X.tarde ? ' Se acabó el tiempo.' : ''}</p></div>
    ${mal.length ? `<h2>Para repasar</h2><ul class="errs">${mal.map(y => `<li><p lang="${CURSO.lang}" style="margin:0 0 6px;font-weight:700">${esc(y.p.q)}</p>${y.q.r === undefined ? '' : `<span class="sobra" lang="${CURSO.lang}">${esc(y.q.ops[y.q.r])}</span><br>`}<span lang="${CURSO.lang}" class="ok">${esc(y.p.ok)}</span><small lang="${CURSO.lang}">${esc(y.p.exp)}</small></li>`).join('')}</ul>` : ''}${pie(btn('ir:ciudad', 'Listo', 'azul ancho'))}</div>`;
  },
  infoexa() {
    return `<div class="cont">${barra('ir:ciudad', 'El examen de verdad')}<h1>Cómo es el examen</h1><ul class="como"><li>20 preguntas de alternativas o verdadero y falso, en 45 minutos. No se puede pausar.</li><li>Se aprueba con 15. Tienes tres intentos en 30 días.</li><li>Lo puedes dar en francés o en inglés.</li><li>Se hace en línea, con cámara, en un computador o una tablet con Chrome o Safari. <b>No se puede hacer en el teléfono.</b></li><li>No evalúa tu francés: pregunta historia, derechos, gobierno, símbolos, economía y geografía.</li></ul>
    <h2>El idioma va aparte</h2><p>Piden demostrar que hablas y entiendes francés o inglés a un nivel 4. Escribir y leer no se evalúan para la ciudadanía. A tu nivel, lo que se gana puliendo el francés es seguridad en la entrevista y en la vida diaria.</p>
    <h2>Revísalo tú misma</h2><p class="ent">Esto cambia con las elecciones y los nombramientos. Míralo unos días antes.</p><ul class="ay">${VERIFICAR.map(v => `<li><a href="${v[1]}" target="_blank" rel="noopener">${v[0]}</a></li>`).join('')}</ul>
    <h2>La guía oficial</h2><p>Las preguntas de Parlure las escribimos nosotros a partir de <a href="${EXAMEN.url}" target="_blank" rel="noopener" lang="fr">Découvrir le Canada</a>. No son las del examen. Lee la guía completa: es gratis, tiene audio, y todo lo que preguntan sale de ahí.</p><p class="ent">Datos de canada.ca, revisados en diciembre de 2026. Confirma en tu carta de citación.</p></div>`;
  },
  oral() {
    const i = X.k || 0, e = ENTREVUE[i]; let h = barra('ir:ciudad', 'En voz alta', Math.min(i + 1, ENTREVUE.length), ENTREVUE.length);
    if (!e) return `<div class="cont">${h}${fin('Listo', '<p>Repítelo otro día con tus propias respuestas.</p>')}${pie(btn('ir:hoy', 'Volver a hoy', 'azul ancho'))}</div>`;
    h += `<h1>Escucha y responde</h1><div class="disco"><button class="b azul" data-di="${esc(e[0])}" data-voz="1">${ic('volume-2')}<span>Oír la pregunta</span></button></div>${X.ver ? `<p class="pista" lang="${CURSO.lang}">${esc(e[0])}</p>` : '<button class="lnk" data-a="verp">Leer la pregunta</button>'}${hablar(e[1], 1)}
    ${X.mod ? `<h2>Una respuesta posible</h2><p class="modelo" lang="${CURSO.lang}">${esc(e[1])}</p><p class="ent">Es un ejemplo. Dilo con tu historia real: en una entrevista vale la verdad, no la frase bonita.</p>` : '<button class="lnk" data-a="modo">Ver una respuesta posible</button>'}` + pie(btn('sigoral', 'Seguir', 'azul ancho'));
    return `<div class="cont">${h}</div>`;
  },
  // ─── aparatos ───
  sync() {
    const c = Sync.c, cuando = t => { const m = Math.round((Date.now() - t) / 60e3); return m < 1 ? 'recién' : m < 60 ? `hace ${m} min` : new Date(t).toLocaleString('es-CL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); };
    let h = barra('ir:mas', 'Mis aparatos');
    if (ES_PC) { const f = X.i; h += `<h1>Conectar un teléfono o tablet</h1>` + (!f ? '<p class="ent">Buscando la carpeta de este PC…</p>' : f.err ? '<p class="aviso">La carpeta de respaldo no responde. Cierra Parlure y ábrela desde su ícono.</p>' : (f.codigo ? `<p>En el Android, abre Parlure, entra a Más, Mis aparatos, y escribe este código:</p><p class="codigo">${f.codigo}</p><p class="ent">Vence en ${mmss(f.queda)}. Dirección de este PC: ${f.ips[0] || 'sin red'}</p>` : `<p>Se hace una sola vez. Después se sincronizan solos cuando están en la misma Wi-Fi y Parlure está abierta en el PC.</p>${btn('codigo', 'Mostrar un código', 'azul')}`)
        + (f.aparatos.length ? `<h2>Conectados</h2><ul class="lista">${f.aparatos.map(a => `<li><button data-a="olvidar:${a.id}"><span><b>${esc(a.n)}</b><small>Última vez: ${cuando(a.t)}</small></span><em class="lnk">Quitar</em></button></li>`).join('')}</ul>` : '') + `<h2>Dónde está tu avance</h2><p class="ent" style="overflow-wrap:anywhere">${esc(f.carpeta)}<br>Con una copia por día durante 30 días.</p>`); }
    else if (Nat) h += c.llave ? `<h1>Conectado a ${esc(c.pc || 'tu PC')}</h1><p>${c.t ? `Última sincronización: ${cuando(c.t)}.` : 'Todavía no se sincroniza.'}</p>${Sync.estado ? `<p class="aviso">${Sync.MOTIVO[Sync.estado]}</p>` : ''}${btn('sincro', ic('refresh') + `<span>${X.yendo ? 'Sincronizando…' : 'Sincronizar ahora'}</span>`, 'azul', X.yendo ? 'disabled' : '')}<p class="ent" style="margin-top:24px">También se sincroniza sola al abrir la app. Si no hay PC cerca, sigue estudiando: nada se pierde.</p><button class="lnk" data-a="desconectar">Desconectar este aparato</button>`
      : `<h1>Conectar con tu PC</h1><ol class="como"><li>En el PC, abre Parlure, Más, Mis aparatos.</li><li>Toca Mostrar un código.</li><li>Escríbelo aquí. Los dos en la misma Wi-Fi.</li></ol><label class="lab" for="cod">Código de 4 cifras</label><input class="txt" id="cod" inputmode="numeric" maxlength="4" autocomplete="off" value="${esc(X.cod || '')}">${X.dir ? `<label class="lab" for="dir">Dirección del PC</label><input class="txt" id="dir" inputmode="decimal" placeholder="192.168.1.20" value="${esc(X.host || '')}">` : ''}${X.men ? `<p class="aviso" role="status">${X.men}</p>` : ''}` + pie(btn('conectar', X.yendo ? 'Buscando tu PC…' : 'Conectar', 'azul ancho', X.yendo ? 'disabled' : ''));
    else h += `<h1>Llevar tu avance</h1><p>En ${ES_IOS ? 'el iPhone' : 'este navegador'} la sincronización automática todavía no está. Mientras tanto, pásalo con una copia: se combina con lo que ya haya, sin borrar nada.</p><div class="dos">${btn('copia', 'Guardar copia', 'claro')}<label class="b claro" for="arch">Cargar copia</label></div><input type="file" id="arch" accept=".json,application/json" class="oculto">`;
    return `<div class="cont">${h}</div>`;
  },
  dictado() {
    if (!X.q) { const hechas = mio(SITS).filter(s => S.sit[s.id]); X.q = R.shuffle([].concat.apply([], (hechas.length ? hechas : mio(SITS).filter(n2).slice(0, 2)).map(s => s.l))).slice(0, 5); X.sum = 0; }
    const i = X.k || 0, l = X.q[i]; let h = barra('ir:escribir', 'Dictado', Math.min(i + 1, 5), 5);
    if (!l) return `<div class="cont">${h}<div class="fin">${LOGO}<h1>${Math.round(X.sum / X.q.length)}% del dictado</h1><p>Lo que más se escapa son las letras que no suenan.</p></div>${pie(btn('ir:escribir', 'Listo', 'azul ancho'))}</div>`;
    h += `<h1>Escribe lo que oyes</h1><div class="fila">${oir(l.fr, 'Normal')}${oir(l.fr, 'Lento', 1)}</div>`;
    h += X.r ? `${verDif(X.r)}${LEY}<p class="modelo" lang="${CURSO.lang}">${esc(l.fr)}</p><p class="ent">${esc(l.es)}</p>` + pie(btn('sigdic', 'Seguir', 'azul ancho')) : campo('Tu frase') + pie(btn('revdic', 'Revisar', 'azul ancho'));
    return `<div class="cont">${h}</div>`;
  },
  tarea() {
    const t = TACHES.find(x => x.id === V.id), g = S.tar[t.id] || {}; if (X.txt === undefined) X.txt = g.txt || '';
    const n = trozos(X.txt).length;
    let h = barra('ir:escribir', 'Escribir') + `<h1>${t.t}</h1><p>${esc(t.cons)}</p>`;
    h += `<details><summary>Frases que ayudan</summary><ul class="ay">${t.frases.map(f => `<li lang="${CURSO.lang}">${esc(f)}</li>`).join('')}</ul></details>
      <label class="lab" for="texto">Tu texto <span id="cont">${n} palabras</span></label><textarea id="texto" lang="${CURSO.region}" rows="9" autocapitalize="sentences" autocorrect="off" spellcheck="true">${esc(X.txt)}</textarea><div class="tildes">${CURSO.tildes.map(c => `<button data-c="${c}" lang="${CURSO.lang}">${c}</button>`).join('')}</div>`;
    if (X.rev) h += `<div id="rev"><h2>${X.rev.length ? 'Para mirar de nuevo' : 'No encontré los errores típicos'}</h2>${X.rev.length ? `<ul class="errs">${X.rev.map(r => `<li><b lang="${CURSO.lang}">${esc(r.cita)}</b>${esc(r.exp)}</li>`).join('')}</ul>` : ''}<p class="ent">Esta revisión busca errores frecuentes de quienes hablamos español. No los detecta todos.</p>
      <h2>¿Está todo?</h2><ul class="chk">${t.pasos.map((p, i) => `<li><label><input type="checkbox" id="c${i}" data-chk="${i}" ${X.chk && X.chk[i] ? 'checked' : ''}> ${p}</label></li>`).join('')}</ul>
      <details ${X.mod ? 'open' : ''}><summary data-a="vermod">Comparar con un ejemplo</summary><p class="modelo" lang="${CURSO.lang}">${esc(t.mod)}</p>${oir(t.mod.replace(/\n+/g, ' '), 'Escuchar')}</details></div>` + pie(btn('revtexto', 'Revisar otra vez', 'claro') + btn('fintarea', 'Terminar', 'azul'));
    else h += pie(btn('revtexto', 'Revisar', 'azul ancho'));
    return `<div class="cont">${h}</div>`;
  },
  repaso() {
    if (!X.q) X.q = vencidas().slice(0, 15);
    const i = X.k || 0, id = X.q[i]; let h = barra('ir:hoy', 'Repaso', Math.min(i + 1, X.q.length), X.q.length);
    if (!id) return `<div class="cont">${h}<div class="fin">${LOGO}<h1>Repaso al día</h1><p>Cada frase vuelve cuando estés por olvidarla.</p></div>${pie(btn('ir:hoy', 'Volver a hoy', 'azul ancho'))}</div>`;
    const c = S.cards[id];
    h += `<h1>${c.es.indexOf('Corrige:') === 0 ? 'Corrígela' : '¿Cómo lo dices?'}</h1><p class="pista">${esc(c.es)}</p>`;
    if (!X.r) h += campo('En francés') + pie(btn('verrep', 'Solo mostrar', 'claro') + btn('revrep', 'Revisar', 'azul'));
    else h += `${X.txt ? verDif(X.r) + LEY : ''}<p class="modelo" lang="${CURSO.lang}">${esc(X.r.modelo || c.fr)}</p>${oir(X.r.modelo || c.fr, 'Escuchar y repetir')}<p class="ent">¿Qué tal salió?</p><div class="notas">${[['No salió', 1], ['Costó', 2], ['Bien', 3], ['Fácil', 4]].map(x => btn('nota:' + x[1], x[0], x[1] === 1 ? 'claro' : 'azul')).join('')}</div>`;
    return `<div class="cont">${h}</div>`;
  },
  mots() {
    return `<div class="cont">${barra('ir:mas', 'Palabras de acá')}<h1>Palabras de acá</h1><p class="ent">Toca la palabra o la frase para oírla. Las de la calle las dice Denis, quebequense, cuando hay internet.</p><h2>En el trabajo</h2>${lm(mat().MOTS)}<h2>En la calle</h2>${lm(MOTS)}</div>`;
    function lm(l) { return `<ul class="mots">${l.map(m => `<li>${oir(m[0])}<span><b lang="${CURSO.lang}">${m[0]}</b><small>${m[1]}</small><button class="lnk" lang="${CURSO.lang}" data-di="${esc(m[2])}">${esc(m[2])}</button></span></li>`).join('')}</ul>`; }
  },
  regs() {
    const i = X.k || 0, r = REGS[i];
    if (!r) { S.reg = 1; hecho('reg'); return `<div class="cont">${barra('ir:hoy', 'Tres formas')}<div class="fin">${LOGO}<h1>Eso es sonar de acá</h1><p>Entender la forma familiar, hablar en la normal y escribir en la cuidada.</p></div>${pie(btn('ir:hoy', 'Volver a hoy', 'azul ancho'))}</div>`; }
    if (!X.ops) X.ops = R.shuffle([r.f, r.e]);
    return `<div class="cont">${barra('ir:hoy', 'Tres formas de decirlo', i + 1, REGS.length)}<p class="pista">${r.es}</p><h1>¿Cuál usarías en un correo formal?</h1><div class="ops">${X.ops.map((o, j) => `<button lang="${CURSO.lang}" data-a="regq:${j}" class="${X.el === undefined ? '' : o === r.e ? 'ok' : X.el === j ? 'mal' : ''}" ${X.el !== undefined ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>
    ${X.el === undefined ? '' : `<dl class="tres"><dt>Entre amigos</dt><dd lang="${CURSO.lang}">${esc(r.f)} ${oir(r.f)}</dd><dt>Con cualquiera</dt><dd lang="${CURSO.lang}">${esc(r.n)} ${oir(r.n)}</dd><dt>Por escrito</dt><dd lang="${CURSO.lang}">${esc(r.e)}</dd></dl>` + pie(btn('sigreg', 'Seguir', 'azul ancho'))}</div>`;
  },
  avance() {
    const ks = Object.keys(S.dias).filter(k => S.dias[k].seg >= 60 || Object.keys(S.dias[k].hecho || {}).length), min = Math.round(Object.keys(S.dias).reduce((a, k) => a + S.dias[k].seg, 0) / 60), pts = s => confirmada(s) ? 2 : practicada(s) ? 1 : 0;
    const d = ks.length, filas = []; for (let i = 0; i < Math.max(1, Math.ceil(d / 10)) && i < 5; i++) filas.push(Math.min(10, d - 10 * (Math.max(0, Math.ceil(d / 10) - 5) + i)));
    const mias = mio(SITS), grupo = n => mias.filter(s => pts(s) === n), li = (l, n) => `<ul class="puedo n${n}">${l.map(s => `<li class="${n === 2 ? 'ok' : n ? 'medio' : ''}"><i>${n === 2 ? ic('check') : ''}</i><span>${esc(s.puedo)}${n === 1 ? `<small>Recordaste ${recuerda(s)[0]} de ${recuerda(s)[1]} frases otro día</small>` : ''}</span></li>`).join('')}</ul>`;
    return tapa('Tu avance', 'Cada día que estudias teje un tramo.', 1) + `<div class="cont"><div class="telar" style="margin-top:0">${filas.map(n => `<div><b style="width:${n * 10}%"></b></div>`).join('')}<p>${d === 0 ? 'El telar está listo. Empieza hoy.' : `${d === 1 ? '1 día tejido' : d + ' días tejidos'}, ${min} minutos en total.`}</p></div>
    <div class="dato"><div><b>${Object.keys(S.cards).length}</b>frases en repaso</div><div><b>${mio(FAUTES).filter(f => S.fin[f.id] && S.fin[f.id].n > 1).length}</b>errores superados en dos días</div><div><b>${mat().PREGS.filter(sabe).length}</b>preguntas sabidas en dos días</div></div>
    <h2>Confirmado</h2><p class="ent">Lo escribiste de memoria otro día.</p>${grupo(2).length ? li(grupo(2), 2) : '<p>Todavía nada. Se llena con tus repasos.</p>'}${grupo(1).length ? `<h2>Practicado</h2><p class="ent">Te salió una vez. Falta ver si lo recuerdas.</p>${li(grupo(1), 1)}` : ''}<p class="aviso">Esto mide lo que recuerdas de Parlure. No es la nota de tu examen ni la predice.</p>${grupo(0).length ? `<details><summary>Lo que viene (${grupo(0).length})</summary>${li(grupo(0), 0)}</details>` : ''}
    <h2>Tus datos</h2><ul class="lista">${fila('ir:sync', 'Mis aparatos', ES_PC ? 'Conectar un teléfono o una tablet' : Nat ? (Sync.c.llave ? 'Conectado a ' + esc(Sync.c.pc || 'tu PC') : 'Sincronizar con el PC') : 'Pasar tu avance a otro aparato')}${fila('ir:ayuda', 'Poner a punto este aparato', 'Voz de Canadá, teclado e ícono')}${fila('ir:cred', 'Créditos y privacidad', 'De dónde sale todo')}</ul>
    <p class="ent" style="margin-top:20px">La app guarda sola, con una copia por día. También puedes sacar una tú:</p><div class="dos">${btn('copia', 'Guardar copia', 'claro')}<label class="b claro" for="arch">Cargar copia</label></div><input type="file" id="arch" accept=".json,application/json" class="oculto">${SELLO}</div>`;
  },
  ayuda() {
    const voz = `<div class="fila">${oir("Bonjour! Il fait frette aujourd'hui.", 'Probar la voz')}</div><p class="ent">Voz actual: ${{ bien: 'francés de Canadá', otra: 'francés de otro país', nada: 'ninguna en francés' }[Voz.estado()]}.</p>`, li = l => `<ol class="como">${l.map(x => `<li>${x}</li>`).join('')}</ol>`;
    const and = `<h2>Voz francesa de Canadá</h2>${li(['Ajustes, busca «Texto a voz».', 'En el motor de Google, toca Instalar datos de voz, Francés (Canadá).', 'Cierra Parlure y ábrela otra vez.'])}${voz}<h2>Teclado y dictado</h2>${li(['En los ajustes del teclado, agrega Francés (Canadá).', 'Al responder, cambia a ese idioma. Su micrófono sirve para dictar.'])}`;
    const pc = `<h2>Voz francesa de Canadá</h2>${li(['Abre Parlure con su ícono: usa Microsoft Edge, que trae voces de Canadá muy naturales.', 'Necesitan internet.'])}${voz}`;
    const ios = `<h2>Voz francesa de Canadá</h2>${li(['Ajustes, Accesibilidad, Contenido leído (o Leer y hablar).', 'Voces, Francés, y elige una de Canadá.', 'Descárgala, cierra la app y vuelve a abrirla.'])}${voz}<h2>Teclado francés y dictado</h2>${li(['Ajustes, General, Teclado, Teclados, Agregar: Francés (Canadá).', 'Activa Dictado en la misma pantalla.', 'Al responder, cambia a ese teclado y toca su micrófono para dictar.'])}<h2>Ícono en la pantalla de inicio</h2>${li(['Abre la app en Safari y toca Compartir.', 'Elige Agregar a inicio.', 'Entra siempre desde ese ícono: guarda su propio avance.'])}`;
    return `<div class="cont">${barra('ir:avance', 'Este aparato')}<h1>Poner a punto</h1><p class="ent">Los nombres pueden variar un poco según tu versión.</p>${Nat ? and : ES_PC ? pc : ios}</div>`;
  },
  fuentes() {
    const a = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`, li = l => `<ul class="como">${l.map(x => `<li>${x}</li>`).join('')}</ul>`;
    return `<div class="cont">${barra('ir:mas', 'Qué tan seguro es esto')}<h1>Qué se revisó y qué falta</h1><p class="aviso"><b>Ninguna persona de Quebec ha revisado este curso todavía.</b> Si algo te suena raro, créele a la gente de allá y consúltalo abajo.</p>
    <h2>Lo que se revisó</h2>${li(['<b>Gramática y ortografía:</b> las frases en francés pasaron por LanguageTool, un corrector que reconoce el francés de Canadá.', '<b>Palabras dudosas:</b> se compararon con ' + a('https://usito.usherbrooke.ca/', 'Usito') + ', diccionario hecho en Quebec, y con la ' + a('https://vitrinelinguistique.oqlf.gouv.qc.ca/', '<span lang="fr">Vitrine linguistique</span>') + ' de la Office. Si una palabra se usa pero la desaconsejan, Parlure lo dice.', '<b>Examen de la Office:</b> partes, tiempos y criterios salen de su ' + a(OQLF.guia, 'guía oficial') + '.', '<b>Ayudante:</b> el requisito de francés sale de ' + a(OQLF.pab, 'quebec.ca') + ', y el vocabulario, de fichas de francización del Ministerio.'])}
    <h2>Lo que no puede hacer</h2>${li(['No conoce las preguntas reales. Los casos y ejercicios son inventados.', 'No pone nota ni predice si vas a aprobar.', 'El revisor de textos busca errores frecuentes. Que no marque nada no quiere decir que esté perfecto.', 'La voz es sintética, salvo las palabras que dice Denis. Para la melodía de Quebec, escucha también radio y a tus vecinos.', 'No enseña procedimientos clínicos. En el trabajo mandan tu formación y tu equipo.'])}
    <h2>Cuándo da algo por sabido</h2>${li(['<b>Practicado:</b> te salió una vez.', '<b>Confirmado:</b> otro día escribiste de memoria al menos tres de cada cuatro frases.', '<b>Pregunta sabida:</b> la acertaste en dos días distintos. Si después la fallas, vuelve a cero.'])}</div>`;
  },
  cred() {
    return `<div class="cont">${barra('ir:avance', 'Créditos')}<h1>Créditos y privacidad</h1><p>Tus grabaciones no se guardan ni se envían: se borran al cambiar de pantalla. Si usas «Probar si el aparato me entiende» o el dictado, Apple, Google o Microsoft pueden procesar tu voz en sus servidores.</p><p>Las palabras con voz real se cargan desde Wikimedia Commons.</p>
    <h2>Voces</h2><p>DenisdeShawi, para Lingua Libre y Wikimedia Commons, licencia <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.es">CC BY-SA 4.0</a>. Convertidas a MP3. <a href="https://commons.wikimedia.org/w/index.php?search=intitle%3ADenisdeShawi&ns6=1">Ver las grabaciones</a>.</p><h2>Examen de enfermería</h2><p>El formato sale de la guía pública de la <span lang="fr">Office québécois de la langue française</span>. Los casos, las personas y las preguntas son inventados. Parlure no pertenece a la Office.</p><h2>Ciudadanía</h2><p>Preguntas propias basadas en <span lang="fr">Découvrir le Canada: Les droits et responsabilités liés à la citoyenneté</span>, de Citoyenneté et Immigration Canada, <a href="${EXAMEN.url}" target="_blank" rel="noopener">en canada.ca</a>. Parlure no es del Gobierno de Canadá ni tiene su respaldo.</p><h2>Diseño</h2><p>El tejido es un dibujo propio inspirado en la <span lang="fr">ceinture fléchée</span>, el cinturón de lana tejido a mano de los francocanadienses y los métis.</p><h2>Software y letras</h2><p>ts-fsrs (MIT), íconos Lucide (ISC), Atkinson Hyperlegible Next y Bricolage Grotesque (OFL).</p>
    <h2>Seguir aprendiendo</h2><p>El Gobierno de Quebec ofrece <a href="https://www.quebec.ca/education/apprendre-le-francais">cursos de francés gratis</a>. Para dudas de la lengua: <a href="https://vitrinelinguistique.oqlf.gouv.qc.ca/">Vitrine linguistique</a>.</p></div>`;
  },
};
Object.assign(vistas, VCASO);
function resultado(l) {
  const r = X.r, t = r.nada ? 'Mírala y dila en voz alta dos veces' : r.pct === 100 ? 'Perfecto' : r.partes.every(p => p.e === 'ok' || p.e === 'tilde') ? 'Bien dicho. Revisa las tildes' : r.pct >= 80 ? 'Se entiende muy bien' : r.pct >= 50 ? 'Vas por buen camino' : 'Compárala con esta versión';
  return `<div role="status"><h2 class="bien">${!r.nada && r.pct >= 95 ? HOJA : ''}${t}</h2>${r.nada ? '' : verDif(r) + LEY}<p class="modelo" lang="${CURSO.lang}">${esc(r.modelo)}</p>${oir(r.modelo, 'Escuchar y repetir')}${r.nada || r.pct >= 95 ? '' : '<p class="ent">Puede haber otras formas correctas que la app no conoce.</p>'}${nota(l.n)}</div>`;
}

const TAB = v => v === 'hoy' || v === 'rap' ? 'hoy' : ['examen', 'caso', 'infoq', 'quiz'].indexOf(v) >= 0 ? 'examen' : 'mas';
function pintar() {
  if (V.v === 'sit' || V.v === 'tarea') recordar();
  if (V.v === 'sync' && ES_PC && !X.i) { X.i = null; setTimeout(verPC, 0); }
  main.className = ''; // la entrada suave es solo al cambiar de pantalla, no en cada toque
  main.innerHTML = vistas[V.v]().replace(/<div class="cont">\s*<\/div>/g, '');
  document.body.classList.toggle('conpie', !!main.querySelector('.pie')); document.body.classList.toggle('foco', V.v === 'rap' || (V.v === 'rol' && !S.rol)); $('#tabs [data-a="ir:examen"]').textContent = rol() === 'pab' ? 'Prueba' : 'Examen'; document.body.classList.toggle('nevado', V.v === 'hoy' || !!main.querySelector('.fin'));
  document.querySelectorAll('#tabs button').forEach(b => { if (b.dataset.a === 'ir:' + TAB(V.v)) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  Dis.vestir(main); Faja.mira();
}
const sit = () => SITS.find(x => x.id === V.id), mias = () => sit().l.filter(x => x.q === 's');
const leer = () => { const c = $('#resp'); X.txt = c ? c.value.trim() : ''; return X.txt; };
const falta = () => { $('#resp').focus(); avisar('Escribe algo primero, aunque no estés segura.'); };
const A = {
  ir(v, id) { if (v === 'sit' && S.pos && S.pos.v && S.pos.id === id) return retomar(); ir(v, id); }, retomar,
  rol(id) { S.rol = { id, t: Date.now() }; guardar(); ir('hoy'); },
  // lección rápida
  rapop(j) { const e = X.q[X.k]; if (X.el !== undefined) return; X.j = +j; this.rapfin(e.ops[+j] === e.ok); },
  rapfi(j) { if (X.el !== undefined) return; const e = X.q[X.k]; X.u = (X.u || []).concat(+j); if (X.u.length < e.fi.length) return pintar(); this.rapfin(e.vale.indexOf(plano(X.u.map(f => e.fi[f]).join(' '))) >= 0); },
  rapsaca(j) { X.u.splice(+j, 1); pintar(); },
  rapya() { this.rapfin(true); },
  rapmudo(k) { X.q = X.q.filter((e, i) => i < X.k || e.k !== k); X.tot = X.q.filter(e => !e.rep).length; X = { q: X.q, k: X.k, bien: X.bien, tot: X.tot, fr: X.fr }; Voz.parar(); this.rapentra(); },
  rapdilo() { const mio = X, e = X.q[X.k]; X.oye = 1; X.oyo = ''; pintar(); Oido.escuchar((txt, err) => { if (X !== mio) return; X.oye = 0; if (!txt || err) { X.err = 1; avisar('No te oí. Puedes probar otra vez o seguir.'); return pintar(); } X.oyo = txt; if (comparar(txt, e.t).pct >= 60) return this.rapfin(true); pintar(); }); },
  rapfin(ok) {
    const e = X.q[X.k], mio = X, sube = (g, id) => { if (!ok || !e.rep) anota(g, id, ok); };
    X.el = ok ? 1 : 0; if (ok && !e.rep) X.bien++; if (!ok && !e.rep) X.q.push(Object.assign({}, e, { rep: 1, ops: e.ops && e.k !== 'oye' ? R.shuffle(e.ops) : e.ops, fi: e.fi && R.shuffle(e.fi) }));
    if (e.k === 'cual') { sube('fin', e.id); if (!ok) tarjeta(e.id, e.ok, 'Corrige: «' + e.mal + '»'); } if (e.k === 'exa') sube('exa', e.id);
    if (e.k === 'orden' && !e.rep) { const c = S.cards[e.id]; if (!c) tarjeta(e.id, e.fr, e.t); else if (new Date(c.c.due) <= new Date()) c.c = Repasos.calificar(c.c, ok ? 3 : 1); }
    guardar(); pintar();
    // si acierta, sigue sola: oye la frase buena y pasa. Tocar en cualquier parte adelanta.
    const oye = e.di ? Voz.di(e.di) : Promise.resolve(); if (!ok) return;
    const esp = ms => new Promise(f => setTimeout(f, ms)); Promise.all([esp(850), Promise.race([oye, esp(3200)])]).then(() => { if (X === mio) this.rapsig(); });
  },
  rapsig() { Voz.parar(); Oido.cerrar(); X = { q: X.q, k: X.k + 1, bien: X.bien, tot: X.tot, fr: X.fr }; if (!X.q[X.k]) { hecho('rap'); caenHojas(X.bien === X.tot ? 16 : 7); } this.rapentra(); },
  rapentra() { pintar(); entrar(); window.scrollTo(0, 0); const e = X.q[X.k]; if (e && (e.k === 'oye' || e.k === 'dilo' || e.k === 'resp')) Voz.di(e.suena || e.t, { voz: e.k === 'resp' ? 1 : 0 }); },
  denuevo() { S.pos = nada(); ir('sit', V.id, 0); },
  paso() { ir(V.v, V.id, V.paso + 1); },
  conv() { if (X.son) { Voz.parar(); X.son = 0; return pintar(); } const mio = X; X.son = 1; X.i = 0; pintar(); Voz.todo(sit().l, i => { if (X === mio) { X.i = i; document.querySelectorAll('.puntos i').forEach((e, j) => e.classList.toggle('on', i === j)); } }).then(() => { if (X === mio && X.son) { X.son = 0; pintar(); } }); },
  preg(i) { Voz.parar(); X.son = 0; X.el = +i; pintar(); },
  es() { X.es = !X.es; pintar(); },
  ver() { X.ver = 1; X.txt = $('#resp').value; pintar(); },
  sigrep() { const k = (X.k || 0) + 1; Voz.parar(); Grab.olvidar(); Oido.cerrar(); if (k < mias().length) { X = { k }; pintar(); window.scrollTo(0, 0); } else ir('sit', V.id, 3); },
  revisar() { if (!leer()) return falta(); const l = mias()[X.k || 0]; X.r = mejor(X.txt, [l.fr].concat(l.alt || [], l.ord || [])); X.sum = (X.sum || 0) + X.r.pct; pintar(); },
  nose() { X.r = { nada: 1, pct: 0, modelo: mias()[X.k || 0].fr }; pintar(); },
  sigturno() {
    const s = sit(), l = mias(), k = (X.k || 0) + 1; Voz.parar();
    if (k < l.length) { X = { k, sum: X.sum || 0 }; pintar(); return window.scrollTo(0, 0); }
    const pct = Math.round((X.sum || 0) / l.length), a = S.sit[s.id]; S.sit[s.id] = { pct: Math.max(pct, a ? a.pct : 0), f: dia() };
    l.forEach((x, i) => tarjeta(s.id + i, x.fr, x.es)); hecho('sit'); ir('sit', s.id, 4); if (pct >= 80) caenHojas(9);
  },
  oidoq(j) { const q = X.q[X.k || 0]; X.el = +j; if (X.el === q.ok) X.bien = (X.bien || 0) + 1; pintar(); if (SONS.find(x => x.id === V.id).regla) Voz.di(q.w); },
  sigoido() { X.k = (X.k || 0) + 1; X.el = undefined; if (X.k < X.q.length) { pintar(); const s = SONS.find(x => x.id === V.id); if (!s.regla) Voz.di(X.q[X.k].w, { voz: X.k % 2 }); else Voz.parar(); } else { const pct = Math.round(100 * (X.bien || 0) / X.q.length); ir('son', V.id, 2); X.pct = pct; pintar(); } },
  finson() { const a = S.son[V.id], s = SONS.find(x => x.id === V.id); S.son[V.id] = { pct: Math.max(X.pct || 0, a ? a.pct : 0), f: dia() }; tarjeta('son' + V.id, s.fr, s.fes); hecho('son'); ir('hoy'); },
  revdic() { if (!leer()) return falta(); X.r = comparar(X.txt, X.q[X.k || 0].fr); X.sum += X.r.pct; pintar(); },
  sigdic() { Voz.parar(); X = { q: X.q, sum: X.sum, k: (X.k || 0) + 1 }; if (!X.q[X.k]) hecho('dic'); pintar(); window.scrollTo(0, 0); },
  revtexto() { const t = $('#texto').value; if (!t.trim()) return $('#texto').focus(); X.txt = t; X.rev = revisarTexto(t, REGLAS); S.tar[V.id] = Object.assign(S.tar[V.id] || {}, { txt: t, t: Date.now() }); guardar(); pintar(); const r = $('#rev'); if (r) r.scrollIntoView(); },
  vermod() { X.mod = !X.mod; },
  fintarea() { S.tar[V.id] = { txt: $('#texto').value, ok: 1, f: dia(), t: Date.now() }; hecho('tar'); ir('hoy'); caenHojas(9); },
  revrep() { if (!leer()) return falta(); X.r = mejor(X.txt, vale(X.q[X.k || 0])); pintar(); },
  verrep() { X.txt = ''; X.r = { nada: 1 }; pintar(); },
  nota(n) { const c = S.cards[X.q[X.k || 0]]; if (+n === 1) delete c.ok; else if (X.txt && X.r && X.r.pct >= 85) c.ok = dia(); c.c = Repasos.calificar(c.c, +n); X = { q: X.q, k: (X.k || 0) + 1 }; Voz.parar(); if (!X.q[X.k]) hecho('repaso'); guardar(); pintar(); window.scrollTo(0, 0); },
  regq(j) { X.el = +j; pintar(); },
  sigreg() { Voz.parar(); X = { k: (X.k || 0) + 1 }; pintar(); },
  grabar() { const mio = X; if (X.g === 'on') return Grab.parar(); Oido.cerrar(); X.oye = 0; X.oido = null; Grab.empezar(() => { if (X === mio) { X.g = 'si'; pintar(); } }).then(ok => { if (ok && X === mio) { X.g = 'on'; pintar(); } }, () => { if (X === mio) { X.g = 'mal'; pintar(); } }); },
  mia() { Voz.parar(); Voz.sonar(Grab.url).catch(() => 0); },
  oido() { const mio = X, fr = main.querySelector('.frase').textContent; X.oye = 1; X.oido = null; pintar(); Oido.escuchar((txt, err) => { if (X !== mio) return; X.oye = 0; X.oido = err || !txt ? { err: 1 } : { txt, r: comparar(txt, fr) }; pintar(); }); },
  pista() { X.pis = 1; X.txt = $('#resp').value; pintar(); },
  nofin() { const f = X.q[X.k || 0]; X.r = { nada: 1, pct: 0, modelo: f.bien[0] }; this.anotafin(f, 0); },
  revfin() { if (!leer()) return falta(); const f = X.q[X.k || 0]; if (comparar(X.txt, f.mal).pct === 100) { $('#resp').focus(); return avisar('Sigue igual que al principio. Cambia lo que te suene raro.'); } X.r = mejor(X.txt, f.bien); this.anotafin(f, X.r.pct === 100); },
  anotafin(f, ok) { anota('fin', f.id, ok); if (ok) X.bien = (X.bien || 0) + 1; else tarjeta(f.id, f.bien[0], 'Corrige: «' + f.mal + '»'); guardar(); pintar(); window.scrollTo(0, 0); },
  sigfin() { Voz.parar(); X = { q: X.q, bien: X.bien, k: (X.k || 0) + 1 }; if (!X.q[X.k]) { hecho('afinar'); if ((X.bien || 0) >= X.q.length * .75) caenHojas(9); } pintar(); window.scrollTo(0, 0); },
  resp(j) { const i = X.k || 0, p = X.q[i], ok = X.o[i][+j] === p.ok; X.el = +j; if (ok) X.bien = (X.bien || 0) + 1; anota('exa', p.id, ok); guardar(); pintar(); const nt = main.querySelector('.nota'), c = nt.getBoundingClientRect(); if (c.bottom > innerHeight - 180) window.scrollBy(0, c.bottom - innerHeight + 190); },
  sigquiz() { Voz.parar(); X = { q: X.q, o: X.o, bien: X.bien, k: (X.k || 0) + 1 }; if (!X.q[X.k]) { hecho('exa'); if ((X.bien || 0) >= X.q.length * .75) caenHojas(9); } pintar(); window.scrollTo(0, 0); },
  empezar() { simGuarda({ ini: Date.now(), i: 0, p: armarSimulacro() }); ir('simul'); },
  simr(j) { const x = simVivo(); if (!x) return; x.p[x.i || 0].r = +j; simGuarda(x); X.conf = 0; pintar(); },
  simi(i) { const x = simVivo(); if (!x) return; x.i = +i; simGuarda(x); pintar(); window.scrollTo(0, 0); },
  entregar(tarde) {
    const x = simVivo(); if (!x) return ir('examen'); if (!tarde && !X.conf && x.p.some(y => y.r === undefined)) { X.conf = 1; return pintar(); }
    let ok = 0; x.p.forEach(q => { const b = q.ops[q.r] === PREGS.find(y => y.id === q.id).ok; if (b) ok++; anota('exa', q.id, b); });
    S.sims[x.ini] = { ok, de: x.p.length, seg: Math.min(EXAMEN.min * 60, Math.round((Date.now() - x.ini) / 1000)), t: Date.now() }; simGuarda(null); hecho('exa'); ir('simfin'); X = { x, ok, tarde }; pintar(); if (ok >= EXAMEN.pasa) caenHojas(16);
  },
  verp() { X.ver = 1; pintar(); }, modo() { X.mod = 1; pintar(); },
  sigoral() { Voz.parar(); Grab.olvidar(); X = { k: (X.k || 0) + 1 }; if (!ENTREVUE[X.k]) hecho('oral'); pintar(); window.scrollTo(0, 0); },
  codigo() { Sync.pedir('', 'POST', '/api/ventana').then(verPC, verPC); },
  olvidar(id) { const mio = X; if (X.quita !== id) { X.quita = id; return avisar('¿Quitar ese aparato? Tendrás que emparejarlo de nuevo.', 'Quitar', () => { if (X === mio) Sync.pedir('', 'POST', '/api/olvidar', { id }).then(verPC, verPC); }); } X.quita = ''; },
  sincro() { const mio = X; X.yendo = 1; pintar(); Sync.ahora().then(m => { if (X !== mio) return; X.yendo = 0; pintar(); if (!m) avisar('Listo. Los dos tienen lo mismo.'); }); },
  desconectar() { Sync.c = {}; Sync.estado = ''; Sync.recordar(); X = {}; pintar(); },
  conectar() {
    const mio = X; X.cod = $('#cod').value.trim(); if ($('#dir')) X.host = $('#dir').value.trim(); if (!/^\d{4}$/.test(X.cod)) { X.men = 'El código son 4 números.'; return pintar(); }
    X.men = ''; X.yendo = 1; pintar(); const p = X.host ? Promise.resolve(X.host) : Sync.buscar();
    p.then(h => h ? Sync.parear(h, X.cod) : 'red').then(m => { if (X !== mio) return; X.yendo = 0; if (m) { X.men = Sync.MOTIVO[m]; if (m === 'red') X.dir = 1; } pintar(); if (!m) { caenHojas(9); avisar('Conectado. Tu avance ya está en los dos.'); } });
  },
  copia() {
    const nom = CURSO.id + '-' + dia() + '.json', datos = JSON.stringify(S); let f; try { f = new File([datos], nom, { type: 'application/json' }); } catch (e) { }
    if (Nat) return avisar(Nat.guardarCopia(nom, datos));
    if (f && navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f] }).catch(() => 0);
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([datos], { type: 'application/json' })); a.download = nom; document.body.appendChild(a); a.click(); a.remove();
  },
};
Object.assign(A, ACASO);
document.addEventListener('click', e => {
  ult = Date.now(); const b = e.target.closest('button,[data-a]'); if (V.v === 'rap' && X.el !== undefined && !e.target.closest('.vol,.pie,#aviso')) return A.rapsig(); if (!b || b.disabled) return;
  if (b.dataset.di) { if (Grab.rec) return; return void Voz.di(b.dataset.di, { lento: !!b.dataset.lento, voz: +(b.dataset.voz || 0) }); }
  if (b.dataset.c) { const c = $('#resp') || $('#texto'), p = c.selectionStart, q = c.selectionEnd; c.value = c.value.slice(0, p) + b.dataset.c + c.value.slice(q); c.focus(); c.setSelectionRange(p + 1, p + 1); c.dispatchEvent(new Event('input', { bubbles: true })); return; }
  if (b.dataset.a && b.tagName !== 'LABEL') { const p = b.dataset.a.split(':'); A[p[0]](p[1], p[2]); }
});
document.addEventListener('keydown', e => { // Intro revisa, como en cualquier chat
  if (e.target.id === 'resp' && e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); const b = main.querySelector('.pie [data-a^=rev]'); if (b) b.click(); }
});
// al elegirla y también al salir del campo: si cambia de pantalla enseguida, «change» no llega
function ponFecha(d) { if (d === ((S.meta && S.meta.d) || '')) return; S.meta = { d: d, t: Date.now() }; guardar(); const l = $('label[for="fecha"]'); if (l) l.textContent = txtFecha(diasPara()); } // sin pintar(): redibujar aquí se tragaba el toque siguiente
document.addEventListener('input', e => {
  ult = Date.now(); if (e.target.id === 'fecha') ponFecha(e.target.value);
  if (e.target.id === 'nom') { S.nom = { v: e.target.value.trim(), t: Date.now() }; guardar(); }
  if (e.target.id === 'texto') { X.txt = e.target.value; $('#cont').textContent = V.v === 'caso' ? `${palabras(X.txt)} de ${OQLF.palabras[0]} a ${OQLF.palabras[1]}` : trozos(X.txt).length + ' palabras'; S.tar[V.id] = Object.assign(S.tar[V.id] || {}, { txt: X.txt, t: Date.now() }); guardar(); }
  if (e.target.id === 'resp') X.txt = e.target.value;
  if (e.target.dataset.chk) { X.chk = X.chk || {}; X.chk[e.target.dataset.chk] = e.target.checked; }
});
document.addEventListener('change', e => {
  if (e.target.id === 'fecha') { ponFecha(e.target.value); return; }
  if (e.target.id !== 'arch' || !e.target.files[0]) return; const r = new FileReader();
  r.onload = () => { try { const n = JSON.parse(r.result); if (!Guardado.valida(n)) throw 0; const antes = S; S = Guardado.combinar(S, n); guardar(); pintar(); if (Sync.puede() && (ES_PC || Sync.c.llave)) avisar('Copia combinada con tu avance.'); else avisar('Copia combinada con tu avance.', 'Deshacer', () => { S = antes; guardar(); pintar(); }); } catch (x) { avisar('Ese archivo no es una copia de esta app.'); } e.target.value = ''; };
  r.readAsText(e.target.files[0]);
});
document.addEventListener('voces', () => { if (V.v === 'hoy' || V.v === 'ayuda') pintar(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { Voz.parar(); Grab.parar(); } else Sync.callado(); });
// abierta en dos ventanas: se combinan en vez de pisarse
window.addEventListener('storage', e => { if (e.key === Guardado.CLAVE && e.newValue) try { S = Guardado.combinar(S, JSON.parse(e.newValue)); } catch (x) { } });
let ult = Date.now(); setInterval(() => { if (!document.hidden && Date.now() - ult < 90000) { hoy().seg += 10; guardar(); } }, 10000);
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => 0);
if (!Nat && 'serviceWorker' in navigator && window.isSecureContext) { const habia = !!navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener('controllerchange', () => { if (habia && V.v === 'hoy' && !window.__nueva) { window.__nueva = 1; location.reload(); } }); navigator.serviceWorker.register('sw.js').catch(() => 0); }
// simulacro: el reloj corre aunque se cambie de pantalla; al llegar a cero se entrega solo
setInterval(() => { const x = simVivo(); if (!x) return; const f = faltan(x); if (!f) { if (V.v === 'simul') A.entregar(1); else { A.entregar(1); } } else if (V.v === 'simul') { const r = $('#reloj'); if (r) r.textContent = mmss(f); } }, 1000);
// PC: muestra el código y los aparatos mientras esa pantalla está abierta, y avisa al servicio que la app sigue viva
function verPC() { const mio = X; Sync.pedir('', 'GET', '/api/info').then(r => r.j, () => ({ err: 1 })).then(j => { if (X !== mio || V.v !== 'sync') return; const n = X.i && X.i.aparatos ? X.i.aparatos.length : -1; const igual = JSON.stringify(X.i) === JSON.stringify(j); X.i = j; if (!igual) pintar(); if (n >= 0 && j.aparatos && j.aparatos.length > n) { caenHojas(9); avisar('Conectado: ' + j.aparatos[j.aparatos.length - 1].n); } }); }
if (ES_PC) { setInterval(() => { if (V.v === 'sync' && !document.hidden) verPC(); }, 2500); setInterval(() => Sync.pedir('', 'GET', '/api/hola').then(() => { if (Sync.estado === 'red') Sync.ahora(); }, () => { Sync.estado = 'red'; }), 60000); }
let foto = ''; Sync.alCambiar = () => { if (V.v === 'rol' && S.rol && !main.querySelector('.vol')) return ir('hoy'); const f = JSON.stringify([S.rol, S.sit, S.son, S.tar, S.exa, S.fin, S.sims, S.meta, Object.keys(S.cards).length, Sync.estado]); if (foto !== f && ['hoy', 'mas', 'avance', 'sits', 'escribir'].indexOf(V.v) >= 0 && !main.contains(document.activeElement)) pintar(); foto = f; };
window.__atras = () => { if (V.v === 'hoy' || (V.v === 'rol' && !S.rol)) return false; const b = main.querySelector('.vol'); if (b) b.click(); else ir('hoy'); return true; }; // botón atrás de Android
pintar(); Sync.callado();
if (Guardado.recuperado) avisar('Tu avance estaba dañado. Recuperé la copia del ' + Guardado.recuperado + '.', 'Entendido', () => 0);
