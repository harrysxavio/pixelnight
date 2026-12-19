---
name: guardianes-browser-acceptance
description: Verify a Guardianes del Umbral gameplay, controls, visual, save, offline, or delivery change in its running browser. Trigger: game acceptance or regression test.
---

# Guardianes browser acceptance

## Read first

Read `AGENTS.md`, `docs/START_HERE.md`, `docs/NIXON.md`, and the changed feature's tests. The browser entry is `web/index.html` → `web/watch.mjs`; serve **`web/`**, not the obsolete prototype or repository root. The design frame is portrait 410 × 502. Local play requires Python 3 only:

```sh
python3 -m http.server 8765 --bind 127.0.0.1 --directory web
```

## Acceptance sequence

1. Run `node --test test/*.test.mjs`; retain exact counts and failures. Run `git diff --check`.
2. Load the local origin. Check the console and network. Exercise the changed route with pointer/touch and keyboard; check focus and readable UI. Test both the 410 × 502 game viewport and a 320 px narrow viewport if layout changed.
3. For save/state changes, use a fresh isolated browser profile or localStorage fixture. Verify an existing legacy save still loads, the observable result is correct, reload restores intended progress, and rejected actions do not mutate save state.
4. For gameplay, finish the relevant quest/fight instead of merely triggering its preparation. Verify the opponent telegraph and damage, skill rationale/affinity, warning response, recovery/cooldown, victory/defeat, route and journal. Continue a saved older campaign. Keep repeatable directions in `docs/NIXON.md`.
5. For offline changes, load once, switch browser context offline, and play the whole relevant route; then reload online and confirm persistence. Record precisely when offline began and ended.
6. Re-open new screenshots/short recordings at actual frame size. Record dimensions, route, visible state and filenames. Assess actor timing, baseline, edge clipping, image loading and modal overflow. A screenshot shows one moment; it does not establish animation continuity.
7. Report separately: automated checks; browser/device and viewport; offline/save result; observed artifact paths; skipped checks and limitations. A Chromium simulator is **not** a physical Waveshare, firmware, phone, FPS or production-art approval. Never claim one without direct evidence.

## Evidence discipline

Use isolated browser data; never overwrite the owner's save. Preserve exact output and error text for failures. If a capture or check is unavailable, say so. Don't repair the feature while pretending to be independent verification; send findings to the owning implementer instead.
