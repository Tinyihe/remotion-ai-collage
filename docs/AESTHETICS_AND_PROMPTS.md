# 美学风格与 AI 生图提示词完全手册（1:1 复刻基准）

> 本文档完整沉淀了《高铁地标时代》（1920×1080 / 25fps，145s AI 拼贴短片）的**视觉美学规范、生图提示词配方（即梦 `5.5` + GPT 生图）、手工撕纸贴纸二次加工、以及防闪烁视频预处理规则**。

---

## 一、全片美学风格体系

本片采用 **「当代编辑部杂志拼贴（Editorial Paper Collage）」** 视觉语言，吸收了复古版画拼贴的纸片层次与遮挡动势（详见 [vintage-collage/STYLE.md](./shared-skills/lemo-opuscar/styles/vintage-collage/STYLE.md)），同时去除了陈旧噪点，保持现代品牌大片的通透锐利感。

### 1. 色彩系统（定义于 `src/components/EditorialPrimitives.tsx`）

| 角色 | Token | Hex / 色值 | 使用规范与占比控制 |
|---|---|---|---|
| **暖米白纸底** | `COLORS.paperIvory` | `#F4F0E8` | 全片默认主纸底，拒绝刺眼纯白 `#FFFFFF` |
| **暖沙档案纸** | `COLORS.paperWarm` | `#EAE4D8` | 次级纸面、卡片背板与报纸基底 |
| **暗夜深纸** | `COLORS.darkPaper` | `#151413` | 暗场段落纸底，配合 `mixBlendMode: 'screen'` 纸纹 |
| **深炭黑墨** | `COLORS.ink` | `#1C1B1A` | 主体文字、描边、建筑与线稿墨色（**禁止纯死黑 `#000000`**） |
| **克制朱红** | `COLORS.accentRed` | `#C82825` | **硬红线：单帧视觉面积 ≤ 12%**，仅用于标题竖线、红线导轨、焦点圆环、印章 |
| **手撕毛边** | — | `#FAF6EE` | 异形贴纸与撕纸帘转场边缘的暖白纤维纸边 |
| **辅助灰阶** | `slate` / `muted` | `#4A4744` / `#8A837A` | 辅助标签、远景弱化轮廓与坐标网格 |

### 2. 排版、安全区与文字克制原则

- **主标题字体**：`YouSheBiaoTiHei`（[public/fonts/YouSheBiaoTiHei.ttf](../public/fonts/YouSheBiaoTiHei.ttf)），配合 `HeroOutlineTitle` 使用 SVG `paintOrder="stroke fill"` + 粗炭黑描边 + 偏移硬阴影，形成杂志封面级立体字块。
- **正文/重磅标题**：`SourceHanSansCN`（Heavy 900 / Bold / Medium / Normal），配合 `EditorialHeading` 遮罩升起动画与朱红竖线/下划线导轨。
- **文字极简原则**：画面只保留「核心关键词」（如 *红利见顶 / 顶级的品牌 顶级的位置 / 独占C位*），尽量不加冗余小字或装饰性英文副标，把呼吸留白还给拼贴主体。
- **底部字幕安全区**：`SUBTITLE_SAFE_BOTTOM_PX = 140`（画布 `y = 940..1080px` 严禁放置核心信息，专门留给剪映/NLE 后期字幕）。

### 3. 材质容器与原语组件

- **`EditorialPaper`**：底层纸张颜色 + `paper_light_1.jpg` / `paper_light_3.jpg` / `paper_dark_2.jpg` 物理纸纹混合 + `96px` 建筑坐标细网格 + 温和推进缩放（`1.0 -> 1.04`）+ 四周微暗角。
- **`LiquidGlassCard` / `MacFrame`**：高版本界面容器采用 Apple Liquid Glass 多层毛玻璃（`backdrop-filter` + 135° 渐变 + `1px` 高光顶边 + 斜向流光扫过）。
- **`EdgeAnchoredAsset`**：齐边锚定规则——贴底/贴边建筑或人物严禁悬空半截，必须严丝合缝贴齐画幅边缘或撕纸底边。

### 4. 动效节奏与零抖动规则

- **25fps 零抖动缓动**：弃用低帧率随机抽帧抖动，所有入场采用非对称贝塞尔 `EASE_CINEMATIC = cubic-bezier(0.22, 1, 0.36, 1)` 与物理阻尼 `SPRING_EDITORIAL` / `SPRING_SNAPPY`，落位后锁定整数像素（`transform: none`）。
- **持续微呼吸**：悬浮贴纸与云层使用 `breathe(frame, amplitude, periodFrames, phase)` 正弦连续浮动，避免画面死板。
- **有机转场替代硬叠化**：优先使用纸张甩入（`paperWhip`）、手撕纸帘（`tornCurtain`）、3D 翻页（`pageFlipV2`）、虹膜/镜头潜入（`irisPortal` / `lensDive`）、高速列车扫屏（`trainSweepClean`），不做高频白闪。
- **倒推卡点法**：根据 `.v2_meta/vo_v2_timestamps.json` 锁定配音重音词帧位，先让核心主体卡点现身并停留约 `1s`，再向前倒推铺垫动作时长。

---

## 二、怎么描述生图：AI 提示词配方与红线

在制作《高铁地标时代》期间，所有 AI 资产均遵循一套严格的**「纯净度 + 固有色 + 隔离构图」**生图规则，确保生成的素材能直接无缝融入 Remotion 代码层。

### 1. 生图模型与渠道规范

- **即梦（`dreamina-canvas` CLI）**：
  - 生图统一默认使用 **`seedream_5.5`** 模型（禁止使用内置浏览器打开网页版）。
  - 需要与纸底或建筑叠加的孤立前景（人物、地标建筑、交通工具、贴纸），**优先在支持透明底的通道直出真 RGBA 透明底**；无法透明直出时，使用**纯白无阴影背景（`isolated on pure solid #FFFFFF background`）**出图，再交给本机 `scripts/make_torn_stickers.mjs` 自动抠图加撕纸毛边。
  - 严格控制视频生成成本：非必要不生视频，优先用静态分层 + Remotion 代码动效（推拉/视差/遮罩/路径）驱动；确需生成视频时需使用图生视频/首尾帧并经评估后提交。
  - **标准 CLI 调用模板**（实产素材示例见 [jimeng_showcase.png](./preview/jimeng_showcase.png)）：
    ```bash
    # 查账号与画布（未登录时先 auth login && auth wait --device-code '<deviceCode>' --timeout 5m）
    dreamina-canvas auth account --format json
    dreamina-canvas canvas create '拼贴素材画布' --use --non-interactive --format json

    # 提交 Seedream 5.5 文生图（支持 1:1 / 3:4 / 16:9 / 4:3 / 9:16 等比例，2K 分辨率）
    dreamina-canvas node create image \
      --project-id '<projectId>' --mode t2i --model seedream_5.5 \
      --ratio 16:9 --resolution 2K --count 1 \
      --prompt '<完整纯净提示词>' --title '<短标题>' \
      --run --non-interactive --format json

    # 轮询等待结果并直接下载落盘 public/assets/v2_jimeng/
    dreamina-canvas operation wait '<submitId>' --project-id '<projectId>' --format json
    dreamina-canvas resource download '<resourceId>' --project-id '<projectId>' \
      --output 'public/assets/v2_jimeng/<filename>.png' --format json
    ```
- **GPT 生图协作**：单次打包完整分镜需求、命名与输出路径（落盘 `public/assets/v2_gpt_stickers/` 等目录）。

### 2. 生图纯净红线（Negative / Don'ts）

> [!CAUTION]
> **提示词中严禁出现以下词汇**，否则会导致图片发脏、与 Remotion 矢量底图格格不入：
> - 严禁：`印刷微颗粒`、`半调颗粒`、`噪点`、`film grain`、`halftone dots`、`vintage dust`、`dirty stains`、`杂点/脏斑点`、`做旧霉斑`
> - 严禁：`矩形相框`、`白色方框卡片`、`空白手机边框`（容易导致代码拼贴时出现呆板方框感）

**正确质感关键词**：
`clean crisp edges, retain natural intrinsic colors with subtle muted low-saturation archival tone, editorial magazine collage cutout style, no halftone noise, no dirty specks, clean high-definition print aesthetic`（保留物体自身固有色 + 柔和低饱和微做旧 + 通透锐利 + 干净无脏点）。

### 3. 六大高频素材提示词配方（可直接复用）

#### 配方 A：白底孤立复古拼贴元素（用于 `S02`、`S22`、`S27` 等贴纸，配合 `make_torn_stickers.mjs`）
> **设计思路**：让 AI 输出干净纯白底、无地面投影的孤立主体，再用本机脚本一键变成「不规则暖白手撕毛边 + 透明底 PNG」，避免 AI 自己生成不统一的边框或切坏手撕齿。

```text
Prompt 模板：
A single isolated editorial collage cutout of [具体主体，例如：a retro live-streaming ring light and smartphone on a desk / a vintage CRT television / a bustling shopping cart], clean crisp illustration/photo-collage hybrid style, retain natural intrinsic colors with slightly muted editorial low saturation, sharp clean details, NO halftone grain, NO noise, NO dirty stains, NO drop shadow, centered composition with generous margin, isolated on a pure flat solid white #FFFFFF background.
```

#### 配方 B：双层纵深城市建筑群（如 `S01` / `S04` 远景淡层 + 近景实层）
> **设计思路**：城市绝不画成一整张平铺大图，而是分「远景浅淡轮廓」与「近景通透主体」两次生成（`s04_city_bg_mist.png` + `s04_city_fg_modern.png`），在 Remotion 里分别控制透明度、升起延迟与视差速度。

```text
远景浅淡层 Prompt：
Distant modern urban skyline silhouette layer, soft muted cool-warm charcoal and pale stone tones, atmospheric depth haze, clean architectural lines, transparent background (or pure white isolated), flat frontal elevation view, no foreground clutter, no noise, editorial collage style.

近景实层 Prompt：
Foreground contemporary glass skyscrapers and sleek urban landmarks cluster, crisp architectural details, natural intrinsic glass and concrete colors with subtle muted editorial tone, flush bottom edge ready for bottom-anchored framing, isolated on transparent background, no text, no grain.
```

#### 配方 C：编辑部拼贴人物主体（如 `S04` 喇叭墨镜女生、`S14` 举手机青年）
> **设计思路**：明确人物朝向、视角（半身/齐底边裁切）与色系克制（避免全身大面积高饱和红撞色），方便代码里做左下/右下齐边锚定（`EdgeAnchoredAsset`）。

```text
Prompt 模板：
Editorial fashion cutout portrait of [人物描述，例如：a stylish young woman in Shanghai street style wearing dark sunglasses and holding a megaphone, waist-up], crisp photography with subtle editorial color grading (charcoal, oat beige, muted cobalt, minimal crimson accent), clean sharp silhouette edges, no ground shadow, no paper grain or noise, isolated on transparent background, bottom edge cleanly framed for bottom-left anchor placement.
```

#### 配方 D：多层云朵 / 折纸飞鸟 / 航拍江城（如 `S06` 五层立体穿越）
> **设计思路**：拆为「航拍斜角城市底」「远云层」「中云层」「近景大云朵」「折纸飞鸟群」分别出图，利用 Remotion 做出穿透云海的 2.5D 纵深推镜。

```text
航拍城市 Prompt：
High-angle aerial oblique view of a modern riverside metropolis with bridges and skyscrapers, soft daylight, muted editorial architectural palette (warm stone, charcoal steel, slate river), clean sharp photographic collage aesthetic, no text, no film grain.

独立云层/折纸鸟 Prompt：
Isolated fluffy bright white editorial cloud layer / flock of white origami paper birds flying diagonally, soft clean lighting, crisp cutout edges, no dirty spots, transparent background.
```

#### 配方 E：暖米白 / 暗夜纸纹底图与老报纸版面（如 `EditorialPaper`、`S16` 报纸底）
> **设计思路**：要「细纤维质感」不要「脏霉斑」，控制对比度极低，避免抢走前景大字和贴纸的可读性。

```text
Prompt 模板：
Seamless subtle fine-grain warm ivory archival cotton paper texture (#F4F0E8 tone), ultra-clean minimalist editorial stationery surface, very gentle organic paper fibers, NO stains, NO dark spots, NO heavy creases, uniform brightness, 16:9 widescreen.
```

#### 配方 F：动态辅助视频底材（如 `S01` 走廊人流、`S19` 行人剪影、`S21` 裸眼 3D 熊猫）
> **设计思路**：只把 AI 视频用于代码难以手写的「有机生物/复杂人流运动」，且进 Remotion 前统一 `muted`、保持单一背景基调，由代码通过毛玻璃、裁剪、速度曲线与转场遮罩掌控节奏。

---

## 三、本机贴纸加工与视频防闪烁预处理

1. **一键把白底图变成「手撕暖白毛边透明贴纸」**：
   ```bash
   node scripts/make_torn_stickers.mjs <raw_dir> <out_dir>
   ```
   脚本核心算法（见 [scripts/make_torn_stickers.mjs](../scripts/make_torn_stickers.mjs)）：
   - 四边种子 BFS 泛洪去白底：只从图像四条外边缘向内清除纯白背景，**完整保护手机屏幕、眼球、衬衫领口内部的白色高光不被误抠**；
   - 两遍 Chamfer 距离场 + 4 频正弦/余弦噪波：在异形轮廓外围自动生长 `13~26px` 的不规则锯齿暖白纤维纸边（`#FAF6EE`）；
   - 自动紧致裁切透明包围盒（+8px padding），保证 Remotion 旋转/缩放锚点不偏移。

2. **外部实拍 / AI 视频入库前防闪烁转码规范**：
   - 严禁直接导入 HEVC 或 VFR（可变帧率）视频，否则在 Remotion 逐帧 Seek 时极易出现解码器丢帧闪白或声画漂移。
   - 统一转为 **8-bit H.264（`yuv420p`）、恒定 25fps、全关键帧（`-g 1 -bf 0`）**：
     ```bash
     ffmpeg -y -i input.mp4 -c:v libx264 -pix_fmt yuv420p -r 25 -g 1 -bf 0 -crf 18 -an output_25fps_all_i.mp4
     ```
