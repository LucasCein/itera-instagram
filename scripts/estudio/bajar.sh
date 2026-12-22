#!/usr/bin/env bash
# Baja los cuadros que renderizó GitHub Actions (release render-<nombre>) a public/estudio/<nombre>/frames.
#   bash scripts/estudio/bajar.sh obra 360
set -euo pipefail
cd "$(dirname "$0")/../.."
N=$1; TOTAL=$2; D=public/estudio/$N/frames; T=$(mktemp -d)
gh api "repos/lucascein/itera-instagram/releases/tags/render-$N" --jq '.assets[]|.browser_download_url' | xargs -P 6 -I{} sh -c 'curl -sfL --retry 5 --retry-all-errors -o "'"$T"'/$(basename {})" {}'
rm -rf "$D"; mkdir -p "$D"
for f in "$T"/*.tar; do tar xf "$f" -C "$D"; done
rm -rf "$T"
n=$(ls "$D" | wc -l); echo "$N: $n de $TOTAL cuadros"
[ "$n" -eq "$TOTAL" ]
