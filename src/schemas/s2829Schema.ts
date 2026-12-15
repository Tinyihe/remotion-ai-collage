import { z } from 'zod';

export const S2829LayerEnum = z.enum([
  'all',
  'paper_bg',
  's28_minimal_stage',
  's29_yongda_logo',
]);
export type S2829RenderLayer = z.infer<typeof S2829LayerEnum>;

/**
 * S28-29（131.68s–143.00s，283 帧 @ 25fps）中文调参面板 Schema
 * 分镜：
 *   - S28（f0..f188）：大气简约暖米白留白舞台（供后期排「无法复制的位置 定义无法替代的品牌」）
 *   - S29（f188..f283）：永达传媒 Logo 落版
 */
export const s2829Schema = z.object({
  导出图层: S2829LayerEnum.describe(
    'all=完整合成 | paper_bg=暖米白纸底 | s28_minimal_stage=S28极简舞台与标语(透明底) | s29_yongda_logo=S29永达传媒Logo落版(透明底)'
  ),
  开启配音: z.boolean().describe('是否启用配音与音效'),
  Logo出场帧: z.number().min(140).max(220).step(1).describe('S29 永达传媒 Logo 优雅浮现的起始帧（默认 188，对应 139.20s）'),
  Logo缩放: z.number().min(0.6).max(1.5).step(0.05).describe('永达传媒 Logo 落版缩放比例（默认 1.0）'),
  显示底部暗纹城市: z.boolean().describe('是否在 S28 暖米白纸底极淡浮现一丝地标天际线暗纹'),
});

export type S2829Props = z.infer<typeof s2829Schema>;

export const DEFAULT_S2829_PROPS: S2829Props = {
  导出图层: 'all',
  开启配音: true,
  Logo出场帧: 188,
  Logo缩放: 1.0,
  显示底部暗纹城市: true,
};
