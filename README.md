<p align="center">
  <img src="./docs/preview/brand_logo.svg" width="116" alt="Remotion AI Collage Studio" />
</p>

<h1 align="center">Remotion AI Collage — 自动化商业级拼贴工作流</h1>

<p align="center">
  <img src="https://img.shields.io/badge/Remotion-4.0-111111?style=flat-square&logo=react&logoColor=38BDF8" alt="Remotion 4" />
  <img src="https://img.shields.io/badge/Director-Antigravity_Agent-111111?style=flat-square" alt="Antigravity Agent" />
  <img src="https://img.shields.io/badge/Dispatch-Orca_%2B_MCP-111111?style=flat-square" alt="Orca + MCP" />
  <img src="https://img.shields.io/badge/Asset_CLI-Seedream_5.5-111111?style=flat-square" alt="Seedream 5.5 CLI" />
  <img src="https://img.shields.io/badge/Delivery-ProRes_4444_Alpha-111111?style=flat-square" alt="ProRes 4444 Alpha" />
</p>

<p align="center">
  <sub><strong>简体中文</strong> &middot; <a href="./README.en.md">English</a></sub>
</p>

<p align="center">
  <img src="./docs/preview/hero_workflow.svg" alt="Remotion AI Collage Studio 图标版自动化商业级拼贴工作流" width="100%" />
</p>

<p align="center">
  <strong>快速导航</strong>：<a href="#01--核心架构只和主-agentantigravity对话的多平台协同总控">01 核心编排架构</a> &middot; <a href="#02--成片核心帧预览-film-showcase">02 成片预览 (4×2)</a> &middot; <a href="#03--remotion-可控工作台原理与内部拆解">03 Remotion 工作台原理</a> &middot; <a href="#04--即梦-cli-自动化生图与素材加工流">04 即梦 CLI 与百节点画布</a> &middot; <a href="#05--6-层拼贴渲染与-prores-4444-透明分轨交付">05 透明分轨商业交付</a> &middot; <a href="#06--完整复刻文档索引与本地启动">06 文档与本地启动</a> &middot; <a href="#07--仓库目录结构">07 仓库目录结构</a>
</p>

---

## 01 · 核心架构：只和主 Agent（Antigravity）对话的多平台协同总控

在实际商业制作中，创作者**不需要自己在十几个网页与终端之间来回切换**。你只需要向主 Agent（**Antigravity**）下达创意目标或局部修改意见，它会自动按照 [AGENTS.md](./AGENTS.md) 的工程红线，把不同性质的工作智能路由给最擅长的底层平台执行，并把结果合流回同一份 Remotion 工程：

<img src="./docs/preview/workflow_pipeline.svg" alt="Antigravity 主控 Agent 多平台协同流动架构图" width="100%" />
*▲ 流动架构全景：导演单入口对话 → Antigravity 主控路由（Orca 多 Agent 并行 / gpt-bridge MCP / 即梦 CLI / FFmpeg 算法）→ Remotion 可控工作台实时精调与闭环回写。*

> 💡 **创作前置技巧**：开始制作前，建议先让 Agent 把 Word / PDF / 飞书等原始文字分镜脚本统一转成结构化 **Markdown 文件**（例如 `docs/storyboard.md`），后续所有分镜拆解、卡点核对与素材检索都可以直接调用该 `.md`，上下文更轻、响应更准。

### 三大跨平台调度与桥接机制

| 调度通道 | 负责工作类型 | Antigravity 如何操控与桥接 | 商业级提效价值 |
|---|---|---|---|
| **① Orca 多 Agent 并行编排**<br/>(`orchestration` / `orca-cli`) | 多镜头 React 组件开发、复杂动效重构、跨模型代码 Review | 通过 `orchestration` 在独立 Orca Worktree 中派发后台 **Codex / Claude Worker**，各自并行改镜、跑校验后再由主 Agent 汇总合入 | 25 个分镜可并行推进，避免单上下文混乱与主分支污染 |
| **② `gpt-bridge` MCP 跨端桥接**<br/>(`assign_task_to_gpt` / `review_gpt_task`) | GPT 视觉贴纸生成、复杂构图素材补强与跨端协同任务 | 通过自建 **`gpt-bridge` MCP Server** 直接向 GPT 派发单次打包指令（显式要求「直落 `public/assets/` 并仅返回路径、禁止冗余自检」），拿到路径后立刻接入动效 | 打通外部 GPT 生态与本地代码库，零手动下载重命名 |
| **③ 即梦 `dreamina-canvas` CLI**<br/>(`seedream_5.5` + `FFmpeg` 算法) | 场景底图、透明底主体、漫画转绘、快切摄影资产 | 全程 CLI 自动化执行 `canvas create → node create image --run → operation wait → resource download`，并由 `make_torn_stickers.mjs` 批处理手撕毛边 | 告别网页端高频手点，178 张产线资产全自动落盘归档 |

### 为什么这套商业工作流吊打纯 AI 抽卡？

| 痛点维度 | 纯 AI 视频（即梦 / 可灵 / Runway 盲盒抽卡） | 本套多平台协同 + 可视化精调工作流 |
|---|---|---|
| **文字与排版精度** | 中文大字易乱码、改一像素全片重抽 | **React/SVG 矢量排版**，字号/描边/安全区/配色 100% 代码锁定 |
| **局部修改与卡点** | 「人物左移 40px、早 6 帧」几乎无解 | **Studio 全中文滑块实时精调**，一键 `Save default props` 写回源码 |
| **多平台协同效率** | 网页来回点、手动下载对齐透明通道 | **只和 Antigravity 对话**，自动调度 Orca / GPT / 即梦 / FFmpeg 全串联 |
| **后期可二次编辑** | 死视频一轨到底，NLE 无法拆层 | **零帧漂移转场** + 一键隔离导出 **ProRes 4444 透明分轨**进剪映/AE/PR |

---

## 02 · 成片核心帧预览 (Film Showcase)

<p align="center">
  <img src="./docs/preview/film_highlight.gif" alt="成片纯拼贴精选动态混剪" width="100%" />
</p>
<p align="center">
  <sub>▲ 成片纯拼贴核心动效混剪（节选自最终 1080p 成片：红利见顶曲线 · 高铁冲刺 · 飞鸟长卷 · 时空锚点 · 地标时代）</sub>
</p>

<table>
  <tr>
    <td width="25%" align="center">
      <b>S01 · 人群矩阵快切</b><br/>
      <img src="./docs/preview/s01_grid.gif" alt="S01 人群矩阵" width="100%" />
    </td>
    <td width="25%" align="center">
      <b>S01 · 撕纸地标定格</b><br/>
      <img src="./docs/preview/s01.gif" alt="S01 撕纸地标" width="100%" />
    </td>
    <td width="25%" align="center">
      <b>S02-03 · CRT 电视头</b><br/>
      <img src="./docs/preview/s02_03.gif" alt="S02-03 电视头" width="100%" />
    </td>
    <td width="25%" align="center">
      <b>S07 · 全球地标联动</b><br/>
      <img src="./docs/preview/s07.gif" alt="S07 全球地标" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="25%" align="center">
      <b>S09 · 高铁穿城高架</b><br/>
      <img src="./docs/preview/s09.gif" alt="S09 高铁高架" width="100%" />
    </td>
    <td width="25%" align="center">
      <b>S18 · 3D 圆柱隧道</b><br/>
      <img src="./docs/preview/s18.gif" alt="S18 3D 隧道" width="100%" />
    </td>
    <td width="25%" align="center">
      <b>S23 · 多米诺持续扩散</b><br/>
      <img src="./docs/preview/s23.gif" alt="S23 多米诺扩散" width="100%" />
    </td>
    <td width="25%" align="center">
      <b>S27 · 手撕纸边拼贴</b><br/>
      <img src="./docs/preview/s27.gif" alt="S27 拼贴升级" width="100%" />
    </td>
  </tr>
</table>

---

## 03 · Remotion 可控工作台原理与内部拆解

把「UI 可视化调参」「React 核心引擎」与「源码回写 / 透明分轨交付」拆成三层流动闭环，真正做到改一次参数、永久可复现：

<img src="./docs/preview/remotion_workbench_arch.svg" alt="Remotion 可控工作台内部流动架构图" width="100%" />
*▲ Remotion 可控工作台三层内部原理图：左侧中文 Zod 面板与多轨波形驱动中央零漂移/6 层拼贴/有机转场引擎，右侧双向回写 `src/Root.tsx` 或隔离导出 ProRes 4444 透明分轨。*

![Remotion Studio 中文参数面板实时操控演示](./docs/preview/workbench_demo.gif)
*▲ Remotion Studio 真实操控演示（以 `S07` 为例）：右侧全中文 Zod 参数面板支持数十项精准控制——实时开关朱红连线/城市角标、逐个显隐地标卡片、展开调节坐标/缩放/角度，以及一键隔离单层导出透明分轨。*

#### 帧级精调实战能力（告别抽卡盲改）

| 精调维度 | Studio 可控实操能力 | 项目真实案例 |
| --- | --- | --- |
| **单帧卡点与倒推对拍** | 直接拖动/输入动作触发帧、文字入场帧与配音延迟帧，精确对齐 `vo_v2_timestamps.json` 重音词 | `S01` 涟漪起始帧 `44` / 撕纸起始帧 `115` / 配音延后帧 `40`；`S08` 左移起始帧 `66` / 第一行 `74` / 第二行 `106` |
| **空间构图与景深精调** | 实时微调元素 X/Y 坐标、缩放、透明度与图层密度，安全避让底部 `140px` 字幕区 | `S04` 人物 X / 人物 Y / 人物缩放、近远景城市透明度、琴弦密度（`48–140`）、天花板高度 Y |
| **多方案与素材秒切** | 同一镜头内通过下拉枚举无损切换多个创意/版式/素材版本，无需重写代码 | `S04` 人物/城市多版切换；`S18` 切换「圆柱滚筒隧道 / 方形走廊隧道」；`S09` 切换 `V2_平行高铁` / `V1_复兴号横穿` |
| **导演级全局 A/B 混音** | `Main` 总线统一开关配音、音效、BGM、镜头运镜强度、固定纸底与衔接标签 | `Main` 面板一键调 `运镜强度`、`音效音量`、`BGM版本`/`BGM音量`、`开启衔接动效` |
| **一键回写源码持久化** | 在右侧面板调好参数后点击 **Save default props**，直接回写 `src/Root.tsx` 永久生效 | 配合 `patch-remotion-studio-headers.mjs` 解决中文路径回写报错，参数即源码 |

- **全中文参数化工作台（25 镜 + `Main` 总线全覆盖）**：每个镜头都在 `src/schemas/` 中定义了带中文描述的 Zod Schema（例如 `S04` 切换多版人物/城市并调竖琴密度；`S08` 拖动手机左移与文案入场帧；`S18` 切换「圆柱/方形」3D 隧道；`S23` 调骨牌连锁间隔与红线开关）。
- **单镜与总片双向一致**：`src/Root.tsx` 复用同一份 `masterDefaults` 配置，配合 `scripts/patch-remotion-studio-headers.mjs` 修复中文目录路径下 Remotion Studio 保存报错问题。
- **扩展工作台参考**：更多多轨工作台设计可参考 [video-shotcraft 工作台指南](./docs/shared-skills/video-shotcraft/workbench/GUIDE.md)。

---

## 04 · 即梦 CLI 自动化生图与素材加工流

Antigravity 会先用美学红线约束提示词（严禁半调颗粒/噪点/脏斑点），再并发调度 **即梦 `dreamina-canvas` CLI (`Seedream 5.5`)** 与 **`gpt-bridge`** 直接生成 RGBA 透明底贴纸与场景底图，最后由本地脚本自动完成手撕毛边修饰与防闪烁转码：

<img src="./docs/preview/jimeng_pipeline_arch.svg" alt="即梦 CLI 自动化生图与本地算法加工流" width="100%" />
*▲ 即梦 CLI & GPT 资产自动化产线流动图：提示词红线校验 → 双通道透明底直出（CLI / MCP）→ 手撕纸边修饰 & FFmpeg 全关键帧转码 → 直落工程资产目录。*

### 1. 即梦真实无限画布全景（百余节点并发生产现场）

![即梦真实无限画布全景](./docs/preview/jimeng_canvas_real.jpg)
*▲ 即梦画布真实生产全景：单项目横向铺开超百个文生图 / 图生图 / 图生视频连线节点，按分镜列阵批量产出多轮候选并直接通过 CLI 拉取进 Remotion 工程。*

### 2. 代表素材与分镜资产索引画布（178 张实产图片 + 23 段视频）

![即梦 CLI 生图与本项目实产素材展示](./docs/preview/jimeng_showcase.png)
*▲ 本项目 `public/assets/v2_jimeng/` 实产代表素材（透明底 RGBA 主体、场景暖纸底图、转绘定格及经 `make_torn_stickers.mjs` 批处理的手撕毛边贴纸）。*

![全片 AI 生产画布全景](./docs/preview/full_asset_canvas.png)
*▲ 缩放 28% 全片生产画布总览：按 `S01`–`S29` 分镜编组展示全片 `178` 张实产 AI 图片、`23` 段视频素材以及多轮方案筛选。*

### 3. 标准 `dreamina-canvas` CLI 批量调用流

```bash
# 1. 查询账号状态与当前画布（未授权时按 auth login -> auth wait 完成登录）
dreamina-canvas auth account --format json
dreamina-canvas canvas current --format json

# 2. 创建并绑定画布（记录返回的 projectId）
dreamina-canvas canvas create '高铁地标拼贴素材' --use --non-interactive --format json

# 3. 使用 Seedream 5.5 提交生图任务（默认 5.5 / 2K，按需切 16:9 / 1:1 / 3:4）
dreamina-canvas node create image \
  --project-id '<projectId>' \
  --mode t2i \
  --model seedream_5.5 \
  --ratio 16:9 \
  --resolution 2K \
  --count 1 \
  --prompt '你的纯净提示词（见 docs/AESTHETICS_AND_PROMPTS.md）' \
  --title 'S10_高铁站厅底图' \
  --run --non-interactive --format json

# 4. 等待生成完成并直接下载落盘 Remotion 素材目录
dreamina-canvas operation wait '<submitId>' --project-id '<projectId>' --format json
dreamina-canvas resource download '<resourceId>' \
  --project-id '<projectId>' \
  --output 'public/assets/v2_jimeng/s10_station_hall_bg.png' \
  --format json

# 5. （可选）将纯白底生图批处理为带手撕暖白毛边（#FAF6EE）的 RGBA 透明贴纸
node scripts/make_torn_stickers.mjs public/assets/v2_jimeng/stickers_raw public/assets/v2_jimeng/stickers_torn
```

---

## 05 · 6 层拼贴渲染与 ProRes 4444 透明分轨交付

商业交付不仅要能「导出完整成片」，还要能让后期团队在 **剪映 / Premiere / After Effects / DaVinci** 中无损二次调速与改字。本工程通过 `导出图层` 隔离开关，支持把每一镜的 6 层元素拆成独立 `.mov` 分轨：

<img src="./docs/preview/layer_export_arch.svg" alt="6 层拼贴渲染与 ProRes 4444 透明分轨交付架构" width="100%" />
*▲ 6 层拼贴隔离与分轨交付原理：底纸走轻量 ProRes 422 HQ，前景建筑/贴纸/导轨/大字走带真实 Alpha 通道的 ProRes 4444（`yuva444p10le`），并使用 `chrome-headless-shell` 规避 GPU 闪白。*

```bash
# 导出 Main 最终 H.264 成片到 out/
npm run build

# 导出单镜全部透明分轨（底轨 ProRes 422 HQ + 前景轨 ProRes 4444 Alpha）
npm run export:S01-layers
npm run export:S04-layers

# 或只重导某个镜头的指定图层（如仅导出 S04 竖琴曲线层与标题层）
bash scripts/export_S04_layers.sh v1 harp_lines peak_title
```

> ⚠️ **macOS 防闪烁渲染红线**：执行 `remotion render` 时切勿传入 `--browser-executable="/Applications/Google Chrome.app/..."`，使用 Remotion 内置 `chrome-headless-shell` 可彻底避免多并发 GPU 合成丢帧闪白。

---

## 06 · 完整复刻文档索引与本地启动

### 核心复刻文档索引

1. **[美学风格与 AI 生图提示词完全手册](./docs/AESTHETICS_AND_PROMPTS.md)** — 色彩配比（`#F4F0E8` + `#1C1B1A` + `#C82825 ≤ 12%`）、字体体系、生图纯净红线、6 大高频素材完整 Prompt 配方与贴纸/视频预处理脚本原理。
2. **[全片图片分层、镜头拆解与透明分轨复刻手册](./docs/LAYERING_AND_PIPELINE.md)** — 6 层拼贴模型、全片 **25 个 Studio 镜头** 真实 `导出图层` 枚举与高光镜头衔接拆解。
3. **[全片 24 切点剪辑与声音设计交接单](./docs/V2_MASTER_HANDOFF.md)** — `Main` 24 处镜间动作衔接窗口、跨镜拟音卡点与旁白闪避混音设计。
4. **[AI Agent 协作规范](./AGENTS.md)** & **[共享风格与动效技能库](./docs/shared-skills/README.md)** — 极速协作红线及版画/地图/镜头语法/拟音参考库。

### 本地 1:1 启动步骤

```bash
# 1. 克隆仓库并安装依赖（postinstall 自动修复中文路径 Studio 请求头）
git clone https://github.com/Tinyihe/remotion-ai-collage.git
cd remotion-ai-collage
npm install

# 2. TypeScript 校验
npm run typecheck

# 3. 启动 Remotion Studio（左侧含 Main 主成片与 S01~S28-29 全部独立单镜）
npm run studio
```

---

## 07 · 仓库目录结构

```text
├── AGENTS.md                           # 主 Agent 实操规范与多平台调度红线
├── GEMINI.md
├── docs/
│   ├── AESTHETICS_AND_PROMPTS.md       # 美学规范 + AI 生图提示词完全手册
│   ├── LAYERING_AND_PIPELINE.md        # 全片图片分层与 ProRes 4444 拆轨手册
│   ├── V2_MASTER_HANDOFF.md            # 全片 24 切点剪辑与声音设计单
│   ├── preview/                        # 流动架构 SVG + 成片动图 + Studio 实操与画布全景
│   └── shared-skills/                  # 版画拼贴/地图/镜头语法/拟音参考库
├── public/
│   ├── fonts/                          # YouSheBiaoTiHei + SourceHanSansCN
│   └── assets/                         # 完整素材库（audio / v2 / v2_jimeng / v2_gpt_stickers / photos / videos / logos）
├── scripts/
│   ├── export_S*_layers.sh             # 各单镜 ProRes 422 HQ / 4444 透明分轨导出脚本
│   ├── make_torn_stickers.mjs          # 手撕暖白纸边贴纸修饰脚本
│   ├── patch-remotion-studio-headers.mjs # 中文路径 Studio 请求头修复补丁
│   └── ...                             # 拟音混音、资产预处理脚本
└── src/
    ├── Root.tsx                        # Main 成片与 S01~S28-29 单镜注册
    ├── MainVideoV2.tsx                 # Main 主时间线与 24 处衔接编排
    ├── studioTimeline.ts / timeline.ts # 帧精确时间轴配置
    ├── components/                     # 全部单镜组件与 EditorialPrimitives 原语
    ├── schemas/                        # 各镜 Zod 调参面板与导出图层枚举
    ├── utils/                          # 零漂移时间线、25fps 缓动与帧数上下文
    └── v2/                             # 全局运镜、共享纸底、转场库与音效自动化
```
