import { z } from 'zod';

export const S15LayerEnum = z.enum([
  'all',
  'paper_bg',
  'inverted_city',
  'nanjing_cat_video',
]);
export type S15RenderLayer = z.infer<typeof S15LayerEnum>;

/**
 * S15：承接 S14 画面，上方三层倒置南京城市错落入画，
 * 随后倒置城市底部与正面南京南猫咪视频底部无缝衔接并同步下拉揭幕。
 */
export const s15Schema = z.object({
  导出图层: S15LayerEnum.describe(
    'all=完整合成 | paper_bg=S14 承接底图 | inverted_city=三层倒置南京城市(透明底) | nanjing_cat_video=南京南地标屏猫咪跳出视频'
  ),
  开启配音: z.boolean().describe('是否启用配音与音效'),
  配音延后帧: z.number().int().min(0).max(50).step(1).describe('在原配音停顿上增加的帧数，25 帧为 1 秒'),
  下拉起始帧: z.number().min(0).max(90).step(1).describe('倒置城市开始入画并下拉的起始帧（默认 0，对应总片 01:09:04）'),
  下拉时长帧: z.number().min(10).max(60).step(1).describe('完整下拉转场总帧数（默认 27：前 12 帧城市盖满全屏，后 15 帧带出猫咪视频，01:10:06 满屏）'),
  猫咪视频起始偏移帧: z.number().int().min(0).max(200).step(1).describe('猫咪视频接缝连接瞬间的起播帧（默认 0，v3 已精剪为 1s10f 地标→站顶打招呼→跳出大屏→推字牌四段共 262 帧）'),
  城市整体高度缩放: z.number().min(0.8).max(1.3).step(0.05).describe('上方三层倒置城市的高度缩放系数（默认 1.0，远景满 1080p 遮挡转场）'),
  显示手撕接缝边: z.boolean().describe('是否在倒置城市底部与猫咪视频底部接缝处叠加暖米白手撕纸边'),
});

export type S15Props = z.infer<typeof s15Schema>;

export const DEFAULT_S15_PROPS: S15Props = {
  导出图层: 'all',
  开启配音: true,
  配音延后帧: 13,
  下拉起始帧: 0,
  下拉时长帧: 27,
  猫咪视频起始偏移帧: 0,
  城市整体高度缩放: 1.0,
  显示手撕接缝边: false,
};
