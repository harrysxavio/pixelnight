# Skills y agentes especializados para Guardianes del Umbral

[Guía breve para continuar el proyecto](START_HERE.md) · [Reglas obligatorias](../AGENTS.md) · [Evidencia de la aventura actual](NIXON.md) · [Decisiones de skills](SKILL_DECISION.md)

## Candidatos externos y selección

Las fuentes externas son referencias para evaluar, no instrucciones para instalar catálogos completos. Para skills de diseño/implementación de juegos, consultá [awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills); para arte y animación, revisá las fuentes de [SpriteCook](https://github.com/SpriteCook/skills) y su guía MCP. Antes de adoptar algo, comprobá el archivo exacto, revisión, licencia, formato del agente, compatibilidad con el runtime web y Gentle Shell/Pi, dependencias, comandos, red, permisos y costos. Los ejemplos oficiales de [Waveshare](https://github.com/waveshareteam/ESP32-S3-Touch-AMOLED-2.06) sirven para hechos de hardware, no como motor de juego.

No instales un catálogo completo ni skills específicas de Godot/Unity mientras el runtime activo sea canvas web. Registrá la decisión antes de importar herramientas. El flujo de referencias públicas está en [`SPRITECOOK_REFERENCE_PLAYBOOK.md`](SPRITECOOK_REFERENCE_PLAYBOOK.md) y no requiere cuenta, MCP ni créditos.

## Perfil líder del juego

`agents/guardianes-game-director.md` define la misión, la precedencia de instrucciones, el mapa actual del runtime, invariantes de gameplay, arte, verificación y límites de autonomía del agente responsable. Es el perfil local del proyecto; no requiere un servicio ni un motor extra. Usalo como contexto de rol cuando el runtime permita cargar perfiles, o incluilo en el handoff de un agente trabajador. La persona que integra sigue siendo responsable de la arquitectura y la entrega.

## Skills locales versionadas

Los directorios siguen el formato descubrible `SKILL.md` con frontmatter `name` y `description`. Son instrucciones prácticas creadas para la arquitectura real del juego, no promesas de herramientas externas.

| Skill | Activar cuando… | Fuente de verdad | Verificación mínima |
|---|---|---|---|
| `.agents/skills/guardianes-gameplay/SKILL.md` | Se toca exploración, historia, rescate, guardados, progresión, criaturas o combate táctico. | `web/adventure.mjs`, `web/crossings.mjs`, `web/tactics.mjs`, `web/skills.mjs`. | Una prueba de motor enfocada y la suite completa; partida antigua si cambia persistencia. |
| `.agents/skills/guardianes-pixel-art/SKILL.md` | Se crean, exportan, animan o integran sprites, fondos o efectos. | Fuentes y generadores en `tools/`, arte/manifest, `web/world.mjs`. | Regeneración determinista, conteo de cuadros y examen visual a 410 × 502. |
| `.agents/skills/guardianes-browser-acceptance/SKILL.md` | Se valida una interacción, layout, flujo, guardado, regresión u operación offline. | Entrada `web/index.html` → `web/watch.mjs` y contratos de `test/`. | Suite Node, browser, vista angosta cuando corresponde y reporte explícito de límites. |

Cargá solo la skill pertinente al trabajo. Antes de editar, leé `AGENTS.md` y `docs/START_HERE.md`. No hace falta enviar las tres skills completas a cada subagente.

## Art pipeline opcional

`.agents/skills/spritecook-*` contiene cinco piezas vendorizadas: workflow, generación, animación, pulido y atribución/licencia. Son referencias opcionales, no el pipeline del runtime ni requisito para jugar. Comprobá `docs/SKILL_DECISION.md` y `docs/ART_PIPELINE_SPRITECOOK.md` antes de usarlas. No activar MCP, solicitar acceso a cuenta ni generar arte con costo sin autorización explícita; el flujo local de base es el documentado en `docs/ASSET_MANIFEST.md`, `docs/EXPANSION_ART.md` y `docs/CROSSINGS_ART.md`.

## Qué había y qué se decidió

El repositorio ya incluía la carpeta `agents/guardianes-game-director.md`, este procedimiento de evaluación y skills de SpriteCook para arte. Faltaban instrucciones locales por función que enlazaran esas prácticas con los archivos activos y las verificaciones reproducibles de la aventura web. Por eso se añadieron tres skills de proyecto y se actualizó el perfil líder; no se instaló un catálogo externo, una dependencia ni un skill de motor incompatible.

Para candidatos externos, seguí la tabla de decisiones de `docs/SKILL_DECISION.md`: verificar fuente y licencia exacta, revisión/commit, formato de agente, compatibilidad con Pi y navegador, dependencias/permisos/uso de red y beneficios frente a las reglas locales. Adaptá o rechazá; nunca instales por cantidad. No se adoptó ninguna skill de Godot/Unity para la app canvas actual.

## Regla de integración y evidencia

Un agente no entrega por el solo hecho de terminar su skill. Ejecutá los comandos adecuados de la tabla, revisá la diff y reproducí la interacción en el navegador cuando cambie la experiencia. `docs/NIXON.md` describe la versión actual; `docs/PLAYTEST.md`, `docs/PLAYTEST_REPORT.md` y `docs/ECHOES.md` contienen contexto/evidencia histórica. Un navegador no demuestra compatibilidad o FPS del reloj.
