import { z } from 'zod';

export const S09ModeEnum = z.enum([
  'V2_平行高铁+五城高速穿梭',
  'V1_复兴号横穿揭幕',
]);
export type S09VisualMode = z.infer<typeof S09ModeEnum>;

export const S09LayerEnum = z.enum([
  'all',
  'paper_bg',
  'city_reveal',
  'speed_lines',
  'hsr_train',
]);
export type S09RenderLayer = z.infer<typeof S09LayerEnum>;

/**
 * S09（38.88s–46.36s，187 帧 @ 25fps）中文调参面板 Schema
 * 旁白对齐（局部帧）：
 *   - f6..f27   (39.13s–39.95s): 而今天
 *   - f27..f88  (39.95s–42.37s): 当这套营销逻辑落地到高铁出行场景
 *   - f104..f178 (43.05s–45.99s): 户外传播的价值也开始被重新定义
 *
 * 版本说明：
 *   - V2_平行高铁+五城高速穿梭（默认）：严格正侧面平行复兴号+高架桥居中锁焦，后方5座微做旧透明底城市高速横移切换，切换时带参考图式纯横向高速动态模糊拉丝
 *   - V1_复兴号横穿揭幕：保留旧版复兴号从右向左横穿揭幕方案以便对比
 */
export const s09Schema = z.object({
  呈现模式: S09ModeEnum.describe(
    'V2_平行高铁+五城高速穿梭=居中平行高铁+高架桥+5座不同城市高速模糊穿梭（默认） | V1_复兴号横穿揭幕=旧版横穿方案'
  ),
  导出图层: S09LayerEnum.describe(
    'all=完整合成 | paper_bg=暖米白纸底与地平氛围带 | city_reveal=五座城市高速穿梭与动态模糊层(透明底) | speed_lines=高速气流与前景拉丝速度线(透明底) | hsr_train=平行复兴号与高架桥主体(透明底)'
  ),
  开启配音: z.boolean().describe('是否启用配音与音效'),

  // V2 核心调参
  高铁垂直Y: z.number().min(0).max(260).step(10).describe('平行高铁与触底高架桥下沉偏移 Y (px，默认 40，约占画面下半 1/2 且桥墩始终触底)'),
  高铁缩放: z.number().min(1.0).max(1.5).step(0.02).describe('平行高铁与高架桥缩放比例（默认 1.04，箱梁横贯满屏）'),
  城市垂直Y: z.number().min(0).max(160).step(10).describe('V2 背后五座城市天际线下沉偏移 Y (px，默认 0，严格触底不悬空)'),
  城市缩放: z.number().min(0.8).max(1.4).step(0.02).describe('V2 背后五座城市缩放比例（默认 1.0，每座城市约占画面 84% 高度、顶部留约 16% 空隙）'),
  高速模糊强度: z.number().min(10).max(120).step(4).describe('V2 城市切换瞬间的纯横向动态模糊像素强度（默认 68）'),
  切换模糊帧数: z.number().min(6).max(24).step(1).describe('V2 每次城市切换的高速模糊过渡时长（帧，默认 14）'),
  城市巡航漂移px: z.number().min(0).max(260).step(10).describe('V2 每座城市停留期间的平稳向右滑移距离（px，默认 110）'),
  穿梭城市数量: z.number().min(1).max(5).step(1).describe('V2 模式下高铁穿梭的城市背景数量（1~5，默认 5；V3-总自动设为 3）'),
  显示高速动态线: z.boolean().describe('是否显示环绕复兴号车身周围的高速破风气流线与拉丝动线'),

  // V1 兼容参数
  高铁入画帧: z.number().min(0).max(50).step(1).describe('V1 模式下高铁从右侧切入画面的起始帧（默认 14）'),
  高铁横穿时长帧: z.number().min(35).max(120).step(1).describe('V1 模式下高铁完全横穿画面所需帧数（默认 78）'),
  显示朱红速度带: z.boolean().describe('是否显示克制朱红速度带（V1/V2 通用）'),
  显示揭示城市群: z.boolean().describe('V1 模式下是否显示高铁扫过后揭示的城市地标拼贴层'),
});

export type S09Props = z.infer<typeof s09Schema>;

export const DEFAULT_S09_PROPS: S09Props = {
  呈现模式: 'V2_平行高铁+五城高速穿梭',
  导出图层: 'all',
  开启配音: true,
  高铁垂直Y: 40,
  高铁缩放: 1.04,
  城市垂直Y: 0,
  城市缩放: 1.0,
  高速模糊强度: 68,
  切换模糊帧数: 14,
  城市巡航漂移px: 110,
  穿梭城市数量: 5,
  显示高速动态线: true,
  高铁入画帧: 14,
  高铁横穿时长帧: 78,
  显示朱红速度带: true,
  显示揭示城市群: true,
};
