# Project instructions — Guardianes del Umbral

**Current handoff:** [docs/START_HERE.md](docs/START_HERE.md). The owner requests that all ongoing gameplay, simulator, test, skill, and documentation changes stay on `main` so the live preview always follows the integration branch. Use `web/index.html` → `web/watch.mjs`. The original first-slice constraints below are a baseline; the current game includes tactical battles, seven locations and the Nixon prologue. Do not revert to the older simulator.

## Product direction
- Build an original, playable night exploration and creature-rescue game for the Waveshare ESP32-S3-Touch-AMOLED-2.06 (410 × 502 display).
- The browser simulator must behave like a game: continuous scene, responsive input, animation, discovery, choices, and saved progress. Do not deliver a slide deck, static mockup, or menu-only prototype.
- Preserve the approved art direction in `docs/PROJECT_BRIEF.md`: intimate nocturnal mystery, warm humor, original creatures, pixel-art characters, layered 2.5D scenery, indigo/teal shadows, and restrained amber light.
- Do not copy Pokémon characters, names, sprites, sounds, or other protected franchise assets.

## Visual and animation requirements
- Keep the viewport proportion at 410 × 502. Scale cleanly for desktop and mobile without changing the in-game composition.
- Use intentionally authored pixel art or pixel-art sprites, with nearest-neighbor scaling where appropriate. Avoid blur, inconsistent outlines, mixed pixel sizes, and text too small for the watch.
- Keep avatar, companion, scenery, effects, and interface as separate layers/assets. Never use a single flattened generated illustration as the playable scene.
- Characters and creatures must move through actual animation frames. At minimum the first playable slice needs avatar idle/walk/examine/react and Rúmbar idle/walk/listen/pulse/celebrate.
- Include readable environment motion (for example fireflies, mist, foliage, water, or light), and skill effects with anticipation, activation, propagation, and resolution. Effects must communicate cause and result, not obscure the characters.
- Store sprite sheets with a manifest describing frame size, frame order, animation name, frame rate, and loop behavior. Keep source assets so later revisions do not require repainting from flattened screenshots.
- Use concept images as visual references when available. Treat them as direction, not production sprites. If images are unavailable to the coding workspace, report that clearly and request/import them; do not claim a visual match without comparing.
- Use `docs/SPRITECOOK_REFERENCE_PLAYBOOK.md` and `docs/ART_PIPELINE_SPRITECOOK.md` as the reference-first art workflow. Public documentation and tutorials are usable without MCP access.
- Treat SpriteCook MCP as optional. Do not make authorization, login, or MCP connectivity a prerequisite for research, implementation, or simulator progress. If an authorization prompt appears or one connection attempt fails, stop retrying and continue with public references, local assets/tools, and the offline simulator; record the blocker once.
- Only generate assets through SpriteCook when its service is available and the user has chosen that path. Save exported assets locally and track provenance in a manifest.
- When using SpriteCook, follow `docs/ART_PIPELINE_SPRITECOOK.md`: generate small approved pilots, review alignment and frame consistency, save editable/exported assets locally, and track provenance in a manifest.

## Skills and specialist agents
- Before implementation, follow `docs/GAMEDEV_SKILLS_AND_AGENTS.md`: inventory available skills, evaluate compatible game-development skills and references, and record an adopt/adapt/reject decision.
- Review the SpriteCook skills in `docs/SKILL_DECISION.md`; confirm Gentle Shell/Pi can use the MCP tools before connecting the account or generating assets.
- Do not install entire skill catalogs, opaque installers, global packages, or engine-specific skills before verifying compatibility and license.
- If no suitable external skill exists, use `agents/guardianes-game-director.md` as the project-local specialist profile, or create it and document its role.
- Keep one accountable lead agent. Delegate only bounded work with separate file ownership; use an independent read-only verifier for the playable build.

## Scope and interaction
- First playable slice: one compact night location, moving avatar with chosen companion, one automatically triggered companion ability that reveals a secret, one creature rescue, and a meaningful choice.
- The player must be able to try the whole slice without network access. Server sync is optional and must not block play.
- Provide touch controls and a browser test path (mouse/keyboard or simulated touch). Motion-sensor actions must have an on-screen alternative.
- Favor short, understandable interactions and visible quick wins. Optional ability-gated discoveries may reward revisiting; do not create unrecoverable main-story dead ends.

## Engineering and delivery
- Keep the simulator, firmware target, and hosting/deployment concerns clearly documented. A browser simulator is not proof that firmware runs on the physical watch.
- Prefer the smallest suitable stack already installed. Add dependencies, global tools, or services only when needed and explain why in the change summary.
- Keep this project isolated from Don Server Studio and its routes/data. Inspect hosting configuration before proposing or applying a route.
- Keep changes small and reviewable on the owner's requested `main` branch. Do not create/switch work branches unless the owner changes this instruction. Never overwrite unrelated files, credentials, or server configuration.
- Document decisions and acceptance evidence in the repository. Report exact run instructions, tested devices/viewports, known limitations, and screenshots.
- Never claim a feature, test, performance target, or deployment works unless it was actually run and observed.


## Locomotion standard
- For every bipedal/person walk cycle and every other legged character, follow [the 4×4 lateral walk-cycle guide](docs/PIXEL_NIGHT_MARCHA_4X4.md) and its `docs/assets/` references before authoring or integrating animation.
- Preserve consistent side-view orientation, cell dimensions, ground pivot, temporal order, foot contacts, weight transfer, limb alternation, and loop closure. A 4×4 sheet is not four camera directions unless explicitly specified by the asset contract.
- Adapt the gait to each anatomy: define the contact/support sequence for quadrupeds, multi-legged creatures, and other legged designs; retain the cycle/contact/loop QA principles, but do not reuse the biped skeleton as if it represented their anatomy.
- Document any new leg-count or gait-pattern contract alongside its sprite manifest and check it in the running game at target scale. This standard does not override approved character canon or other project constraints.


- Para criaturas cuadrúpedas, aplicar además la [guía de caminata cuadrúpeda](docs/PIXEL_NIGHT_CUADRUPEDO_4X4.md), que define el ciclo de cuatro tiempos usado como base, y adaptar el patrón a la especie antes de diseñar. Para cualquier criatura no cuadrúpeda, especificar su propia secuencia de apoyo y articulaciones; no extrapolar automáticamente el patrón mamífero.

- Para crear o corregir una caminata, lee [.agents/skills/pixel-night-walk/SKILL.md](.agents/skills/pixel-night-walk/SKILL.md). Para el explorador Brasa aplica [el contrato específico](docs/BRASA.md). La referencia histórica de pies sirve para la alternancia. El rediseño permite cambiar los píxeles.
