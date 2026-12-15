#!/usr/bin/env bash
set -euo pipefail

# 用法：
#   bash scripts/export_S08_layers.sh v1
#   bash scripts/export_S08_layers.sh v1 phone_unit collage_backdrop right_guide

export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

VERSION="${1:-v1}"
shift || true

if [ "$#" -eq 0 ]; then
  LAYERS=("paper_bg" "collage_backdrop" "phone_unit" "right_guide")
else
  LAYERS=("$@")
fi

OUT_DIR="out/layers_S08_${VERSION}"
mkdir -p "$OUT_DIR"

for LAYER in "${LAYERS[@]}"; do
  OUT_FILE="${OUT_DIR}/S08_${LAYER}_${VERSION}.mov"
  echo ">>> 正在导出 S08 分轨 [${LAYER}] -> ${OUT_FILE}..."
  PROPS="{\"导出图层\":\"${LAYER}\",\"开启配音\":false}"

  if [ "$LAYER" = "paper_bg" ]; then
    npx remotion render src/index.ts S08 "$OUT_FILE" \
      --props="$PROPS" \
      --codec=prores \
      --prores-profile=hq
  else
    npx remotion render src/index.ts S08 "$OUT_FILE" \
      --props="$PROPS" \
      --codec=prores \
      --prores-profile=4444 \
      --image-format=png \
      --pixel-format=yuva444p10le \
      --muted
  fi
done

echo "✅ S08 分轨导出完成：${OUT_DIR}"
ls -lh "$OUT_DIR"
