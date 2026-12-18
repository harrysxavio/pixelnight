# Game-development skills decision

## Current decision
- **Use the local specialist profile now:** `agents/guardianes-game-director.md`. Gentle Shell can be explicitly asked to read this file, so the project is not blocked by uncertain automatic skill discovery.
- **Hardware reference adopted:** official Waveshare examples at https://github.com/waveshareteam/ESP32-S3-Touch-AMOLED-2.06 for board-specific display, touch, IMU, storage and firmware facts. These examples do not replace a game runtime or art workflow.
- **Third-party skill pack: evaluate before narrow adoption.** Candidate: https://github.com/gamedev-skills/awesome-gamedev-agent-skills. Its public README lists an Apache-2.0 license, a routing skill and 82 skills across game engines, including Game Loop, pixel-art asset creation, web-game playtest and visual-effect guidance. It reports compatibility with Codex and several other coding agents; Gentle Shell/Pi compatibility must be tested rather than assumed.

## Why we are not installing the whole catalog
The final browser simulator and later firmware do not yet share a selected engine. The catalog contains engine-specific instructions; blindly importing all skills could add conflicting workflows and unnecessary tools. First choose and pin the simulator stack, then inspect only the exact skill files that match it.

## Required audit before importing any third-party skill
The implementing agent must inspect the exact repository revision and exact candidate `SKILL.md` files, then record in this document:
- reviewed commit hash and skill paths;
- license and attribution requirements;
- compatibility with Gentle Shell/Pi and the selected stack;
- local commands, dependencies, network access and permission needs;
- adopt/adapt/reject decision for each skill;
- verification that the chosen skill loads and influences a small bounded task.

Potential candidates to evaluate, if present and compatible, are:
- a game-loop/vertical-slice skill;
- a pixel-art asset or spritesheet skill;
- a web-game visual-playtest skill;
- a visual-effects/animation skill for the chosen engine.

Use no more than the necessary subset. Do not run an opaque installer or a catalog-wide installation without a separate written justification.

## Project profile
The local game-director profile remains active regardless of external skill adoption. It owns scope, art consistency, integration and evidence. Bounded helpers may implement assets or gameplay in disjoint files; an independent verifier should review the running simulator read-only.
