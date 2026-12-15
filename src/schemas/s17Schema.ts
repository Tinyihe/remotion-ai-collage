import { z } from 'zod';

export const S17LayerEnum = z.enum([
  'all',
  'paper_bg',
  'magazine_photos',
  'magazine_chrome',
]);
export type S17RenderLayer = z.infer<typeof S17LayerEnum>;

/**
 * S17（85.56s–94.52s，224 帧 @ 25fps）中文调参面板 Schema
 * 分镜：分四个页面，一句配音对应一页杂志内页排版：
 * 01 超乎想象、巨大！ / 02 超级震撼、绝了！ / 03 超具新意、出圈！ / 04 超强气场、种草！
 */
export const s17Schema = z.object({
  导出图层: S17LayerEnum.describe(
    'all=完整合成 | paper_bg=暖米白杂志内页纸底与中缝折痕 | magazine_photos=四联页大版幅地标照片(透明底) | magazine_chrome=杂志页码与朱红装饰细线(透明底)'
  ),
  开启配音: z.boolean().describe('是否启用配音与音效'),
  第2页切换帧: z.number().min(35).max(90).step(1).describe('切换到杂志第 2 页的帧号（默认 62，对齐「超级震撼」）'),
  第3页切换帧: z.number().min(85).max(145).step(1).describe('切换到杂志第 3 页的帧号（默认 112，对齐「超具新意」）'),
  第4页切换帧: z.number().min(135).max(190).step(1).describe('切换到杂志第 4 页的帧号（默认 162，对齐「形成无法回避的强记忆」）'),
  照片微推幅度: z.number().min(0).max(0.12).step(0.01).describe('杂志内页大图缓慢推镜缩放幅度（默认 0.06）'),
  显示页码与折痕: z.boolean().describe('是否显示杂志中缝微阴影与左上角 01/04 刊号细线'),
});

export type S17Props = z.infer<typeof s17Schema>;

export const DEFAULT_S17_PROPS: S17Props = {
  导出图层: 'all',
  开启配音: true,
  第2页切换帧: 62,
  第3页切换帧: 112,
  第4页切换帧: 162,
  照片微推幅度: 0.06,
  显示页码与折痕: true,
};
