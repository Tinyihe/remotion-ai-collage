import { z } from 'zod';

export const S26LayerEnum = z.enum([
  'all',
  'fast_cuts',
  'paper_frame',
]);
export type S26RenderLayer = z.infer<typeof S26LayerEnum>;

/**
 * S26（121.80s–124.96s，79 帧 @ 25fps）中文调参面板 Schema
 * 分镜：直播带货、用户刷手机、繁华商业街、街道行人等快节奏生活场景超级快切（绝不加高频白闪！）
 */
export const s26Schema = z.object({
  导出图层: S26LayerEnum.describe(
    'all=完整合成 | fast_cuts=快节奏生活超级快切画面 | paper_frame=极简胶片纸媒边缘与朱红计时点(透明底)'
  ),
  开启配音: z.boolean().describe('是否启用配音与音效'),
  单切帧数: z.number().min(5).max(16).step(1).describe('每次超级快切的停留帧数（默认 8 帧 ≈ 0.32s，动感有力且不闪眼）'),
  显示纸媒胶片边: z.boolean().describe('是否在快切画面外圈叠加克制的暖米白纸媒细框'),
});

export type S26Props = z.infer<typeof s26Schema>;

export const DEFAULT_S26_PROPS: S26Props = {
  导出图层: 'all',
  开启配音: true,
  单切帧数: 8,
  显示纸媒胶片边: true,
};
