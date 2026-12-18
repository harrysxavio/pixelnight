# Game-development skills decision

## Current decisions
- **Project specialist profile active:** `agents/guardianes-game-director.md`. Gentle Shell can be explicitly asked to read it; the project does not depend on external skill discovery.
- **SpriteCook public reference workflow adopted:** `docs/SPRITECOOK_REFERENCE_PLAYBOOK.md` captures its official guidance on themes, references, animation, cleanup, export, and game techniques. This work requires no SpriteCook account or MCP authorization.
- **SpriteCook production workflow adopted as a review gate:** follow `docs/ART_PIPELINE_SPRITECOOK.md` for identity lock, small pilot, frame cleanup, asset export, manifest, and visual approval.
- **SpriteCook MCP is optional and unverified in Gentle Shell/Pi:** public docs describe the service, but the project does not depend on connecting it. Do not initiate or retry authorization just to continue project research or implementation. If actual generation later requires MCP and a prompt appears, stop that attempt and continue with the reference-first/local workflow. Verify the selected route only when a concrete asset task needs it.
- **SpriteCook skill repo:** https://github.com/SpriteCook/skills. It is MIT-licensed and provides `spritecook-workflow-essentials`, `spritecook-generate-sprites`, `spritecook-polish-sprites`, `spritecook-animate-assets`, UI-kit guidance, and a Godot-specific export skill. Evaluate a narrow subset only; do not install all skills by default. The Godot export skill is conditional on selecting Godot.
- **Game-development skill catalog candidate:** https://github.com/gamedev-skills/awesome-gamedev-agent-skills. It advertises Apache-2.0 licensing, a skill router and skills across engines, including playable game loop, asset creation, web playtesting, and effects. It is a discovery source, not an instruction to install the entire catalog. Exact revision and relevant skills still require review.
- **Hardware reference adopted:** official Waveshare examples at https://github.com/waveshareteam/ESP32-S3-Touch-AMOLED-2.06 for board-specific display, touch, IMU, storage and firmware facts. These examples do not replace a game runtime or art workflow.

## Why no broad install
The final browser simulator and later firmware do not yet share a selected engine. The skill catalogs contain engine-specific instructions; blindly importing all skills could add conflicting workflows and unnecessary tools. SpriteCook MCP/Pi compatibility also needs an actual check. Keep the local director profile as the reliable fallback.

## Required audit before importing/connecting
The implementing agent must inspect exact repository revisions and skill files, then record:
- reviewed commit hash, exact skill paths, author/maintainer, and license;
- compatibility with the chosen engine, Gentle Shell/Pi, and server;
- what each skill adds beyond the project profile and briefs;
- install/configuration commands, dependencies, permissions, account authentication, network access, and credit requirements;
- adopt/adapt/reject decision;
- evidence the selected skill loads and performs one bounded task;
- for SpriteCook, a quoted credit estimate before a multi-asset run and a reviewed avatar/Rúmbar pilot before continuing.

Do not run a setup installer until its commands and files are reviewed. Never put account tokens or credentials in GitHub or chat. If authentication is needed, use SpriteCook's supported sign-in flow in the intended client and let the user complete it.

## Narrow candidate set
After confirming stack and access, evaluate only what the first scene needs:
- game-loop/vertical-slice skill;
- pixel-art asset/spritesheet generation and animation;
- sprite cleanup/frame alignment;
- web visual playtest;
- SpriteCook MCP workflow/generation/animation/polish skills if the MCP connection works.

Use no more than the necessary subset. Keep `docs/ART_PIPELINE_SPRITECOOK.md` as the local quality contract even if external skills are adopted.
