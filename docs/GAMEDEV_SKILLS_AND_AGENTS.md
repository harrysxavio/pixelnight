# Skills and specialist-agent workflow

## Purpose
Use specialized game-development knowledge and art tools to build a real playable 2D/pixel-art game and an accurate browser simulator for Guardianes del Umbral. Skills and references must shorten implementation and review cycles while preserving the project brief. More tools or more agents do not automatically improve quality.

## Discovery candidates
- Start by inspecting Gentle Shell/Pi's currently available skills and agent configuration.
- For game-design and implementation skills, inspect [awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills). Its catalog advertises a router and skills for multiple engines, including game loop, pixel-art asset creation, animation/VFX, input, UI, and testing. Treat it as a candidate source to evaluate, not an authority or an instruction to install the entire collection.
- For asset creation and sprite animation, inspect the official [SpriteCook Agent Skills](https://github.com/SpriteCook/skills) and the [SpriteCook MCP setup guide](https://www.spritecook.ai/agents). Candidate capabilities include style-consistent generation, animation, sprite cleanup, asset manifests, and MCP-assisted export.
- SpriteCook lists Codex and several other editors; Gentle Shell/Pi is not explicitly confirmed in the supported-editor list. Verify that the MCP server and skill workflow actually load in the current Gentle Shell session before relying on them.
- Inspect exact candidate skill files and their license, maintainer/repository, reviewed revision, supported agent format, engine assumptions, dependencies, shell commands, account authentication, credit costs, and network requirements before adoption.
- Use engine-specific skills only after simulator and hardware architecture are selected. A Godot export skill is not automatically suitable for a web-canvas simulator or ESP32-S3 firmware.
- Use the official [Waveshare ESP32-S3-Touch-AMOLED-2.06 repository](https://github.com/waveshareteam/ESP32-S3-Touch-AMOLED-2.06) and its examples as hardware references when planning firmware/display/touch/IMU integration. It is a hardware reference, not a game-content framework.

## Selection policy
Create/update `docs/SKILL_DECISION.md` before installing or importing third-party skills. Record:
1. Project need and the relevant capability.
2. Exact source URL, path, revision/commit, author/maintainer, and license.
3. Compatibility with the chosen engine, Gentle Shell/Pi, and server.
4. What the skill adds beyond `AGENTS.md` and the project briefs.
5. Dependencies, permissions, account access, network access, credit use, and commands it may run.
6. Adopt, adapt locally, or reject, with a short reason.
7. For SpriteCook, whether MCP access works and whether the pilot asset was reviewed before a larger generation batch.

Prefer a small subset that directly covers playable loop, pixel-art/sprite assets, animation/VFX, touch input, and browser visual verification. SpriteCook assets require their separate review pipeline in `docs/ART_PIPELINE_SPRITECOOK.md`. Do not install a whole catalog, duplicate instructions already in this repository, run opaque installers, spend credits on large batches without checking the estimate, or add services/global packages without justification. Pin adopted external sources to a reviewed commit or vendor the reviewed skill text into the repository with attribution and license.

## Project-specialist role
Use `agents/guardianes-game-director.md` as the accountable project-local specialist profile. Gentle Shell can be explicitly asked to read it even if automatic project-skill discovery is unavailable. Keep it engine-aware and grounded in acceptance criteria.

The game director owns one coherent playable result and resolves design/technical conflicts. Delegate only bounded tasks with disjoint outputs:
- **Game/animation implementer:** playable movement, scene state, spritesheet playback, companion support, visual effects.
- **Asset specialist:** original, consistent, layered assets and animation manifests; no flattened mockup used as the game.
- **Independent verifier:** read-only review of the running build against acceptance criteria, with screenshots or reproducible findings.

The same files must not be edited concurrently by multiple agents. The parent agent owns integration, decisions, and final status.

## Evidence and iteration
- Start with a short architecture and skill decision; then implement the first playable slice end to end.
- Use one small art pilot and one consolidated acceptance review rather than repeated broad redesigns.
- A skill's or service's claims are not proof. Verify exported frames and the running browser, then the physical Waveshare separately.
- Report which skill/profile was used, exact files changed, commands run, evidence, credit use, and remaining gaps.
