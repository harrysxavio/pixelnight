# Empezá acá · Guardianes del Umbral

**Estado:** aventura web jugable, capítulo «El nombre del río». Siete zonas. No es firmware. Para continuar, usá la rama `feature/first-playable` del repositorio `harrysxavio/pixelnight`. No reemplaces esa rama con `main`: al preparar esta entrega las dos historias habían divergido.

## Primeros cinco minutos

Si aún no tenés una copia, después de la publicación:

```sh
git clone --branch feature/first-playable --single-branch https://github.com/harrysxavio/pixelnight.git
cd pixelnight
```

Si ya estás en una copia, no clones encima. Desde la raíz:

```sh
git status -sb
git log -1 --oneline
node --test test/*.test.mjs
python3 -m http.server 8765 --bind 127.0.0.1 --directory web
```

Versiones verificadas: Node 24.18.0 y Python 3.12.3. No ejecutes `npm install`. Si el puerto está ocupado, usá otro y cambiá la URL. Abrí <http://127.0.0.1:8765/> en una ventana privada. En una partida nueva aparece **El nombre del río**. Tocá Escuchar, Seguir el rastro y mantené →. Si no ves `web/watch.mjs`, comprobá la rama y la raíz servida. Si ya hay una partida, usá Pausa → Volver a oír la voz, no Nueva partida. Cerrá el servidor con Ctrl+C.

## Qué leer según la tarea

Leé [las reglas del proyecto](../AGENTS.md) y **una** fila. No cargues todo el historial en el contexto. La entrada activa es `web/index.html` → `web/watch.mjs`. Los archivos `web/main.mjs`, `web/game.mjs`, `web/scene-rendering.mjs` y `web/style.css` son del prototipo anterior y no controlan esta aventura. Las skills locales específicas están en `.agents/skills/guardianes-*`; el perfil accountable está en `agents/guardianes-game-director.md`. Ver [el índice de skills y agentes](GAMEDEV_SKILLS_AND_AGENTS.md).

| Quiero cambiar… | Empezar por | Probar desde la raíz |
|---|---|---|
| Intro de Nixon, menú o control | Skill `.agents/skills/guardianes-browser-acceptance/SKILL.md`; `web/watch.mjs` (`menu`, `action`, `update`), `web/guidance.mjs`, `web/river.css` | `node --test test/guidance.test.mjs test/loadout.test.mjs` y navegador |
| Viaje, rescate, retorno, guardado | Skill `.agents/skills/guardianes-gameplay/SKILL.md`; `web/adventure.mjs`, `web/crossings.mjs`, `web/quests.mjs` | `node --test test/adventure.test.mjs test/crossings.test.mjs test/expansion.test.mjs` |
| Dificultad o poderes | `web/tactics.mjs`, `web/skills.mjs`, `web/encounter.mjs`, `web/loadout.mjs` | `node --test test/tactics.test.mjs test/expansion.test.mjs` |
| Marcha, capas o efectos | Skill `.agents/skills/guardianes-pixel-art/SKILL.md`; `web/world.mjs`, `web/motion.mjs`, `web/effects.mjs`; [arte](CROSSINGS_ART.md) | `node --test test/world.test.mjs test/handoff.test.mjs` y revisar la marcha en Chromium |
| Referencias y reproducción | [Base](ASSET_MANIFEST.md) → [bosque y santuario](EXPANSION_ART.md) → [travesías y marcha](CROSSINGS_ART.md) | Ver los comandos `--check` de cada manifiesto |

## Reglas que evitan regresiones

- El motor no conoce el DOM. `createAdventure(storage)` expone `state`, `act(id)` y `tick(segundos, eje)` con eje −1, 0 o 1. Para una prueba, usá almacenamiento aislado. No escribas directamente en `state`. La vista presenta las decisiones, no calcula el daño.
- `explore` → `story` → `explore` para los cruces; `prepare` → `battle` → `explore` para encuentros. `tactical` congela el tiempo **dentro** de `battle`. El rescate usa `choice` → `complete` → `continue`. `screen` es el menú local, no otra fase del motor.
- Ruta: `trail → ford → ruins → hollow → grove → causeway → shrine`. Derecha hasta x ≥ 90 e inspeccionar; izquierda hasta x ≤ 10 para volver. En vado y hondonada se decide cerca de x = 45; en zonas de combate suele haber un obstáculo en 35 y preparación en 65. [Recorrido comprobado con capturas](NIXON.md).
- `guardianes-del-umbral:adventure:v1` en localStorage por origen. No renombres la clave. Validá al cargar, mantené opcionales los campos nuevos para partidas anteriores y guardá un punto seguro, no un reloj a medio combate. `test/expansion.test.mjs` contiene un ejemplo anterior al capítulo.
- Límite de tres activos; cada uno equipa una técnica antes de pelear. Una recarga compartida. El rol de cada movimiento está en `MOVES`; su texto, en `SKILLS`. Actualizá los dos y comprobá que el aviso recomiende una acción utilizable.
- El lienzo mide 410 × 502, suelo y = 355. No agrandes el lienzo para corregir CSS. `world.mjs` carga las tiras `*-walk.png` y usa el muestreo anterior solo si faltan. El exportador genera los cuadros; la velocidad y el espaciado en pantalla dependen del motor y de `motion.mjs`.
- La marcha lateral usa `hero-walk-v7.png`: 16 poses consecutivas F01–F16, todas hacia la derecha en orden temporal; al ir a la izquierda el motor refleja cada cuadro sin cambiar el orden. La fase avanza con la distancia recorrida y cada cuadro se alinea al mismo pivote de suelo. El contrato está en `docs/AVATAR_WALK_V7.md`; la guía completa, el JSON articular y sus referencias están en `docs/animation/walk-guide/`.
- Los PNG listos para jugar y el paquete conceptual original están en Git, en `web/assets/` y `docs/references/Guardianes_del_Umbral_Arte_y_Prompt_v1.2_FINAL.zip`. Para regenerar solo las nuevas travesías y marchas usá los PNG del repo, Pillow 13.0.0, NumPy 2.5.5 y OpenCV 5.1.0 en un entorno temporal. No actives OAuth, MCP ni generación de pago. No hace falta tocar Tailscale ni Don Server Studio.

## Cierre de un cambio

1. Registrá la petición concreta, reproducí el fallo y elegí la prueba de la tabla. Modificá una sola mecánica por vez. No borres aserciones para hacer que pasen.
2. Ejecutá la prueba enfocada y después `node --test test/*.test.mjs`. Corré `git diff --check`. Las pruebas de Node no sustituyen una partida en navegador.
3. Si cambia el juego, seguí [la ruta de aceptación](NIXON.md), verificá controles táctiles y teclado, una recarga y juego sin red después de cargar. Capturá el estado afectado. No pruebes con datos del jugador. Si cambia un control, corregí [el manual](../README.md).
4. Informá rama, commit, archivos, resultados, limitaciones y próxima acción. No publiques credenciales, datos locales ni dependencias temporales. No afirmes que se probó el dispositivo físico sin hacerlo.

## Contexto para pegar en una sesión nueva

> Estoy en Guardianes del Umbral, rama feature/first-playable. Leé AGENTS.md y docs/START_HERE.md. Comprobá `git status -sb` y corré la prueba del área. Usá web/watch.mjs como entrada, no el prototipo. Conservá guardados y controles. Mi cambio concreto es: …

**Histórico, no instrucciones vigentes:** `docs/PLAYTEST.md`, `docs/PLAYTEST_REPORT.md`, `docs/ECHOES.md` y `odd/tasks/` explican entregas y decisiones anteriores. La exclusión inicial del combate en el brief quedó superada. La verificación actual y sus límites se encuentran en [NIXON.md](NIXON.md). No hay una medición de FPS del reloj ni garantía de aprobación visual. La próxima comprobación útil es que una persona juegue sin conocer la solución y valore el ritmo, los avisos y los cambios de dirección.

