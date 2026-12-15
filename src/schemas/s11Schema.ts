import { z } from 'zod';

export const S11LayerEnum = z.enum([
  'all',
  'paper_bg',
  'hub_backdrop',
  'magnifying_hand',
]);
export type S11RenderLayer = z.infer<typeof S11LayerEnum>;

/**
 * S11（52.76s–55.84s，77 帧 @ 25fps）中文调参面板 Schema
 * 分镜：手拿放大镜从左到右扫过中央标题“第一注意力”
 * 旁白：「它抢占的正是用户的“第一注意力”」
 */
export const s11Schema = z.object({
  导出图层: S11LayerEnum.describe(
    'all=完整合成 | paper_bg=暖黄色纸底 | hub_backdrop=城市底景与标题(透明底) | magnifying_hand=手持放大镜与镜内画面(透明底)'
  ),
  开启配音: z.boolean().describe('是否启用配音与音效'),
  标题文案: z.string().describe('画面中央显示的标题，留空可隐藏'),
  标题字体: z.enum(['优设标题黑', '思源黑体']).describe('标题使用的字体'),
  标题字号: z.number().min(40).max(240).step(1).describe('标题字号（px）'),
  标题字距: z.number().min(-20).max(50).step(1).describe('标题字距（px）'),
  标题颜色: z.string().describe('标题填充色，例如 #FFFFFF'),
  标题描边颜色: z.string().describe('标题内描边颜色，例如 #1C1B1A'),
  标题描边宽度: z.number().min(0).max(24).step(1).describe('标题描边宽度（px），0 为关闭'),
  标题X: z.number().min(-600).max(600).step(1).describe('标题水平偏移，正值向右（px）'),
  标题Y: z.number().min(-350).max(350).step(1).describe('标题垂直偏移，正值向下（px）'),
  放大镜入画帧: z.number().min(0).max(30).step(1).describe('放大镜从左下方入画的起始帧（默认 4）'),
  放大镜X: z.number().min(-400).max(400).step(10).describe('扫描轨迹的水平偏移 X (px)'),
  放大镜Y: z.number().min(-250).max(250).step(10).describe('扫描轨迹的垂直偏移 Y (px)'),
  放大镜缩放: z.number().min(0.6).max(1.4).step(0.05).describe('放大镜主体缩放比例（默认 1.0）'),
  显示聚焦红环: z.boolean().describe('是否在镜片内沿显示朱红聚焦环'),
});

export type S11Props = z.infer<typeof s11Schema>;

export const DEFAULT_S11_PROPS: S11Props = {
  导出图层: 'all',
  开启配音: true,
  标题文案: '抢占用户第一注意力',
  标题字体: '优设标题黑',
  标题字号: 118,
  标题字距: 7,
  标题颜色: '#FFFFFF',
  标题描边颜色: '#1C1B1A',
  标题描边宽度: 9,
  标题X: 0,
  标题Y: 0,
  放大镜入画帧: 4,
  放大镜X: 0,
  放大镜Y: 0,
  放大镜缩放: 1.0,
  显示聚焦红环: false,
};
