#!/usr/bin/env bash
set -euo pipefail
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
VERSION="${1:-v1}"; shift || true
if [ "$#" -eq 0 ]; then LAYERS=("gray_backdrop" "phone_trending" "social_stickers"); else LAYERS=("$@"); fi
OUT_DIR="out/layers_S22_${VERSION}"; mkdir -p "$OUT_DIR"
for LAYER in "${LAYERS[@]}"; do
  OUT_FILE="${OUT_DIR}/S22_${LAYER}_${VERSION}.mov"
  PROPS="{\"导出图层\":\"${LAYER}\",\"开启配音\":false}"
  if [ "$LAYER" = "gray_backdrop" ]; then
    npx remotion render src/index.ts S22 "$OUT_FILE" --props="$PROPS" --codec=prores --prores-profile=hq
  else
    npx remotion render src/index.ts S22 "$OUT_FILE" --props="$PROPS" --codec=prores --prores-profile=4444 --image-format=png --pixel-format=yuva444p10le --muted
  fi
done
echo "✅ S22 分轨导出完成：${OUT_DIR}"
