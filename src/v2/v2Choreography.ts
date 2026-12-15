import type { MainVideoProps, StudioSceneId } from '../schemas/mainVideoSchema';
import type { TransitionTimelineEntry } from '../utils/motion';
import { isFrameInVoSpeech, type FrameWindow } from './v2AudioAutomation';
import type { V2TransitionKind } from './v2Transitions';

export const V2_TRANSITION_MAP = {
  S01: { transitionOutKind: 'elementBloom', transitionOutFrames: 12 },
  'S02-03': { transitionOutKind: 'elementWhipBottom', transitionOutFrames: 10 },
  S04: { transitionOutKind: 'elementWhipRight', transitionOutFrames: 12 },
  S05: { transitionOutKind: 'elementBloom', transitionOutFrames: 12 },
  S06: { transitionOutKind: 'elementWhipTop', transitionOutFrames: 12 },
  S07: { transitionOutKind: 'elementBloom', transitionOutFrames: 10 },
  S08: { transitionOutKind: 'trainSweepClean', transitionOutFrames: 14 },
  S09: { transitionOutKind: 'paperWhipRight', transitionOutFrames: 10 },
  S10: { transitionOutKind: 'irisPortal', transitionOutFrames: 10 },
  S11: { transitionOutKind: 'lensDive', transitionOutFrames: 10 },
  'S12-13': { transitionOutKind: 'none', transitionOutFrames: 0 },
  S14: { transitionOutKind: 'none', transitionOutFrames: 0 },
  S15: { transitionOutKind: 'pageFlipV2', transitionOutFrames: 14 },
  S16: { transitionOutKind: 'elementWhipRight', transitionOutFrames: 10 },
  S17: { transitionOutKind: 'zoomLock', transitionOutFrames: 10 },
  S18: { transitionOutKind: 'paperWhipLeft', transitionOutFrames: 8 },
  'S19-20': { transitionOutKind: 'irisPortalRight', transitionOutFrames: 10 },
  S21: { transitionOutKind: 'none', transitionOutFrames: 0 },
  S22: { transitionOutKind: 'coupledPushLeft', transitionOutFrames: 12 },
  S23: { transitionOutKind: 'coupledPushLeft', transitionOutFrames: 10 },
  S24: { transitionOutKind: 'coupledPushLeft', transitionOutFrames: 10 },
  S25: { transitionOutKind: 'coupledPushLeft', transitionOutFrames: 10 },
  S26: { transitionOutKind: 'none', transitionOutFrames: 0 },
  S27: { transitionOutKind: 'elementSettle', transitionOutFrames: 14 },
  'S28-29': { transitionOutKind: 'none', transitionOutFrames: 0 },
} as const satisfies Record<StudioSceneId, {
  transitionOutKind: V2TransitionKind;
  transitionOutFrames: number;
}>;

type Pair = readonly [number, number];

interface CameraMove {
  driftFromScale: number;
  driftToScale: number;
  panX: Pair;
  panY: Pair;
  entryShift: Pair;
  exitShift: Pair;
  enabled: boolean;
  holdAfterFrame?: number;
}

function camera(
  [driftFromScale, driftToScale]: Pair,
  panX: Pair,
  panY: Pair,
  entryShift: Pair = [0, 0],
  exitShift: Pair = [0, 0],
): CameraMove {
  return { driftFromScale, driftToScale, panX, panY, entryShift, exitShift, enabled: true };
}

const locked: CameraMove = { ...camera([1, 1], [0, 0], [0, 0]), enabled: false };

export const V2_CAMERA_MAP: Record<StudioSceneId, CameraMove> = {
  S01: camera([1.003, 1.027], [0, -5], [0, -3], [0, 0], [0, -3]),
  'S02-03': camera([1.028, 1.006], [1, -4], [0, -2], [0, 5], [0, -5]),
  S04: camera([1.005, 1.032], [0, -12], [0, -2], [0, 6], [-7, 0]),
  S05: camera([1.007, 1.029], [0, -5], [0, -4], [8, 0], [-3, -2]),
  S06: camera([1.034, 1.010], [7, -5], [3, 0], [3, 3], [0, 4]),
  S07: camera([1.005, 1.024], [0, -5], [0, -3], [0, -7], [0, -2]),
  S08: camera([1.009, 1.033], [-4, 9], [0, -1], [3, 0], [7, 0]),
  S09: camera([1.032, 1.008], [9, 0], [1, 0], [-8, 0], [-7, 0]),
  S10: camera([1.004, 1.032], [0, -5], [0, -4], [7, 0], [0, -3]),
  S11: camera([1.004, 1.033], [0, -7], [0, -2], [2, 3], [-3, 0]),
  'S12-13': locked,
  S14: locked,
  S15: locked,
  S16: locked,
  S17: camera([1.032, 1.010], [8, 0], [2, 0], [7, 0], [-3, 0]),
  S18: camera([1.005, 1.027], [-3, 6], [0, -2], [-4, 0], [7, 0]),
  'S19-20': camera([1.007, 1.031], [0, -12], [0, -2], [-8, 0], [-4, 0]),
  S21: locked,
  S22: camera([1, 1.031], [0, -8], [0, -4], [0, 0], [-7, 0]),
  S23: {
    ...camera([1.006, 1.029], [1, -9], [0, -2], [7, 0], [-6, 0]),
    holdAfterFrame: 94,
  },
  S24: camera([1.003, 1.012], [0, -2], [0, 0], [3, 0]),
  S25: locked,
  S26: locked,
  S27: camera([1.005, 1.027], [0, -5], [0, -3], [0, 0], [-3, -2]),
  'S28-29': camera([1.027, 1.002], [5, 0], [4, 0], [3, 2]),
};

const MASTER_SFX = 'assets/audio/sfx_master_v2';
const GEN_SFX = 'assets/audio/sfx_gen_v3';
const SEED_SFX = 'assets/audio/sfx_seed_v1';
const BASS_HIT = 'assets/audio/sfx_v25/fs_671306_Cinematic-Hit-Bass-title.mp3';
const SFX = {
  paper: `${MASTER_SFX}/paper.wav`,
  rip: `${MASTER_SFX}/rip.wav`,
  slide: `${MASTER_SFX}/slide.wav`,
  page: `${MASTER_SFX}/page.wav`,
  suction: `${MASTER_SFX}/suction.wav`,
  air: `${MASTER_SFX}/air.wav`,
  rail: `${MASTER_SFX}/rail.wav`,
  orbit: `${MASTER_SFX}/orbit.wav`,
  board: `${MASTER_SFX}/board.wav`,
  pluck: `${MASTER_SFX}/pluck.wav`,
  tick: `${MASTER_SFX}/tick.wav`,
  logo: `${MASTER_SFX}/logo.wav`,
  bass: BASS_HIT,
  hsr_passby: `${SEED_SFX}/hsr_passby.wav`,
  tunnel_whoosh: `${SEED_SFX}/tunnel_whoosh.wav`,
  card_whoosh: `${GEN_SFX}/card_whoosh.wav`,
  card_land: `${GEN_SFX}/card_land.wav`,
  pop: `${GEN_SFX}/pop.wav`,
  pluck_1: `${GEN_SFX}/pluck_1.wav`,
  pluck_2: `${GEN_SFX}/pluck_2.wav`,
  pluck_3: `${GEN_SFX}/pluck_3.wav`,
  pluck_4: `${GEN_SFX}/pluck_4.wav`,
  pluck_5: `${GEN_SFX}/pluck_5.wav`,
  chime2: `${GEN_SFX}/chime2.wav`,
  zoom_in: `${GEN_SFX}/zoom_in.wav`,
  zoom_out: `${GEN_SFX}/zoom_out.wav`,
  thump: `${GEN_SFX}/thump.wav`,
  cat_jump: `${GEN_SFX}/cat_jump.wav`,
  cat_land: `${GEN_SFX}/cat_land.wav`,
  scrape: `${GEN_SFX}/scrape.wav`,
  sparkle: `${GEN_SFX}/sparkle.wav`,
  stamp: `${GEN_SFX}/stamp.wav`,
  tick_soft: `${GEN_SFX}/tick_soft.wav`,
} as const;
type SfxName = keyof typeof SFX;

export const SFX_PEAK_F = {
  [SFX.paper]: 0.0,
  [SFX.rip]: 0.2,
  [SFX.slide]: 6.8,
  [SFX.page]: 6.2,
  [SFX.suction]: 32.5,
  [SFX.air]: 18.8,
  [SFX.rail]: 8.5,
  [SFX.orbit]: 1.2,
  [SFX.board]: 0.0,
  [SFX.pluck]: 0.0,
  [SFX.tick]: 0.0,
  [SFX.logo]: 0.0,
  [SFX.bass]: 2.0,
  [SFX.hsr_passby]: 23.6,
  [SFX.tunnel_whoosh]: 44.9,
  [SFX.card_whoosh]: 7.0,
  [SFX.card_land]: 0.1,
  [SFX.pop]: 0.2,
  [SFX.pluck_1]: 0.2,
  [SFX.pluck_2]: 0.2,
  [SFX.pluck_3]: 0.2,
  [SFX.pluck_4]: 0.2,
  [SFX.pluck_5]: 0.2,
  [SFX.chime2]: 3.8,
  [SFX.zoom_in]: 12.4,
  [SFX.zoom_out]: 12.4,
  [SFX.thump]: 0.3,
  [SFX.cat_jump]: 5.1,
  [SFX.cat_land]: 0.3,
  [SFX.scrape]: 25.3,
  [SFX.sparkle]: 2.9,
  [SFX.stamp]: 0.2,
  [SFX.tick_soft]: 0.1,
} satisfies Record<(typeof SFX)[SfxName], number>;

// Fixed edit windows at 25 fps, measured from each source's untrimmed start.
const SFX_END_F: Record<SfxName, number> = {
  paper: 7, rip: 12, slide: 19, page: 15, suction: 34, air: 38, rail: 35,
  orbit: 15, board: 8, pluck: 11, tick: 4, logo: 12, bass: 75,
  hsr_passby: 51, tunnel_whoosh: 59,
  card_whoosh: 11, card_land: 4, pop: 3,
  pluck_1: 10, pluck_2: 10, pluck_3: 10, pluck_4: 10, pluck_5: 10,
  chime2: 17, zoom_in: 25, zoom_out: 65, thump: 8,
  cat_jump: 9, cat_land: 6, scrape: 45, sparkle: 15, stamp: 6, tick_soft: 2,
};

export interface V2SfxCue {
  id: string;
  src: string;
  from: number;
  durationInFrames: number;
  trimBefore: number;
  peakFrameInCue: number;
  volume: number;
}

export const sfxFrom = (targetPeakFrame: number, peakLagF: number, trimBeforeF = 0) =>
  Math.max(0, Math.round(targetPeakFrame - (peakLagF - trimBeforeF)));

type SfxSpec = readonly [name: SfxName, volume: number, trimBefore?: number];
const boundarySounds: Record<Exclude<StudioSceneId, 'S28-29'>, readonly SfxSpec[]> = {
  S01: [['suction', 0.46]],
  'S02-03': [['slide', 0.38]],
  S04: [['slide', 0.34]],
  S05: [['air', 0.32, 8]],
  S06: [['paper', 0.34]],
  S07: [['suction', 0.27, 22]],
  S08: [['hsr_passby', 0.46]],
  S09: [['slide', 0.34]],
  S10: [['orbit', 0.3]],
  S11: [['suction', 0.45, 22]],
  'S12-13': [['tick', 0.29]],
  S14: [['rip', 0.48]],
  S15: [['page', 0.46]],
  S16: [['page', 0.33]],
  S17: [['paper', 0.35], ['pluck', 0.24]],
  S18: [['orbit', 0.31]],
  'S19-20': [['suction', 0.25, 22]],
  S21: [['tick', 0.27], ['paper', 0.24]],
  S22: [['slide', 0.39]],
  S23: [['board', 0.45]],
  S24: [['bass', 0.48]],
  S25: [['tick', 0.36]],
  S26: [['board', 0.40], ['paper', 0.26]],
  S27: [['air', 0.25, 8]],
};

type Action = readonly [frame: number, sound: SfxSpec];

interface ActionFrames {
  s01TearFrame: number;
  s17PageFrames: readonly [number, number, number];
  logoFrame: number;
  defaults: MainVideoProps;
}

/** Fine/delicate SFX cues reduced by 25% when overlapping active VO speech words. */
const FINE_SFX: ReadonlySet<SfxName> = new Set([
  'tick_soft', 'tick', 'pop', 'pluck',
  'pluck_1', 'pluck_2', 'pluck_3', 'pluck_4', 'pluck_5',
  'paper', 'card_whoosh', 'card_land', 'sparkle', 'chime2',
]);

export function buildV2SfxCues(
  timeline: readonly TransitionTimelineEntry[],
  { s01TearFrame, s17PageFrames, logoFrame, defaults }: ActionFrames,
  speechWindows?: readonly FrameWindow[],
): V2SfxCue[] {
  const cues: V2SfxCue[] = [];
  const add = (id: string, target: number, [name, volume, trimBefore = 0]: SfxSpec) => {
    const src = SFX[name];
    const lag = SFX_PEAK_F[src];
    const voDuck = speechWindows && FINE_SFX.has(name) && isFrameInVoSpeech(target, speechWindows, 2)
      ? 0.75
      : 1;
    cues.push({
      id: `${id} ${name}`,
      src,
      from: sfxFrom(target, lag, trimBefore),
      durationInFrames: SFX_END_F[name] - trimBefore,
      trimBefore,
      peakFrameInCue: lag - trimBefore,
      volume: volume * voDuck,
    });
  };

  const s07Cards = [
    defaults.S07.纽约时代广场.出场帧,
    defaults.S07.伦敦皮卡迪利.出场帧,
    defaults.S07.东京涩谷.出场帧,
    defaults.S07.拉斯维加斯球体.出场帧,
  ];
  const s12Seg = Math.round(defaults['S12-13'].单段播放帧数);
  const s24Seg = Math.max(20, defaults.S24.单段播放帧数);

  const actions: Partial<Record<StudioSceneId, readonly Action[]>> = {
    // S01: 毛玻璃散去、涟漪、快切、中心撕纸、主楼砸落
    S01: [
      [defaults.S01.毛玻璃散去帧, ['tick_soft', 0.18]],
      [defaults.S01.涟漪起始帧, ['pop', 0.22]],
      [defaults.S01.涟漪起始帧 + 12, ['tick_soft', 0.18]],
      [s01TearFrame, ['rip', 0.38]],
      [defaults.S01.中央主楼.出场帧, ['thump', 0.30]],
    ],
    // S02-03: 屏海穿梭加速、CRT 吸入、定格弹出、成交标签
    'S02-03': [
      [10, ['tick_soft', 0.18]],
      [defaults['S02-03'].穿梭加速帧, ['zoom_in', 0.22]],
      [defaults['S02-03'].转场聚拢帧 + 18, ['suction', 0.32, 14]],
      [defaults['S02-03'].电视机定格帧, ['thump', 0.28]],
      [defaults['S02-03'].电视机定格帧 + 18, ['pop', 0.22]],
    ],
    // S04: 城市上升、时尚人物出场、竖琴线条扫掠
    S04: [
      [defaults.S04.城市上升帧 + 4, ['paper', 0.22]],
      [defaults.S04.人物出场帧, ['card_land', 0.25]],
      [defaults.S04.竖琴线条起始帧, ['pluck_1', 0.22]],
      [defaults.S04.竖琴线条起始帧 + 14, ['pluck_3', 0.22]],
    ],
    // S05: 中心圆展开、楼群汇聚、高铁驶入、行人汇聚
    S05: [
      [defaults.S05.圆环展开帧, ['orbit', 0.24]],
      [defaults.S05.楼群汇聚帧, ['card_land', 0.22]],
      [defaults.S05.高铁驶入帧, ['hsr_passby', 0.28]],
      [defaults.S05.行人汇聚帧, ['pop', 0.22]],
    ],
    // S06: 云海漂移、地标显现、折纸飞鸟掠过
    S06: [
      [6, ['air', 0.18, 10]],
      [defaults.S06.地标显现帧, ['thump', 0.26]],
      [36, ['card_whoosh', 0.20]],
    ],
    // S07: 四角地标卡片按旁白依次入场飞入与落定
    S07: s07Cards.flatMap((enterF): readonly Action[] => [
      [enterF + 6, ['card_whoosh', 0.28]],
      [enterF + 13, ['card_land', 0.22]],
    ]),
    // S08: 手机展示、切屏、左移让位与右侧双行标题
    S08: [
      [8, ['pop', 0.22]],
      [defaults.S08.视频切换帧数, ['tick_soft', 0.18]],
      [defaults.S08.视频切换帧数 * 2, ['tick_soft', 0.18]],
      [defaults.S08.左移起始帧, ['slide', 0.28]],
      [defaults.S08.第一行出现帧, ['stamp', 0.26]],
      [defaults.S08.第二行出现帧, ['stamp', 0.28]],
    ],
    // S09: 平行复兴号横穿（由 S08→S09 边界 hsr_passby 承接）、城市群掠过、五城巡航提示音
    S09: [
      [42, ['card_whoosh', 0.22]],
      [74, ['card_whoosh', 0.22]],
      [110, ['chime2', 0.24]],
    ],
    // S10: 站厅景深展开、旅客入画、前景流动
    S10: [
      [6, ['air', 0.18, 10]],
      [defaults.S10.旅客入画帧, ['chime2', 0.22]],
      [42, ['tick_soft', 0.16]],
    ],
    // S11: 放大镜入画、聚焦锁止、强调定版
    S11: [
      [defaults.S11.放大镜入画帧, ['card_whoosh', 0.26]],
      [24, ['pop', 0.26]],
      [42, ['stamp', 0.24]],
    ],
    // S12-13: 多城地标混剪切换与合肥南主屏收尾
    'S12-13': [
      [59, ['tick_soft', 0.22]],
      [119, ['paper', 0.24]],
      [179, ['tick_soft', 0.22]],
      [Math.max(200, 272 - s12Seg), ['stamp', 0.28]],
    ],
    // S14: 定格手绘转绘、人群举手机、取景框对焦
    S14: [
      [defaults.S14.定格卡点帧, ['sparkle', 0.24]],
      [defaults.S14.人群入画帧, ['pop', 0.24]],
      [defaults.S14.取景框显现帧, ['tick_soft', 0.28]],
    ],
    // S15: 倒置拉屏揭幕→紫峰地标→站顶挥手→扑镜跳出大屏→推字牌→跳上牌子
    S15: [
      [24, ['zoom_in', 0.18]],
      [77, ['pop', 0.26]],
      [117, ['cat_jump', 0.28]],
      [139, ['sparkle', 0.26]],
      [149, ['cat_land', 0.30]],
      [216, ['scrape', 0.24]],
      [250, ['cat_jump', 0.28]],
      [256, ['cat_land', 0.30]],
    ],
    // S16: 接近永达 Logo → 地标升起 → 拉远看全国 → 五城依次点亮 + 复兴号贴纸
    S16: [
      [12, ['zoom_in', 0.22]],
      [10, ['thump', 0.28]],
      [42, ['zoom_out', 0.24]],
      [44, ['pluck_1', 0.26]],
      [defaults.S16.拉远结束帧 ?? 110, ['rail', 0.22]],
      [54, ['pluck_2', 0.26]],
      [64, ['pluck_3', 0.27]],
      [74, ['pluck_4', 0.28]],
      [84, ['pluck_5', 0.30]],
    ],
    // S17: 四联页杂志大标题与三次翻页
    S17: [
      [3, ['paper', 0.24]],
      [8, ['stamp', 0.24]],
      [s17PageFrames[0], ['page', 0.31]],
      [s17PageFrames[0] + 4, ['stamp', 0.24]],
      [s17PageFrames[1], ['page', 0.31]],
      [s17PageFrames[1] + 4, ['stamp', 0.24]],
      [s17PageFrames[2], ['page', 0.31]],
      [s17PageFrames[2] + 4, ['stamp', 0.24]],
    ],
    // S18: 圆柱滚筒隧道推进、大标题砸落、朱红脉冲
    S18: [
      [8, ['tunnel_whoosh', 0.38]],
      [18, ['stamp', 0.28]],
      [42, ['orbit', 0.22]],
    ],
    // S19-20: 时间锚点圆盘旋转、空间触点切换、胶囊弹出
    'S19-20': [
      [4, ['orbit', 0.24]],
      [defaults['S19-20'].S20切换帧, ['chime2', 0.26]],
      [defaults['S19-20'].S20切换帧 + 8, ['pop', 0.22]],
    ],
    // S21: 成都东裸眼 3D 大屏熊猫出屏与招手
    S21: [
      [4, ['card_whoosh', 0.24]],
      [20, ['cat_jump', 0.24]],
      [32, ['pop', 0.24]],
    ],
    // S22: 手机弹出、社交贴纸爆发、立体环线扫光
    S22: [
      [defaults.S22.手机弹出帧, ['pop', 0.28]],
      [defaults.S22.贴纸爆发帧, ['sparkle', 0.26]],
      [24, ['orbit', 0.22]],
    ],
    // S23: 多米诺首块倾倒、连锁传播、第二组四字依次触发
    S23: [
      [defaults.S23.首块倾倒帧, ['board', 0.28]],
      [defaults.S23.首块倾倒帧 + defaults.S23.连锁间隔帧 * 2, ['tick_soft', 0.22]],
      [56, ['pluck_1', 0.22]],
      [66, ['pluck_2', 0.22]],
      [76, ['pluck_3', 0.24]],
      [86, ['pluck_4', 0.26]],
    ],
    // S24: 中国品牌地标满屏混剪段切
    S24: [
      [s24Seg, ['card_whoosh', 0.22]],
      [s24Seg * 2, ['paper', 0.24]],
      [s24Seg * 3, ['card_whoosh', 0.22]],
      [s24Seg * 4, ['stamp', 0.26]],
    ],
    // S25: 迎面高铁隧道、“高铁地标营销时代”标题砸落、朱红线弹出
    S25: [
      [4, ['tunnel_whoosh', 0.42]],
      [21, ['stamp', 0.32]],
      [60, ['pluck_5', 0.24]],
    ],
    // S26: 快节奏生活快切点与 54 帧照片墙爆开
    S26: [
      [6, ['tick_soft', 0.22]],
      [18, ['tick_soft', 0.22]],
      [30, ['tick_soft', 0.24]],
      [42, ['tick_soft', 0.26]],
      [54, ['board', 0.30]],
    ],
    // S27: 卡片收束、S27b 翻页切换、传统牌倒下、品牌价值立起
    S27: [
      [10, ['paper', 0.22]],
      [defaults.S27.转场切换帧, ['page', 0.32]],
      [defaults.S27.广告牌倒下帧, ['thump', 0.32]],
      [defaults.S27.人物立起帧, ['chime2', 0.28]],
    ],
    // S28-29: 马赛克汇聚、双行收官金句、永达 Logo 落版与尾声提示音
    'S28-29': [
      [16, ['chime2', 0.22]],
      [88, ['stamp', 0.26]],
      [128, ['stamp', 0.28]],
      [logoFrame, ['logo', 0.40]],
      [logoFrame + 16, ['chime2', 0.26]],
    ],
  };

  for (const { scene, startFrame, baseDuration, transitionOutFrames } of timeline) {
    const id = scene.id as StudioSceneId;
    if (id !== 'S28-29') {
      // Overlaps start on the cut frame. Whips and wipes carry their accents at mid-sweep.
      const offset = id === 'S24' ? 26 : Math.round(transitionOutFrames / 2);
      const peak = startFrame + baseDuration + offset;
      for (const sound of boundarySounds[id]) add(`${id} 衔接`, peak, sound);
    }
    for (const [frame, sound] of actions[id] ?? []) {
      if (frame >= 0 && frame < baseDuration) {
        add(`${id} 动作 ${frame}`, startFrame + frame, sound);
      }
    }
  }
  return cues;
}
