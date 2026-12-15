import { z } from 'zod';

export const S08LayerEnum = z.enum([
  'all',
  'paper_bg',
  'collage_backdrop',
  'phone_unit',
  'right_guide',
]);
export type S08RenderLayer = z.infer<typeof S08LayerEnum>;

/**
 * S08（32.64s–38.88s，156 帧 @ 25fps）中文调参面板 Schema
 * 旁白对齐（局部帧）：
 *   - f3..f62   (32.77s–35.11s): 它们用几十年反复验证一个事实（横屏手机居中混剪全球 4 大地标大屏 + 多层朱红牌叠线框往复动效）
 *   - f66..f88  (35.28s–36.16s): 过渡至「最顶级的品牌」（横屏手机平滑左移，多层红线带惯性尾随）
 *   - f74..f156 (35.60s–38.88s): 最顶级的品牌（f74 出第一行）总在最顶级的位置出现（f106 出第二行）
 */
export const s08Schema = z.object({
  导出图层: S08LayerEnum.describe(
    'all=完整合成 | paper_bg=暖米白纸底 | collage_backdrop=手机背后多层动态朱红牌叠线框(透明底) | phone_unit=横屏手机与大屏混剪视频(透明底) | right_guide=右侧主文案与朱红装饰导轨(透明底)'
  ),
  开启配音: z.boolean().describe('是否启用配音与音效'),

  // === 核心节奏与位移 ===
  左移起始帧: z.number().min(20).max(110).step(1).describe('横屏手机从居中平滑移向左侧的起始帧（默认 66，卡“最顶级的品牌”前奏）'),
  左移时长帧: z.number().min(8).max(40).step(1).describe('手机左移缓动持续帧数（默认 22）'),
  视频切换帧数: z.number().min(12).max(45).step(1).describe('手机内每段全球地标视频播放帧数（默认 26，循环混剪 4 段）'),

  // === 多层朱红线框动效 ===
  红线层数: z.number().min(3).max(5).step(1).describe('手机背后等距整齐朱红线框数量（3–5 层，默认 4）'),
  红线往复幅度: z.number().min(0.4).max(1.8).step(0.1).describe('多层红线整体同步呼吸/微移的幅度系数（默认 1.0）'),

  // === 构图微调 ===
  居中缩放: z.number().min(0.7).max(1.3).step(0.02).describe('横屏手机居中混剪阶段缩放（默认 1.06）'),
  左移目标X: z.number().min(-560).max(-180).step(10).describe('横屏手机左移落位 X 偏移 (px，默认 -410)'),
  左移后缩放: z.number().min(0.65).max(1.15).step(0.02).describe('横屏手机左移落位后缩放（默认 0.84）'),
  手机上下Y: z.number().min(-150).max(150).step(5).describe('手机垂直偏移 Y (px，默认 -30，严守底部 140px 字幕安全区)'),

  // === 右侧文案（按脚本卡点出现） ===
  显示右侧文案: z.boolean().describe('是否在右侧留白区按脚本卡点出文案“顶级的品牌 / 顶级的位置”'),
  右侧文案第一行: z.string().describe('右侧主文案第一行（默认：顶级的品牌）'),
  右侧文案第二行: z.string().describe('右侧主文案第二行（默认：顶级的位置）'),
  第一行出现帧: z.number().min(40).max(130).step(1).describe('第一行文案入场帧（默认 74，卡“最顶级的品牌”）'),
  第二行出现帧: z.number().min(60).max(145).step(1).describe('第二行文案入场帧（默认 106，卡“最顶级的位置”）'),
});

export type S08Props = z.infer<typeof s08Schema>;

export const DEFAULT_S08_PROPS: S08Props = {
  导出图层: 'all',
  开启配音: true,
  左移起始帧: 66,
  左移时长帧: 22,
  视频切换帧数: 26,
  红线层数: 4,
  红线往复幅度: 1.0,
  居中缩放: 1.06,
  左移目标X: -410,
  左移后缩放: 0.84,
  手机上下Y: -30,
  显示右侧文案: true,
  右侧文案第一行: '顶级的品牌',
  右侧文案第二行: '顶级的位置',
  第一行出现帧: 74,
  第二行出现帧: 106,
};
