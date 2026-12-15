#!/usr/bin/env bash
set -euo pipefail

# 用法：
#   bash scripts/export_S01_layers.sh v7                         # 导出全部 5 个分轨（带 Alpha 透明通道 ProRes 4444）
#   bash scripts/export_S01_layers.sh v7 hero_tower ripple_tiles # 仅导出你指定的图层
#
# 可选图层名：
#   paper_bg      - 暖米白纸质底图 + 网格
#   crowd_video   - 动态人群走廊视频 + 长虹毛玻璃
#   ripple_tiles  - 24格径向涟漪纸质拼贴（含撕纸，纯透明底）
#   city_layers   - 外围三层城市建筑群（纯透明底）
#   hero_tower    - 中央核心地标主楼 + 红圈光环（纯透明底）

export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

VERSION="${1:-v7}"
shift || true

if [ "$#" -eq 0 ]; then
  LAYERS=("paper_bg" "crowd_video" "ripple_tiles" "city_layers" "hero_tower")
else
  LAYERS=("$@")
fi

OUT_DIR="out/layers_S01_${VERSION}"
mkdir -p "$OUT_DIR"


for LAYER in "${LAYERS[@]}"; do
  OUT_FILE="${OUT_DIR}/S01_${LAYER}_${VERSION}.mov"
  echo ">>> 正在导出 S01 分轨 [${LAYER}] -> ${OUT_FILE}..."

  PROPS="{\"导出图层\":\"${LAYER}\",\"开启配音\":false}"

  if [ "$LAYER" = "paper_bg" ] || [ "$LAYER" = "crowd_video" ]; then
    # 不透明底轨：标准 ProRes 422 HQ（体积更小，剪映/AE/PR 秒读）
    npx remotion render src/index.ts S01 "$OUT_FILE" \
      --props="$PROPS" \
      --codec=prores \
      --prores-profile=hq
  else
    # 透明叠加轨：ProRes 4444 + PNG 帧 + yuva444p10le 真实 Alpha 通道
    npx remotion render src/index.ts S01 "$OUT_FILE" \
      --props="$PROPS" \
      --codec=prores \
      --prores-profile=4444 \
      --image-format=png \
      --pixel-format=yuva444p10le \
      --muted
  fi
done

echo "✅ S01 分轨导出完成！文件目录：${OUT_DIR}"
ls -lh "$OUT_DIR"
