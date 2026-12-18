# SpriteCook asset workflow for Guardianes del Umbral

## Purpose and boundary
SpriteCook may be used as a production tool for original pixel-art assets, character animation, environment motion, and consistent visual packs. The game runtime, interaction, logic, hit/trigger behavior, and performance remain implemented and reviewed in this repository. Generated art is not automatically approved just because it looks attractive.

These are production workflow requirements, not an instruction to spend credits or connect an account without checking access, compatibility, and the proposed cost.

## Before first use
1. Confirm that SpriteCook access is available from the user's account or from the Gentle Shell session. This repository does not contain SpriteCook credentials.
2. Check current account credits and the cost estimate shown for the requested generation. Start with one small pilot for the avatar and Rúmbar. Do not launch a batch for the whole cast or environment before reviewing the pilot and reporting the estimated cost.
3. Test whether Gentle Shell/Pi can load the SpriteCook MCP tools. SpriteCook documents an MCP server and Agent Skills; Codex is listed as supported, but Gentle Shell/Pi compatibility must be tested directly.
4. If direct MCP integration is not available, use SpriteCook's web editor manually or adopt the local workflow in `docs/GAMEDEV_SKILLS_AND_AGENTS.md`. Do not run an installer or copy account credentials without a clear, reviewed setup path.
5. Make the concept references accessible as actual images or SpriteCook library assets. Chat share URLs may not be direct image files; confirm that the agent can view the artwork before claiming a match.

## Art production steps
### 1. Lock character identity and framing
- Use the approved ChatGPT concept art as direction for the palette, proportions, mood, and character relationship only after its original image is accessible. See `docs/references/README.md`; the shared pages currently expose no artwork to inspect.
- **Camera decision for the playable pilot (2026-12-18): use a lateral side view on a ground plane, with 2.5D depth supplied by separate foreground/background scenery layers and restrained parallax.** Horizontal travel makes the avatar/Rúmbar pair, a door ahead, and the ground-traveling Latido pulse readable within the portrait 410 × 502 frame; near/far roots, ruins, plants, and mist provide the brief's depth without changing the readable character plane. This follows the user's description/recommendation of the walk reference; it is not a visual match decision because that image is still inaccessible. Revisit palette, proportions, framing, and pixel scale after the original images are available, before locking production art.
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
