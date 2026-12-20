---
name: pixel-night-ux-ui
description: "Trigger: diseñar o cambiar una experiencia de jugador, menú, flujo, controles, HUD, diario, accesibilidad, diálogo, inventario, tutorial o interfaz táctil de Pixel Night."
---

# UX y UI para el reloj

Antes de dibujar aplica [composición](../pixel-night-scene/SKILL.md) y [estilo](../pixel-night-estilo/SKILL.md) si cambia el aspecto. Lee web/index.html → web/watch.mjs, watch.css, expansion.css y river.css según el orden de carga. Para equipamiento revisa web/loadout.mjs. Conserva la interfaz separada del arte y respeta el alcance del cambio.

## UX · Recorrido

- Escribe el flujo mínimo en una línea. Entrada → objetivo comprensible → acción principal → respuesta visible → continuación o retorno. Define qué recuerda el juego al volver y dónde queda el foco.
- Un objetivo principal por contexto. Usa verbos concretos como «Investigar», «Entrar» o «Volver a las ruinas». Evita etiquetas genéricas cuando el resultado pueda ser ambiguo. Muestra el motivo del bloqueo y cómo resolverlo.
- Diseña los estados pertinentes: inicial, vacío, disponible, seleccionado, bloqueado, ocupado, éxito, error, cancelación y reentrada. No sumes pantallas si basta un cambio visible en la escena. Evita recompensas duplicadas por doble toque y menús sin salida.
- La interfaz consulta el estado del motor y envía acciones válidas. No dupliques daño, inventario ni progresión. Conserva las reglas de pausa. Al cerrar paneles, limpia entradas sostenidas y devuelve el foco. Si falla un guardado, no informes que se guardó.
- Ofrece una alternativa táctil o de teclado a gestos y sensores. Al bloquear un diálogo modal, impide acciones de fondo. Conserva el progreso en decisiones reversibles y protege reinicios destructivos.

## UI · Composición e interacción

- Diseña primero en el lienzo de 410 × 502. Comprueba aparte el tamaño efectivo en CSS. Mantén controles de al menos 44 × 44 px CSS, sin superposición y con foco visible. No confundas resolución del panel y área táctil. Respeta esquinas redondeadas y el espacio del pulgar.
- Prioriza rostros, manos, contacto con el suelo y avisos del rival. Prueba con tres compañeros, nombre largo y texto en español. Si falta espacio, recorta el texto editorial, pagina por ideas o redistribuye. Nunca ocultes una acción esencial ni recortes los valores.
- Usa jerarquía tipográfica, fondo contrastante y signos de estado además del color. Botones con nombre accesible, orden de foco lógico y cambios importantes comunicados sin anunciar cada fotograma. Movimiento reducido debe mantener aviso y resultado.
- En exploración separa HUD y acción contextual. En combate muestra intención y tiempo sin cubrir el impacto. En colección distingue activo, reserva y bloqueo. En diario indica objetivo, siguiente acción y regreso. En diálogo identifica al hablante y evita que el toque que abrió el panel también seleccione una respuesta.

## Aceptación

Para cada flujo modificado registra inicio, acción, resultado esperado, resultado observado y salida. Prueba tacto, teclado, doble toque, cancelación, pausa, recarga y movimiento reducido donde corresponda. Revisa a 410 × 502 y en una vista estrecha, con texto largo y estados extremos. Verifica tanto el centro como los bordes de los controles. Prueba sin red tras cargar.

Entrega captura completa con HUD, secuencia de la interacción y evidencia del estado de error o bloqueo cuando exista. Distingue montaje, Canvas, navegador y dispositivo físico. La revisión visual no acredita que el botón funcione. Para ejecución usa [aceptación en navegador](../guardianes-browser-acceptance/SKILL.md).
