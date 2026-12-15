export const FPS = 25;
export const WIDTH = 1920;
export const HEIGHT = 1080;

export const sec = (s: number) => Math.round(s * FPS);

export type TransitionKind =
  | 'none'
  | 'fade'
  | 'zoomPush'
  | 'blurSlideRight'
  | 'blurSlideLeft'
  | 'blurSlideBottom'
  | 'wipeBottom'
  | 'pageFlip'
  | 'trainWipe';

export interface SceneDef {
  id: string;
  startSec: number;
  endSec: number;
  title: string;
  /** Overlap frames with the NEXT scene in TransitionSeries (0 for hard cut or last scene). */
  transitionOutFrames: number;
  transitionOutKind: TransitionKind;
}

/**
 * Authoritative v2 30-scene timeline aligned to public/assets/audio/vo_v2.mp3 (139.546s)
 * + 3.45s endcard = 143.00s (3575 frames @ 25fps).
 * Zero subtitles rendered here (bottom 140px reserved for Jianying subtitles).
 */
export const SCENES: SceneDef[] = [
  { id: '01', startSec: 0.0, endSec: 6.0, title: '片头：拥挤与独一无二', transitionOutFrames: 10, transitionOutKind: 'zoomPush' },
  { id: '02', startSec: 6.0, endSec: 9.64, title: '电商狂奔，直播爆发', transitionOutFrames: 10, transitionOutKind: 'blurSlideRight' },
  { id: '03', startSec: 9.64, endSec: 12.24, title: '品牌注意力被短期成交裹挟', transitionOutFrames: 10, transitionOutKind: 'wipeBottom' },
  { id: '04', startSec: 12.24, endSec: 19.04, title: '线上红利见顶', transitionOutFrames: 12, transitionOutKind: 'blurSlideRight' },
  { id: '05', startSec: 19.04, endSec: 22.68, title: '重新审视场的价值', transitionOutFrames: 10, transitionOutKind: 'zoomPush' },
  { id: '06', startSec: 22.68, endSec: 26.84, title: '向线下超级地标迁徙', transitionOutFrames: 12, transitionOutKind: 'blurSlideBottom' },
  { id: '07', startSec: 26.84, endSec: 32.64, title: '全球知名地标展开', transitionOutFrames: 10, transitionOutKind: 'zoomPush' },
  { id: '08', startSec: 32.64, endSec: 38.88, title: '顶级的品牌 顶级的位置', transitionOutFrames: 12, transitionOutKind: 'trainWipe' },
  { id: '09', startSec: 38.88, endSec: 46.36, title: '高铁穿过：重新定义户外传播', transitionOutFrames: 10, transitionOutKind: 'zoomPush' },
  { id: '10', startSec: 46.36, endSec: 52.76, title: '枢纽是门户，高频汇聚', transitionOutFrames: 10, transitionOutKind: 'blurSlideRight' },
  { id: '11', startSec: 52.76, endSec: 55.84, title: '第一注意力', transitionOutFrames: 8, transitionOutKind: 'zoomPush' },
  { id: '12', startSec: 55.84, endSec: 61.56, title: '独占C位 极致表达', transitionOutFrames: 6, transitionOutKind: 'blurSlideRight' },
  { id: '13', startSec: 61.56, endSec: 66.72, title: '超大画布 广告变作品', transitionOutFrames: 6, transitionOutKind: 'fade' },
  { id: '14', startSec: 66.72, endSec: 69.16, title: '停下脚步 举起手机', transitionOutFrames: 0, transitionOutKind: 'none' },
  { id: '15', startSec: 69.16, endSec: 79.52, title: '城市倒置与南京南猫咪', transitionOutFrames: 14, transitionOutKind: 'pageFlip' },
  { id: '16', startSec: 79.52, endSec: 85.56, title: '全国交通枢纽版图', transitionOutFrames: 10, transitionOutKind: 'blurSlideRight' },
  { id: '17', startSec: 85.56, endSec: 94.52, title: '杂志三联页：巨大/绝了/出圈', transitionOutFrames: 0, transitionOutKind: 'none' },
  { id: '18', startSec: 94.52, endSec: 97.48, title: '全时空吸睛传播', transitionOutFrames: 8, transitionOutKind: 'fade' },
  { id: '19', startSec: 97.48, endSec: 99.04, title: '时间锚点', transitionOutFrames: 8, transitionOutKind: 'blurSlideRight' },
  { id: '20', startSec: 99.04, endSec: 100.6, title: '空间触点', transitionOutFrames: 8, transitionOutKind: 'zoomPush' },
  { id: '21', startSec: 100.6, endSec: 102.72, title: '成都东裸眼3D大屏', transitionOutFrames: 8, transitionOutKind: 'fade' },
  { id: '22', startSec: 102.72, endSec: 104.96, title: '线上线下话题发酵', transitionOutFrames: 10, transitionOutKind: 'blurSlideRight' },
  { id: '23', startSec: 104.96, endSec: 109.28, title: '多米诺骨牌：一次投放持续扩散', transitionOutFrames: 8, transitionOutKind: 'blurSlideRight' },
  { id: '24', startSec: 109.28, endSec: 118.48, title: '中国品牌地标混剪', transitionOutFrames: 10, transitionOutKind: 'blurSlideRight' },
  { id: '25', startSec: 118.48, endSec: 121.8, title: '高铁地标营销时代', transitionOutFrames: 0, transitionOutKind: 'none' },
  { id: '26', startSec: 121.8, endSec: 124.96, title: '快节奏生活快切', transitionOutFrames: 0, transitionOutKind: 'none' },
  { id: '27a', startSec: 124.96, endSec: 127.32, title: '用户心智/品牌资产/长期主义', transitionOutFrames: 10, transitionOutKind: 'blurSlideBottom' },
  { id: '27b', startSec: 127.32, endSec: 131.68, title: '传统媒体倒下与价值升级', transitionOutFrames: 14, transitionOutKind: 'fade' },
  { id: '28', startSec: 131.68, endSec: 139.2, title: '无法复制的位置 定义无法替代的品牌', transitionOutFrames: 16, transitionOutKind: 'fade' },
  { id: '29', startSec: 139.2, endSec: 143.0, title: '永达传媒 Logo 落版', transitionOutFrames: 0, transitionOutKind: 'none' },
];

export const TOTAL_DURATION_FRAMES = sec(143.0); // 3575 frames

/** Stage B preview covers Scene 01–07 (0.00s–32.64s = 816 frames @ 25fps). */
export const PREVIEW_30S_SCENE_IDS = ['01', '02', '03', '04', '05', '06', '07'] as const;
export const PREVIEW_30S_DURATION_FRAMES = sec(32.64); // 816 frames
