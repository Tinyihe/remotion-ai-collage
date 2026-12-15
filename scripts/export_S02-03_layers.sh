#!/usr/bin/env bash
set -euo pipefail

# 用法：
#   bash scripts/export_S02-03_layers.sh v4 吸入电视机
#   bash scripts/export_S02-03_layers.sh v4 贴纸堆叠变身 floating_screens tv_head
#
# 可选图层：paper_bg | floating_screens(透明底) | tv_head(透明底) | orbit_rings(透明底)

export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

VERSION="${1:-v4}"
MODE="${2:-吸入电视机}"
shift 2 || true

if [ "$#" -eq 0 ]; then
  LAYERS=("paper_bg" "floating_screens" "tv_head" "orbit_rings")
else
  LAYERS=("$@")
fi

OUT_DIR="out/layers_S02-03_${VERSION}"
mkdir -p "$OUT_DIR"

for LAYER in "${LAYERS[@]}"; do
  OUT_FILE="${OUT_DIR}/S02-03_${LAYER}_${VERSION}.mov"
  echo ">>> 正在导出 S02-03 分轨 [${LAYER}] (${MODE}) -> ${OUT_FILE}..."
  PROPS="{\"转场模式\":\"${MODE}\",\"导出图层\":\"${LAYER}\",\"开启配音\":false}"

  if [ "$LAYER" = "paper_bg" ]; then
    npx remotion render src/index.ts S02-03 "$OUT_FILE" \
      --props="$PROPS" \
      --codec=prores \
      --prores-profile=hq
  else
    npx remotion render src/index.ts S02-03 "$OUT_FILE" \
      --props="$PROPS" \
      --codec=prores \
      --prores-profile=4444 \
      --image-format=png \
      --pixel-format=yuva444p10le \
      --muted
  fi
done

echo "✅ S02-03 分轨导出完成：${OUT_DIR}"
ls -lh "$OUT_DIR"
