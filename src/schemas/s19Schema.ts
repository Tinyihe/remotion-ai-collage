import { z } from 'zod';

export const S19LayerEnum = z.enum(['all', 'paper_bg', 'rotating_circle', 'capsule_list']);
export type S19RenderLayer = z.infer<typeof S19LayerEnum>;

export const S19ModeEnum = z.enum(['黑白俯拍人群', '真实动态逆光人流', '静态意境底图']);

/**
 * S19-20（97.48s–100.60s，78 帧 @ 25fps）：时间锚点 + 空间触点
 * 音频对齐：startFrom={2437}
 */
export const s19Schema = z.object({
  导出图层: S19LayerEnum.describe(
    'all=完整合成 | paper_bg=纸底 | rotating_circle=圆盘与徽标 | capsule_list=胶囊词条与箭头'
  ),
  圆内画面模式: S19ModeEnum.describe('选择圆盘内使用的行人素材'),
  开启配音: z.boolean().describe('是否启用独立分镜配音'),
  S20切换帧: z.number().min(34).max(44).step(1).describe('圆盘横向甩切的卡点（默认 38）'),
  圆盘缩放: z.number().min(0.6).max(1.4).step(0.02).describe('圆盘与徽标的整体缩放比例'),
  旋转速度: z.number().min(0).max(3).step(0.05).describe('圆内画面的旋转速度倍率'),
});

export type S19Props = z.infer<typeof s19Schema>;

export const DEFAULT_S19_PROPS: S19Props = {
  导出图层: 'all',
  圆内画面模式: '黑白俯拍人群',
  开启配音: true,
  S20切换帧: 38,
  圆盘缩放: 1,
  旋转速度: 1,
};
