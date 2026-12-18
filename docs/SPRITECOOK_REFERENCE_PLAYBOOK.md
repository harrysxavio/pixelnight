# SpriteCook public reference playbook

Reviewed: 2026-12-18  
Purpose: use SpriteCook's published methods to improve the game's art and feel without making progress depend on SpriteCook account access or MCP authorization.

## Operating rule

Use the public references below as a practical design and production playbook. The reference workflow is available immediately and does not need SpriteCook login, credits, an API key, MCP setup, or an approval prompt.

SpriteCook's MCP is an optional asset-production route. Do not start OAuth, request MCP authorization, or retry a failed connection as a prerequisite to implementing or testing the game. If the MCP asks for authorization, is missing, or fails once, stop that attempt and continue with this guide, local tools, existing project art, and the browser simulator. Record the blocker once in the project log. Revisit the MCP only if a specific asset task truly needs it and the user chooses that route.

A SpriteCook skill is workflow instruction; it does not itself provide the generation service. The official skills repository states that generation/animation requires the MCP connection. Therefore, installing the skill alone must not be presented as a way to create assets.

## Practical workflow for this game

1. **Lock the style once.** Translate the approved project brief into a short reusable art theme: intimate night exploration, warm humor, indigo/teal shadows, restrained amber light, crisp pixel grid, original silhouettes. Reuse it across assets instead of rewriting the art direction each time.
2. **Start from real references.** Use approved project concepts and assets as image references when available. Keep links to official SpriteCook examples as technique references only. Do not claim a match unless the actual reference image was accessible and compared.
3. **Make one playable sample.** Begin with the existing avatar and Rúmbar in one 410 × 502 scene, plus one visible effect and one small ambient motion. Do not make a large asset batch before seeing the sample in the running game.
4. **Keep a consistent camera and frame.** Choose the scene perspective first. Keep character scale, canvas size, feet anchor, direction, outline, palette, and light stable across poses. Add extra canvas margin only when the motion needs room.
5. **Design animation as an action.** Give each animation an intent and readable phases. For the companion pulse: anticipation → pulse → ground/secret response → recovery. For movement: planted feet and a stable loop. For environment: gentle loops such as firefly drift, leaf sway, mist, or water shimmer.
6. **Inspect every frame.** Review at native pixel size and in the actual game composition. Look for outline loss, palette drift, flicker, body/accessory changes, uneven spacing, and anchor jitter. Clean up frames with an editor before rerunning generation.
7. **Build the scene from parts.** Keep the player, companion, terrain, props, lighting, particles, and interface separate. Use the runtime for parallax, timing, collision, interaction, and effect resolution. Never use a flattened concept image as the playable scene.
8. **Make the game work offline.** Export actual local image/sprite-sheet files into the repository, add frame metadata to the asset manifest, and make the browser simulator use those local files. The game must not depend on SpriteCook URLs or an active account.
9. **Review in context.** Play the slice at the 410 × 502 viewport. Confirm that motion explains what the player did and what changed, and that text/UI remain readable on the watch.
10. **Iterate narrowly.** Fix the specific defect visible in play. Prefer a small edit to a full regeneration. Keep source files, export details, and approval state so the work can continue without re-discovering prior decisions.

## Public references

### Official how-to pages

- [SpriteCook documentation index](https://www.spritecook.ai/docs) — character creation, sprite animation, tilesets, UI kits, pixel editor, framing, themes, reference images, and engine export.
- [Quick start](https://www.spritecook.ai/docs/how-to-use) — describe → choose a style → select/edit/animate/reuse as reference.
- [Create pixel art sprites](https://www.spritecook.ai/docs/guide-generate-sprites) — set a reusable theme, use concise silhouette details, transparent background, consistent settings, and light iteration.
- [Theme system](https://www.spritecook.ai/docs/theme) — save the mood and palette once, then keep per-asset prompts short.
- [Use an image as reference](https://www.spritecook.ai/docs/use-reference) — preserve style and character identity across poses and related assets.
- [Animate a sprite](https://www.spritecook.ai/docs/guide-animate-sprite) — provide motion-specific descriptions, keep the source perspective, choose framing deliberately, and export the resulting frames/sheet.
- [Create a character](https://www.spritecook.ai/docs/guide-create-character) — choose perspective before animation, revise silhouette/proportions, then produce a consistent animation set.
- [Pixel editor](https://www.spritecook.ai/docs/pixel-editor) — inspect and hand-correct frames/layers before export.
- [Frame animation](https://www.spritecook.ai/docs/guide-frame-animation) — combine manually edited and generated frames where that gives more control.
- [SpriteCook learning hub](https://www.spritecook.ai/learn) — written guides, game-art techniques, tilesets and editor workflows.
- [Official video tutorials](https://www.spritecook.ai/videos) and [SpriteCook YouTube channel](https://www.youtube.com/@SpriteCookAi) — short visual demonstrations of sprites, animation, tilesets, UI, themes, and agent workflows.
- [Official examples and product gallery](https://www.spritecook.ai/) — visual examples of characters, environment tiles, props, UI, and animation.
- [Press kit](https://www.spritecook.ai/press) — approved SpriteCook product/brand images for editorial coverage; these are not game assets.

### Skills and integration facts

- [Official SpriteCook Agent Skills repository](https://github.com/SpriteCook/skills) — MIT-licensed workflow instructions for generating, animating, polishing, and exporting assets. Its README says the MCP server is required for actual generation. Use selected written guidance as a reference; do not install the full package merely to read it.
- [SpriteCook agent setup documentation](https://www.spritecook.ai/agents) — integration setup. Treat it as an optional production path, not a game build dependency.
- [SpriteCook about page](https://www.spritecook.ai/about) — describes the product, web app, API, MCP, and export formats.
- Publicly indexed official account: [@SpriteCookAI on GitHub](https://github.com/SpriteCook) and [@SpriteCookAi on YouTube](https://www.youtube.com/@SpriteCookAi). An official Instagram profile was not independently verified in this review; use the official learning hub and video channel rather than guessing an Instagram URL.

## Applying the references to Guardianes del Umbral

| SpriteCook lesson | Project implementation |
| --- | --- |
| Reusable theme and palette | Keep the existing approved project art direction as the single visual theme. |
| Reference images for consistency | Reference approved avatar/companion/concept art; track which version was used. |
| Stable perspective and framing | Lock camera and sprite footprint before adding complete movement sets. |
| Animation descriptions should specify motion | Use named states and phases, not generic “animate it” requests. |
| Pixel editor and frame cleanup | Inspect and fix outline/anchor issues before replacing assets. |
| Tilesets and separate props | Compose the playable scene from reusable layers and local sprites. |
| Export formats and manifests | Save source/export files locally and describe frames, anchors, FPS, loop, and provenance. |
| AI assets require review | Judge them inside the running simulator; visual appeal alone is not acceptance. |

## Image-reference handling

Prefer links to official tutorial/gallery pages in this guide so contributors can inspect the original demonstrations and their context. Do not hotlink third-party images as runtime assets. If a specific image is copied into the repository as a comparison/reference, record its source URL, creator, access date, license/permission, and intended use beside it. SpriteCook's press kit is approved for editorial coverage, not automatically for in-game use. Use project-owned concept art for actual game identity references.

## Source review notes

The guide summarizes SpriteCook's public documentation and official channels checked on 2026-12-18. It is a practical adaptation for this project, not a claim that SpriteCook's generated results are automatically production-ready. Recheck model names, pricing/credits, feature limits, and integration details before any paid or account-based use because those can change.
