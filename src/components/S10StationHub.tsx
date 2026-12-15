import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { useSceneDuration } from '../utils/sceneDuration';
import { COLORS, EditorialPaper, FONTS } from './EditorialPrimitives';
import { EASE_CINEMATIC, SPRING_EDITORIAL, easeReveal, staggerSpring } from '../utils/motion';
import { DEFAULT_S10_PROPS, S10Props } from '../schemas/s10Schema';

// ==================== V1 旧版兼容配置 ====================
interface V1TravelerSpec {
  src: string;
  side: 'left' | 'right';
  targetX: number;
  bottom: number;
  height: number;
  delay: number;
  driftX: number;
  opacity: number;
}

const V1_TRAVELERS: V1TravelerSpec[] = [
  { src: 'assets/collage/person_1.png', side: 'left', targetX: 90, bottom: 80, height: 470, delay: 0, driftX: 85, opacity: 0.94 },
  { src: 'assets/collage/person_2.png', side: 'right', targetX: 1470, bottom: 90, height: 450, delay: 6, driftX: -85, opacity: 0.94 },
  { src: 'assets/collage/person_5.png', side: 'left', targetX: 330, bottom: 135, height: 390, delay: 12, driftX: 110, opacity: 0.88 },
  { src: 'assets/collage/person_6.png', side: 'right', targetX: 1230, bottom: 140, height: 380, delay: 16, driftX: -110, opacity: 0.88 },
  { src: 'assets/collage/person_3.png', side: 'left', targetX: 560, bottom: 175, height: 320, delay: 22, driftX: 90, opacity: 0.82 },
  { src: 'assets/collage/person_4.png', side: 'right', targetX: 1060, bottom: 180, height: 315, delay: 26, driftX: -90, opacity: 0.82 },
  { src: 'assets/collage/person_7.png', side: 'left', targetX: -10, bottom: 30, height: 520, delay: 32, driftX: 65, opacity: 0.96 },
  { src: 'assets/collage/person_8.png', side: 'right', targetX: 1580, bottom: 40, height: 500, delay: 36, driftX: -65, opacity: 0.96 },
];

// ==================== V2 兼容轨迹定义 ====================
interface V2PerspectiveTraveler {
  id: string;
  src: string;
  delay: number;
  travelDuration: number;
  startX: number;
  startFootY: number;
  vpOffsetX: number;
  vpOffsetY: number;
  baseHeight: number;
  zFar: number;
  steps: number;
  phase: number;
}

const V2_TRAVELERS: V2PerspectiveTraveler[] = [
  { id: 'w1_L1', src: 'assets/v2_jimeng/s10_v2/s10_v2_person_L1.png', delay: 0, travelDuration: 108, startX: -110, startFootY: 1110, vpOffsetX: -48, vpOffsetY: 38, baseHeight: 740, zFar: 4.4, steps: 6.5, phase: 0.2 },
  { id: 'w1_R1', src: 'assets/v2_jimeng/s10_v2/s10_v2_person_R1.png', delay: 8, travelDuration: 106, startX: 2030, startFootY: 1105, vpOffsetX: 46, vpOffsetY: 36, baseHeight: 750, zFar: 4.5, steps: 6.2, phase: 1.4 },
  { id: 'w2_L2', src: 'assets/v2_jimeng/s10_v2/s10_v2_person_L2.png', delay: 22, travelDuration: 98, startX: -80, startFootY: 1065, vpOffsetX: -18, vpOffsetY: 30, baseHeight: 710, zFar: 4.6, steps: 6.8, phase: 2.3 },
  { id: 'w2_R2', src: 'assets/v2_jimeng/s10_v2/s10_v2_person_R2.png', delay: 30, travelDuration: 96, startX: 2000, startFootY: 1070, vpOffsetX: 22, vpOffsetY: 32, baseHeight: 700, zFar: 4.5, steps: 6.6, phase: 0.9 },
  { id: 'w2_L3', src: 'assets/v2_jimeng/s10_v2/s10_v2_person_L3.png', delay: 42, travelDuration: 94, startX: -130, startFootY: 1125, vpOffsetX: -78, vpOffsetY: 42, baseHeight: 730, zFar: 4.3, steps: 6.4, phase: 1.8 },
  { id: 'w2_R3', src: 'assets/v2_jimeng/s10_v2/s10_v2_person_R3.png', delay: 48, travelDuration: 94, startX: 2050, startFootY: 1120, vpOffsetX: 74, vpOffsetY: 40, baseHeight: 745, zFar: 4.4, steps: 6.5, phase: 3.1 },
];

// ==================== V3 真实眼平线 3D 透视人流配置 ====================
/**
 * 严格参照 V2 带人参考图（s10_v2_station_bg.png）的真实建筑人眼透视关系：
 * - 人眼地平线 EYE_Y ≈ 560（所有站立成人的头部均稳定贴齐此水平线附近！）
 * - 远景尽头玻璃门地面线 ≈ 606（此时成人身高约 52px）
 * - 中远景大厅中央地面线 ≈ 652（此时成人身高约 105px）
 * - 中近景大厅地面线 ≈ 745（此时成人身高约 210px）
 * - 近景左右侧缘地面线 ≈ 850..940（此时成人身高约 330..430px）
 */
interface V3WorldWalker {
  id: string;
  src: string;
  /** 六个密度节点的显隐状态，省略时持续可见。 */
  visibility?: readonly [number, number, number, number, number, number];
  positionKey: keyof S10Props['旅客位置'];
  /** 可见轮廓的顶部、底部占 PNG 高度的比例。 */
  silhouetteY: readonly [top: number, bottom: number];
  /** 脚底接触影宽度相对身高比（双人/三人组更宽） */
  shadowRatio?: number;
}

const FOCAL = 1480; // 1920x1080 镜头透视焦距系数，与 s10_v2_station_bg.png 实测比例 1:1 对齐
const Z_FAR_DOOR = 34.5;
const V3_PERSON_HEIGHT_RATIO = 1.04;

/**
 * 13 组精简真实比例背影行人（较 22 组减少约 40%，分布均匀不拥挤）：
 * - 全部固定透视深度 z，仅做轻微左右水平微动（无上下起伏、无前后纵深位移）
 * - 远中近全层统一叠加 S09 同款横向动态模糊
 */
const V3_WORLD_WALKERS: V3WorldWalker[] = [
  // ---------- A. 从中央远景到前景的主要站位（6 组） ----------
  { id: 'pre_far_trio', src: 'assets/v2_gpt_stickers/s10_v3/gpt_back_trio_01.png', positionKey: '左远三人组', silhouetteY: [0.0138, 0.9853], shadowRatio: 0.85 },
  { id: 'pre_far_grp', src: 'assets/v2_jimeng/s10_v3/s10_v3_back_group_01.png', positionKey: '右远多人组', silhouetteY: [0.0075, 0.9931], shadowRatio: 0.85 },
  { id: 'pre_mid_p2', src: 'assets/v2_jimeng/s10_v3/s10_v3_back_pair_02.png', visibility: [0, 1, 0, 1, 1, 0], positionKey: '右后双人组', silhouetteY: [0.1723, 0.8898], shadowRatio: 0.65 },
  { id: 'pre_mid_06', src: 'assets/v2_jimeng/s10_v3/s10_v3_back_06.png', positionKey: '中左斜挎包旅客', silhouetteY: [0.0757, 0.9375] },
  { id: 'pre_near_03', src: 'assets/v2_jimeng/s10_v3/s10_v3_back_05.png', positionKey: '左中米色风衣', silhouetteY: [0.1378, 0.9054] },
  { id: 'pre_near_s2', src: 'assets/v2_gpt_stickers/s10_v3/gpt_back_solo_02.png', positionKey: '中央黑背包', silhouetteY: [0.013, 0.9837] },

  // ---------- B. 两侧前景与中央远景之间错开的站位（7 组） ----------
  { id: 'in_w1_L_01', src: 'assets/v2_jimeng/s10_v3/s10_v3_back_01.png', visibility: [1, 1, 0, 1, 1, 0], positionKey: '左前灰外套', silhouetteY: [0.0537, 0.9515] },
  { id: 'in_w1_R_04', src: 'assets/v2_jimeng/s10_v3/s10_v3_back_10.png', visibility: [1, 1, 1, 1, 0, 1], positionKey: '右前深色长风衣', silhouetteY: [0.1314, 0.9247] },
  { id: 'in_w1_L_p1', src: 'assets/v2_jimeng/s10_v3/s10_v3_back_pair_01.png', visibility: [1, 1, 1, 1, 0, 0], positionKey: '右中浅深衣双人组', silhouetteY: [0.2539, 0.8008], shadowRatio: 0.68 },
  { id: 'in_w2_R_p3', src: 'assets/v2_jimeng/s10_v3/s10_v3_back_pair_03.png', visibility: [0, 1, 0, 1, 0, 1], positionKey: '右侧双人组', silhouetteY: [0.1554, 0.8607], shadowRatio: 0.68 },
  { id: 'in_w2_L_08', src: 'assets/v2_jimeng/s10_v3/s10_v3_back_08.png', visibility: [0, 0, 1, 1, 1, 0], positionKey: '左侧连帽旅客', silhouetteY: [0.1114, 0.8918] },
  { id: 'in_w3_R_10', src: 'assets/v2_jimeng/s10_v3/s10_v3_back_09.png', visibility: [0, 0, 1, 1, 1, 1], positionKey: '远处银箱旅客', silhouetteY: [0.1094, 0.9443] },
  { id: 'in_w3_L_s1', src: 'assets/v2_gpt_stickers/s10_v3/gpt_back_solo_01.png', visibility: [0, 0, 0, 1, 1, 1], positionKey: '远处单人背影', silhouetteY: [0.0221, 0.9883] },
];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/**
 * S10（46.36s–52.76s，160 帧 @ 25fps）：高铁站宏大枢纽空间 + 亿万人次旅客高频汇聚
 * - V3（默认）：低视角自然色调无人高铁站厅 + GPT 远景彩色自然人流条带（S09同款轻度动态模糊，无黑色剪影）+ 13 组沿眼平线分布的背影旅客（远中近开场均可见，分批淡入淡出，带地面倒影）
 */
export const S10StationHub: React.FC<Partial<S10Props>> = (rawProps) => {
  const props: S10Props = { ...DEFAULT_S10_PROPS, ...rawProps };
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durationInFrames = useSceneDuration();

  const layer = props.导出图层;
  const isTransparentExport = layer !== 'all' && layer !== 'station_bg';

  const showStationBg = layer === 'all' || layer === 'station_bg';
  const showFarCrowd = layer === 'all' || layer === 'far_crowd';
  const showRedGuides = layer === 'all' || layer === 'red_guides';
  const showTravelers = layer === 'all' || layer === 'travelers_crowd';
  const showStationSign = layer === 'all' || layer === 'station_sign';

  const p = interpolate(frame, [0, durationInFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // ==================== 顶部悬挂高铁站牌（从上往下拉出） ====================
  const signText = props.站牌文案.trim();
  const signElapsed = frame - props.站牌入画帧;
  const signWidth = 760 * props.站牌缩放;
  const signHeight = 380 * props.站牌缩放; // 与 gpt_station_signboard.png (1774x887) 2:1 严格等比
  const signPullProgress =
    signElapsed >= 0
      ? spring({
          frame: signElapsed,
          fps,
          durationInFrames: props.站牌下拉时长,
          config: { damping: 14, stiffness: 120, mass: 0.95 },
        })
      : 0;
  const signStartY = -signHeight - 60;
  const signTargetY = -32 + props.站牌Y偏移;
  const signTranslateY = interpolate(signPullProgress, [0, 1], [signStartY, signTargetY]);
  const signSwayDeg =
    signElapsed >= 0
      ? Math.sin(signElapsed * 0.28) * Math.exp(-signElapsed * 0.09) * 1.4
      : 0;

  const stationSignLayer =
    showStationSign && props.显示顶部站牌 && signText.length > 0 && signElapsed >= 0 ? (
      <Sequence name="S10_顶部高铁站牌_聚焦城市门户" layout="none">
        <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 50 }}>
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: 0,
              width: signWidth,
              height: signHeight,
              transform: `translate3d(-50%, ${signTranslateY}px, 0) rotate(${signSwayDeg}deg)`,
              transformOrigin: '50% 0%',
              filter: 'drop-shadow(0 16px 26px rgba(28,27,26,0.28))',
            }}
          >
            <Img
              src={staticFile('assets/v2_gpt_stickers/s10_v3/gpt_station_signboard.png')}
              style={{
                width: '100%',
                height: '100%',
                display: 'block',
                objectFit: 'contain',
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: '65%',
                transform: 'translate(-50%, -50%)',
                fontFamily: FONTS.display,
                fontWeight: 400,
                fontSize: props.站牌字号 * props.站牌缩放,
                letterSpacing: 6 * props.站牌缩放,
                color: '#FAF6EE',
                lineHeight: 1,
                whiteSpace: 'nowrap',
                textAlign: 'center',
                userSelect: 'none',
              }}
            >
              {signText}
            </div>
          </div>
        </AbsoluteFill>
      </Sequence>
    ) : null;

  // ==================== V1 旧版兼容方案 ====================
  if (props.呈现模式 === 'V1_旧版静态站厅+旅客') {
    const bgScaleV1 = interpolate(p, [0, 1], [1.01, 1.01 + props.站厅推镜幅度]);
    const guideRevealV1 = easeReveal(frame, 8, 28, EASE_CINEMATIC);

    const v1Content = (
      <AbsoluteFill style={{ overflow: 'hidden' }}>
        {showStationBg && (
          <Sequence name="S10_V1_高铁枢纽站厅底图" layout="none">
            <AbsoluteFill style={{ transform: `scale(${bgScaleV1})`, transformOrigin: 'center 55%' }}>
              <Img
                src={staticFile('assets/v2_jimeng/s10_station_hall_bg.png')}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </AbsoluteFill>
          </Sequence>
        )}
        {showRedGuides && props.显示朱红透视框 && (
          <Sequence name="S10_V1_朱红枢纽门户透视线" layout="none">
            <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, opacity: guideRevealV1 * 0.65, pointerEvents: 'none' }}>
              <circle cx={960} cy={590} r={interpolate(guideRevealV1, [0, 1], [180, 96])} fill="none" stroke={COLORS.accentRed} strokeWidth={2} strokeDasharray="6 8" />
              <line x1={0} y1={140} x2={960} y2={590} stroke={COLORS.accentRed} strokeWidth={1.2} opacity={0.45} />
              <line x1={1920} y1={140} x2={960} y2={590} stroke={COLORS.accentRed} strokeWidth={1.2} opacity={0.45} />
            </svg>
          </Sequence>
        )}
        {showTravelers && (
          <Sequence name="S10_V1_前景汇聚旅客剪影" layout="none">
            <AbsoluteFill style={{ pointerEvents: 'none' }}>
              {V1_TRAVELERS.map((tr, i) => {
                const startF = props.旅客入画帧 + tr.delay;
                const sp = staggerSpring(frame, fps, startF, SPRING_EDITORIAL);
                if (sp <= 0.002) return null;
                const enterOffsetX = tr.side === 'left' ? -240 : 240;
                const walkProg = interpolate(frame, [startF, durationInFrames], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
                const x = tr.targetX + interpolate(sp, [0, 1], [enterOffsetX, 0]) + tr.driftX * walkProg;
                return (
                  <Img
                    key={i}
                    src={staticFile(tr.src)}
                    style={{
                      position: 'absolute',
                      left: x,
                      bottom: tr.bottom,
                      height: tr.height,
                      width: 'auto',
                      opacity: interpolate(sp, [0, 0.35, 1], [0, 0.7, tr.opacity]),
                      filter: 'grayscale(100%) contrast(1.12) sepia(0.12) drop-shadow(0 16px 24px rgba(28,27,26,0.24))',
                      transformOrigin: 'bottom center',
                    }}
                  />
                );
              })}
            </AbsoluteFill>
          </Sequence>
        )}
        {stationSignLayer}
      </AbsoluteFill>
    );

    if (isTransparentExport) {
      return <AbsoluteFill style={{ backgroundColor: 'transparent' }}>{v1Content}</AbsoluteFill>;
    }
    return (
      <EditorialPaper variant="light" showGrid={false} textureOpacity={0.22} pushScaleEnd={1.0}>
        {v1Content}
      </EditorialPaper>
    );
  }

  // ==================== V2 兼容方案 ====================
  if (props.呈现模式 === 'V2_中央灭点纵深人流') {
    const vpX = 960;
    const vpY = props.灭点Y坐标;
    const vpYPct = ((vpY / 1080) * 100).toFixed(2);
    const bgScale = interpolate(p, [0, 1], [1.01, 1.01 + props.站厅推镜幅度]);

    const v2Content = (
      <AbsoluteFill style={{ overflow: 'hidden' }}>
        {showStationBg && (
          <Sequence name="S10_V2_高铁站内景底图" layout="none">
            <AbsoluteFill style={{ transform: `scale(${bgScale})`, transformOrigin: `50% ${vpYPct}%` }}>
              <Img src={staticFile('assets/v2_jimeng/s10_v2/s10_v2_station_bg.png')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </AbsoluteFill>
          </Sequence>
        )}
        {showTravelers && (
          <Sequence name="S10_V2_旅客" layout="none">
            <AbsoluteFill style={{ pointerEvents: 'none' }}>
              {V2_TRAVELERS.map((tr) => {
                const startF = props.旅客入画帧 + tr.delay;
                const elapsed = frame - startF;
                if (elapsed < 0) return null;
                const t = clamp01(elapsed / (tr.travelDuration / props.汇聚纵深速度));
                const z = 1 + (tr.zFar - 1) * t;
                const scale = 1 / z;
                const u = clamp01((1 - scale) / (1 - 1 / tr.zFar));
                const footX = tr.startX + (vpX + tr.vpOffsetX - tr.startX) * u;
                const footY = tr.startFootY + (vpY + tr.vpOffsetY - tr.startFootY) * u;
                return (
                  <Img
                    key={tr.id}
                    src={staticFile(tr.src)}
                    style={{
                      position: 'absolute',
                      left: footX,
                      top: footY,
                      height: tr.baseHeight * scale,
                      width: 'auto',
                      transform: 'translate(-50%, -100%)',
                      zIndex: Math.round(scale * 1000),
                    }}
                  />
                );
              })}
            </AbsoluteFill>
          </Sequence>
        )}
        {stationSignLayer}
      </AbsoluteFill>
    );

    if (isTransparentExport) {
      return <AbsoluteFill style={{ backgroundColor: 'transparent' }}>{v2Content}</AbsoluteFill>;
    }
    return (
      <EditorialPaper variant="light" showGrid={false} textureOpacity={0.22} pushScaleEnd={1.0}>
        {v2Content}
      </EditorialPaper>
    );
  }

  // ==================== V3 真实眼平线 3D 透视纵深人流方案（默认） ====================
  const vpX = 960;
  const eyeY = props.灭点Y坐标; // 默认 560，严格对齐 V2 带人参考图的人眼地平线
  const vpYPct = ((eyeY / 1080) * 100).toFixed(2);

  // 背景与整场人流共用轻微向灭点缓推（保持人与地面的透视锚定完全一致！）
  const cameraScale = interpolate(p, [0, 1], [1.0, 1.0 + props.站厅推镜幅度]);
  const guideReveal = easeReveal(frame, 6, 28, EASE_CINEMATIC);

  // S09 同款横向动态模糊（远、中、近全层人物统一应用，不再只有远处模糊）
  const farBlurX = Number((props.远景人群模糊度 * 1.0).toFixed(2));
  const farBlurY = Number((props.远景人群模糊度 * 0.16).toFixed(2));
  const walkerBlurX = Number((props.远景人群模糊度 * 0.95).toFixed(2));
  const walkerBlurY = Number((props.远景人群模糊度 * 0.14).toFixed(2));
  const farDriftA = interpolate(p, [0, 1], [-props.远景人群流速 * 0.5, props.远景人群流速 * 0.5]);
  const farDriftB = interpolate(p, [0, 1], [props.远景人群流速 * 0.45, -props.远景人群流速 * 0.45]);

  const farOffsetA = FOCAL / 46;
  const farOffsetB = FOCAL / Z_FAR_DOOR;
  const farStripHeightA = farOffsetA * V3_PERSON_HEIGHT_RATIO / (0.9354 - 0.1079);
  const farStripHeightB = farOffsetB * V3_PERSON_HEIGHT_RATIO / (0.9577 - 0.0974);

  // 13 组旅客按 8 → 10 → 9 → 13 → 10 → 9 组起伏，远景条带持续流动。
  const crowdChangeStart = props.旅客入画帧;
  const crowdChangeSpan = Math.max(1, durationInFrames - 1 - crowdChangeStart);
  const crowdFadeFrames = Math.min(21, crowdChangeSpan * 0.145);
  const crowdFadeKeyframes = [0, 0.205, 0.41, 0.615, 0.82].flatMap((position) => {
    const start = crowdChangeStart + crowdChangeSpan * position;
    return [start, start + crowdFadeFrames];
  });

  const v3Content = (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      {/* SVG 横向动态模糊滤镜（复刻 S09 城市的运动模糊感，覆盖远中近全层人流） */}
      <svg width={0} height={0} style={{ position: 'absolute', pointerEvents: 'none' }} aria-hidden="true">
        <defs>
          <filter
            id="s10-v3-far-crowd-blur"
            x="-15%"
            y="-15%"
            width="130%"
            height="130%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur stdDeviation={`${farBlurX} ${farBlurY}`} edgeMode="none" />
          </filter>
          <filter
            id="s10-v3-walker-blur"
            x="-20%"
            y="-12%"
            width="140%"
            height="124%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur stdDeviation={`${walkerBlurX} ${walkerBlurY}`} edgeMode="none" />
          </filter>
        </defs>
      </svg>

      {/* 统一相机推镜容器：底图 + 远景人流 + 近中景旅客共同随镜头缓推，杜绝滑步穿帮 */}
      <AbsoluteFill
        style={{
          transform: `scale(${cameraScale})`,
          transformOrigin: `50% ${vpYPct}%`,
        }}
      >
        {/* Layer 1: 低视角无人高铁站内景底图（参考图同款暖米黄泛黄做旧调色，人物层保持原色不动） */}
        {showStationBg && (
          <Sequence name="S10_V3_低视角无人高铁站底图" layout="none">
            <AbsoluteFill>
              <Img
                src={staticFile('assets/v2_jimeng/s10_v3/s10_v3_station_bg_empty_s16tone.png')}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                }}
              />
            </AbsoluteFill>
          </Sequence>
        )}

        {/* Layer 2: 远景 GPT 自然彩色人流条带（无黑色剪影，严格贴齐远景玻璃门地面线，带 S09 轻度动态模糊） */}
        {showFarCrowd && (
          <Sequence name="S10_V3_远景GPT自然模糊人流" layout="none">
            <AbsoluteFill style={{ pointerEvents: 'none' }}>
              {/* 远景深层条带（以可见轮廓对齐远处地面） */}
              <div
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: eyeY + farOffsetA + (1 - 0.9354) * farStripHeightA,
                  width: 960,
                  height: farStripHeightA,
                  transform: `translate3d(calc(-50% + ${farDriftA}px), -100%, 0)`,
                  opacity: 0.92,
                  filter: farBlurX > 0.2 ? 'url(#s10-v3-far-crowd-blur)' : 'none',
                  WebkitMaskImage:
                    'linear-gradient(90deg, transparent 0%, black 12%, black 88%, transparent 100%)',
                  maskImage:
                    'linear-gradient(90deg, transparent 0%, black 12%, black 88%, transparent 100%)',
                }}
              >
                <Img
                  src={staticFile('assets/v2_gpt_stickers/s10_v3/gpt_back_crowd_strip_02.png')}
                  style={{ width: '100%', height: '100%', objectFit: 'contain', objectPosition: 'center bottom' }}
                />
              </div>

              {/* 玻璃门附近的条带（略靠前，反向缓慢交错流动） */}
              <div
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: eyeY + farOffsetB + (1 - 0.9577) * farStripHeightB,
                  width: 1180,
                  height: farStripHeightB,
                  transform: `translate3d(calc(-50% + ${farDriftB}px), -100%, 0)`,
                  opacity: 0.88,
                  filter: farBlurX > 0.2 ? 'url(#s10-v3-far-crowd-blur)' : 'none',
                  WebkitMaskImage:
                    'linear-gradient(90deg, transparent 0%, black 14%, black 86%, transparent 100%)',
                  maskImage:
                    'linear-gradient(90deg, transparent 0%, black 14%, black 86%, transparent 100%)',
                }}
              >
                <Img
                  src={staticFile('assets/v2_gpt_stickers/s10_v3/gpt_back_crowd_strip_01.png')}
                  style={{ width: '100%', height: '100%', objectFit: 'contain', objectPosition: 'center bottom' }}
                />
              </div>
            </AbsoluteFill>
          </Sequence>
        )}

        {/* Layer 3: 可选朱红中央灭点透视引导线（默认关闭） */}
        {showRedGuides && props.显示朱红透视框 && (
          <Sequence name="S10_V3_中央灭点透视引导线" layout="none">
            <svg
              width={1920}
              height={1080}
              viewBox="0 0 1920 1080"
              style={{ position: 'absolute', inset: 0, opacity: guideReveal * 0.5, pointerEvents: 'none' }}
            >
              <circle cx={vpX} cy={eyeY} r={68} fill="none" stroke={COLORS.accentRed} strokeWidth={1.6} strokeDasharray="6 8" />
              <line x1={0} y1={140} x2={vpX} y2={eyeY} stroke={COLORS.accentRed} strokeWidth={1.1} opacity={0.35} />
              <line x1={1920} y1={140} x2={vpX} y2={eyeY} stroke={COLORS.accentRed} strokeWidth={1.1} opacity={0.35} />
              <line x1={0} y1={1020} x2={vpX} y2={eyeY} stroke={COLORS.accentRed} strokeWidth={1.2} opacity={0.42} />
              <line x1={1920} y1={1020} x2={vpX} y2={eyeY} stroke={COLORS.accentRed} strokeWidth={1.2} opacity={0.42} />
            </svg>
          </Sequence>
        )}

        {/* Layer 4: 13 组真实眼平线比例背影旅客 */}
        {showTravelers && (
          <Sequence name="S10_V3_真实比例背影旅客纵深人流" layout="none">
            <AbsoluteFill style={{ pointerEvents: 'none' }}>
              {V3_WORLD_WALKERS.map((w, index) => {
                const visibility = w.visibility;
                const opacity = visibility
                  ? interpolate(
                      frame - (index % 3) * crowdFadeFrames * 0.08,
                      crowdFadeKeyframes,
                      visibility.slice(1).flatMap((target, stage) => [visibility[stage], target]),
                      {
                        extrapolateLeft: 'clamp',
                        extrapolateRight: 'clamp',
                        easing: Easing.inOut(Easing.sin),
                      },
                    )
                  : 1;

                const { 脚点X, 景深Y: floorOffset } =
                  props.旅客位置?.[w.positionKey] ?? DEFAULT_S10_PROPS.旅客位置[w.positionKey];

                // 用同一深度计算脚点和可见身高，补偿各 PNG 上下透明留边。
                const footY = eyeY + floorOffset;
                const visibleHeight = floorOffset * V3_PERSON_HEIGHT_RATIO;
                const [silhouetteTop, silhouetteBottom] = w.silhouetteY;
                const imageHeight = visibleHeight / (silhouetteBottom - silhouetteTop);
                const bottomPadding = imageHeight * (1 - silhouetteBottom);

                // 在固定站位附近仅做极轻微水平微漂移（配合 S09 同款横向动态模糊营造流动感）
                const footX = 脚点X + (index % 2 === 0 ? 1 : -1) * (p - 0.5) * 8;

                const reflectionScale = 0.42;
                const shadowWidth = visibleHeight * (w.shadowRatio ?? 0.44);
                const shadowHeight = Math.max(4, visibleHeight * 0.048);
                // 越靠近镜头，图层越靠前。
                const zIndex = Math.round(floorOffset * 10000 / FOCAL);

                return (
                  <React.Fragment key={w.id}>
                    {/* 抛光石材地面柔和人物倒影 */}
                    <Img
                      src={staticFile(w.src)}
                      style={{
                        position: 'absolute',
                        left: footX,
                        top: footY - 2 - bottomPadding * reflectionScale,
                        height: imageHeight,
                        width: 'auto',
                        transform: `translate(-50%, -100%) scaleY(-${reflectionScale})`,
                        transformOrigin: 'center bottom',
                        opacity: opacity * 0.14,
                        filter: 'blur(3.5px)',
                        WebkitMaskImage: 'linear-gradient(180deg, transparent 15%, rgba(0,0,0,0.8) 90%)',
                        maskImage: 'linear-gradient(180deg, transparent 15%, rgba(0,0,0,0.8) 90%)',
                        zIndex: zIndex - 2,
                      }}
                    />
                    {/* 脚底地面接触阴影 */}
                    <div
                      style={{
                        position: 'absolute',
                        left: footX,
                        top: footY - shadowHeight * 0.3,
                        width: shadowWidth,
                        height: shadowHeight,
                        transform: 'translate(-50%, -50%)',
                        borderRadius: '50%',
                        background:
                          'radial-gradient(ellipse at center, rgba(28,27,26,0.28) 0%, rgba(28,27,26,0.08) 55%, rgba(28,27,26,0) 100%)',
                        opacity: opacity * 0.85,
                        zIndex: zIndex - 1,
                      }}
                    />
                    {/* 背影旅客实体（与倒影、阴影同步显隐） */}
                    <Img
                      src={staticFile(w.src)}
                      style={{
                        position: 'absolute',
                        left: footX,
                        top: footY + bottomPadding,
                        height: imageHeight,
                        width: 'auto',
                        transform: 'translate(-50%, -100%)',
                        transformOrigin: 'center bottom',
                        opacity,
                        filter: walkerBlurX > 0.2 ? 'url(#s10-v3-walker-blur)' : 'none',
                        zIndex,
                      }}
                    />
                  </React.Fragment>
                );
              })}
            </AbsoluteFill>
          </Sequence>
        )}
      </AbsoluteFill>
      {stationSignLayer}
    </AbsoluteFill>
  );

  if (isTransparentExport) {
    return <AbsoluteFill style={{ backgroundColor: 'transparent' }}>{v3Content}</AbsoluteFill>;
  }

  return (
    <EditorialPaper variant="light" showGrid={false} textureOpacity={0.22} pushScaleEnd={1.0}>
      {v3Content}
    </EditorialPaper>
  );
};
