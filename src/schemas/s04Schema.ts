import { z } from 'zod';

export const S04LayerEnum = z.enum([
  'all',
  'paper_bg',
  'city_bg',
  'city_bg_far',
  'city_bg_near',
  'megaphone_person',
  'harp_lines',
  'peak_title',
]);
export type S04RenderLayer = z.infer<typeof S04LayerEnum>;

export const S04PersonAssetEnum = z.enum([
  '上海安福路墨镜时尚女生(GPT)',
  '上海甜美版(GPT)',
  '酷飒墨镜版(GPT)',
]);
export type S04PersonAsset = z.infer<typeof S04PersonAssetEnum>;

export const S04CityAssetEnum = z.enum([
  '双层清透纵深城市(GPT)',
  '旧版上海楼群(GPT)',
]);
export type S04CityAsset = z.infer<typeof S04CityAssetEnum>;

/**
 * S04（12.24s–19.04s，170 帧 @ 25fps）中文调参面板 Schema
 * 出场顺序（三段式）：
 *   1. 远景浅淡城市 + 近景清透城市双层错落上升（制造纵深感，默认 f2）
 *   2. 左下角上海安福路墨镜时尚女生入画（默认 f18）
 *   3. 竖琴式垂直细线昂扬冲刺 → 撞击顶部朱红天花板后硬生生压平上不去（默认 f30）
 */
export const s04Schema = z.object({
  人物素材: S04PersonAssetEnum.describe(
    '上海安福路墨镜时尚女生(GPT)=s04_shanghai_chic_sunglasses.png | 上海甜美版(GPT)=s04_shanghai_girl_megaphone.png | 酷飒墨镜版(GPT)=s04_modern_megaphone.png'
  ),
  城市素材: S04CityAssetEnum.describe(
    '双层清透纵深城市(GPT)=无特定地标的近景+远景双层现代楼群 | 旧版上海楼群(GPT)=s04_city_skyline_collage.png'
  ),
  导出图层: S04LayerEnum.describe(
    'all=完整合成 | paper_bg=暖米白纸底 | city_bg=双层城市合并(透明底) | city_bg_far=远景淡层(透明底) | city_bg_near=近景实层(透明底) | megaphone_person=左下角墨镜女生(透明底) | harp_lines=竖琴式撞顶曲线(透明底) | peak_title=右上角「红利见顶」动态弹出大字(透明底)'
  ),
  开启配音: z.boolean().describe('是否启用配音与音效'),

  // === 三段式出场顺序卡点（局部帧 @ 25fps）===
  城市上升帧: z.number().min(0).max(40).step(1).describe('第 1 步：双层城市楼群开始上升帧（默认 2）'),
  人物出场帧: z.number().min(6).max(60).step(1).describe('第 2 步：左下角时尚女生入画帧（默认 18）'),
  竖琴线条起始帧: z.number().min(12).max(80).step(1).describe('第 3 步：竖琴线条开始攀升撞顶帧（默认 30）'),

  // === 双层城市纵深控制 ===
  近景城市透明度: z.number().min(0.2).max(1.0).step(0.05).describe('第一层（近景）城市不透明度（默认 0.85）'),
  远景城市透明度: z.number().min(0.1).max(0.8).step(0.05).describe('第二层（远景）城市不透明度，越低纵深越强（默认 0.45）'),
  城市缩放: z.number().min(0.75).max(1.3).step(0.05).describe('城市楼群整体缩放（默认 1.0）'),

  // === 人物位置与缩放 ===
  人物X: z.number().min(-300).max(400).step(5).describe('左下角人物水平偏移 X (px)'),
  人物Y: z.number().min(-300).max(300).step(5).describe('左下角人物垂直偏移 Y (px)'),
  人物缩放: z.number().min(0.5).max(1.5).step(0.02).describe('左下角人物缩放比例（默认 1.0）'),

  // === 竖琴撞顶曲线控制 ===
  琴弦密度: z.number().min(48).max(140).step(4).describe('竖琴垂直细线根数（默认 92）'),
  天花板高度Y: z.number().min(160).max(420).step(5).describe('红利见顶天花板高度 Y，越小越高（默认 235）'),
  显示天花板压制条: z.boolean().describe('是否显示顶部朱红硬天花板与向下压制箭头'),

  // === 右上角「红利见顶」动态弹出大字 ===
  显示红利见顶标题: z.boolean().describe('是否在右上角曲线上方显示「红利见顶」动态弹出大字'),
  红利见顶出场帧: z.number().min(0).max(120).step(1).describe('「红利见顶」动态弹出起始帧（默认 38）'),
  红利见顶字号: z.number().min(64).max(168).step(2).describe('「红利见顶」字号 px（默认 112）'),
});

export type S04Props = z.infer<typeof s04Schema>;

export const DEFAULT_S04_PROPS: S04Props = {
  人物素材: '上海安福路墨镜时尚女生(GPT)',
  城市素材: '双层清透纵深城市(GPT)',
  导出图层: 'all',
  开启配音: true,
  城市上升帧: 2,
  人物出场帧: 18,
  竖琴线条起始帧: 30,
  近景城市透明度: 0.9,
  远景城市透明度: 0.75,
  城市缩放: 1.0,
  人物X: 0,
  人物Y: 0,
  人物缩放: 1.0,
  琴弦密度: 92,
  天花板高度Y: 235,
  显示天花板压制条: true,
  显示红利见顶标题: true,
  红利见顶出场帧: 38,
  红利见顶字号: 112,
};
