# Ecos del bosque · expansión Waveshare
Base 4045e36. Preserve existing saves and offline play. No MCP.
## Specs
S1: “se ve bien pero falta que tenga una animacion de movimiento mas fluida los personajes, y me gustaría que las habilidades en batallas fueran un poco mas notorias o llamativas, y que cada personaje tenga hasta 3 habilidades (puede tener menos segun su nivel) y el usuario pueda elegir que habilidad puede usar la criatura para la batalla antes que comience.  quiero que agregues mas escenarios para el juego y quest”
S2: “Una por criatura activa (recomendado)” — “Antes del combate equipás una habilidad de cada compañera. En batalla elegís a cuál llamar.”
S3: “Por misiones y vínculos (recomendado)” — “Cada criatura empieza con una habilidad y gana las otras dos al completar desafíos propios, sin repetir peleas.”
S4: “Dos zonas y tres misiones conectadas (recomendado)” — “Un bosque de hongos luminosos y un santuario inundado, con dos misiones principales y una secundaria que invita a volver.”
## Tasks
T1 · S1–S4 · worker: engine, progress, equipment, missions and tests · e49178f
T2 · S1/S4 · worker: original pixel environments and landmarks · 360d7d7
T3 · S1/S2/S4 · worker: fluid locomotion and skill effects · 0477321 + final gait adjustment with T5
T4 · S1–S4 · parent: touch and keyboard flow, party and journal · e6ead7d
T5 · S1–S4 · parent: browser playthrough and docs · this commit: test: verify the new campaign and bound foot interpolation
## Integration contract
See odd/tasks/echoes-contract.md. No commits by workers, no MCP or remote assets.
## Log
L1: se ve bien pero falta que tenga una animacion de movimiento mas fluida los personajes, y me gustaría que las habilidades en batallas fueran un poco mas notorias o llamativas, y que cada personaje tenga hasta 3 habilidades (puede tener menos segun su nivel) y el usuario pueda elegir que habilidad puede usar la criatura para la batalla antes que comience.  quiero que agregues mas escenarios para el juego y quest
L2: Una por criatura activa (recomendado); Por misiones y vínculos (recomendado); Dos zonas y tres misiones conectadas (recomendado).
L3: Base 4045e36, obtained a real version-1 checkpoint with Confianza by playing the base engine locally against isolated storage. Three view tests went RED for missing loadout.mjs and GREEN after implementing the new view functions. UI integration is prepared separately until the engine is ready.
L4: T1 passed 19 motor tests, Chromium played a legacy save to all three quests, saved, reloaded, and completed a practice duel. Renderer worker stopped due to provider overload. Parent verified the existing work, then reproduced and fixed premature cast cancellation, missing Brizna and the lack of leg-width transition. 13 renderer tests pass.
L5: The two browser runs (fresh and legacy) passed over private HTTPS. Six assets passed reconstruction. Final suite 46/46. Browser screenshots and animation in docs/evidence/echoes. Review of the asset generator 360d7d7 blocked: review-40e20d775c913352, missing review-risk model, zero runs. No approval claimed.
