import { z } from 'zod';

export const S23LayerEnum = z.enum([
  'all',
  'paper_bg',
  'ripple_wave',
  'domino_chain',
]);
export type S23RenderLayer = z.infer<typeof S23LayerEnum>;

/**
 * S23（104.96s–109.28s，108 帧 @ 25fps）中文调参面板 Schema
 * 分镜 V2：18 块 3D 多米诺随时钟表盘转过固定指针，牌面逐字呈现“一次投放 持续扩散”。
 * 旁白：「让一次地标投放，变成一场持续扩散的品牌事件」
 */
export const s23Schema = z.object({
  导出图层: S23LayerEnum.describe(
    'all=完整合成 | paper_bg=暖米白纸底 | ripple_wave=旋转表盘、固定指针与涟漪(透明底) | domino_chain=多米诺骨牌连锁倒伏队列(透明底)'
  ),
  开启配音: z.boolean().describe('是否启用配音与音效'),
  首块倾倒帧: z.number().min(0).max(30).step(1).describe('带标记的主起势牌经过指针并倾倒的帧号（默认 10）'),
  连锁间隔帧: z.number().min(3).max(12).step(1).describe('缩放整条倒伏节拍，6 帧时对齐预设配音卡点'),
  转盘转速: z.number().min(0.4).max(1.6).step(0.1).default(1.0).describe('时钟转盘整体轮转幅度/速度倍率（默认 1.0）'),
  骨牌缩放: z.number().min(0.7).max(1.3).step(0.05).describe('多米诺骨牌整体缩放比例（默认 1.0）'),
  显示扩散红线: z.boolean().describe('显示朱红触发指针、牌面点缀与扩散涟漪'),
  显示刻度轨道: z.boolean().default(true).describe('显示随表盘旋转的同心轨道与长短刻度'),
});

export type S23Props = z.infer<typeof s23Schema>;

export const DEFAULT_S23_PROPS: S23Props = {
  导出图层: 'all',
  开启配音: true,
  首块倾倒帧: 10,
  连锁间隔帧: 6,
  转盘转速: 1.0,
  骨牌缩放: 1.0,
  显示扩散红线: true,
  显示刻度轨道: true,
};
