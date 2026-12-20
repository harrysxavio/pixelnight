---
name: guardianes-gameplay
description: Design, implement, or tune the exploration loop, missions, companion bonds, saves, combat, or story pacing for Guardianes del Umbral. Trigger: gameplay feature or bug.
---

# Guardianes gameplay

Para nuevas criaturas o personajes aplica además [creación completa](../pixel-night-criatura/SKILL.md). El piloto visual es solo una etapa cuando la solicitud requiere una creación completa.

Para poderes, patrones y capacidades de entorno aplica [pixel-night-abilities](../pixel-night-abilities/SKILL.md). Usa la matriz de combate para los compañeros registrados y pruebas del controlador correspondiente para NPC o enemigos. Comprueba también el gesto corporal, que la matriz no evalúa.

Para destinos nuevos aplica [eventos](../pixel-night-eventos/SKILL.md). Conserva la ruta base y permite desvíos. Para cambios de interacción usa [UX/UI](../pixel-night-ux-ui/SKILL.md).

## Read first

Read `AGENTS.md`, `docs/START_HERE.md`, and the relevant acceptance evidence in `docs/NIXON.md`. Use `web/adventure.mjs` and `web/crossings.mjs` as gameplay authority. `web/watch.mjs` presents state; it must not duplicate engine rules. `web/tactics.mjs` owns battle timing, damage, intent, affinity, counterplay, and recommendations. `web/quests.mjs` defines milestone progression; `web/skills.mjs` pairs displayed skill copy with move effects.

## Design constraints

- Preserve a continuous offline game at 410 × 502. Keep desktop/mobile scaling, touch and keyboard controls, local save compatibility, and existing progress. Never casually clear or rename `guardianes-del-umbral:adventure:v1`.
- Keep the playable route coherent: `trail → ford → ruins → hollow → grove → causeway → shrine`, with a meaningful return path. Crossings change the adjacent scenery; clues and dialogue build toward the voice calling Nixon. Do not reset the player or reveal the ending prematurely.
- Treat companions as characters, not interchangeable damage numbers. The group has at most three active members; a player selects equipped abilities before a fight. Trust can recruit, soothe, or resolve a creature without combat, or make it a guardian. Give each encounter a readable, learnable pattern.
- Combat is real-time with **Tactical** pause. Telegraph intent, remaining seconds and damage. Explain why a move is useful, preserve cooldowns while paused, reward the correct defense with a counter window, and provide clear hit/heal/block/damage feedback. A repeat-attack-only policy must lose; a tested strategy that reads the encounter must win. Prevent free healing/cooldown loops and softlocks.
- Keep scene state separate from menu state and rendering. Use existing phase contracts (`explore`, `story`, `prepare`, `battle`, `choice`, `complete`) and public action IDs; do not mutate state behind the engine's back.
- Write dialogue and UI in the game's established Spanish/voseo voice; code, identifiers and tests remain English. Use original creatures; never borrow Pokémon or other protected characters.

## Workflow

1. Before editing, reproduce the behavior and write a focused public-interface test. Use isolated storage for mutations. Do not delete an assertion to force green.
2. Implement one bounded gameplay rule; update hints/journal and every active navigation route affected by it.
3. Run the focused test, then `node --test test/*.test.mjs`. Check `git diff --check`.
4. When the running route changes, play the affected section and an older saved state offline. Verify keyboard and touch. Record actual screenshots and remaining issues in `docs/NIXON.md`; browser success is not physical-watch proof.
5. Report the exact rule, changed paths, commands/results, save compatibility, and any unfinished interaction.

## Don't

Do not add dependencies/services without a reason. Do not emit state mutations during rendering. Do not assume a save came from the current version. Never claim pacing, fairness, FPS, hardware compatibility, or deployment success without observing the appropriate check.
