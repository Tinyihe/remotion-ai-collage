import { z } from 'zod';

export const S27LayerEnum = z.enum([
  'all',
  'paper_bg',
  's27a_stickers',
  's27b_billboards',
  's27b_upgrade_cast',
]);
export type S27RenderLayer = z.infer<typeof S27LayerEnum>;

/**
 * S27a-27b（124.96s–131.68s，168 帧 @ 25fps）中文调参面板 Schema
 * 分镜：
 *   - S27a（f0..f59）：背景定格，3 张空白撕纸大贴纸散落（留白给后期叠「用户心智」「品牌资产」「长期主义」）
 *   - S27b（f59..f168）：错落旧式传统媒体广告牌向后翻倒出画 → 拿报纸复古人物 + 放大镜 + 城市建筑快速立起入画
 */
export const s27Schema = z.object({
  导出图层: S27LayerEnum.describe(
    'all=完整合成 | paper_bg=暖米白纸底与定格底景 | s27a_stickers=S27a三张空白撕纸大贴纸(透明底) | s27b_billboards=S27b向后翻倒旧广告牌群(透明底) | s27b_upgrade_cast=S27b拿报纸复古人物与立起城市地标(透明底)'
  ),
  开启配音: z.boolean().describe('是否启用配音与音效'),
  转场切换帧: z.number().min(35).max(85).step(1).describe('从 S27a 贴纸定格切入 S27b 广告牌翻倒的帧号（默认 59，对应 127.32s）'),
  广告牌倒下帧: z.number().min(62).max(120).step(1).describe('旧式广告牌向后 3D 倒下出画的起始帧（默认 82）'),
  人物立起帧: z.number().min(72).max(135).step(1).describe('拿报纸复古人物 + 放大镜 + 城市地标快速立起入画的起始帧（默认 94）'),
});

export type S27Props = z.infer<typeof s27Schema>;

export const DEFAULT_S27_PROPS: S27Props = {
  导出图层: 'all',
  开启配音: true,
  转场切换帧: 59,
  广告牌倒下帧: 82,
  人物立起帧: 94,
};
