# 《高铁地标时代》共享动效与声音参考

Codex 与 Gemini 从此处按镜头取用。这里收录上游文档选集；可执行工作台、示例工程和音频依赖需另行接入。实际镜头以本项目分镜、Studio 已保存参数和旁白为准。

| 需求 | 本地入口 | 项目用法 |
|---|---|---|
| 复古版画拼贴 | [版画风格](lemo-opuscar/styles/vintage-collage/STYLE.md) | 取纸片层次和遮挡动作，沿用片中干净的暖米白纸面 |
| 地图运动 | [立体地图解说](lemo-opuscar/styles/map-explainer/STYLE.md) | 借鉴视线跟随路线移动的方式，使用现有地图资产 |
| 地铁线路图 | [地铁线路图风格](lemo-opuscar/styles/transit-map/STYLE.md) | 参考线路延伸、站点出现和换乘节点的镜头衔接 |
| 卡片进出、矩阵运动 | [卡片组装](video-shotcraft/references/shots/ui-entrance/product-card-progressive-assemble.md)、[格阵运动](video-shotcraft/references/shots/rhythm/panel-grid-moves.md)、[标志缩小定版](video-shotcraft/references/shots/outro/logo-shrink-wordmark-lockup.md) | 按构图借用动作，按本片 25fps 和旁白重新定帧 |
| 拟音、节拍 | [声音设计](video-shotcraft/references/sound-design.md)、[选音](video-shotcraft/references/sfx-sourcing.md)、[音乐卡点](video-shotcraft/references/music-beat-sync.md) | 先从 public/assets/audio/sfx_v25/ 试听纸张、翻页及列车声，再确定起落帧 |
| 工作台 | [操作说明](video-shotcraft/workbench/GUIDE.md)、[多轨接入](video-shotcraft/references/workbench.md) | 需要手动拖轨时评估 src/workbench.ts 如何映射现有总线 |
| 音频分析 | [librosa 波形与频谱教程](https://librosa.org/doc/latest/auto_tutorials/02-display/index.html) | 已有录音可用波形找起音，最终对齐以旁白和实际试听为准 |

### 来源
- Lemo-Opuscar by Lemomo (LemoLab)。上游风格文档原文节选集，见[仓库](https://github.com/lemomo-ai/lemo-opuscar)、[文档许可 CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) 与[项目附加授权](lemo-opuscar/LICENSE)。
- video-shotcraft by Vincentwei1021。见[仓库](https://github.com/Vincentwei1021/video-shotcraft)、[动态样片库](https://vincentwei1021.github.io/video-shotcraft/) 与[Apache 2.0 许可](video-shotcraft/LICENSE)。
