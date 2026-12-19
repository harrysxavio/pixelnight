# SpriteCook asset workflow for Guardianes del Umbral

## Purpose and boundary
SpriteCook may be used as a production tool for original pixel-art assets, character animation, environment motion, and consistent visual packs. The game runtime, interaction, logic, hit/trigger behavior, and performance remain implemented and reviewed in this repository. Generated art is not automatically approved just because it looks attractive.

The production principles in this document apply whether art is authored locally or generated with SpriteCook. For the public reference workflow, use `docs/SPRITECOOK_REFERENCE_PLAYBOOK.md`; no account, MCP, credits, or authorization are needed.

SpriteCook MCP is optional. Do not request or retry authorization as a prerequisite to building or testing the game. If an authorization prompt appears or one connection attempt fails, stop and continue using public documentation, existing project art, and local tools. Record the blocker once. Only use the service for actual generation when access is available and the user chooses that route.

## Before first use
1. For research and implementation, read `docs/SPRITECOOK_REFERENCE_PLAYBOOK.md` first. This requires no account access.
2. Before actual SpriteCook generation, confirm the user selected that path, verify the account/session access and shown credit estimate, and begin with one small pilot. Do not launch a multi-asset batch without reviewing the pilot.
3. Do not probe or repeatedly retry Gentle Shell/Pi MCP authorization. If SpriteCook tools are not already available, keep going with public references and local tools; the simulator must remain offline-capable.
4. If the web editor is used manually, export genuine image/sprite-sheet files into the repository. Do not make the game depend on transient URLs or account access.
5. Make project concept references accessible as actual images before claiming a visual match. Chat share URLs may not be direct image files.

## Art production steps
### 1. Lock character identity and framing
- Use the approved ChatGPT concept art as direction for the palette, proportions, mood, and character relationship.
- Decide and record one camera/perspective for the playable scene before creating production animation sets. The first walk-cycle reference is side-view; confirm that this remains the desired playable view before generating the full set.
- The current playable build uses a lateral side view on a ground plane, with 2.5D depth from separate scenery layers and restrained parallax. This records the implemented camera, not a claim that inaccessible chat images were visually matched. Revisit it only as part of a concrete art change.
- Create one base avatar and one base Rúmbar with transparent backgrounds, a consistent pixel grid, stable outlines, recognizable silhouettes, and a compact palette.
- Save approved bases as reusable SpriteCook assets and record their `asset_id` values. Use these assets as references for subsequent animations and matching creatures.
- Review a true-size preview in the 410 × 502 game composition before approving the style.

### 2. Generate only the first playable set
Start with a pilot, then review before spending on more:
- Avatar: idle, walk, inspect/react.
- Rúmbar: idle, walk, listen, Latido subterráneo, celebrate.
- One environmental sample: firefly or luminous plant.
- One ability-effect sample: amber ground-pulse rings.

For each asset, keep the character facing, feet/ground anchor, frame size, scale, palette, light direction, and outline consistent. Describe the exact action and emotional intent; do not rely only on generic prompts such as “walk” for a complex action.

### 3. Review and polish frames
- Preview at native pixel size and in the actual game scene.
- Check every frame for silhouette changes, unwanted accessory changes, missing pixels, background residue, palette drift, flicker, and foot/anchor jitter.
- Align animation frames to a stable anchor. The feet should stay planted in idle and land consistently during a walk cycle.
- Use SpriteCook's frame editor/onion-skin/alignment tools or another reviewed pixel editor to correct defects. Regenerate only when editing cannot fix the issue.
- Review loops at actual playback speed and verify that the first and last frames connect cleanly. Actions such as listening, pulsing, and revealing the door should play once and resolve into a stable state.

### 4. Separate art from runtime
- Keep characters, scenery, glow, particles, and user interface as separate sprites or layers.
- Use SpriteCook for authored assets and animation frames; use the game runtime for particle motion, parallax, timing, scene transitions, and input when that is the smaller and more reliable implementation.
- Do not use a generated whole-scene illustration as a flattened in-game background.
- Import genuine source PNGs/spritesheets into the repository; do not make the game depend on transient SpriteCook URLs or the SpriteCook account remaining online.

## Asset manifest
Maintain `assets/manifest.json` (or a documented equivalent) with:
- asset name and stable project ID;
- asset type, source path, and original SpriteCook `asset_id` when applicable;
- reference asset IDs and approved design version;
- frame width/height, frame count, row/column layout, frame order, FPS, loop flag, and anchor;
- transparency/palette notes, file format, and license/usage note;
- approval state and notes from in-game review.

Keep exported files in version control. Include generated source files or editable project files when the tool provides them and their size is reasonable. Never put API keys, auth tokens, or private account data in the repository.

## Approval gate
Approve the pilot only when:
- avatar and Rúmbar are recognizable across every required frame;
- the pixel grid is crisp at actual size with no accidental blur;
- animation loops smoothly and ground anchors do not jitter;
- the pair reads clearly over the approved night scene;
- the ability frames communicate wind-up → pulse → environmental response;
- the files import and animate in the running simulator;
- the manifest allows another contributor to reproduce the animation without guessing.

After this gate, generate Velaria and additional environment/effect assets in small coherent batches. Track any credit estimate before each batch.
