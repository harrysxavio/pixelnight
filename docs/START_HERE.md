# Empezá acá · Guardianes del Umbral

**Estado:** aventura web jugable, capítulo «El nombre del río». Siete zonas. No es firmware. La rama activa de desarrollo e integración es `main` en `harrysxavio/pixelnight`; mantené el simulador y las pruebas en esa rama, como pidió el propietario.

Para actualizar el simulador privado en Don Server, consulta [publicación, verificación y reversión](PRIVATE_PREVIEW_DEPLOY.md).

Consulta primero [AGENTS.md](../AGENTS.md). Para composición, abre [dirección visual](ARTE.md).

La ruta opcional de Nival está descrita en [La cueva del Aliento Azul](ICE_CAVE.md), con arte animado y comandos de reproducción.
La misión del taller, la reparación de Bito y sus criterios de aceptación están en [Un latido de cobre](TALLER_DROIDE.md).

Para crear o corregir recursos elige la fila de [calidad por tipo](CALIDAD_DE_ELEMENTOS.md). Para poderes usa [habilidades](../.agents/skills/pixel-night-abilities/SKILL.md). Comprueba la navegación de guías con `node --test test/creation-guides.test.mjs`.

## Primeros cinco minutos

Si aún no tenés una copia, después de la publicación:

```sh
git clone --branch main --single-branch https://github.com/harrysxavio/pixelnight.git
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

## Entrada

Lee [AGENTS.md](../AGENTS.md) y el [índice de procedimientos](GAMEDEV_SKILLS_AND_AGENTS.md). La entrada es web/index.html → web/watch.mjs. main.mjs, game.mjs, scene-rendering.mjs y style.css pertenecen al prototipo anterior.

## Reglas que evitan regresiones

- El motor no conoce el DOM. `createAdventure(storage)` expone `state`, `act(id)` y `tick(segundos, eje)` con eje −1, 0 o 1. Para una prueba, usá almacenamiento aislado. No escribas directamente en `state`. La vista presenta las decisiones, no calcula el daño.
- `explore` → `story` → `explore` para los cruces; `prepare` → `battle` → `explore` para encuentros. En la web, createRounds espera en choose y luego resuelve player → wind → reply. El rescate usa `choice` → `complete` → `continue`. `screen` es el menú local, no otra fase del motor.
- Ruta: `trail → ford → ruins → hollow → grove → causeway → shrine`. Derecha hasta x ≥ 90 e inspeccionar; izquierda hasta x ≤ 10 para volver. En vado y hondonada se decide cerca de x = 45; en zonas de combate suele haber un obstáculo en 35 y preparación en 65. [Recorrido comprobado con capturas](NIXON.md).
- `guardianes-del-umbral:adventure:v1` en localStorage por origen. No renombres la clave. Validá al cargar, mantené opcionales los campos nuevos para partidas anteriores y guardá un punto seguro, no un reloj a medio combate. `test/expansion.test.mjs` contiene un ejemplo anterior al capítulo.
- Tres activos como máximo. Cada uno equipa una técnica y descansa por separado. En la web usar createAdventure con turns:true y speed:20. El motor temporizado permanece para compatibilidad. Verificar la UI real y la espera indefinida.
- El lienzo mide 410×502 y el suelo está en y=355. Consulta [Brasa](BRASA.md) para el héroe y [travesías](CROSSINGS_ART.md) para otras tiras.
- Los PNG listos para jugar y el paquete conceptual original están en Git, en `web/assets/` y `docs/references/Guardianes_del_Umbral_Arte_y_Prompt_v1.2_FINAL.zip`. Para regenerar solo las nuevas travesías y marchas usá los PNG del repo, Pillow 13.0.0, NumPy 2.5.5 y OpenCV 5.1.0 en un entorno temporal. No actives OAuth, MCP ni generación de pago. No hace falta tocar Tailscale ni Don Server Studio.

## Cierre de un cambio

1. Registrá la petición concreta, reproducí el fallo y elegí la prueba del módulo afectado. Modificá una sola mecánica por vez. No borres aserciones para hacer que pasen.
2. Ejecutá la prueba enfocada y después `node --test test/*.test.mjs`. Corré `git diff --check`. Las pruebas de Node no sustituyen una partida en navegador.
3. Si cambia el juego, seguí [la ruta de aceptación](NIXON.md), verificá controles táctiles y teclado, una recarga y juego sin red después de cargar. Capturá el estado afectado. No pruebes con datos del jugador. Si cambia un control, corregí [el manual](../README.md).
4. Informá rama, commit, archivos, resultados, limitaciones y próxima acción. No publiques credenciales, datos locales ni dependencias temporales. No afirmes que se probó el dispositivo físico sin hacerlo.
