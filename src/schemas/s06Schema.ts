import { z } from 'zod';

export const S06LayerEnum = z.enum([
  'all',
  'paper_bg',
  'cloud_back',
  'landmarks',
  'cloud_mid',
  'birds_flock',
  'cloud_front',
]);
export type S06RenderLayer = z.infer<typeof S06LayerEnum>;

export const S06ModeEnum = z.enum([
  'V1_多层透明撕纸视差',
  'V2_即梦云海+透明飞鸟',
  'V3_即梦真实动态视频',
  'V4_立体江城+纸艺流云',
  'V5_V2立体黑白江城+真实云层',
]);
export type S06Mode = z.infer<typeof S06ModeEnum>;

/**
 * S06（22.68s–26.84s，104 帧 @ 25fps）中文调参面板 Schema
 * 旁白对齐（局部帧）：
 *   - f6..f26  (22.93s–23.73s): 一场向线下（云海拉开视差）
 *   - f26..f44 (23.73s–24.43s): 超级地标（云隙中现代超级地标高楼群破云耸立）
 *   - f44..f67 (24.43s–25.35s): 迁徙的浪潮（双层剪纸飞鸟大群从左下向右上掠过）
 *   - f74..f97 (25.65s–26.57s): 也悄然开启（飞鸟远去，云海地标沉稳留白）
 */
export const s06Schema = z.object({
  呈现模式: S06ModeEnum.describe(
    'V1_多层透明撕纸视差=浅灰高空江城+稀疏边角云 | V2_即梦云海+透明飞鸟=即梦5.5纸云底图+折纸飞鸟 | V3_即梦真实动态视频=Seedance亮色折纸鸟动态视频 | V4_立体江城+纸艺流云=V1斜江布局+暖米立体江城+纸艺流云 | V5_V2立体黑白江城+真实云层=V4斜江大布局+V2高反差黑白立体摩天楼+类似真实蓬松云层（GPT生图）'
  ),
  导出图层: S06LayerEnum.describe(
    'all=完整合成 | paper_bg=暖米白纸底 | cloud_back=远景撕纸云海(透明底) | landmarks=云隙地标高楼群(透明底) | cloud_mid=中景牛皮撕纸云海(透明底) | birds_flock=双层迁徙飞鸟群(透明底) | cloud_front=前景水彩撕纸云团(透明底)'
  ),
  开启配音: z.boolean().describe('是否启用配音与音效'),

  // === 核心节奏卡点（局部帧 @ 25fps）===
  地标显现帧: z.number().min(0).max(50).step(1).describe('云隙超级地标高楼群升起起始帧（默认 16，卡“超级地标”）'),
  飞鸟入画帧: z.number().min(0).max(60).step(1).describe('迁徙飞鸟浪潮主群切入帧（默认 22，卡“迁徙的浪潮”）'),
  云海视差幅度: z.number().min(0).max(2.0).step(0.1).describe('前中远三层撕纸云海横向视差速度倍率（默认 1.0）'),
  叠加即梦云海氛围: z.number().min(0).max(1).step(0.05).describe('在多层透明模式下，底图融合即梦5.5立体纸云海的透明度（0=纯纸底，推荐 0.25）'),

  // === 地标与飞鸟构图微调 ===
  右主地标X: z.number().min(-400).max(400).step(10).describe('右侧超级地标主群水平偏移 X (px)'),
  右主地标Y: z.number().min(-250).max(250).step(10).describe('右侧超级地标主群垂直偏移 Y (px)'),
  右主地标缩放: z.number().min(0.5).max(1.5).step(0.02).describe('右侧超级地标主群缩放比例（默认 0.96）'),

  左次地标X: z.number().min(-400).max(400).step(10).describe('左侧城市天际线楼群水平偏移 X (px)'),
  左次地标Y: z.number().min(-250).max(250).step(10).describe('左侧城市天际线楼群垂直偏移 Y (px)'),
  左次地标缩放: z.number().min(0.5).max(1.5).step(0.02).describe('左侧城市天际线楼群缩放比例（默认 0.88）'),

  飞鸟速度倍率: z.number().min(0.5).max(1.8).step(0.05).describe('双层飞鸟向右上迁徙飞行速度倍率（默认 1.0）'),
  显示前景振翅单鸟: z.boolean().describe('是否叠加 GPT 6 姿态逐帧振翅前景剪纸飞鸟'),
});

export type S06Props = z.infer<typeof s06Schema>;

export const DEFAULT_S06_PROPS: S06Props = {
  呈现模式: 'V5_V2立体黑白江城+真实云层',
  导出图层: 'all',
  开启配音: true,
  地标显现帧: 14,
  飞鸟入画帧: 18,
  云海视差幅度: 1.0,
  叠加即梦云海氛围: 0,
  右主地标X: 0,
  右主地标Y: 0,
  右主地标缩放: 1.0,
  左次地标X: 0,
  左次地标Y: 0,
  左次地标缩放: 0.88,
  飞鸟速度倍率: 1.0,
  显示前景振翅单鸟: true,
};
