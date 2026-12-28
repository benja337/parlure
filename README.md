# Parlure

App para que hispanohablantes que ya viven en Quebec hablen y escriban francés con más seguridad, enfocada en los trabajos de enfermería.

<p>
  <img src="capturas/cargo.png" width="200" alt="Elección del cargo: enfermera auxiliar, ayudante o enfermera">
  <img src="capturas/hoy.png" width="200" alt="Portada con un solo botón: On y va!">
  <img src="capturas/leccion.png" width="200" alt="Ejercicio: elegir la frase correcta">
  <img src="capturas/examen.png" width="200" alt="Preparación del examen por partes">
</p>

*Parlure* es una palabra de Quebec para la manera de hablar de su gente.

## El problema

La app nació para una persona real: una chilena que lleva años en Quebec, hace su vida en francés y necesita subir su nivel para trabajar en salud. Los cursos para principiantes le quedan cortos, y tiene poco tiempo para estudiar.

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

## Probarla

Necesita [Node.js](https://nodejs.org).

```
node servidor/servidor.js
```

Después abre `http://localhost:8790`. El archivo `Abrir Parlure.bat` solo sirve después de armar el programa de PC con `herramientas/armar.py`.

Los instaladores para Windows y Android están en [Releases](../../releases).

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
- En iPhone falta publicarla en una dirección https para poder instalarla.
- No es una app oficial ni está asociada a la OQLF ni al gobierno.

## Autoría y licencias

Proyecto de [benja337](https://github.com/benja337), desarrollado con ayuda de Claude Code. Los recursos de terceros están en [LICENCIAS.md](LICENCIAS.md). El código propio todavía no tiene una licencia abierta.

Los nombres de los diálogos son inventados. La carpeta `recursos/`, que mencionan algunos documentos, no se publica porque contiene material de otros autores.
