#!/usr/bin/env bash
set -euo pipefail

# 用法：bash scripts/export_S09_layers.sh v1
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

VERSION="${1:-v1}"
shift || true

if [ "$#" -eq 0 ]; then
  LAYERS=("paper_bg" "city_reveal" "speed_lines" "hsr_train")
else
  LAYERS=("$@")
fi

OUT_DIR="out/layers_S09_${VERSION}"
mkdir -p "$OUT_DIR"

for LAYER in "${LAYERS[@]}"; do
  OUT_FILE="${OUT_DIR}/S09_${LAYER}_${VERSION}.mov"
  echo ">>> 正在导出 S09 分轨 [${LAYER}] -> ${OUT_FILE}..."
  PROPS="{\"导出图层\":\"${LAYER}\",\"开启配音\":false}"

  if [ "$LAYER" = "paper_bg" ]; then
    npx remotion render src/index.ts S09 "$OUT_FILE" \
      --props="$PROPS" \
      --codec=prores \
      --prores-profile=hq
  else
    npx remotion render src/index.ts S09 "$OUT_FILE" \
      --props="$PROPS" \
      --codec=prores \
      --prores-profile=4444 \
      --image-format=png \
      --pixel-format=yuva444p10le \
      --muted
  fi
done

echo "✅ S09 分轨导出完成：${OUT_DIR}"
ls -lh "$OUT_DIR"
