#!/usr/bin/env bash
# Rebuild Bito's 80px atlas and the workshop plate from their saved illustrated masters.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

# The illustrated pose master is an 8-pose, 4×2 contact sheet with transparent cells.
for i in {0..7}; do
  x=$((i % 4 * 443))
  y=$((i / 4 * 443))
  convert "$ROOT/art-source/characters/bito-poses-master.webp" \
    -crop "443x443+${x}+${y}" +repage -channel A -threshold 5% +channel \
    -trim +repage -filter point -resize 64x64 -background none -gravity center -extent 80x80 \
    "$TMP/pose-${i}.png"
done

# Export the numbered idle, wake, look, greet, stride, and repair poses in one row.
convert "$TMP/pose-0.png" "$TMP/pose-1.png" "$TMP/pose-2.png" "$TMP/pose-3.png" \
  "$TMP/pose-4.png" "$TMP/pose-5.png" "$TMP/pose-6.png" "$TMP/pose-7.png" \
  +append "$ROOT/web/assets/bito.png"

# A four-pose biped cycle: near-foot contact → passing → far-foot contact → passing.
for i in 0 1 2 3; do
  for frame in 4 5 6 5; do cp "$TMP/pose-${frame}.png" "$TMP/walk-${i}-${frame}.png"; done
done
convert "$TMP/walk-0-4.png" "$TMP/walk-0-5.png" "$TMP/walk-0-6.png" "$TMP/walk-0-5.png" \
  "$TMP/walk-1-4.png" "$TMP/walk-1-5.png" "$TMP/walk-1-6.png" "$TMP/walk-1-5.png" \
  "$TMP/walk-2-4.png" "$TMP/walk-2-5.png" "$TMP/walk-2-6.png" "$TMP/walk-2-5.png" \
  "$TMP/walk-3-4.png" "$TMP/walk-3-5.png" "$TMP/walk-3-6.png" "$TMP/walk-3-5.png" \
  +append "$ROOT/web/assets/bito-walk.png"

# The source plate matches the game's 410×502 canvas without runtime image dependencies.
convert "$ROOT/art-source/scenes/workshop-master.webp" -filter point -resize 410x502\! \
  "$ROOT/web/assets/workshop.png"
