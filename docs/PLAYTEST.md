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

- Touch: mantené pulsadas las flechas de pantalla para moverte y soltá para detenerte; «Inspeccionar» y las opciones son botones táctiles. En la cámara lateral, `←/→` recorren el sendero y `↑/↓` ajustan la profundidad.
- Teclado: flechas o WASD, `E` para inspeccionar y `P` para pausar o reanudar; las direcciones siguen el mismo eje lateral/profundidad que los botones.
- «Reiniciar» vuelve al sendero. El resultado de la elección se guarda en `localStorage` del navegador.

## Evidencia capturada

Capturas del Chromium que cargó la URL privada; las primeras cuatro son de 410 × 502 CSS px, la última de emulación táctil de 390 px de ancho:

1. `docs/evidence/01-sendero-410.png` — estado inicial.
2. `docs/evidence/02-latido-410.png` — onda del Latido subterráneo.
3. `docs/evidence/03-eleccion-410.png` — las tres decisiones, con foco de teclado en «Soltar una liana».
4. `docs/evidence/04-rescate-410.png` — rescate y resultado local «Confianza» guardado.
5. `docs/evidence/05-tactil-390.png` — la misma composición escalada para el viewport móvil emulado.
6. `docs/evidence/06-computador-1280.png` — marco 410 × 502 centrado en un viewport de escritorio 1280 × 800.

Estas seis capturas documentan la versión esquemática anterior, no la proyección lateral actual. No son sprites ni capturas de la animación actual, y no se presentan como assets integrados. La escena conserva el aviso «ESQUEMA PROVISIONAL · ARTE Y REFERENCIAS PENDIENTES».

## Verificación observada

- `node --test test/scene-rendering.test.mjs`: 3/3 pruebas pasan (proyección lateral, direcciones de pantalla y recorrido de Latido).
- `node --test test/*.test.mjs`: 10/10 pruebas pasan (lógica de juego existente más las tres reglas del renderizador).
- `node --check web/main.mjs` y `node --check web/scene-rendering.mjs`: pasan.
- El servidor local `http://127.0.0.1:8765/` respondió HTTP 200 después de la actualización. La URL privada también sirve HTTP 200 en `/`, `/main.mjs` y `/scene-rendering.mjs`, incluidos el `viewBox` lateral y el import del renderizador actual. Esto verifica disponibilidad y archivos servidos, no la observación visual en navegador.
- El recorrido Chromium citado por la versión anterior es histórico; no verifica la proyección ni las animaciones actuales.
- **La escena lateral y sus animaciones actuales no se verificaron visualmente en navegador.** No hay Chromium/Firefox ejecutable, proceso de navegador ni puerto de depuración disponible en esta sesión. No se hizo prueba en teléfono físico.

- No se añadió ninguna llamada de red al juego. La prueba offline en navegador queda pendiente hasta disponer de un navegador.

Las comprobaciones E2E y comparaciones de viewport descritas en el registro anterior pertenecen a la interfaz previa; no se presentan como prueba de esta actualización.

## Qué está implementado y qué falta

El juego conserva movimiento, seguimiento, inspección/reacción, disparo automático de Rúmbar, las etapas `listen → charge → wave → open`, el acceso al claro, las tres reacciones de Velaria, el rescate, el guardado local y el reinicio. El render actual proyecta esos estados en una escena SVG lateral sin alterar colisiones ni triggers, orienta los controles hacia la puerta, anima los marcadores según su `action`, y añade luciérnagas, anillo de carga, onda por el suelo y reacción de raíces/puerta. Las capas siguen la pausa y respetan movimiento reducido.

**No hay pixel art aprobado, assets SpriteCook, spritesheets ni cuadros de animación.** Avatar, Rúmbar y Velaria siguen siendo marcadores esquemáticos animados, no personajes con frames de producción. Los colores y formas solo representan la dirección textual del brief; no son una comparación visual con las referencias. `docs/references/README.md` registra que los enlaces compartidos no dieron imágenes, y las capturas locales son de la versión anterior. El pase visual en navegador y la aprobación de estilo siguen pendientes.

No se verificó firmware en el Waveshare físico.
