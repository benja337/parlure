// Dibuja TODOS los íconos desde el logo de app/js/marca.js, cada tamaño por separado (nada se estira ni se achica).
// Uso: NODE_PATH=<carpeta con playwright> node herramientas/iconos.js      Después: python herramientas/armar.py
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const R = path.join(__dirname, '..'), IMG = path.join(R, 'app/img'), RES = path.join(R, 'android/res'), CAMPO = '#0b3f94';
const m = fs.readFileSync(path.join(R, 'app/js/marca.js'), 'utf8'), HOJA_D = /HOJA_D = '([^']+)'/.exec(m)[1], LOGO = /const LOGO = `([^`]+)`/.exec(m)[1].replace('${HOJA_D}', HOJA_D);
const dentro = LOGO.replace(/^<svg[^>]*>|<\/svg>$/g, '').replace('fill="#0a4fb0"/>', 'fill="#0a4fb0" stroke="#fff" stroke-width="9"/>');
// k: cuánto ocupa el logo. En tamaños chicos va más grande y con la hoja más gruesa para que se lea.
const svg = (k, fondo, chico) => { const e = 512 * k / 160, h = chico ? dentro.replace('r="43"', 'r="47"').replace('scale(.0168)', 'scale(.0205)') : dentro; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${fondo ? `<rect width="512" height="512" fill="${CAMPO}"/>` : ''}<g transform="translate(${256 - 80 * e} ${256 - 79 * e}) scale(${e})">${h}</g></svg>`; };
(async () => {
  const b = await chromium.launch({ channel: 'msedge' }), p = await b.newPage();
  const png = async (n, s) => { await p.setViewportSize({ width: n, height: n }); await p.setContent(`<style>*{margin:0}svg{display:block;width:${n}px;height:${n}px}</style>${s}`); return p.screenshot({ omitBackground: true }); };
  const icono = n => png(n, n <= 48 ? svg(.88, 1, 1) : svg(.68, 1));
  fs.writeFileSync(path.join(IMG, 'icono.svg'), svg(.68, 1)); fs.writeFileSync(path.join(IMG, 'logo.svg'), LOGO.replace('class="logo"', 'xmlns="http://www.w3.org/2000/svg"'));
  for (const n of [48, 72, 96, 128, 180, 192, 256, 512, 1024]) fs.writeFileSync(path.join(IMG, `icono-${n}.png`), await icono(n));
  const T = [16, 20, 24, 32, 40, 48, 64, 96, 128, 256], bs = []; for (const n of T) bs.push(await png(n, svg(n <= 48 ? .9 : .82, 1, n <= 48)));
  let o = 6 + 16 * T.length; const cab = Buffer.alloc(o); cab.writeUInt16LE(1, 2); cab.writeUInt16LE(T.length, 4);
  T.forEach((n, i) => { const q = 6 + 16 * i; cab[q] = cab[q + 1] = n % 256; cab.writeUInt16LE(1, q + 4); cab.writeUInt16LE(32, q + 6); cab.writeUInt32LE(bs[i].length, q + 8); cab.writeUInt32LE(o, q + 12); o += bs[i].length; });
  const ico = Buffer.concat([cab].concat(bs)); fs.writeFileSync(path.join(IMG, 'icono.ico'), ico); fs.writeFileSync(path.join(__dirname, 'instalador/parlure.ico'), ico);
  // Android 8 o más: dibujo vectorial, nítido en cualquier pantalla. Antes: un PNG por densidad.
  for (const [d, n] of [['m', 48], ['h', 72], ['xh', 96], ['xxh', 144], ['xxxh', 192]]) fs.writeFileSync(path.join(RES, `mipmap-${d}dpi/ic_launcher.png`), await icono(n));
  const e = 108 * .46 / 160, tr = [], re = /<(path|circle) ([^>]+)\/>/g, at = (s, k) => (new RegExp(`(?:^| )${k}="([^"]+)"`).exec(s) || [])[1]; let x;
  while ((x = re.exec(dentro))) { const s = x[2], c = x[1] === 'circle', r = c && +at(s, 'r'), d = c ? `M${at(s, 'cx') - r},${at(s, 'cy')}a${r},${r} 0,1 0,${2 * r} 0a${r},${r} 0,1 0,-${2 * r} 0z` : at(s, 'd'), t = /translate\((\S+) (\S+)\) scale\((\S+)\)/.exec(at(s, 'transform') || ''); const pa = `<path android:pathData="${d}" android:fillColor="${at(s, 'fill') === '#fff' ? '#ffffff' : at(s, 'fill')}"${at(s, 'stroke') ? ` android:strokeColor="#ffffff" android:strokeWidth="${at(s, 'stroke-width')}"` : ''}/>`; tr.push(t ? `<group android:translateX="${t[1]}" android:translateY="${t[2]}" android:scaleX="${t[3]}" android:scaleY="${t[3]}">${pa}</group>` : pa); }
  fs.mkdirSync(path.join(RES, 'drawable-anydpi-v26'), { recursive: true });
  fs.writeFileSync(path.join(RES, 'drawable-anydpi-v26/ic_fg.xml'), `<?xml version="1.0" encoding="utf-8"?>\n<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108"><group android:translateX="${54 - 80 * e}" android:translateY="${54 - 79 * e}" android:scaleX="${e}" android:scaleY="${e}">${tr.join('')}</group></vector>\n`);
  fs.writeFileSync(path.join(RES, 'mipmap-anydpi-v26/ic_launcher.xml'), fs.readFileSync(path.join(RES, 'mipmap-anydpi-v26/ic_launcher.xml'), 'utf8').replace('@mipmap/ic_fg', '@drawable/ic_fg'));
  await b.close(); console.log('Íconos listos');
})();
