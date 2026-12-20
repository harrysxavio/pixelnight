#!/usr/bin/env bash
set -Eeuo pipefail

ROOT=${PREVIEW_SYNC_ROOT:-/home/harrys/games/guardianes-del-umbral}
REMOTE=origin
BRANCH=main
REMOTE_REF="refs/remotes/${REMOTE}/${BRANCH}"
TEST_LOCAL_REMOTE=${PREVIEW_SYNC_TEST_ALLOW_LOCAL_REMOTE:-0}
SKIP_GH=${PREVIEW_SYNC_SKIP_GH:-0}
export GIT_TERMINAL_PROMPT=0 GH_PROMPT_DISABLED=1

log() { printf '[guardianes-preview-sync] %s %s\n' "$(date --iso-8601=seconds)" "$*"; }
fail() { log "REFUSED: $*" >&2; exit 1; }

[[ -d "$ROOT/.git" || -f "$ROOT/.git" ]] || fail "not a Git checkout: $ROOT"
cd "$ROOT"
top=$(git rev-parse --show-toplevel)
[[ "$top" == "$ROOT" ]] || fail "checkout root mismatch: $top"

git_dir=$(git rev-parse --absolute-git-dir)
command -v flock >/dev/null 2>&1 || fail 'flock is not installed'
exec 9>"$git_dir/guardianes-preview-sync.lock"
flock -n 9 || { log 'another sync is already running; skip'; exit 0; }

current_branch=$(git symbolic-ref --quiet --short HEAD || true)
[[ "$current_branch" == "$BRANCH" ]] || { log "checkout is '$current_branch', not '$BRANCH'; skip without switching branches"; exit 0; }

# The HTTP server exposes web/ from this checkout; never overwrite local edits there.
web_changes=$(git status --porcelain --untracked-files=all -- web/ | sed \
  -e '/^?? web\/deploy-meta\.json$/d' \
  -e '/^?? web\/deploy-meta\.json\.tmp$/d')
[[ -z "$web_changes" ]] || { log 'web/ has local or untracked changes; skip without overwriting them'; exit 0; }

remote_url=$(git remote get-url "$REMOTE")
if [[ "$TEST_LOCAL_REMOTE" == 1 ]]; then
  [[ "$remote_url" == /* || "$remote_url" == file://* ]] || fail 'test mode requires a local file remote'
else
  case "$remote_url" in
    https://github.com/harrysxavio/pixelnight|https://github.com/harrysxavio/pixelnight.git|git@github.com:harrysxavio/pixelnight|git@github.com:harrysxavio/pixelnight.git) ;;
    *) fail "origin is not harrysxavio/pixelnight: $remote_url" ;;
  esac
fi

write_deploy_meta() {
  local sha="$1" short_sha deployed_at meta_file temporary_file existing_sha
  short_sha=${sha:0:7}
  meta_file="$ROOT/web/deploy-meta.json"
  existing_sha=$(sed -n 's/.*"sha":"\([0-9a-f]*\)".*/\1/p' "$meta_file" 2>/dev/null || true)
  if [[ "$existing_sha" == "$sha" ]]; then
    log "deployment metadata already records ${short_sha}"
    return
  fi
  deployed_at=$(TZ=America/Santiago date --iso-8601=seconds)
  temporary_file="$meta_file.tmp"
  printf '{"sha":"%s","deployedAtChile":"%s"}\n' "$sha" "$deployed_at" > "$temporary_file"
  chmod 644 "$temporary_file"
  mv -f -- "$temporary_file" "$meta_file"
  log "recorded ${short_sha} deployed at ${deployed_at} Chile"
}

before=$(git rev-parse HEAD)
if [[ "$SKIP_GH" == 1 ]]; then
  git fetch --no-tags "$REMOTE" "$BRANCH"
else
  git -c credential.helper='!gh auth git-credential' fetch --no-tags "$REMOTE" "$BRANCH"
fi
target=$(git rev-parse --verify "$REMOTE_REF") || fail "remote-tracking ref missing: $REMOTE_REF"

if [[ "$before" == "$target" ]]; then
  write_deploy_meta "$target"
  log "already current at ${target:0:12}"
  exit 0
fi

current_branch=$(git symbolic-ref --quiet --short HEAD || true)
[[ "$current_branch" == "$BRANCH" ]] || fail 'checkout changed during fetch; nothing was merged'
[[ "$(git rev-parse HEAD)" == "$before" ]] || fail 'HEAD changed during fetch; nothing was merged'
git merge-base --is-ancestor "$before" "$target" || fail 'remote is not a fast-forward; no reset/rebase will be attempted'

deletions=$(git diff --no-renames --name-only --diff-filter=D "$before" "$target" --)
[[ -z "$deletions" ]] || fail "remote update deletes files; refusing it: $deletions"
changed_web=$(git diff --no-renames --name-only --diff-filter=ACMRT "$before" "$target" -- web/)

git merge --ff-only --no-edit "$target"

# SimpleHTTPServer uses Last-Modified validators. Refresh every changed web file
# so a phone browser revalidates new JS, CSS, HTML, and art after a deployment.
if [[ -n "$changed_web" ]]; then
  while IFS= read -r path; do
    [[ -n "$path" && -f "$ROOT/$path" ]] && touch -- "$ROOT/$path"
  done <<< "$changed_web"
fi
write_deploy_meta "$target"
log "updated ${before:0:12} -> ${target:0:12}; touched $(printf '%s\n' "$changed_web" | grep -c . || true) changed web file(s)"
