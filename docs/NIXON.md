# El nombre del río · verificación de la versión jugable

> Historial de la versión temporizada. Para el combate actual por turnos ver [manual](../README.md) y test/rounds.test.mjs.

[Volver a la guía de continuidad](START_HERE.md)

[Prólogo](evidence/nixon/n-intro.png) · [Marcha actual en Canvas de Node](evidence/nixon/brasa-rumbar.webp) · [Marcha histórica](https://github.com/harrysxavio/pixelnight/blob/bb240a4a5bae0a22fbff1a2cc5dd3d504f4e2529/docs/evidence/nixon/walk.webp) · [Aviso de ataque](evidence/nixon/n-danger.png) · [Comparación de técnicas](evidence/nixon/n-wolf-pause.png) · [Respuesta defensiva](evidence/nixon/n-reaction.png) · [Pantalla angosta](evidence/nixon/n-small.png)

## Qué se comprobó

Chromium 158, controles táctiles emulados y teclado, lienzo de 410 × 502. También se abrió el selector a 320 × 568. Con la pestaña sin red después de cargar por HTTPS privado, se recorrieron las siete zonas. Se habilitó la red para recargar el final. Luego, en almacenamiento aislado, se restauró un guardado anterior a la expansión con Confianza y se entró en la Hondonada sin repetir el rescate.

En una secuencia automatizada que lee las recomendaciones cada 150 ms, los cuatro encuentros duraron aproximadamente 16, 18, 24 y 23 segundos de simulación. No es una media de jugadores. La pausa conservó el estado visible durante nueve segundos simulados. Las pruebas de motor verifican que repetir solo Atacar pierde contra los cuatro rivales y que una combinación de acciones los vence. La defensa acertada abre 1,6 segundos de contraataque.

Se observaron los 16 índices de dibujo de cada uno de los cinco personajes en `drawImage`. La muestra de marcha tiene 55 cuadros a intervalos programados de 33 ms, sin HUD. El salto máximo de la máscara del avatar entre cuadros consecutivos bajó de 1104 a 235 píxeles en las tiras fuente y derivada, respectivamente. No equivale a una medición de fluidez percibida o FPS. [Manifiesto de animación y arte](CROSSINGS_ART.md).

## Ruta de control · contiene pistas

1. En el sendero, dejá que Rúmbar abra el arco. Seguí a la derecha hasta que cambie el botón central. En el [vado](evidence/nixon/n-ford.png), ofrecé luz. Agregá a [Luma](evidence/nixon/n-luma.png) en Criaturas. Está en reserva por defecto. Al rescatar a Velaria, tiene prioridad Velaria si no hay lugar para las dos.
2. En las ruinas activá el brasero con Tizara. Compará la Llamarada con el Latido contra el [lobo](evidence/nixon/n-wolf.png). Probá esquivar un zarpazo y defender un aullido. Ayudá a Velaria. Elegí seguir explorando.
3. En la [Hondonada](evidence/nixon/n-hollow.png), probá primero [un golpe](evidence/nixon/n-story.png) y luego dos. Mora libera el paso sin combatir. En el bosque examiná los hongos con Rúmbar, vencé a la polilla y liberá a Brizna.
4. Cruzá la [calzada](evidence/nixon/n-causeway.png), vencé a [Tenaza de Sal](evidence/nixon/n-salt.png) y llegá al santuario con Tizara y Velaria. Activá el sello, vencé a la campana y examiná el [altar](evidence/nixon/n-end.png). Para la secundaria, regresá por la calzada al bosque con Velaria y volvé a los hongos.

No se probaron teléfonos físicos, firmware ni reloj. Los cuadros son variaciones articuladas de arte existente. Queda pendiente una evaluación humana de la marcha y la dificultad. Los informes anteriores corresponden a versiones previas.
