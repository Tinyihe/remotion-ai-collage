import { z } from 'zod';

export const S05LayerEnum = z.enum([
  'all',
  'paper_bg',
  'field_circle',
  'city_towers',
  'hsr_train',
  'travelers',
]);
export type S05RenderLayer = z.infer<typeof S05LayerEnum>;

/**
 * S05（19.04s–22.68s，91 帧 @ 25fps）中文调参面板 Schema
 * 分镜参考：暖米白纸底 + 居中朱红圆/半调网点/撞色扇形几何“场” + 独立城市高楼/高铁/商旅行人向圆心汇聚拼贴
 * 旁白对齐（局部帧）：
 *   - f8..f16  (19.37s–19.69s): 于是
 *   - f25..f62 (20.03s–21.53s): 品牌开始重新审视
 *   - f62..f86 (21.53s–22.47s): “场”的价值（所有元素完成汇聚定格）
 */
export const S05CircleColorEnum = z.enum([
  '莫兰迪雾蓝',
  '莫兰迪鼠尾草绿',
  '莫兰迪暖灰驼',
  '莫兰迪烟灰粉陶',
]);
export type S05CircleColor = z.infer<typeof S05CircleColorEnum>;

export const s05Schema = z.object({
  导出图层: S05LayerEnum.describe(
    'all=完整合成 | paper_bg=暖米白纸底与斜坡纸片 | field_circle=居中几何场主圆与半调网点(透明底) | city_towers=汇聚城市摩天楼群(透明底) | hsr_train=高铁列车与轨道(透明底) | travelers=左右奔跑年轻行人(透明底)'
  ),
  开启配音: z.boolean().describe('是否启用配音与音效'),
  中心圆配色: S05CircleColorEnum.describe('居中“场”主圆低饱和莫兰迪色系方案（默认莫兰迪雾蓝）'),

  // === 汇聚时间轴卡点（局部帧 @ 25fps）===
  圆环展开帧: z.number().min(0).max(30).step(1).describe('中心圆形“场”几何母体展开帧（默认 2）'),
  楼群汇聚帧: z.number().min(0).max(40).step(1).describe('城市高楼从四周向圆心汇聚起始帧（默认 8）'),
  高铁驶入帧: z.number().min(4).max(50).step(1).describe('高铁列车切入中心圆环起始帧（默认 16）'),
  行人汇聚帧: z.number().min(8).max(60).step(1).describe('商旅行人向圆心汇聚落位起始帧（默认 24）'),

  // === 核心构图微调 ===
  中心圆X: z.number().min(-400).max(400).step(5).describe('中心圆形拼贴集群水平偏移 X (px)'),
  中心圆Y: z.number().min(-250).max(250).step(5).describe('中心圆形拼贴集群垂直偏移 Y (px)'),
  中心圆缩放: z.number().min(0.6).max(1.4).step(0.02).describe('中心圆形拼贴集群整体缩放（默认 1.0）'),

  高铁X: z.number().min(-400).max(400).step(5).describe('高铁列车定格水平微调 X (px)'),
  高铁Y: z.number().min(-250).max(250).step(5).describe('高铁列车定格垂直微调 Y (px)'),
  高铁缩放: z.number().min(0.6).max(1.4).step(0.02).describe('高铁列车缩放比例（默认 1.0）'),

  左侧行人缩放: z.number().min(0.6).max(1.4).step(0.02).describe('左侧拉行李箱商旅女性缩放（默认 1.0）'),
  右侧行人缩放: z.number().min(0.6).max(1.4).step(0.02).describe('右侧疾行西装商旅男士缩放（默认 1.0）'),
  显示向心引力环: z.boolean().describe('是否显示外圈精密旋转轨道与汇聚刻度线'),
});

export type S05Props = z.infer<typeof s05Schema>;

export const DEFAULT_S05_PROPS: S05Props = {
  导出图层: 'all',
  开启配音: true,
  中心圆配色: '莫兰迪烟灰粉陶',
  圆环展开帧: 2,
  楼群汇聚帧: 8,
  高铁驶入帧: 16,
  行人汇聚帧: 24,
  中心圆X: 0,
  中心圆Y: 0,
  中心圆缩放: 1.0,
  高铁X: 0,
  高铁Y: 0,
  高铁缩放: 1.0,
  左侧行人缩放: 1.0,
  右侧行人缩放: 1.0,
  显示向心引力环: true,
};
