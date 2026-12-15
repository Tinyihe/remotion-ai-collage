import { z } from 'zod';

/**
 * 单个建筑元素的独立位置 / 缩放 / 出场帧 / 显隐配置（纯中文面板）
 */
export const buildingControlSchema = z.object({
  显示: z.boolean().describe('是否显示该建筑'),
  出场帧: z.number().min(0).max(249).step(1).describe('出场帧（25帧 = 1秒）'),
  左右X: z.number().min(-600).max(600).step(5).describe('水平偏移 X (px)'),
  上下Y: z.number().min(-400).max(400).step(5).describe('垂直偏移 Y (px)'),
  缩放: z.number().min(0.4).max(1.6).step(0.02).describe('缩放比例（1.0 = 原大）'),
});

export type BuildingControl = z.infer<typeof buildingControlSchema>;

export const Scene01LayerEnum = z.enum([
  'all',
  'paper_bg',
  'crowd_video',
  'ripple_tiles',
  'city_layers',
  'hero_tower',
]);

export type Scene01RenderLayer = z.infer<typeof Scene01LayerEnum>;

export const scene01Schema = z.object({
  // === 1. 图层导出模式 ===
  导出图层: Scene01LayerEnum.describe(
    'all=完整合成 | paper_bg=底纸 | crowd_video=动态人群 | ripple_tiles=涟漪拼贴(透明底) | city_layers=外围城市(透明底) | hero_tower=核心主楼(透明底)'
  ),
  开启配音: z.boolean().describe('是否启用配音与音效'),

  // === 2. 开场节奏与卡点（单位：帧 @ 25fps，1秒 = 25帧）===
  配音延后帧: z.number().min(0).max(120).step(1).describe('开场配音延后帧数（默认 40 = 1.60s，让卡片砸下后再起第一句配音）'),
  毛玻璃散去帧: z.number().min(0).max(90).step(1).describe('长虹毛玻璃完全散去帧（默认 26 = 1.04s）'),
  涟漪起始帧: z.number().min(0).max(120).step(1).describe('径向涟漪起始帧（默认 44 = 1.76s）'),
  涟漪时长帧: z.number().min(4).max(60).step(1).describe('涟漪扩散持续帧数（默认 24）'),
  切图间隔帧: z.number().min(2).max(30).step(1).describe('满屏后随机切图间隔帧数（默认 6）'),
  撕纸起始帧: z.number().min(40).max(240).step(1).describe('中缝撕纸起始帧（默认 152 = 6.08s）'),
  撕纸时长帧: z.number().min(4).max(30).step(1).describe('撕纸动画持续帧数（默认 12）'),
  人群视频倍速: z.number().min(0.5).max(2.0).step(0.05).describe('动态人群视频倍速（默认 1.0）'),
  纸质描边宽: z.number().min(0).max(16).step(1).describe('小图纸质描边宽度 px（默认 5）'),
  显示红圈光环: z.boolean().describe('是否显示主楼背后红圈光环'),

  // === 3. 每一栋楼的独立控制（展开即可逐栋调位置/大小/出场帧）===
  中央主楼: buildingControlSchema.describe('中央核心地标主楼'),
  左前悬挑楼: buildingControlSchema.describe('左前_悬挑现代楼'),
  左中复古楼: buildingControlSchema.describe('左中_复古棕石楼'),
  左内次塔: buildingControlSchema.describe('左内_次级塔楼'),
  右内次塔: buildingControlSchema.describe('右内_次级塔楼'),
  右前弧形楼: buildingControlSchema.describe('右前_弧形摩天楼'),
});

export type Scene01Props = z.infer<typeof scene01Schema>;

export const DEFAULT_SCENE01_PROPS: Scene01Props = {
  导出图层: 'all',
  开启配音: true,
  配音延后帧: 40,
  毛玻璃散去帧: 26,
  涟漪起始帧: 44,
  涟漪时长帧: 24,
  切图间隔帧: 6,
  撕纸起始帧: 115,
  撕纸时长帧: 12,
  人群视频倍速: 1.0,
  纸质描边宽: 5,
  显示红圈光环: true,
  中央主楼: { 显示: true, 出场帧: 131, 左右X: 0, 上下Y: 0, 缩放: 1.0 },
  左前悬挑楼: { 显示: true, 出场帧: 129, 左右X: 0, 上下Y: 0, 缩放: 1.0 },
  左中复古楼: { 显示: true, 出场帧: 123, 左右X: 0, 上下Y: 0, 缩放: 1.0 },
  左内次塔: { 显示: true, 出场帧: 123, 左右X: 0, 上下Y: 0, 缩放: 1.0 },
  右内次塔: { 显示: true, 出场帧: 123, 左右X: 0, 上下Y: 0, 缩放: 1.0 },
  右前弧形楼: { 显示: true, 出场帧: 129, 左右X: 0, 上下Y: 0, 缩放: 1.0 },
};
