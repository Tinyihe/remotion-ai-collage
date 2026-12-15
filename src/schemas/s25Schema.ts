import { z } from 'zod';

export const S25LayerEnum = z.enum(['all', 'city_tunnel_bg', 'hsr_train', 'center_title', 'editorial_frame']);
export type S25RenderLayer = z.infer<typeof S25LayerEnum>;

const tunnelShape = z.enum(['双侧斜向城市廊道', '环抱拱形城市隧道']);

/**
 * S25（118.48s–121.80s，83 帧 @ 25fps）：今天，高铁营销正式迈入地标时代
 * 音频对齐：startFrom={2962}
 */
export const s25Schema = z.object({
  导出图层: S25LayerEnum.describe(
    'all=完整合成 | city_tunnel_bg=城市隧道与铁轨 | hsr_train=高铁与破风线 | center_title=主标题与朱红细线 | editorial_frame=杂志细框'
  ),
  隧道形态: tunnelShape.describe('切换双侧城市廊道或带建筑剪影拱顶的环抱隧道'),
  开启配音: z.boolean().describe('是否播放 S25 对齐配音'),
  显示主标题: z.boolean().describe('第 26 帧落入标题，第 61 帧展开朱红细线'),
  主标题文字: z.string().describe('画面中央的杂志封面标题'),
  高铁缩放: z.number().min(0.65).max(1.35).step(0.01).describe('以底盘为锚点调整车头体量'),
  隧道推进速度: z.number().min(0.25).max(2.5).step(0.05).describe('城市长卷、枕木与破风线的推进倍率'),
  显示杂志细框: z.boolean().describe('是否显示字幕安全区以内的杂志细框'),
});

export type S25Props = z.infer<typeof s25Schema>;

export const DEFAULT_S25_PROPS: S25Props = {
  导出图层: 'all',
  隧道形态: '双侧斜向城市廊道',
  开启配音: true,
  显示主标题: true,
  主标题文字: '高铁地标营销时代',
  高铁缩放: 1,
  隧道推进速度: 1,
  显示杂志细框: true,
};
