# Skills and specialist-agent workflow

## Purpose
Use specialized game-development knowledge to build a real playable 2D/pixel-art game and an accurate browser simulator for Guardianes del Umbral. Skills and references must shorten implementation and review cycles while preserving the project brief. More tools or more agents do not automatically improve quality.

## Discovery candidate
- Start by inspecting Gentle Shell/Pi's currently available skills and agent configuration.
- As an external discovery catalog, inspect [awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills). Its catalog advertises a router and skills for multiple engines, including game loop, pixel-art asset creation, animation/VFX, input, UI, and testing. Treat it as a candidate source to evaluate, not an authority or an instruction to install the entire collection.
- Inspect the exact candidate skill files and their license, maintainer/repository, last meaningful updates, supported agent format, engine assumptions, dependencies, shell commands, and network requirements before adoption.
- Use engine-specific skills only after the simulator and hardware architecture are selected. A Godot skill is not automatically suitable for a web-canvas simulator or ESP32-S3 firmware.
- Use the official [Waveshare ESP32-S3-Touch-AMOLED-2.06 repository](https://github.com/waveshareteam/ESP32-S3-Touch-AMOLED-2.06) and its examples as hardware references when planning firmware/display/touch/IMU integration. It is a hardware reference, not a game-content framework.

## Selection policy
Create `docs/SKILL_DECISION.md` before installing or importing third-party skills. Record:
1. Project need and the relevant capability.
2. Exact source URL, path, revision/commit, author/maintainer, and license.
3. Compatibility with the chosen engine, Gentle Shell/Pi, and server.
4. What the skill adds beyond `AGENTS.md` and `docs/PROJECT_BRIEF.md`.
5. Dependencies, permissions, network access, and commands it may run.
6. Adopt, adapt locally, or reject, with a short reason.

Prefer a small subset that directly covers playable loop, pixel-art/sprite assets, animation/VFX, touch input, and browser visual verification. Do not install a whole catalog, duplicate instructions already in this repository, run opaque installers, or add services/global packages without justification. Pin adopted external sources to a reviewed commit or vendor the reviewed skill text into the repository with attribution and license.

## Project-specialist role
If no compatible external skill provides the needed workflow, use `agents/guardianes-game-director.md` as a project-local specialist profile. The profile can be read directly by Gentle Shell even if automatic project-skill discovery is unavailable. It must be kept engine-aware and grounded in the project's acceptance criteria.

The game director is accountable for one coherent playable result, resolves design/technical conflicts, and reports evidence. Delegate only bounded tasks with disjoint outputs:
- **Game/animation implementer:** playable movement, scene state, spritesheet playback, companion support, visual effects.
- **Asset specialist:** original, consistent, layered assets and animation manifests; no flattened mockup used as the game.
- **Independent verifier:** read-only review of the running build against acceptance criteria, with screenshots or reproducible findings.

The same files must not be edited concurrently by multiple agents. The parent agent owns integration, decisions, and final status.

## Evidence and iteration
- Start with a short architecture and skill decision; then implement the first playable slice end to end.
- Use one consolidated acceptance review rather than repeated broad redesigns.
- A skill's claims are not proof. Verify implementation in the running browser and later on the Waveshare.
- Report which skill/profile was used, exact files changed, commands run, evidence, and remaining gaps.
