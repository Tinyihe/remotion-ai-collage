import { z } from 'zod';

export const S1213LayerEnum = z.enum([
  'all',
  'video_montage',
  'editorial_frame',
]);
export type S1213RenderLayer = z.infer<typeof S1213LayerEnum>;

export const HEFEI_VIDEO_SRC = 'assets/videos/s13_hefei_full.mp4';
export const HEFEI_DEFAULT_OUT_FRAME = 180;

export const hefeiTrimSchema = z.object({
  合肥南入点帧: z.number().int().min(0).max(249).step(1).describe('合肥南原片入点，25fps，从 0 开始'),
  合肥南出点帧: z.number().int().min(0).max(249).step(1).describe('合肥南原片最后一帧，同时决定 S14 定格画面'),
});

/**
 * S12-13（55.84s–66.72s，272 帧 @ 25fps）中文调参面板 Schema
 * 旁白对齐（局部帧）：
 *   - f6..f135   (56.07s–61.25s): 独占C位的强大传播势能，让品牌在嘈杂环境里获得最极致的表达（S12：北京/虹桥/济南/西安）
 *   - f151..f266 (61.87s–66.49s): 超大画布释放无限创意想象，让广告从物料变成作品（S13：成都/广州/汉口/合肥）
 */
export const s1213Schema = z.object({
  导出图层: S1213LayerEnum.describe(
    'all=完整合成 | video_montage=8段创意地标屏满屏混剪 | editorial_frame=极简纸媒站点编号角标与朱红细框(透明底)'
  ),
  开启配音: z.boolean().describe('是否启用配音与音效'),
  单段播放帧数: z.number().min(20).max(60).step(2).describe('合肥南在时间线上占用的帧数，前七段均分余下时长'),
  ...hefeiTrimSchema.shape,
  显示站点角标: z.boolean().describe('是否在左上角显示极简暖白纸质站点坐标标签（无大标题字）'),
});

export type S1213Props = z.infer<typeof s1213Schema>;

export const DEFAULT_S1213_PROPS: S1213Props = {
  导出图层: 'all',
  开启配音: true,
  单段播放帧数: 34,
  合肥南入点帧: 147,
  合肥南出点帧: HEFEI_DEFAULT_OUT_FRAME,
  显示站点角标: true,
};
