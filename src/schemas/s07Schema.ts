import { z } from 'zod';

export const S07LayerEnum = z.enum([
  'all',
  'paper_bg',
  'red_thread',
  'card_1_times_square',
  'card_2_piccadilly',
  'card_3_shibuya',
  'card_4_sphere',
]);
export type S07RenderLayer = z.infer<typeof S07LayerEnum>;

const cardTransformSchema = z.object({
  显示: z.boolean().describe('是否显示该地标卡片'),
  标题: z.string().describe('苹果风窗口顶栏标题文案'),
  出场帧: z.number().min(0).max(120).step(1).describe('展开入画起始帧'),
  左右X: z.number().min(-400).max(400).step(10).describe('水平偏移微调 X (px)'),
  上下Y: z.number().min(-250).max(250).step(10).describe('垂直偏移微调 Y (px)'),
  缩放: z.number().min(0.6).max(1.4).step(0.02).describe('卡片缩放比例'),
  角度: z.number().min(-12).max(12).step(0.5).describe('卡片微倾角度 (deg)'),
});

/**
 * S07（26.84s–32.64s，145 帧 @ 25fps）中文调参面板 Schema
 * 旁白对齐（局部帧）：
 *   - f6..f28  (27.09s–27.95s): 纵观全球 → 1号卡 纽约时代广场巨幕
 *   - f28..f54 (27.95s–29.00s): 成功的品牌营销 → 2号卡 伦敦皮卡迪利弧屏
 *   - f54..f76 (29.00s–29.87s): 地标媒体 → 3号卡 东京涩谷十字路口
 *   - f76..f145 (29.87s–32.64s): 从来都是品牌偏爱的核心载体 → 4号卡 拉斯维加斯 MSG Sphere + 全景呼吸定格
 */
export const s07Schema = z.object({
  导出图层: S07LayerEnum.describe(
    'all=完整合成 | paper_bg=暖米白纸底与世界经纬线 | red_thread=朱红连接线与图钉(透明底) | card_1~4=四张地标苹果风卡片独立透明分轨'
  ),
  开启配音: z.boolean().describe('是否启用配音与音效'),
  显示朱红连线: z.boolean().describe('是否显示串联全球四大坐标的朱红虚线与经纬刻度'),
  显示城市角标: z.boolean().describe('是否在每张卡片顶栏右侧显示极简英文地标编号胶囊（如 NYC / LDN / TYO / LAS）'),
  纽约时代广场: cardTransformSchema,
  伦敦皮卡迪利: cardTransformSchema,
  东京涩谷: cardTransformSchema,
  拉斯维加斯球体: cardTransformSchema,
});

export type S07Props = z.infer<typeof s07Schema>;

export const DEFAULT_S07_PROPS: S07Props = {
  导出图层: 'all',
  开启配音: true,
  显示朱红连线: false,
  显示城市角标: true,
  纽约时代广场: { 显示: true, 标题: '纽约时代广场巨幕', 出场帧: 6, 左右X: 0, 上下Y: 0, 缩放: 1.0, 角度: -1.0 },
  伦敦皮卡迪利: { 显示: true, 标题: '伦敦皮卡迪利弧屏', 出场帧: 28, 左右X: 0, 上下Y: 0, 缩放: 1.0, 角度: 1.0 },
  东京涩谷: { 显示: true, 标题: '东京涩谷十字路口', 出场帧: 54, 左右X: 0, 上下Y: 0, 缩放: 1.0, 角度: 0.5 },
  拉斯维加斯球体: { 显示: true, 标题: '拉斯维加斯 MSG Sphere', 出场帧: 76, 左右X: 0, 上下Y: 0, 缩放: 1.0, 角度: -1.0 },
};
