import { z } from 'zod';

export const S18LayerEnum = z.enum([
  'all',
  'tunnel_bg',
  'center_title',
]);
export type S18RenderLayer = z.infer<typeof S18LayerEnum>;

export const S18TunnelModeEnum = z.enum([
  '圆柱滚筒隧道(图1)',
  '方形走廊隧道(图2)',
]);
export type S18TunnelMode = z.infer<typeof S18TunnelModeEnum>;

/**
 * S18（94.52s–97.48s，74 帧 @ 25fps）中文调参面板 Schema
 * 分镜：中间大标题“全时空吸睛传播”，四周为高铁与城市元素构成的 3D 纵深滚动图片隧道（微泛黄做旧保留克制色彩）
 */
export const s18Schema = z.object({
  导出图层: S18LayerEnum.describe(
    'all=完整合成 | tunnel_bg=3D高铁城市纵深滚动隧道 | center_title=中央「全时空吸睛传播」大标题(透明底)'
  ),
  开启配音: z.boolean().describe('是否启用配音与音效'),
  隧道形态: S18TunnelModeEnum.describe('切换 3D 空间隧道形态：圆柱滚筒隧道(图1) / 方形走廊隧道(图2)'),
  推进速度: z.number().min(0.4).max(2.5).step(0.1).describe('沿 Z 轴纵深推进速度倍率（默认 1.2）'),
  滚动转速: z.number().min(-60).max(60).step(5).describe('隧道图片环绕滚动速度（度/全片，默认 25）'),
  泛黄做旧强度: z.number().min(0).max(0.6).step(0.05).describe('图片泛黄做旧滤镜强度（默认 0.24，保留柔和固有色彩）'),
  显示大标题: z.boolean().describe('是否显示中央大标题「全时空吸睛传播」'),
  主标题文字: z.string().describe('中央大标题文案（默认：全时空吸睛传播）'),
  显示朱红装饰线: z.boolean().describe('是否在标题上下显示克制的朱红细线点缀'),
});

export type S18Props = z.infer<typeof s18Schema>;

export const DEFAULT_S18_PROPS: S18Props = {
  导出图层: 'all',
  开启配音: true,
  隧道形态: '圆柱滚筒隧道(图1)',
  推进速度: 1.2,
  滚动转速: 25,
  泛黄做旧强度: 0.24,
  显示大标题: true,
  主标题文字: '全时空吸睛传播',
  显示朱红装饰线: true,
};
