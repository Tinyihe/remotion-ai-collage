# 全片图片分层、镜头拆解与透明分轨复刻手册

> 本文档完整梳理《高铁地标时代》25 个 Studio 组合（覆盖 S01–S29 共 30 镜）的**图层分层架构、代码内真实 `导出图层` 枚举、典型镜头拆解方法、以及 ProRes 4444 透明通道分轨导出工作流**，确保你可以 1:1 复刻全片任何一镜或直接分轨导入剪映 / AE / PR。

---

## 一、标准 6 层拼贴画面分层模型

本片并非把一张生成图直接全屏播放，而是将每个镜头严格拆解为 **4~7 个独立渲染层**。每一层在代码中有独立的入场时序、景深呼吸频率与遮罩裁切，并通过 Zod Schema 中的 `导出图层` 参数控制单层隔离输出：

```text
┌─────────────────────────────────────────────────────────────────┐
│ Layer 5: 顶部排版层 (hero_typo / peak_title / center_title)      │ 透明底 ProRes 4444
│   → 描边主标、编辑部大字、朱红印章（严格避让底部 140px 字幕区）    │
├─────────────────────────────────────────────────────────────────┤
│ Layer 4: 矢量动效与导轨层 (harp_lines / red_guides / speed_lines)│ 透明底 ProRes 4444
│   → 竖琴撞顶曲线、红色视线导轨、脉冲圆环、放大镜扫光、路径动画      │
├─────────────────────────────────────────────────────────────────┤
│ Layer 3: 近景手撕贴纸与人物层 (megaphone_person / travelers / pins)│ 透明底 ProRes 4444
│   → 不规则手撕毛边 PNG、齐边锚定人物、对角象限打散贴纸              │
├─────────────────────────────────────────────────────────────────┤
│ Layer 2: 中景核心主体层 (hero_tower / phone_unit / hsr_train)    │ 透明底 ProRes 4444
│   → 主地标、横屏手机大屏混剪、高铁列车本体、倒牌骨牌                │
├─────────────────────────────────────────────────────────────────┤
│ Layer 1: 远景建筑与氛围层 (city_bg_far / cloud_back / far_crowd) │ 透明底 ProRes 4444
│   → 低不透明度远景楼群、背层云雾、地图折纸底、毛玻璃人群走廊        │
├─────────────────────────────────────────────────────────────────┤
│ Layer 0: 编辑部纸底与网格层 (paper_bg / station_bg / tunnel_bg)  │ 不透明 ProRes 422 HQ
│   → 暖米白纸底 (#F4F0E8) + 96px 坐标网格 + 温和摄像机推进          │
└─────────────────────────────────────────────────────────────────┘
```

**分层核心原则**：
1. **相似贴纸打散原则**：同类贴纸按「对角象限 + 不同缩放 + 不同景深呼吸相位」错开，绝不堆在同一侧。
2. **前后景动态遮挡**：先让远景/网格稳定或后退腾出位置，再让近景主体或文案压入（如 S08 手机先缩小左移，右侧才出两行大字）。
3. **跨镜共享纸底（`SharedPaperContext`）**：在 `Main` 主成片串接时，通过 `SharedPaperContext` 让各镜自动隐藏自身纸底，只保留顶层元素在**同一张连续推进的全局纸底**上切换，彻底消除转场时纸纹跳变。

---

## 二、全片 25 个 Studio 镜头分层与分轨导出速查表

所有独立镜头均已在 `src/Root.tsx` 注册为同名 Composition，且大部分配有专属 `scripts/export_<号>_layers.sh` 脚本（可直接通过 `npm run export:<号>-layers` 调用）：

| 镜头 ID | 对应组件 / Schema | 可隔离图层（`导出图层` 枚举值） | 快捷导出命令 |
|---|---|---|---|
| **S01** | `Scene01Studio` / `scene01Schema` | `paper_bg`, `crowd_video`, `ripple_tiles`, `city_layers`, `hero_tower` | `npm run export:S01-layers` |
| **S02-03** | `Scene02Studio` / `scene02Schema` | `paper_bg`, `floating_screens`, `tv_head`, `orbit_rings` | `npm run export:S02-03-layers` |
| **S04** | `S04Studio` / `s04Schema` | `paper_bg`, `city_bg`, `city_bg_far`, `city_bg_near`, `megaphone_person`, `harp_lines`, `peak_title` | `npm run export:S04-layers` |
| **S05** | `S05Studio` / `s05Schema` | `paper_bg`, `field_circle`, `city_towers`, `hsr_train`, `travelers` | `npm run export:S05-layers` |
| **S06** | `S06Studio` / `s06Schema` | `paper_bg`, `cloud_back`, `landmarks`, `cloud_mid`, `birds_flock`, `cloud_front` | `npm run export:S06-layers` |
| **S07** | `S07Studio` / `s07Schema` | `paper_bg`, `red_thread`, `card_1_times_square`, `card_2_piccadilly`, `card_3_shibuya`, `card_4_sphere` | `npm run export:S07-layers` |
| **S08** | `S08Studio` / `s08Schema` | `paper_bg`, `collage_backdrop`, `phone_unit`, `right_guide` | `npm run export:S08-layers` |
| **S09** | `S09Studio` / `s09Schema` | `paper_bg`, `city_reveal`, `speed_lines`, `hsr_train` | `npm run export:S09-layers` |
| **S10** | `S10Studio` / `s10Schema` | `station_bg`, `far_crowd`, `red_guides`, `travelers_crowd`, `station_sign` | `npm run export:S10-layers` |
| **S11** | `S11Studio` / `s11Schema` | `paper_bg`, `hub_backdrop`, `magnifying_hand` | `npm run export:S11-layers` |
| **S12-13** | `S1213Studio` / `s1213Schema` | `video_montage`, `editorial_frame` | `npm run export:S12-13-layers` |
| **S14** | `S14Studio` / `s14Schema` | `comic_scene`, `phone_crowd`, `viewfinder_ui` | Studio 切图层导出 |
| **S15** | `S15Studio` / `s15Schema` | `paper_bg`, `inverted_city`, `nanjing_cat_video` | `npm run export:S15-layers` |
| **S16** | `S16Studio` / `s16Schema` | `paper_bg`, `folded_map`, `hub_network` | `npm run export:S16-layers` |
| **S17** | `S17Studio` / `s17Schema` | `paper_bg`, `magazine_photos`, `magazine_chrome` | `npm run export:S17-layers` |
| **S18** | `S18Studio` / `s18Schema` | `tunnel_bg`, `center_title` | `npm run export:S18-layers` |
| **S19-20** | `S19Studio` / `s19Schema` | `paper_bg`, `rotating_circle`, `capsule_list` | Studio 切图层导出 |
| **S21** | `S21Studio` / `s21Schema` | `panda_video`, `cinema_frame` | Studio 切图层导出 |
| **S22** | `S22Studio` / `s22Schema` | `gray_backdrop`, `phone_trending`, `social_stickers` | `npm run export:S22-layers` |
| **S23** | `S23Studio` / `s23Schema` | `paper_bg`, `ripple_wave`, `domino_chain` | `npm run export:S23-layers` |
| **S24** | `S24Studio` / `s24Schema` | `brand_videos`, `editorial_chrome` | `npm run export:S24-layers` |
| **S25** | `S25Studio` / `s25Schema` | `city_tunnel_bg`, `hsr_train`, `center_title`, `editorial_frame` | Studio 切图层导出 |
| **S26** | `S26Studio` / `s26Schema` | `fast_cuts`, `paper_frame` | `npm run export:S26-layers` |
| **S27** | `S27Studio` / `s27Schema` | `paper_bg`, `s27a_stickers`, `s27b_billboards`, `s27b_upgrade_cast` | `npm run export:S27-layers` |
| **S28-29** | `S2829Studio` / `s2829Schema` | `paper_bg`, `s28_minimal_stage`, `s29_yongda_logo` | `npm run export:S28-29-layers` |

> 上述分轨脚本均支持**按需导出单个图层**，例如只重导 `S04` 的竖琴曲线层与标题层：
> `bash scripts/export_S04_layers.sh v2 harp_lines peak_title`

---

## 三、典型高光镜头分层与衔接拆解

### 1. `S01` 开场：走廊人流 → 24 格径向涟漪 → 撕纸揭开地标高楼
- **5 层结构**：`paper_bg`（暖米白网格底）→ `crowd_video`（AI 人流走廊 + 长虹毛玻璃动态遮罩）→ `ripple_tiles`（24 格径向波纹拼贴纸块）→ `city_layers`（三层错落现代楼群）→ `hero_tower`（中央核心地标主楼 + 朱红焦点环）。
- **设计亮点**：前半段用毛玻璃与 24 格涟漪营造「人群拥挤的盲从感」，到重音卡点处从中央撕纸裂开，多层透明城市沿撕裂口错落升起并定格，实现「由虚入实、由拥挤到独一无二」的情绪反转。

### 2. `S04` 红利见顶：双层城市纵深 + 竖琴撞顶天花板
- **7 层精细控制**：将城市本身再拆成 `city_bg_far`（低透明度远景轮廓）与 `city_bg_near`（高清晰近景楼群），两层以不同帧延迟先后升起；接着左下角齐边锚定人物（`megaphone_person`）入画；随后 92 根 `harp_lines` 垂直细线昂扬冲刺，在 `y=235` 处撞击朱红天花板后被硬生生压平，最后右侧空白区弹出「红利见顶」大字。

### 3. `S08` 先腾位置再给信息：手机缩放横移 + 惯性红线
- 局部 `f3..f62`：横屏手机居中混剪全球 4 大顶级地标裸眼 3D 大屏，背后 `3~5` 层等距朱红牌叠线框往复呼吸；
- 局部 `f66..f88`：手机平滑左移至 `X = -410`、缩放到 `0.84`，右侧自然腾出整块版面；
- 局部 `f74 / f106`：右侧两行核心文案错峰接入，保证视线先随手机移动落位，再无负担阅读文字。

### 4. `S14 → S15` 倒置城市下拉揭幕（无缝实拍衔接）
- `S14` 结尾将航拍/漫改定格帧沉淀为 `S14SettledBackdrop` 托底（`paper_bg`）；
- `S15` 从上方垂落三层倒置南京城市建筑（`inverted_city`），城市底边与正面实拍猫咪大屏视频（`nanjing_cat_video`）底部精确对齐并同步下拉，27 帧内平滑过渡至满屏实拍视频。

### 5. `S16 → S17 → S18` 报纸翻页 → 杂志聚拢 → 3D 圆柱隧道
- `S16` 采用 `pageFlipV2` 真实 3D 纸页翻折离开全国高铁地图；
- `S17` 末段杂志照片主动脱离平面版式，向画面中心纵深汇聚旋转；
- `S18` 直接在边界硬切接手，圆柱半径、滚转角度与消失点与 `S17` 末帧严丝合缝咬合。

---

## 四、Remotion 可控工作台调参与分轨联动机制

本工程把「视觉分层」「节奏调参」与「分轨导出」全部收敛到 **Remotion Studio 右侧控制面板** 中，实现真正的所见即所得可控工作台：

1. **单镜工作台（`src/schemas/*.ts` + `src/Root.tsx`）**：
   - 每个镜头同时暴露**视觉/卡点参数**（出场帧、时长帧、X/Y 偏移、缩放、角度、文案、候选素材切换、装饰线开关）与 **`导出图层` 隔离下拉框**。
   - 调试完毕后，直接在 Studio 右上角点击 **Save default props**，即可把当前面板参数静态写回 `src/Root.tsx` 的内联 `defaultProps` 中（项目 `postinstall` 会通过 `scripts/patch-remotion-studio-headers.mjs` 自动转义 `x-remotion-source-revision` 中的中文路径，确保中文目录下保存不报错）。
2. **`Main` 导演级全局控制开关（`src/schemas/mainVideoV2Schema.ts`）**：
   - `固定共享纸底`：开启后全片复用一张连续推进纸底，消除镜间纸纹跳变；
   - `开启衔接动效` / `开启镜头运镜` / `运镜强度`：一键对比纯硬切与全局运镜效果；
   - `开启配音` / `开启音效` / `音效音量` / `开启BGM` / `BGM版本` / `BGM音量`：在 Studio 内直接完成拟音与旁白的音量 A/B 试听；
   - `显示衔接标签`：调试期可在左上角实时显示当前处于哪个跨镜衔接窗口，方便精校准。

---

## 五、最终成片总线（`Main`）与导出红线

1. **最终定版总线 `Main`（`MainVideoV2.tsx`）**：
   - 在 30 镜时间线基础上整合了 24 处跨镜衔接与 `V2CameraRig` 全局运镜、`V2AudioLayer` 拟音自动闪避旁白、以及 `SharedPaperContext` 连续纸底，作为唯一主成片入口。
2. **防闪烁渲染红线**：
   - 执行任何 `remotion render` 命令时，**严禁传 `--browser-executable="/Applications/Google Chrome.app/..."`**（macOS Chrome 158 多并发 GPU 合成层会随机丢帧闪白），必须使用 Remotion 内置 `chrome-headless-shell`。
   - 所有分轨导出脚本（`scripts/export_*.sh`）默认遵循此规范，且以 `yuva444p10le` 输出真实 Alpha 通道。
