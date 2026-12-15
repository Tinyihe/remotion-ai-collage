import { z } from 'zod';
import { HEFEI_DEFAULT_OUT_FRAME, hefeiTrimSchema } from './s1213Schema';

export const S14LayerEnum = z.enum(['all', 'comic_scene', 'phone_crowd', 'viewfinder_ui']);
export type S14RenderLayer = z.infer<typeof S14LayerEnum>;

/**
 * S14（66.72s–69.56s，71 帧 @ 25fps）：停下脚步，举起手机（定格转手绘漫画大屏）
 * 音频对齐：startFrom={1668}
 */
export const s14Schema = z.object({
  导出图层: S14LayerEnum.describe(
    'all=完整合成 | comic_scene=实拍定格转手绘底图 | phone_crowd=透明底拍照人群 | viewfinder_ui=极简手机取景对焦角标(透明底)'
  ),
  开启配音: z.boolean().describe('是否启用配音与音效'),
  合肥南出点帧: hefeiTrimSchema.shape.合肥南出点帧,
  定格卡点帧: z.number().min(0).max(25).step(1).describe('实拍定格开始转绘的帧数'),
  转绘时长帧: z.number().int().min(5).max(25).step(1).describe('从实拍定格推进到完整手绘画面的帧数'),
  取景框显现帧: z.number().min(5).max(55).step(1).describe('「举起手机」取景角标落位帧（默认 28）'),
  人群入画帧: z.number().min(0).max(54).step(1).describe('拍照人群从下往上入画的起始帧'),
  人群上下Y: z.number().min(-200).max(160).step(1).describe('拍照人群整体落位的垂直偏移，正值向下'),
  显示取景对焦框: z.boolean().describe('是否显示极简手机取景对焦角标（纯几何无文字）'),
});

export type S14Props = z.infer<typeof s14Schema>;

export const DEFAULT_S14_PROPS: S14Props = {
  导出图层: 'all',
  开启配音: true,
  合肥南出点帧: HEFEI_DEFAULT_OUT_FRAME,
  定格卡点帧: 4,
  转绘时长帧: 15,
  取景框显现帧: 48,
  人群入画帧: 34,
  人群上下Y: 0,
  显示取景对焦框: false,
};
