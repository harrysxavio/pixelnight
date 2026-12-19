# El eco del Umbral · Validación web v1.2

[Acceso y controles](../README.md) · [Arte y recortes](ASSET_MANIFEST.md). Las evidencias nuevas pertenecen a `docs/evidence/v12/`, no a las seis capturas históricas del esquema.

**Método:** Chromium 158.0.8127.0 controlado con Playwright Core, en entorno temporal, y revisión visual de las capturas. No hubo prueba manual en dispositivo físico. Para la prueba táctil se abrió el HTTPS privado con emulación de 390 × 844, se cortó la red y se mantuvo pulsada la flecha derecha de 72 × 51 px. El personaje avanzó de 20 a 36 y quedó detenido al soltar. Las respuestas HTTPS de la página, CSS, tres módulos, tres hojas y el sendero coincidieron byte a byte con el proyecto.

| Criterio del prompt | Evidencia y límites |
|---|---|
| 1. Apertura | A 410 × 502 se ven el farol del avatar, Rúmbar, Tizara y una flor independiente sobre el fondo 04. |
| 2. Controles | Teclado y botones táctiles emulados. La marcha se limita al plano lateral; no hay movimiento libre en dos ejes. |
| 3. Movimiento | Hojas de ocho celdas, cambio de pose, desplazamiento de cámara y partículas. La prueba de render compara instantes y el modo reducido. |
| 4. Exploración | Flor, raíz sellada, brasero, acceso a las ruinas y regreso al sendero. Los límites y el bloqueo por falta de compañero se probaron en el motor. |
| 5. Apoyo | Latido automático, pausa con P durante la onda, apertura y fuego de Tizara por inclinación simulada. Velaria revela el secreto al regresar. Sin giroscopio físico probado. |
| 6. Combate | Aviso del lobo, esquiva, habilidad, ataque y victoria en navegador. El motor también verifica daño, guardia, retirada, derrota y reintento. |
| 7. Misión | Interacción con Velaria, elección de soltar la liana, vínculo Confianza y cierre; las otras dos ramas se probaron en el motor. |
| 8. Guardado | Recarga con red: vuelve a la misión completada. Continuar permite encontrar el secreto y reiniciar desde el sendero. Guardado inválido y almacenamiento bloqueado cubiertos en Node. |
| 9. Pantallas | Pausa, colección, diario, ajustes y partida. Anchos 320, 390, 410 y 1280 sin desborde horizontal. |
| 10. Accesibilidad | Ajuste de movimiento reducido y preferencia del sistema. Sin pista sonora, vibración ni permisos solicitados. |
| 11. Interacciones | El recorrido usa controles DOM sobre canvas, no capturas como botones. Los menús detienen el reloj de juego. |
| 12. Arranque | Servidor estático en 127.0.0.1:8765 y acceso por Tailscale existente. La prueba offline empieza después de cargar, no desde caché en frío. |

`node --test test/*.test.mjs`: 25/25 (9 aventura, 6 mundo, 10 históricos). `tools/prepare_art.py --check` reconstruyó los 12 PNG. El flujo de SpriteCook se aplicó localmente para identidad, recorte y alineación, sin MCP ni generación paga. Pillow procesó imágenes fuera del runtime. La guía de documentación se usó para separar arranque, procedencia y evidencia.

Los primeros ensayos detectaron una prueba que apuntaba a la brújula inactiva detrás de la pausa y capturas que consumían la fase corta de Latido. Se seleccionó el control del menú visible y se pausó antes de capturar. También se corrigió la transformación de espejo, se redujo la tipografía de combate y se desplazó el panel de recompensa para no tapar el rescate. La revisión nativa del recorte no arrancó: falta un modelo para `review-risk`. No se probó firmware Waveshare ni se presupone aprobación artística del usuario.

## Repetir el recorrido

1. Abrí el [sendero](evidence/v12/start.png), avanzá hasta **Inspeccionar flor** y seguí hacia la derecha. Abrí [Criaturas](evidence/v12/creatures.png) desde Pausa para cambiar la formación. La brújula muestra el [diario](evidence/v12/journal.png).
2. Con Rúmbar activo, acercate al sello y observá [la onda sin HUD](evidence/v12/latido.png) y [la apertura](evidence/v12/gate.png). Cruzá a las ruinas y tocá **Inclinar · simular** en el [brasero](evidence/v12/fire.png).
3. Ante el [aviso del lobo](evidence/v12/battle.png), esquivá; entre embestidas usá Habilidad y Atacar. Si te retiran, volvé a acercarte. En una pasada se agotó el tiempo de llegada al rescate tras el combate: la condición «explorar» no distinguía retirada de victoria. El ensayo siguiente comprueba el mensaje de victoria antes de avanzar.
4. Avanzá al extremo derecho, elegí cómo ayudar, guardá y recargá. Para encontrar el recuerdo, continuá hacia la izquierda y cruzá de vuelta a la flor.

[Captura de emulación móvil por HTTPS](evidence/v12/mobile.png). Las capturas de dispositivo documentan el viewport del navegador; no se simula una carcasa física.

[Grabación de marcha y Latido](evidence/v12/movement.webp): 87 cuadros del canvas de Chromium en 410 × 502, sin superposición DOM. Incluye escucha, carga, onda y principio de apertura. Reproducción a intervalo fijo de 110 ms; no mide los FPS del dispositivo.

## Resultado final

La partida final confirmó «El Lobo de sombra baja la cabeza y te deja pasar.» antes de acceder a la [decisión](evidence/v12/choice.png). La [misión completada](evidence/v12/mission.png) y la [recarga](evidence/v12/reload.png) muestran Confianza y el grupo sin quedar tapado. Después se desbloqueó el [secreto](evidence/v12/secret.png) y se reinició en x=20. Las capturas de combate preceden a la corrección de texto del HUD de «Lobo de Musgo» a «Lobo de sombra»; tras ella se verificaron la coincidencia del nombre, la sintaxis y las 25 pruebas, sin repetir el recorrido completo.
