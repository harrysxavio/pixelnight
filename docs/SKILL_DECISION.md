# Skill and SpriteCook integration decision

## Current decisions

- The active product is the seven-location, dependency-free browser adventure in `web/`, not the older first-scene prototype. Its current runtime art is local in `web/assets/`; the original concept/reference package is included under `docs/references/` and described in `docs/ASSET_MANIFEST.md`.
- The project-local game director and the three gameplay, pixel-art, and browser-acceptance skills are the primary guidance for this canvas runtime.
- The public SpriteCook reference workflow in `docs/SPRITECOOK_REFERENCE_PLAYBOOK.md` is available without an account, MCP, or credits. The production quality gates remain in `docs/ART_PIPELINE_SPRITECOOK.md`.
- SpriteCook MCP is optional and unverified in Gentle Shell/Pi. Two prior authorization windows expired without a successful session. Do not initiate another login without a new user decision; no game, research, or simulator work depends on MCP.
- External skills and engine-specific exports remain candidates only. Evaluate exact files, source revision, license, runtime/agent compatibility, dependencies, permissions, network and cost before adoption. No whole game-development catalog or engine-specific export skill was installed.

## Scope and baseline

This audit covers the four SpriteCook skills requested in the project instructions and their referenced local helper. The browser game remains dependency-free; Pillow is only needed for optional art-generation/check scripts, not at runtime.

## Pi skill loading

Pi's installed documentation recognizes project-local Agent Skills at `.agents/skills/<skill-name>/SKILL.md`. All four selected SKILL.md files, the reviewed helper, and MIT license are now tracked under `.agents`; their hashes match the reviewed upstream revision. This verifies format/path compatibility, not live discovery in a running agent; the current session read the exact source but did not hot-reload. Pi gates these skills and `.pi/mcp.json` behind project trust. The user authorized trust for this repository, and the official `ProjectTrustStore` API saved its canonical path in the active Gentle Shell trust store while preserving existing entries. Pi trust is not a sandbox. No whole-repository installer was run.

## Reviewed source and license

- Repository: <https://github.com/SpriteCook/skills>
- Reviewed commit: `73e630132eb24507b2a8e1973c2521f9dd36d8c5` (2026-11-26); GitHub commit author `Kimo`; repository license: MIT.
- Each selected file was fetched at that immutable revision and SHA-256 checked:

| Skill | Source path | SHA-256 | Decision and concrete value |
|---|---|---|---|
| `spritecook-workflow-essentials` | `skills/spritecook-workflow-essentials/SKILL.md` | `aa7f8132fa79e729cc3cf894a50edededbba40ae1151d0cc0d06a9ef6c6b14a1` | Adopt. Adds account/budget preflight, canonical asset download, safe async recovery, credential boundaries, and manifest hashes. |
| `spritecook-generate-sprites` | `skills/spritecook-generate-sprites/SKILL.md` | `40ef2f14bbf40b03caef7774ba6cca287c7232a73a9b0f35358f9e545eeeb87a` | Adopt for the small still-image pilot. Adds current-model lookup, reference roles, exact-size caveats, and consistent sprite-sheet/slicing guidance. |
| `spritecook-animate-assets` | `skills/spritecook-animate-assets/SKILL.md` | `82692cfa80b15a0378d77e6d303c0bbaa25bc5813e573ed7671df6c781dc25b0` | Adopt for the requested character motion. Adds source-pose selection, stable-frame/anchor checks, async job handling, and explicit per-frame review. |
| `spritecook-polish-sprites` | `skills/spritecook-polish-sprites/SKILL.md` | `bd93b4b31f6abf3c57f04da61b1d5cca2127eec1abec434e374599ddba1cc423` | Adopt before slicing/animation when alpha defects exist. Adds a no-credit alpha comparison and warns against paid regeneration for recoverable edges. |

Only those four skills and the polish skill's referenced helper are included. The helper `scripts/compare_alpha.py` is pinned to the same commit (SHA-256 `3919abdccb04c45cc40ced6f3a53468ed049032a20460862634fdcac6b420e3e`); static review found only local image/JSON processing, with no network calls or credential handling. It requires Pillow to run; this audit did not install Pillow, and the helper is not needed by the game runtime. The repository MIT license is retained at `.agents/skills/spritecook-attribution/LICENSE`.

## MCP and setup review

- The official `spritecook-mcp` npm package was reviewed at version `0.2.19`, Git head `f892ca5bdaac3f2a1899fdf6efa56a05478be501`, MIT, tarball integrity `sha512-SPs62xfJIEkX7sAXGuAQh7ZjDBaMwd4fjgwt/qwRUwuebRNj6OHb15JgTuE0dQQDUFX2EwmHXF9BO0DAZRNkUQ==`.
- Its setup implementation enumerates Cursor, VS Code, Claude, Antigravity, Windsurf, Grok Build, and Codex, but not Gentle Shell/Pi. For API-key clients it opens SpriteCook's device flow, receives an API key into the setup process, verifies it, and writes it into the chosen editor config. The optional skill installer runs `npx skills add SpriteCook/skills --skill "*"` or downloads a broad skill set. This command was inspected and **not run**: it is not a Pi setup path, may write editor configs, and installs more than this project needs.
- SpriteCook's package `.mcp.json` and Grok OAuth setup use `https://api.spritecook.ai/mcp/oauth`; its generic agent page also documents a separate API-key MCP route. Pi supports Streamable HTTP MCP and native OAuth. The first Pi login attempt failed before browser consent because the API endpoint advertised protected resource `https://mcp.spritecook.ai/mcp/oauth`, which did not match the API host. Static review of the official `getMcpOAuthBase()` confirms the dedicated OAuth host defaults to `https://mcp.spritecook.ai`; `.pi/mcp.json` now uses `https://mcp.spritecook.ai/mcp/oauth`. Pi's `mcp list` recognizes the endpoint and reports `needs-auth`, which verifies transport/discovery but not an authenticated session. The corrected official OAuth flow displayed an authorization request for scopes `email`, `generate`, `offline_access`, `openid`, `profile`, `read_assets`, `read_credits`, and `report_errors`; the first 300-second window expired without completion. After the user reviewed those scopes and explicitly authorized one new attempt, the second official login flow (`job-8`) also expired after 300 seconds without a successful session. The `generate` scope is broader than the hidden read-only tool exposure; a further login requires a new user decision. If authentication is later authorized and succeeds, keep every MCP tool hidden until exact names are verified and expose only approved read-only preflight tools.
- Project-only `.pi/mcp.json` was created with Pi's `mcp add --local`; the corrected server entry has `exposure: "hidden"`, no key, and no authorization header. Pi's trusted `mcp list` recognized it as Streamable HTTP and returned `needs-auth`, with no tools exposed. Do not expose even the intended preflight tools until `mcp list` verifies their exact names. Generation, animation, uploads, edits, and every other tool must remain hidden. Pi stores OAuth credentials in its user-level auth store outside the repository.
- The `pi` executable is outside this shell's `PATH`; the installed binary is `/home/harrys/.gentle-shell/install/prefix/bin/pi`. `pi mcp --help` confirms `add`, `list`, and official browser `login` commands. One initial `--approve`/`--json` CLI invocation failed option parsing and made no account call. After project trust was saved, `pi mcp list --json` recognized the corrected server and returned `needs-auth`, `exposure: hidden`, and no tools.

## Safety and next evidence

- No account token, secret, signed URL, API key, or credential was read, requested, or saved in this repository. Project trust was added only for the canonical project path through Pi's native API, following explicit user authorization.
- No SpriteCook generation/animation call was made. The OAuth command did not report successful authentication; no balance, model price, or credit result is available. The existing Pi auth store was not inspected. No credentials were written to this repository. Paid/write tools remain hidden.
- Both authorized 300-second OAuth windows expired without successful authentication. The auth store was not inspected; there is no verified account session, balance, or model price. No further login should start without a new user decision. The project tool exposure stays `hidden`, which does not narrow token scopes. If a future attempt succeeds, verify exact tool names and expose only read-only account-balance/model-price queries. Show any pilot cost and get approval before generation.
- External skill source version is pinned above. Only the named four skills and the reviewed helper are vendored; do not install the full SpriteCook repository or a global package.

## External candidate review checklist

Before importing another skill or connecting a service, record the exact source URL/path and revision, maintainer and license, agent/runtime compatibility, value beyond the local guidance, dependencies and commands, permissions/network/account requirements, credit use, and adopt/adapt/reject decision. Do not run opaque installers. For SpriteCook, public research can continue with `docs/SPRITECOOK_REFERENCE_PLAYBOOK.md`; a concrete generation request must separately establish access and estimate the cost before a small pilot.
