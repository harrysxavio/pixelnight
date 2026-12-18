# Prueba del primer ciclo

## Acceso privado

**URL:** <https://don-server.tail33bdb5.ts.net:8443/>

La URL es accesible solo desde dispositivos autorizados en el tailnet de Tailscale. En esta máquina, `tailscale serve status` ya mostraba la ruta HTTPS `:8443/ → http://127.0.0.1:8765` antes de publicar el juego; inicié el servidor estático únicamente sobre `127.0.0.1:8765`, sirviendo solo `web/`. No cambié Serve, TLS, proxy, firewall ni la ruta de Studio. Verifiqué HTTP 200 en la URL y en los módulos de la escena. Las rutas que ya existían en `:443/` y `:443/studio` respondieron HTTP 200 y siguen configuradas igual.

## Iniciar y detener

No hace falta instalar paquetes. Para iniciar una copia local en primer plano:

```sh
python3 -m http.server 8765 --bind 127.0.0.1 --directory "$HOME/games/guardianes-del-umbral/web"
```

Abrí `http://127.0.0.1:8765/`. Detené el proceso con `Ctrl+C`. Para acceso desde otros dispositivos del tailnet, la configuración privada ya existente publica este puerto en la URL de arriba; al detener el servidor, también se detiene esa vista previa.

La instancia de esta sesión quedó en segundo plano (PID observado: `1227161`). Para detener esa instancia ahora: `kill 1227161`.

## Controles

- Touch: mantené pulsadas las flechas de pantalla para moverte y soltá para detenerte; «Inspeccionar» y las opciones son botones táctiles.
- Teclado: flechas o WASD para andar, `E` para inspeccionar y `P` para pausar o reanudar.
- «Reiniciar» vuelve al sendero. El resultado de la elección se guarda en `localStorage` del navegador.

## Evidencia capturada

Capturas del Chromium que cargó la URL privada; las primeras cuatro son de 410 × 502 CSS px, la última de emulación táctil de 390 px de ancho:

1. `docs/evidence/01-sendero-410.png` — estado inicial.
2. `docs/evidence/02-latido-410.png` — onda del Latido subterráneo.
3. `docs/evidence/03-eleccion-410.png` — las tres decisiones, con foco de teclado en «Soltar una liana».
4. `docs/evidence/04-rescate-410.png` — rescate y resultado local «Confianza» guardado.
5. `docs/evidence/05-tactil-390.png` — la misma composición escalada para el viewport móvil emulado.
6. `docs/evidence/06-computador-1280.png` — marco 410 × 502 centrado en un viewport de escritorio 1280 × 800.

No son capturas de arte final. El diagrama de juego está marcado «ESQUEMA PROVISIONAL · ARTE Y REFERENCIAS PENDIENTES» y usa marcadores de contorno.

## Verificación observada

- `node --test test/game.test.mjs`: 7/7 pruebas pasan (movimiento, inspección, secuencia automática, puerta, tres opciones, persistencia y repetición; también pausa y almacenamiento inaccesible).
- `node --check web/main.mjs`: pasa.
- Chromium recorrió el ciclo desde el sendero, mantuvo el marco exacto 410 × 502, abrió la puerta, llegó a Velaria, seleccionó «Soltar una liana», rescató y volvió a cargar el guardado. Se verificaron pausa/reanudación, soltar la tecla, `E`, foco/Tab/Enter en la elección y ausencia de errores del navegador.
- Emulación de touch en 390 × 844: pulsación, objetivo de flecha ≥44 × 44 px, inspección y reinicio funcionan sin red una vez cargado el juego. No se tuvo acceso a un teléfono físico; es una prueba de Chromium, no de hardware.
- Anchos de 320, 360, 390 y 410 CSS px: sin desbordamiento horizontal. La prueba de escritorio a 1280 × 800 muestra el marco de 410 × 502 centrado.
- Las peticiones observadas fueron únicamente la página y sus módulos/hoja de estilo en el mismo origen. El ciclo de juego no necesita llamadas de red una vez cargado.

Una comprobación E2E inicial falló por selectores/expectativas del propio guion (incluía el estado `data-choice` del contenedor y buscaba «Confianza» en el texto de reacción, cuando el vínculo se muestra en el encabezado). Otra comparación estricta falló por redondeo de coma flotante en la altura CSS; se cambió a una tolerancia subpíxel. Las comprobaciones corregidas pasaron. No fueron fallos del juego.

## Qué está implementado y qué falta

El juego guarda la lógica de caminar/seguir al avatar, las acciones de inspección y reacción, la detección automática de Rúmbar, las etapas `listen → charge → wave → open`, el acceso al claro, las tres reacciones de Velaria, el rescate, el guardado local y el reinicio.

**No hay todavía pixel art, assets de SpriteCook, spritesheets, cuadros de animación, animaciones de personaje con cuadros, capas ambientales animadas ni manifest de assets.** Avatar, Rúmbar y Velaria se representan solo con marcadores esquemáticos; el pulso es un círculo SVG y el cambio de puerta es una forma de diagrama. Tampoco se inspeccionaron las imágenes compartidas: `docs/references/README.md` registra que sus páginas no cargaron imágenes. Aún no es la prueba de aprobación de estilo descrita en `docs/ART_PIPELINE_SPRITECOOK.md`.

No se verificó firmware en el Waveshare físico.
