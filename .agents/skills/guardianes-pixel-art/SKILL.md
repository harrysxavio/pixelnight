---
name: guardianes-pixel-art
description: Create, animate, integrate, or document original pixel-art actors, creatures, backgrounds, effects, sprite sheets, or game art. Trigger: runtime visual asset work.
---

# Guardianes pixel art and motion

## Read first

For every visual request, first apply [.agents/skills/pixel-night-estilo/SKILL.md](../pixel-night-estilo/SKILL.md), even when no style is specified. The approved references define the standard. A successful build cannot clear a visual discrepancy.

Read `AGENTS.md`, `docs/START_HERE.md`, `docs/ASSET_MANIFEST.md`, `docs/EXPANSION_ART.md`, and `docs/CROSSINGS_ART.md`. Check the live loader in `web/world.mjs`, the canvas contract in `web/world.mjs` (410 × 502, ground y=355, 80 × 80 sprite cells), and `docs/SKILL_DECISION.md` before considering an external tool. Treat supplied project artwork as the style source, not a flattened scene to embed.

## Asset rules

- Art is original to Guardianes del Umbral. Never copy recognizable Pokémon designs, sprites, names, sounds, or third-party characters. Draw independent creatures and keep provenance.
- Keep playable artwork separable: actor sprites, background plates, landmarks, particles/effects and DOM interface are distinct assets/layers. Never flatten the screenshot or mockup into the playable scene.
- Preserve a coherent pixel grid, clean outlines and alpha, stable identity/silhouette, readable contrast in indigo/teal night with restrained amber light, and nearest-neighbor scaling. No blur, floating parts or transition ghosting.
- Sprite sheets must have an adjacent manifest: file/source, cell dimensions and anchor, frame order, animation name, frame rate or distance-driven sampling, loop/event behavior, intended scale, and reproducible export command. Keep the authored source or deterministic generator so revisions are possible.
- Keep key silhouettes, eyes and anchors stable while in-between frames move. Inspect the whole strip enlarged and in the 410 × 502 runtime; pixel counts alone cannot establish perceived smoothness.
- Respect reduced-motion behavior. Ability FX must telegraph, activate, propagate and resolve without hiding the action or combat information.
- Pillow, NumPy and OpenCV are **development-only** utilities when present. Game runtime stays dependency-free. Declare a reproducible temporary setup if a generator needs them; never silently install global tools, invoke a paid model, connect MCP, or spend credits.
- The seven locations are `trail`, `ford`, `ruins`, `hollow`, `grove`, `causeway`, `shrine`. Blend palettes, vegetation, water and architecture progressively at their connections; each plate still needs an identity of its own.
- All shipped runtime art must be loaded from local assets and remain usable offline; don't add a remote image URL or runtime art service.

## Workflow

1. Reproduce the exact export command and inspect source imagery available in this checkout. Don't claim unavailable references were seen.
2. Make a single actor/plate pilot and verify it in the running game before expanding a batch. If artistic direction or licensing is unclear, stop and ask rather than use a substitute.
3. Export deterministically from the saved illustrated master. Do not require a procedural drawing. Run the export check where available; verify image format, dimensions, alpha, frame count, all frame differences and loop seam. Keep original art untouched.
4. Observe the asset at native 410 × 502 and at a mobile browser size, record screenshots and limitations. A script check is not a visual match, FPS result or hardware run.
5. Update the manifest and the project's art guide alongside the asset. Record file names, source and evidence.

## SpriteCook exception

The vendored SpriteCook skills are reference material, not permission to authenticate or generate. Use the pilot/estimate/review gate in `docs/ART_PIPELINE_SPRITECOOK.md`. A human must explicitly authorize account access and any paid batch. Keep MCP hidden unless the owner separately requests a change.


## Control de detalle del elenco
Antes de aprobar un actor, aplica docs/ARTE.md y genera la comparación de elenco. Compara al personaje a escala del juego y ampliado, tanto quieto como en movimiento. Conserva la fase, el ancla y los contactos aprobados. Si el material se confunde, corrige la iluminación por zonas antes de añadir textura. Evita aplicar dos veces el relieve a sprites ya sombreados.

Consulta docs/Canon.png antes del boceto. Aplica la dirección de AGENTS.md. Usa texturas sin sufijo y compara el gesto con los tres modelos aprobados a 80 px.

Revisa docs/MOVIMIENTO_Y_ENTORNO.md. Selecciona la familia física y entrega una prueba de movimiento en el entorno con tools/animation/proof-habitat.mjs. Registra las poses únicas y las limitaciones observadas.
