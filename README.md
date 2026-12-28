# Parlure

App para que hispanohablantes que ya viven en Quebec hablen y escriban francés con más seguridad, enfocada en los trabajos de enfermería.

<p>
  <img src="capturas/cargo.png" width="200" alt="Elección del cargo: enfermera auxiliar, ayudante o enfermera">
  <img src="capturas/hoy.png" width="200" alt="Portada con un solo botón: On y va!">
  <img src="capturas/leccion.png" width="200" alt="Ejercicio: elegir la frase correcta">
  <img src="capturas/examen.png" width="200" alt="Preparación del examen por partes">
</p>

**[Abrir la app](https://benja337.github.io/parlure/)** · **[Descargar para Windows o Android](https://github.com/benja337/parlure/releases/latest)**

*Parlure* es una palabra de Quebec para la manera de hablar de su gente.

## Instalarla

No hace falta tener cuenta de GitHub.

### iPhone o iPad

No se descarga ningún archivo:

1. Abre **https://benja337.github.io/parlure/** en **Safari**.
2. Toca **Compartir** (el cuadrado con la flecha hacia arriba).
3. Elige **Agregar a inicio** y confirma.
4. Cierra Safari y entra **desde el ícono nuevo**. Ahí se guarda el avance.

### Android (7 o más nuevo)

1. Descarga **[Parlure-Android.apk](https://github.com/benja337/parlure/releases/latest/download/Parlure-Android.apk)**.
2. Abre el archivo descargado.
3. Si el teléfono lo pide, permite instalar desde esa fuente.

### Computador con Windows 10 u 11

1. Descarga **[Parlure-PC.exe](https://github.com/benja337/parlure/releases/latest/download/Parlure-PC.exe)**.
2. Haz doble clic en el archivo.
3. Si Windows muestra un aviso azul, toca **Más información** y **Ejecutar de todas formas**. Aparece porque el programa no tiene una firma comercial.

## La primera vez

- [ ] Escribe tu nombre, si quieres, y elige tu cargo. Si no lo sabes, elige «Todavía no sé».
- [ ] En «Más», «Voz y teclado», toca **Probar la voz**. Si no se oye en francés, sigue los pasos de esa pantalla.
- [ ] Toca **On y va!** y haz una lección completa.
- [ ] Cuando pida permiso para el micrófono, acéptalo.
- [ ] Cierra la app y ábrela otra vez para comprobar que el avance sigue ahí.

## Cuidar el avance

El avance se guarda en tu aparato, no en GitHub.

- **Para hacer una copia:** «Más», «Tu avance», «Guardar copia». Guárdala en Archivos, Drive o un mensaje para ti.
- **Para recuperarla o pasarla a otro aparato:** en el mismo lugar, «Cargar copia». Se combina con lo que ya haya.
- **No borres la app sin hacer antes una copia:** al borrarla se pierde el avance.

## Privacidad

- No pide cuenta ni correo, no tiene anuncios y no lleva estadísticas de uso.
- El nombre, el avance y los textos quedan en tu aparato. Solo salen si tú guardas una copia o conectas el Android con tu PC.
- Las grabaciones de voz no se guardan ni se envían. Si dictas, el audio lo procesa el servicio de voz de tu teléfono o navegador (Apple, Google o Microsoft). Las voces de Microsoft Edge también leen las frases por internet.
- Algunas palabras se escuchan desde Wikimedia Commons, que recibe la dirección de internet del aparato, como cualquier página.
- La sincronización con el PC usa un código de 5 minutos y una llave por aparato, pero viaja sin cifrar dentro de la Wi-Fi. Úsala solo en redes de confianza.
- No escribas datos reales de pacientes en los ejercicios.

## Actualizar

| Aparato | Qué hacer |
|---|---|
| iPhone o iPad | Nada. Se actualiza al abrirla con internet; a veces el cambio se ve la segunda vez |
| Android | Descargar el .apk nuevo e instalarlo encima, sin desinstalar |
| Windows | Descargar el .exe nuevo y abrirlo |

## Si algo falla

| Problema | Solución |
|---|---|
| No se oye la voz en francés | «Más», «Voz y teclado»: explica cómo instalar la voz de Canadá |
| No graba | Revisa el permiso del micrófono en los ajustes del aparato |
| En el iPhone no aparece «Agregar a inicio» | Ábrela en Safari y desliza hacia abajo el menú Compartir |
| En el iPhone el avance aparece vacío | Entra desde el ícono, no desde Safari: cada uno guarda el suyo |
| Android no deja instalar | Permite «instalar apps desconocidas» para el navegador que usaste |
| Android dice que hay un conflicto | Haz una copia del avance antes de desinstalar nada |
| No puedo oír o hablar ahora | Salta el ejercicio con un toque |

## El problema

Muchas personas llevan años en Quebec, hacen su vida en francés y aun así necesitan subir su nivel para trabajar en salud. Los cursos para principiantes les quedan cortos, y tienen poco tiempo para estudiar.

## Qué hace

- **Lección corta:** un toque y empieza. Son entre 11 y 14 ejercicios de tocar la respuesta; los errores vuelven al final.
- **Según el cargo:** enfermera y auxiliar practican con casos inspirados en el examen de la Office québécois de la langue française. Ayudante practica la entrevista de trabajo y las destrezas de Ev@lang.
- **Repaso espaciado:** cada frase vuelve cuando está por olvidarse (algoritmo FSRS).
- **Avance honesto:** separa lo practicado una vez de lo confirmado otro día, y no promete una nota.
- **Funciona sin internet** una vez instalada, salvo parte de las grabaciones de voz, y sincroniza el avance entre el PC y el Android por la Wi-Fi de la casa.

## Cómo está hecha

- **App:** JavaScript, HTML y CSS, sin framework ni paso de compilación. Está en `app/`.
- **PC:** un servicio pequeño en Node, sin dependencias, guarda el avance, hace respaldos diarios y sincroniza (`servidor/`).
- **Android:** una app mínima en Java que muestra la misma interfaz (`android/`).
- **Diseño:** inspirado en la *ceinture fléchée*, la faja tejida tradicional de Quebec. El tejido lo dibuja un programa propio, `herramientas/tejido.py`.

## Ejecutar el código

Necesita [Node.js](https://nodejs.org).

```
node servidor/servidor.js
```

Después abre `http://localhost:8790`. El archivo `Abrir Parlure.bat` solo sirve después de armar el programa de PC con `herramientas/armar.py`.


## Pruebas

```
node pruebas/unitarias.js
node pruebas/sincro.js
node pruebas/recorrido.js flujo 390 844
```

Las dos últimas usan [Playwright](https://playwright.dev). `recorrido.js` usa la app en tamaño de iPhone con WebKit, el motor de Safari.

## Límites

- El francés se revisó con LanguageTool, Usito y la Vitrine linguistique, pero **todavía no lo ha revisado una persona de Quebec**.
- No se ha probado en teléfonos reales.
- En iPhone no se sincroniza sola con otros aparatos; el avance se pasa con una copia.
- No es una app oficial ni está asociada a la OQLF ni al gobierno.

## Autoría y licencias

Proyecto de [benja337](https://github.com/benja337), desarrollado con ayuda de Claude Code. Los recursos de terceros están en [LICENCIAS.md](LICENCIAS.md). El código propio todavía no tiene una licencia abierta.

Los nombres de los diálogos son inventados. La carpeta `recursos/`, que mencionan algunos documentos, no se publica porque contiene material de otros autores.
