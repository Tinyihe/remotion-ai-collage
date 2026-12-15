import { z } from 'zod';

export const Scene02TransitionModeEnum = z.enum(['吸入电视机', '贴纸堆叠变身']);
export type Scene02TransitionMode = z.infer<typeof Scene02TransitionModeEnum>;

export const Scene02LayerEnum = z.enum([
  'all',
  'paper_bg',
  'floating_screens',
  'tv_head',
  'orbit_rings',
]);
export type Scene02RenderLayer = z.infer<typeof Scene02LayerEnum>;

/**
 * Scene 02（电商狂奔，直播爆发）+ Scene 03（电视机人）无缝转场中文调参面板 Schema
 * 局部帧 0..155 对应全片 6.00s..12.24s @ 25fps：
 *   - f6..f35  (6.25s-7.41s): 过去很长一段时间
 *   - f44..f63 (7.75s-8.53s): 电商狂奔
 *   - f68..f85 (8.73s-9.39s): 直播爆发
 *   - f96..f147(9.85s-11.87s): 品牌注意力被短期成交裹挟
 */
export const scene02Schema = z.object({
  转场模式: Scene02TransitionModeEnum.describe(
    '吸入电视机（方案1：万屏吸入CRT电视屏再镜头拉远现出电视机人）| 贴纸堆叠变身（方案2：悬浮贴纸聚拢拼成电视机人剪影再定格切出）'
  ),
  导出图层: Scene02LayerEnum.describe(
    'all=完整合成 | paper_bg=底纸 | floating_screens=3D悬浮屏海与贴纸(透明底) | tv_head=电视机人主体(透明底) | orbit_rings=成交转化销量轨道(透明底)'
  ),
  开启配音: z.boolean().describe('是否启用配音与音效'),

  // === 时间轴卡点（局部帧 @ 25fps）===
  穿梭加速帧: z.number().min(10).max(75).step(1).describe('「电商狂奔」屏海穿梭加速起始帧（默认 42）'),
  转场聚拢帧: z.number().min(45).max(100).step(1).describe('「直播爆发」贴纸开始向中心聚拢帧（默认 68）'),
  电视机定格帧: z.number().min(75).max(120).step(1).describe('「品牌注意力」电视机人完整现身帧（默认 94）'),

  // === 画面构图与质感 ===
  屏海穿梭速度: z.number().min(0.4).max(2.0).step(0.05).describe('3D 屏幕隧道飞行速度倍率（默认 1.0）'),
  贴纸描边宽: z.number().min(0).max(14).step(1).describe('悬浮卡片纸质描边宽度 px（默认 5）'),
  电视机人X: z.number().min(-400).max(400).step(5).describe('电视机人水平偏移 X (px)'),
  电视机人Y: z.number().min(-300).max(300).step(5).describe('电视机人垂直偏移 Y (px)'),
  电视机人缩放: z.number().min(0.6).max(1.4).step(0.02).describe('电视机人缩放比例（默认 1.0）'),
  显示成交环绕标签: z.boolean().describe('是否显示「成交 / 转化 / 销量」环绕轨道与标签'),
});

export type Scene02Props = z.infer<typeof scene02Schema>;

export const DEFAULT_SCENE02_PROPS: Scene02Props = {
  转场模式: '吸入电视机',
  导出图层: 'all',
  开启配音: true,
  穿梭加速帧: 42,
  转场聚拢帧: 68,
  电视机定格帧: 94,
  屏海穿梭速度: 1.0,
  贴纸描边宽: 5,
  电视机人X: 0,
  电视机人Y: 0,
  电视机人缩放: 1.0,
  显示成交环绕标签: true,
};
