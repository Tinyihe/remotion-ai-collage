import { z } from 'zod';

export const S21LayerEnum = z.enum(['all', 'panda_video', 'cinema_frame']);
export type S21RenderLayer = z.infer<typeof S21LayerEnum>;

/**
 * S21（100.60s–102.72s，53 帧 @ 25fps）：成都东裸眼 3D 大屏大熊猫探头招手
 * 音频对齐：startFrom={2515}
 */
export const s21Schema = z.object({
  导出图层: S21LayerEnum.describe(
    'all=完整合成 | panda_video=成都裸眼3D大熊猫实拍动态视频 | cinema_frame=纸媒胶片暗角与极简边线(透明底)'
  ),
  开启配音: z.boolean().describe('是否启用配音与音效'),
  视频倍速: z.number().min(0.8).max(2.6).step(0.02).describe('大熊猫探头招手播放倍速（默认 1.64）'),
  视频起始帧偏移: z.number().min(0).max(80).step(1).describe('跳过视频前段的帧数（默认 38）'),
  镜头微推幅度: z.number().min(0).max(0.15).step(0.01).describe('聚焦拐角大屏轻微推镜幅度（默认 0.04）'),
  显示胶片压边: z.boolean().describe('是否叠加极轻微暖米白胶片统一暗角'),
});

export type S21Props = z.infer<typeof s21Schema>;

export const DEFAULT_S21_PROPS: S21Props = {
  导出图层: 'all',
  开启配音: true,
  视频倍速: 1.64,
  视频起始帧偏移: 38,
  镜头微推幅度: 0.04,
  显示胶片压边: true,
};
