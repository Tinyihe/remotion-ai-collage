import { z } from 'zod';

export const S24LayerEnum = z.enum([
  'all',
  'brand_videos',
  'editorial_chrome',
]);
export type S24RenderLayer = z.infer<typeof S24LayerEnum>;

/**
 * S24（109.28s–118.48s，230 帧 @ 25fps）中文调参面板 Schema
 * 分镜：地标屏视频延时，混剪，满屏
 * 旁白：「各大赛道的中国品牌们，借助高铁地标媒体，从品类玩家走向头部阵营，在不确定周期创造确定性的增长」
 */
export const s24Schema = z.object({
  导出图层: S24LayerEnum.describe(
    'all=完整合成 | brand_videos=5段中国品牌高铁地标满屏混剪 | editorial_chrome=左上角极简品牌赛道编号签与进度点(透明底)'
  ),
  开启配音: z.boolean().describe('是否启用配音与音效'),
  单段播放帧数: z.number().min(20).max(70).step(2).describe('每段品牌地标实拍视频播放帧数（默认 46，5 段正好 230 帧）'),
  微推镜幅度: z.number().min(0).max(0.12).step(0.01).describe('单段推镜缩放增量（默认 0.05）'),
  显示角标: z.boolean().describe('是否显示左上角极简暖白纸媒编号签与右上角 5 点节奏条'),
});

export type S24Props = z.infer<typeof s24Schema>;

export const DEFAULT_S24_PROPS: S24Props = {
  导出图层: 'all',
  开启配音: true,
  单段播放帧数: 46,
  微推镜幅度: 0.05,
  显示角标: true,
};
