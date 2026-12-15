#!/usr/bin/env bash
set -euo pipefail

# 用法：
#   bash scripts/export_S04_layers.sh v2
#   bash scripts/export_S04_layers.sh v2 city_bg megaphone_person harp_lines
#
# 可选图层：paper_bg | city_bg(透明底) | megaphone_person(透明底) | harp_lines(透明底) | peak_title(透明底)

export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

VERSION="${1:-v2}"
shift || true

if [ "$#" -eq 0 ]; then
  LAYERS=("paper_bg" "city_bg" "megaphone_person" "harp_lines")
else
  LAYERS=("$@")
fi

OUT_DIR="out/layers_S04_${VERSION}"
mkdir -p "$OUT_DIR"

for LAYER in "${LAYERS[@]}"; do
  OUT_FILE="${OUT_DIR}/S04_${LAYER}_${VERSION}.mov"
  echo ">>> 正在导出 S04 分轨 [${LAYER}] -> ${OUT_FILE}..."
  PROPS="{\"导出图层\":\"${LAYER}\",\"开启配音\":false}"

  if [ "$LAYER" = "paper_bg" ]; then
    npx remotion render src/index.ts S04 "$OUT_FILE" \
      --props="$PROPS" \
      --codec=prores \
      --prores-profile=hq
  else
    npx remotion render src/index.ts S04 "$OUT_FILE" \
      --props="$PROPS" \
      --codec=prores \
      --prores-profile=4444 \
      --image-format=png \
      --pixel-format=yuva444p10le \
      --muted
  fi
done

echo "✅ S04 分轨导出完成：${OUT_DIR}"
ls -lh "$OUT_DIR"
