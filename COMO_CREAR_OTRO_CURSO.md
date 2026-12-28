# Parlure como base para otros cursos

Para crear un curso nuevo, copia esta carpeta con otro nombre y pídele a Claude: «lee COMO_CREAR_OTRO_CURSO.md y conviértela en un curso de …». Nunca se edita el original para hacer otro curso.

## Qué se cambia y qué no

| Archivo de `app/` | Qué es | ¿Se cambia? |
|---|---|---|
| `js/datos.js` | Ficha `CURSO` (nombre, idioma, puerto) y el contenido básico | Siempre |
| `js/nivel2.js` | Errores típicos por corregir, conversaciones y textos avanzados | Siempre |
| `js/soins.js` y `js/caso.js` | Examen de la OQLF para enfermería: casos, preguntas, palabras y simulacro de cuatro partes | En otro curso con examen por caso práctico, cambiar `soins.js` y conservar `caso.js` |
| `js/citoyen.js` | Preguntas de examen, simulacro y entrevista. Las preguntas nuevas van al final de su tema: su posición es su identidad en el guardado | Siempre |
| `js/voces.js` | Audio grabado: `palabra → archivo o dirección` | En idiomas. En otros temas: `const VOCES = {}` |
| `js/marca.js` (logo, animación de entrada, hojas), `js/diseno.js` (botones, lápiz, nudos, eco, nieve), `img/`, colores de `estilo.css` (`:root`), `index.html`, `manifest.json` | Portada, logo, nombre | Siempre |
| `js/motor.js` | Guardado, corrección, repasos FSRS, voz, grabación | No, salvo mejoras para todos |
| `CARGOS`, `materia()` y `APARTE` en `js/soins.js` | Lo que cambia según para qué se prepara la persona, y qué respuestas sirven de alternativa mala sin confundir | Sí: son del contenido |
| `js/faja.js` | La faja de la portada que se teje y ondula | No, salvo que cambie la imagen |
| `herramientas/hoja_revision.js` | Página para que un hablante nativo revise los textos | No |
| `js/rapida.js` | Arma la lección rápida mezclando todo el contenido | Solo si cambian los tipos de ejercicio |
| `js/sync.js` | Sincronización y puente con Android | No |
| `js/app.js` | Pantallas | Según el tema (ver abajo) |
| `sw.js` | Uso sin internet | Subir `VER` en cada cambio y listar los archivos nuevos |

Fuera de `app/`: `servidor/` (abre la app en el PC, guarda y sincroniza), `android/` y `herramientas/` (instaladores).

**Cada curso necesita lo suyo, o se mezcla con Parlure:**
- `CURSO.id`: es el nombre del guardado. En `sw.js`, cambia también el prefijo `parlure-`.
- Puerto: 8790 es de Parlure y 8765 de Fundamentos IA. Está en `datos.js`, `Lanzador.cs`, `instalar.ps1` y `Abrir Parlure.bat`.
- Carpeta de datos `%APPDATA%\Parlure`, nombre del programa instalado y paquete de Android `cl.parlure.app`.
- Firma de Android: borra `android/firma.*` **en la copia**; `armar.py` crea otra. La firma original no se pierde ni se publica nunca: sin ella no se puede actualizar la app instalada.

## Diseño e íconos
- `Elegir diseno.bat` abre `diseno/propuestas.html`. Lo elegido queda en `diseno/elecciones.json`: leerlo antes de tocar el diseño.
- Los íconos salen del logo de `marca.js` con `herramientas/iconos.js`, uno por tamaño. Nunca se estira un PNG.
- En el PC, `Parlure.exe` le pone el ícono grande a la ventana; Edge por sí solo lo muestra pixelado.

## Instaladores
1. Sube el número en `VER` de `app/sw.js`.
2. `python herramientas/armar.py android pc subir`: sube `version.txt` y deja los dos instaladores en `E:\programas de IA\PARLURE - Instaladores`.
3. iPhone y iPad no usan instalador: abren una dirección https en Safari y eligen «Agregar a pantalla de inicio».

## Cuánto sirve según el tema
- **Otro idioma (inglés, turco):** casi todo. Se reemplazan los datos, las reglas del revisor y los textos en español que nombran a Quebec en `app.js`. Con otro alfabeto, revisar `trozos()` en `motor.js`: hoy solo reconoce letras latinas con tildes comunes. Para turco faltan ğ, ş, ı.
- **Matemáticas, física, programación:** sirven el guardado, los repasos, los avisos, la navegación, el diseño y las pruebas. Faltan pantallas de ejercicios propias. En `Fundamentos IA (estudio)/Nexo IA` hay piezas para copiar: generadores de problemas (`js/gens.js`), respuestas numéricas (`parseNum`, `numOk` en `js/core.js`), lápiz (`js/tinta.js`, `js/lapiz.js`), laboratorio de código (`js/lab.js`).

## Reglas que ya están resueltas (no perderlas)
- El avance se guarda solo, con una copia por día (7 días en el aparato, 30 en el PC). Si el archivo se daña, se recupera la última copia buena.
- Cargar una copia **combina**; nunca pisa el avance.
- La sincronización combina, no pisa. Se empareja una vez con un código de 4 números; después es automática en la misma Wi-Fi, con el programa abierto en el PC.
- No redibujar la pantalla al salir de un campo ni por reloj si nada cambió: se traga el toque siguiente.
- La portada tiene un solo botón. La lección rápida se hace solo tocando, avanza sola al acertar y repite lo fallado. Todo lo demás va en «Más».
- En el PC, la app siempre carga la versión más nueva; la copia guardada solo se usa si el servicio no responde.
- Un solo aviso a la vez. Se cierra tocando la X o deslizando. Guardar no avisa.
- Al volver, se retoma en la frase exacta.
- El curso funciona aunque fallen el micrófono, la voz o el reconocimiento de voz.
- Sin funciones que rompan iPhone antiguos: nada de `?.`, `??`, *lookbehind* en expresiones regulares ni `gap` en flex.
- Botones de 44 px o más; sin desborde a 320 px de ancho.

## Pruebas
- `node pruebas/unitarias.js`: contenido, corrección, repasos y guardado.
- `node pruebas/sincro.js`: servicio del PC, emparejamiento y sincronización. Usa Edge.
- `node pruebas/recorrido.js flujo 393 760` y `node pruebas/recorrido.js azar 375 667`: un robot usa la app en WebKit, el motor de Safari. Necesitan `npm i playwright` y `npx playwright install webkit`.
