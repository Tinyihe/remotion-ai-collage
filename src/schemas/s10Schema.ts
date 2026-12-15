import { z } from 'zod';

export const S10LayerEnum = z.enum([
  'all',
  'station_bg',
  'far_crowd',
  'red_guides',
  'travelers_crowd',
  'station_sign',
]);
export type S10RenderLayer = z.infer<typeof S10LayerEnum>;

export const S10ModeEnum = z.enum([
  'V3_低视角无人站厅+背影纵深人流',
  'V2_中央灭点纵深人流',
  'V1_旧版静态站厅+旅客',
]);
export type S10Mode = z.infer<typeof S10ModeEnum>;

const travelerPositionSchema = z.object({
  脚点X: z.number().min(0).max(1920).step(1).describe('脚底横坐标（像素，往右增大）'),
  景深Y: z.number().min(30).max(490).step(1).describe('脚底离灭点的纵向距离（像素，越大越靠近，人物随之变大）'),
});

/**
 * S10（46.36s–52.76s，160 帧 @ 25fps）中文调参面板 Schema
 * 旁白对齐（局部帧）：
 *   - f10..f75  (46.77s–49.37s): 枢纽是门户，站点是城市的第一眼（低视角无人高铁站厅展开 + 真实比例中远景客流）
 *   - f87..f160 (49.85s–52.76s): 当亿万人次在同一空间里高频汇聚（即梦+GPT 18组背影时尚旅客从左右近景持续走入远景人流）
 */
export const s10Schema = z.object({
  呈现模式: S10ModeEnum.describe(
    'V3_低视角无人站厅+背影纵深人流=低视角无人自然色调站厅+严格按眼平线一点透视缩放的即梦+GPT背影人流(无黑色剪影、远处不消失) | V2/V1=旧版对比'
  ),
  导出图层: S10LayerEnum.describe(
    'all=完整合成 | station_bg=高铁站内景底图 | far_crowd=远景GPT模糊人流层(透明底) | red_guides=中央灭点朱红透视引导线(透明底) | travelers_crowd=背影时尚旅客纵深汇聚层(透明底) | station_sign=顶部高铁站牌与文案(透明底)'
  ),
  开启配音: z.boolean().describe('是否启用配音与音效'),
  显示顶部站牌: z.boolean().describe('是否在画面顶部显示下拉式高铁站牌文案'),
  站牌文案: z.string().describe('顶部高铁站牌上显示的文案，留空可隐藏'),
  站牌入画帧: z.number().min(0).max(100).step(1).describe('顶部高铁站牌开始从上往下拉出的起始帧（默认 10）'),
  站牌下拉时长: z.number().min(8).max(45).step(1).describe('站牌从画面顶边下拉到位的时长帧数（默认 20）'),
  站牌Y偏移: z.number().min(-160).max(260).step(2).describe('站牌到位后的垂直位置微调，正值向下（px）'),
  站牌缩放: z.number().min(0.5).max(1.5).step(0.05).describe('站牌整体缩放比例（默认 1.0）'),
  站牌字号: z.number().min(32).max(150).step(1).describe('站牌文案字号（px，默认 96）'),
  灭点Y坐标: z
    .number()
    .min(480)
    .max(660)
    .step(2)
    .describe('人眼地平线/透视灭点Y坐标（按V2带人参考图实测为 560，所有站立成人的头部均贴齐此地平线）'),
  站厅推镜幅度: z
    .number()
    .min(0)
    .max(0.14)
    .step(0.01)
    .describe('高铁站内景镜头向中央灭点缓推的缩放增量（默认 0.06）'),
  远景人群模糊度: z
    .number()
    .min(0)
    .max(24)
    .step(1)
    .describe('远景GPT人流条带的S09同款横向动态模糊强度（默认 5，0=完全清晰）'),
  远景人群流速: z
    .number()
    .min(0)
    .max(160)
    .step(5)
    .describe('远景人流轻微流动漂移幅度px（默认 35）'),
  旅客入画帧: z
    .number()
    .min(0)
    .max(80)
    .step(1)
    .describe('左右近景首批时尚旅客开始迈入的基准帧（默认 14）'),
  汇聚纵深速度: z
    .number()
    .min(0.4)
    .max(2.0)
    .step(0.05)
    .describe('旅客从近景走向远景灭点的步行速度倍率（默认 1.0）'),
  显示朱红透视框: z.boolean().describe('是否显示指向中央灭点的克制朱红透视引导线（V3 默认关闭）'),
  旅客位置: z.object({
    左前灰外套: travelerPositionSchema,
    左中米色风衣: travelerPositionSchema,
    右前深色长风衣: travelerPositionSchema,
    中央黑背包: travelerPositionSchema,
    右中浅深衣双人组: travelerPositionSchema,
    右侧双人组: travelerPositionSchema,
    左侧连帽旅客: travelerPositionSchema,
    右后双人组: travelerPositionSchema,
    中左斜挎包旅客: travelerPositionSchema,
    右远多人组: travelerPositionSchema,
    左远三人组: travelerPositionSchema,
    远处银箱旅客: travelerPositionSchema,
    远处单人背影: travelerPositionSchema,
  }).describe('V3 每组旅客的位置，双人或多人贴图会整组移动'),
});

export type S10Props = z.infer<typeof s10Schema>;

export const DEFAULT_S10_PROPS: S10Props = {
  呈现模式: 'V3_低视角无人站厅+背影纵深人流',
  导出图层: 'all',
  开启配音: true,
  显示顶部站牌: true,
  站牌文案: '聚焦城市门户',
  站牌入画帧: 10,
  站牌下拉时长: 20,
  站牌Y偏移: 0,
  站牌缩放: 1.0,
  站牌字号: 96,
  灭点Y坐标: 560,
  站厅推镜幅度: 0.06,
  远景人群模糊度: 5,
  远景人群流速: 35,
  旅客入画帧: 14,
  汇聚纵深速度: 1.0,
  显示朱红透视框: false,
  旅客位置: {
    左前灰外套: { 脚点X: 155, 景深Y: 370 },
    左中米色风衣: { 脚点X: 640, 景深Y: 336 },
    右前深色长风衣: { 脚点X: 1735, 景深Y: 405 },
    中央黑背包: { 脚点X: 988, 景深Y: 203 },
    右中浅深衣双人组: { 脚点X: 1250, 景深Y: 230 },
    右侧双人组: { 脚点X: 1518, 景深Y: 168 },
    左侧连帽旅客: { 脚点X: 282, 景深Y: 145 },
    右后双人组: { 脚点X: 1405, 景深Y: 106 },
    中左斜挎包旅客: { 脚点X: 780, 景深Y: 99 },
    右远多人组: { 脚点X: 1110, 景深Y: 57 },
    左远三人组: { 脚点X: 845, 景深Y: 53 },
    远处银箱旅客: { 脚点X: 923, 景深Y: 64 },
    远处单人背影: { 脚点X: 1044, 景深Y: 48 },
  },
};
