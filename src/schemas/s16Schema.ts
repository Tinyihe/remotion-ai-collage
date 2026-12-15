import { z } from 'zod';

export const S16LayerEnum = z.enum([
  'all',
  'paper_bg',
  'folded_map',
  'hub_network',
]);
export type S16RenderLayer = z.infer<typeof S16LayerEnum>;

/**
 * S16（79.52s–85.56s，151 帧 @ 25fps）中文调参面板 Schema
 * 分镜：中国贴纸地图、永达地标与十四大高铁枢纽
 * 旁白：「近年，永达倾力打造高铁创意地标媒体，遍布全国各大交通枢纽」
 */
export const s16Schema = z.object({
  导出图层: S16LayerEnum.describe(
    'all=完整合成 | paper_bg=暖米白纸底与大字报 | folded_map=中国地图与南海诸岛附图（透明底） | hub_network=永达地标、全国高铁脉络、十四城标注与复兴号贴纸（透明底）'
  ),
  开启配音: z.boolean().describe('是否启用配音与音效'),
  地图推镜幅度: z.number().min(0).max(0.16).step(0.01).describe('地图与标注共同推进的缩放幅度'),
  标注起始帧: z.number().min(0).max(60).step(1).default(30).describe('首站起亮帧，后续城市每隔 4 帧点亮'),
  显示城市标注名: z.boolean().describe('显示 14 个枢纽城市的中文标签与引线'),
  显示永达立体地标: z.boolean().default(true).optional().describe('显示永达地标及其底部涟漪'),
  永达地标起始帧: z.number().min(0).max(80).step(1).default(0).optional().describe('地标开始升起的帧'),
  永达地标缩放: z.number().min(0.5).max(1.8).step(0.05).default(1).optional().describe('永达地标相对默认构图的缩放'),
  大字报背景透明度: z.number().min(0).max(0.5).step(0.02).default(0.18).optional().describe('地图下方大字报的墨色浓度，设为 0 可隐藏'),
  显示高铁贴纸元素: z.boolean().default(true).optional().describe('显示左下角复兴号高铁图标'),
  特写缩放: z.number().min(2).max(4).step(0.1).default(3.4).optional().describe('开场接近永达地标的最高特写倍率'),
  特写时长帧: z.number().int().min(10).max(60).step(1).default(22).optional().describe('接近永达地标的时长帧数'),
  拉远结束帧: z.number().int().min(60).max(140).step(1).default(100).optional().describe('从永达地标拉远至全国全景的结束帧'),
});

export type S16Props = z.infer<typeof s16Schema>;

export const DEFAULT_S16_PROPS: Required<S16Props> = {
  导出图层: 'all',
  开启配音: true,
  地图推镜幅度: 0.08,
  标注起始帧: 30,
  显示城市标注名: true,
  显示永达立体地标: true,
  永达地标起始帧: 0,
  永达地标缩放: 1,
  大字报背景透明度: 0.18,
  显示高铁贴纸元素: true,
  特写缩放: 3.4,
  特写时长帧: 22,
  拉远结束帧: 100,
};
