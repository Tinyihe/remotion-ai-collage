#!/usr/bin/env bash
set -euo pipefail

# 用法：
#   bash scripts/export_S06_layers.sh v1
#   bash scripts/export_S06_layers.sh v1 landmarks birds_flock cloud_front
#
# 可选图层：paper_bg | cloud_back(透明底) | landmarks(透明底) | cloud_mid(透明底) | birds_flock(透明底) | cloud_front(透明底)

export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

VERSION="${1:-v1}"
shift || true

if [ "$#" -eq 0 ]; then
  LAYERS=("paper_bg" "cloud_back" "landmarks" "cloud_mid" "birds_flock" "cloud_front")
else
  LAYERS=("$@")
fi

OUT_DIR="out/layers_S06_${VERSION}"
mkdir -p "$OUT_DIR"

for LAYER in "${LAYERS[@]}"; do
  OUT_FILE="${OUT_DIR}/S06_${LAYER}_${VERSION}.mov"
  echo ">>> 正在导出 S06 分轨 [${LAYER}] -> ${OUT_FILE}..."
  PROPS="{\"导出图层\":\"${LAYER}\",\"开启配音\":false}"

  if [ "$LAYER" = "paper_bg" ]; then
    npx remotion render src/index.ts S06 "$OUT_FILE" \
      --props="$PROPS" \
      --codec=prores \
      --prores-profile=hq
  else
    npx remotion render src/index.ts S06 "$OUT_FILE" \
      --props="$PROPS" \
      --codec=prores \
      --prores-profile=4444 \
      --image-format=png \
      --pixel-format=yuva444p10le \
      --muted
  fi
done

echo "✅ S06 分轨导出完成：${OUT_DIR}"
ls -lh "$OUT_DIR"
