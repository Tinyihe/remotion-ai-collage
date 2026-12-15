#!/usr/bin/env bash
set -euo pipefail
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
VERSION="${1:-v1}"; shift || true
if [ "$#" -eq 0 ]; then LAYERS=("paper_bg" "s27a_stickers" "s27b_billboards" "s27b_upgrade_cast"); else LAYERS=("$@"); fi
OUT_DIR="out/layers_S27_${VERSION}"; mkdir -p "$OUT_DIR"
for LAYER in "${LAYERS[@]}"; do
  OUT_FILE="${OUT_DIR}/S27_${LAYER}_${VERSION}.mov"
  PROPS="{\"导出图层\":\"${LAYER}\",\"开启配音\":false}"
  if [ "$LAYER" = "paper_bg" ]; then
    npx remotion render src/index.ts S27 "$OUT_FILE" --props="$PROPS" --codec=prores --prores-profile=hq
  else
    npx remotion render src/index.ts S27 "$OUT_FILE" --props="$PROPS" --codec=prores --prores-profile=4444 --image-format=png --pixel-format=yuva444p10le --muted
  fi
done
echo "✅ S27 分轨导出完成：${OUT_DIR}"
