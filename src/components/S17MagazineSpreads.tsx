import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { COLORS, EditorialPaper, FONTS } from './EditorialPrimitives';
import { EASE_CINEMATIC, easeReveal } from '../utils/motion';
import { DEFAULT_S17_PROPS, S17Props } from '../schemas/s17Schema';
import { useSceneDuration } from '../utils/sceneDuration';

// 与 S18AllSpaceStage 完全一致的隧道素材与几何常量，保证 S17 尾帧 → S18 首帧像素级无缝衔接
const S18_TILE_IMAGES = Array.from({ length: 12 }, (_, i) => {
  const idx = String(i + 1).padStart(2, '0');
  return `assets/v2_jimeng/s18_tunnel_v2/s18_v2_${idx}.jpg`;
});
const pickS18TileIndex = (ring: number, col: number): number => {
  return (ring * 5 + col * 7 + (ring % 2) * 3) % S18_TILE_IMAGES.length;
};
const CYL_RINGS = 11;
const CYL_COLS = 10;
const CYL_SPACING = 385;
const CYL_TOTAL_DEPTH = CYL_RINGS * CYL_SPACING;
const CYL_RADIUS = 665;
const CYL_CARD_W = 412;
const CYL_CARD_H = 355;

// 前几页回流汇聚的 4 张 S17 地标图（从上下四角卷入 3D 隧道入口）
const GATHER_ECHO_PHOTOS = [
  { img: 'assets/photos/s17_1.jpg', startX: -760, startY: -560, endX: -280, endY: -220, rotX: -54, rotY: 28, rotZ: -18, delay: 0.04 },
  { img: 'assets/photos/s17_2_ziyu.jpg', startX: 760, startY: -540, endX: 280, endY: -210, rotX: -54, rotY: -28, rotZ: 18, delay: 0.08 },
  { img: 'assets/photos/s17_3_haoxiangni.jpg', startX: -740, startY: 540, endX: -270, endY: 200, rotX: 54, rotY: 28, rotZ: 16, delay: 0.06 },
  { img: 'assets/photos/s17_4_gaofan_poster.jpg', startX: 740, startY: 560, endX: 270, endY: 210, rotX: 54, rotY: -28, rotZ: -16, delay: 0.1 },
] as const;

interface PhotoRect {
  left: number;
  top: number;
  width: number;
  height: number;
  rotate: number;
}

interface TitleRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface SpreadSpec {
  pageNum: string;
  issueTag: string;
  leadCopy: string;
  punchCopy: string;
  img: string;
  video?: string;
  photo: PhotoRect;
  titleBox: TitleRect;
}

const SPREADS: SpreadSpec[] = [
  {
    pageNum: '01 / 04',
    issueTag: 'SCALE · BEYOND IMAGINATION',
    leadCopy: '超乎想象、',
    punchCopy: '巨大！',
    img: 'assets/photos/s17_1.jpg',
    photo: { left: 64, top: 84, width: 1140, height: 842, rotate: -0.4 },
    titleBox: { left: 1252, top: 312, width: 612, height: 320 },
  },
  {
    pageNum: '02 / 04',
    issueTag: 'VISUAL · IMPACT & PRESENCE',
    leadCopy: '超级震撼、',
    punchCopy: '绝了！',
    img: 'assets/photos/s17_2_ziyu.jpg',
    photo: { left: 716, top: 82, width: 1140, height: 846, rotate: 0.4 },
    titleBox: { left: 64, top: 312, width: 604, height: 320 },
  },
  {
    pageNum: '03 / 04',
    issueTag: 'CREATIVE · ICONIC MOMENT',
    leadCopy: '超具新意、',
    punchCopy: '出圈！',
    img: 'assets/photos/s17_3_haoxiangni.jpg',
    photo: { left: 64, top: 96, width: 1140, height: 818, rotate: -0.4 },
    titleBox: { left: 1252, top: 312, width: 612, height: 320 },
  },
  {
    pageNum: '04 / 04',
    issueTag: 'MEMORABLE · UNMISTAKABLE AURA',
    leadCopy: '超强气场、',
    punchCopy: '种草！',
    img: 'assets/photos/s17_4_gaofan_poster.jpg',
    video: 'assets/videos/s17_4_gaofan_3d.mp4',
    photo: { left: 0, top: 0, width: 1920, height: 1080, rotate: 0 },
    titleBox: { left: 64, top: 312, width: 604, height: 320 },
  },
];

const getSpreadEnterFrame = (idx: number, props: S17Props): number => {
  if (idx === 0) return 2;
  if (idx === 1) return props.第2页切换帧 - 2;
  if (idx === 2) return props.第3页切换帧 - 2;
  return props.第4页切换帧 - 2;
};

/**
 * 计算单页朱红大字的砸落冲击、高频阻尼震颤与红色字形扩散波参数
 */
const computeRedShock = (frame: number, pageEnterF: number) => {
  const impactF = pageEnterF + 6;
  const dt = frame - impactF;

  const punchOpacity = interpolate(dt, [0, 2.5], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const slamScale =
    dt <= 0
      ? 2.15
      : interpolate(dt, [0, 3.5, 6.5, 10, 14], [2.15, 0.92, 1.06, 0.99, 1.0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

  const t = Math.max(0, dt - 2.5);
  const tremorEnv = dt >= 2.5 && dt <= 18 ? Math.exp(-t * 0.27) * (1 - t / 15.5) : 0;
  const shakeX = Math.sin(t * 2.85) * 15 * tremorEnv;
  const shakeY = Math.cos(t * 3.6) * 9.5 * tremorEnv;
  const shakeRot = Math.sin(t * 3.1) * 2.4 * tremorEnv;

  const waveT = easeReveal(frame, impactF + 2, 15, EASE_CINEMATIC);
  const waveScale = interpolate(waveT, [0, 1], [0.98, 1.38]);
  const waveOpacity =
    dt < 2
      ? 0
      : interpolate(dt, [2, 4, 17], [0, 0.56, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
  const ghostOpacity = 0.46 * tremorEnv;

  const joltEnv = dt >= 2.5 && dt <= 14 ? Math.exp(-t * 0.34) * (1 - t / 11.5) : 0;
  const pageJoltX = Math.sin(t * 2.85) * 6 * joltEnv;
  const pageJoltY = Math.cos(t * 3.6) * 4.5 * joltEnv;
  const barPulseY = 1 + 0.34 * joltEnv;

  return {
    punchOpacity,
    slamScale,
    tremorEnv,
    shakeX,
    shakeY,
    shakeRot,
    waveScale,
    waveOpacity,
    ghostOpacity,
    pageJoltX,
    pageJoltY,
    barPulseY,
  };
};

/**
 * S17（85.56s–94.52s，224 帧 @ 25fps）：杂志四联页大版幅地标摄影展
 * - 每页 1 张单张大版幅地标照片，采用左图右文 / 左文右图交替杂志排版
 * - 四页文案一句配音对应一页：超乎想象、巨大！ / 超级震撼、绝了！ / 超具新意、出圈！ / 超强气场、种草！
 * - 翻页丝滑横向推进，严守底部 140px 字幕安全区
 */
export const S17MagazineSpreads: React.FC<Partial<S17Props>> = (rawProps) => {
  const props: S17Props = { ...DEFAULT_S17_PROPS, ...rawProps };
  const frame = useCurrentFrame();
  const sceneDuration = useSceneDuration();

  const layer = props.导出图层;
  const isTransparentExport = layer !== 'all' && layer !== 'paper_bg';
  const showPhotos = layer === 'all' || layer === 'magazine_photos';
  const showChrome = layer === 'all' || layer === 'magazine_chrome';

  // Smooth horizontal 4-spread camera glide
  const p1to2 = easeReveal(frame, props.第2页切换帧 - 8, 16, EASE_CINEMATIC);
  const p2to3 = easeReveal(frame, props.第3页切换帧 - 8, 16, EASE_CINEMATIC);
  const p3to4 = easeReveal(frame, props.第4页切换帧 - 8, 16, EASE_CINEMATIC);
  const trackX = -(p1to2 + p2to3 + p3to4) * 1920;

  const activeIdx =
    frame < props.第2页切换帧
      ? 0
      : frame < props.第3页切换帧
      ? 1
      : frame < props.第4页切换帧
      ? 2
      : 3;
  const activeSpread = SPREADS[activeIdx];

  // 结尾 24 帧：S17 图片向中心 3D 汇聚，无缝成形为下一镜 S18 的 3D 纵深照片隧道
  const gatherStart = Math.max(props.第4页切换帧 + 36, sceneDuration - 24);
  const rawT = interpolate(frame, [gatherStart, sceneDuration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const isGathering = rawT > 0;

  // 杂志文案与折痕在汇聚初段柔退，把舞台交给图片汇聚
  const chromeFade = interpolate(rawT, [0.08, 0.42], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const chromeScale = interpolate(rawT, [0, 0.32], [1, 0.94], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // 第 4 页主角画面的 3D 收敛进度（使用缓入缓出曲线避免首帧突跳）
  const heroConverge = Easing.inOut(Easing.cubic)(
    interpolate(rawT, [0, 0.86], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
  const heroFadeOut = interpolate(rawT, [0.56, 0.86], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // 3D 圆柱隧道汇聚成形进度（rawT = 1.0 对应 S18 frame = 0 的精确状态）
  const convergeT = interpolate(rawT, [0.08, 1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const radiusEase = 1 - Math.pow(1 - convergeT, 3);
  const gatherRadius = interpolate(radiusEase, [0, 1], [CYL_RADIUS + 1020, CYL_RADIUS]);
  const gatherZOffset = interpolate(convergeT, [0, 1], [-960, 0]);
  const gatherExtraRoll = interpolate(radiusEase, [0, 1], [-30, 0]);
  const gatherCameraRoll = interpolate(radiusEase, [0, 1], [-14, -5]);
  const tunnelOpacity = interpolate(rawT, [0.1, 0.52], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const s18BgOpacity = interpolate(rawT, [0.18, 0.72], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const s18HazeOpacity = interpolate(rawT, [0.22, 0.78], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const cylinderCells = useMemo(() => {
    const arr: Array<{ ring: number; col: number; tileIdx: number }> = [];
    for (let r = 0; r < CYL_RINGS; r++) {
      for (let c = 0; c < CYL_COLS; c++) {
        arr.push({ ring: r, col: c, tileIdx: pickS18TileIndex(r, c) });
      }
    }
    return arr;
  }, []);

  const content = (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      {/* 底色平滑衔接 S18 的 #EFEAE0 */}
      {!isTransparentExport && isGathering && (
        <AbsoluteFill
          style={{
            backgroundColor: '#EFEAE0',
            opacity: s18BgOpacity,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* 汇聚成形中的 S18 同款 3D 圆柱照片隧道（在 rawT → 1 时精准对齐 S18 第 0 帧） */}
      {showPhotos && isGathering && tunnelOpacity > 0.005 && (
        <AbsoluteFill
          style={{
            perspective: '880px',
            perspectiveOrigin: '50% 46%',
            overflow: 'hidden',
            opacity: tunnelOpacity,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              transformStyle: 'preserve-3d',
              transform: `rotateZ(${gatherCameraRoll}deg)`,
            }}
          >
            {cylinderCells.map(({ ring, col, tileIdx }) => {
              const rawZ = ring * CYL_SPACING;
              const z = rawZ - (CYL_TOTAL_DEPTH - 680) + gatherZOffset;
              const ringRoll = (ring % 2) * 18 + gatherExtraRoll * (ring % 2 === 0 ? 1 : 0.72);
              const theta = (col / CYL_COLS) * 360 + ringRoll;

              const farFade = interpolate(z, [-3555, -2400], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              });
              const nearFade = interpolate(z, [360, 660], [1, 0], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              });
              const opacity = farFade * nearFade;
              if (opacity <= 0.01) return null;

              const brightness = interpolate(z, [-3200, -1400, 180], [0.98, 1.02, 1.04], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              });

              return (
                <div
                  key={`s17-gather-cyl-${ring}-${col}`}
                  style={{
                    position: 'absolute',
                    left: '50%',
                    top: '46%',
                    width: CYL_CARD_W,
                    height: CYL_CARD_H,
                    marginLeft: -CYL_CARD_W / 2,
                    marginTop: -CYL_CARD_H / 2,
                    transform: `translate3d(0, 0, ${z}px) rotateZ(${theta}deg) translateY(${-gatherRadius}px) rotateX(-90deg)`,
                    backfaceVisibility: 'visible',
                    opacity,
                    backgroundColor: '#F7F3EA',
                    border: '6px solid #FAF7F0',
                    boxSizing: 'border-box',
                    overflow: 'hidden',
                    boxShadow: '0 4px 18px rgba(40, 34, 26, 0.14)',
                  }}
                >
                  <Img
                    src={staticFile(S18_TILE_IMAGES[tileIdx])}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      filter: `sepia(${0.24 * 0.72}) saturate(0.92) contrast(1.04) brightness(${brightness})`,
                    }}
                  />
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      )}

      {/* 前两页 4 张 S17 地标图从四角回流卷入 3D 隧道入口 */}
      {showPhotos && isGathering && (
        <AbsoluteFill
          style={{
            perspective: '880px',
            perspectiveOrigin: '50% 46%',
            pointerEvents: 'none',
          }}
        >
          {GATHER_ECHO_PHOTOS.map((item, idx) => {
            const localT = interpolate(rawT, [item.delay, 0.82], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            if (localT <= 0.005 || localT >= 0.995) return null;
            const e = EASE_CINEMATIC(localT);
            const x = interpolate(e, [0, 1], [item.startX, item.endX]);
            const y = interpolate(e, [0, 1], [item.startY, item.endY]);
            const z = interpolate(e, [0, 1], [220, -640]);
            const scale = interpolate(e, [0, 1], [1.05, 0.44]);
            const rX = interpolate(e, [0, 1], [item.rotX * 0.25, item.rotX]);
            const rY = interpolate(e, [0, 1], [item.rotY * 0.25, item.rotY]);
            const rZ = interpolate(e, [0, 1], [item.rotZ * 0.4, item.rotZ]);
            const op =
              interpolate(localT, [0, 0.22], [0, 0.96], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              }) *
              interpolate(localT, [0.64, 1], [1, 0], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              });

            return (
              <div
                key={`echo-${idx}`}
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '46%',
                  width: 560,
                  height: 410,
                  marginLeft: -280,
                  marginTop: -205,
                  padding: 10,
                  backgroundColor: '#FAF6EE',
                  boxShadow: '0 18px 36px rgba(28, 27, 26, 0.16)',
                  boxSizing: 'border-box',
                  opacity: op,
                  transform: `translate3d(${x}px, ${y}px, ${z}px) rotateX(${rX}deg) rotateY(${rY}deg) rotateZ(${rZ}deg) scale(${scale})`,
                }}
              >
                <div style={{ width: '100%', height: '100%', overflow: 'hidden', backgroundColor: '#1C1B1A' }}>
                  <Img
                    src={staticFile(item.img)}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
              </div>
            );
          })}
        </AbsoluteFill>
      )}

      {/* Sliding 4-spread magazine photos */}
      {showPhotos && (
        <Sequence name="S17_杂志四联页4张地标大图" layout="none">
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: 1920 * SPREADS.length,
              height: 1080,
              display: 'flex',
              transform: `translate3d(${trackX}px, 0, 0)`,
            }}
          >
            {SPREADS.map((sp, idx) => {
              const startF =
                idx === 0
                  ? 0
                  : idx === 1
                  ? props.第2页切换帧 - 8
                  : idx === 2
                  ? props.第3页切换帧 - 8
                  : props.第4页切换帧 - 8;
              const endF =
                idx === 0
                  ? props.第2页切换帧
                  : idx === 1
                  ? props.第3页切换帧
                  : idx === 2
                  ? props.第4页切换帧
                  : sceneDuration;
              const kb = interpolate(frame, [startF, endF], [1.02, 1.02 + props.照片微推幅度], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              });

              const pageEnterF = getSpreadEnterFrame(idx, props);
              const shock = computeRedShock(frame, pageEnterF);
              const isFullVideo = Boolean(sp.video);
              const applyHeroGather = idx === SPREADS.length - 1 && isGathering;
              const photoTransform = applyHeroGather
                ? isFullVideo
                  ? `translate3d(0px, ${interpolate(heroConverge, [0, 1], [0, -36])}px, ${interpolate(heroConverge, [0, 1], [0, -780])}px) rotateZ(${interpolate(heroConverge, [0, 1], [0, -5])}deg) scale(${interpolate(heroConverge, [0, 1], [1, 0.38])})`
                  : `translate3d(${interpolate(heroConverge, [0, 1], [0, -180])}px, ${interpolate(heroConverge, [0, 1], [0, -30])}px, ${interpolate(heroConverge, [0, 1], [0, -520])}px) rotateY(${interpolate(heroConverge, [0, 1], [0, -48])}deg) rotateZ(${interpolate(heroConverge, [0, 1], [sp.photo.rotate, 10])}deg) scale(${interpolate(heroConverge, [0, 1], [1, 0.46])})`
                : isFullVideo
                ? 'none'
                : `translate3d(${shock.pageJoltX}px, ${shock.pageJoltY}px, 0) rotate(${sp.photo.rotate}deg)`;

              return (
                <div
                  key={sp.pageNum}
                  style={{
                    position: 'relative',
                    width: 1920,
                    height: 1080,
                    flexShrink: 0,
                    perspective: applyHeroGather ? '880px' : undefined,
                    perspectiveOrigin: applyHeroGather ? '50% 46%' : undefined,
                  }}
                >
                  {/* Single large editorial photo or borderless fullscreen video */}
                  <div
                    style={{
                      position: 'absolute',
                      left: sp.photo.left,
                      top: sp.photo.top,
                      width: sp.photo.width,
                      height: sp.photo.height,
                      padding: isFullVideo ? 0 : 13,
                      backgroundColor: isFullVideo ? 'transparent' : '#FAF6EE',
                      boxShadow: isFullVideo ? 'none' : '0 22px 42px rgba(28, 27, 26, 0.18)',
                      boxSizing: 'border-box',
                      transform: photoTransform,
                      opacity: applyHeroGather ? heroFadeOut : 1,
                    }}
                  >
                    <div style={{ width: '100%', height: '100%', overflow: 'hidden', backgroundColor: '#1C1B1A' }}>
                      {sp.video ? (
                        !(applyHeroGather && heroFadeOut <= 0.005) && (
                          <Sequence from={startF} layout="none">
                            <OffthreadVideo
                              src={staticFile(sp.video)}
                              startFrom={10}
                              muted
                              style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover',
                              }}
                            />
                          </Sequence>
                        )
                      ) : (
                        <Img
                          src={staticFile(sp.img)}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            transform: `scale(${kb})`,
                          }}
                        />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Sequence>
      )}

      {/* 中央暖白径向柔光晕（与 S18 隧道消失点柔光完全一致，承接「全时空吸睛传播」出场） */}
      {!isTransparentExport && isGathering && s18HazeOpacity > 0.005 && (
        <AbsoluteFill
          style={{
            pointerEvents: 'none',
            opacity: s18HazeOpacity,
            background:
              'radial-gradient(ellipse 42% 34% at 50% 46%, rgba(244, 240, 232, 0.96) 0%, rgba(244, 240, 232, 0.78) 44%, rgba(244, 240, 232, 0.16) 76%, rgba(244, 240, 232, 0.0) 100%)',
          }}
        />
      )}

      {/* Sliding 4-spread editorial typography */}
      {showChrome && chromeFade > 0.005 && (
        <Sequence name="S17_杂志四联页内页大标题" layout="none">
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: 1920 * SPREADS.length,
              height: 1080,
              display: 'flex',
              transform: `translate3d(${trackX}px, 0, 0)`,
              opacity: chromeFade,
              pointerEvents: 'none',
            }}
          >
            {SPREADS.map((sp, idx) => {
              if (sp.video) {
                return (
                  <div
                    key={`${sp.pageNum}-title`}
                    style={{
                      position: 'relative',
                      width: 1920,
                      height: 1080,
                      flexShrink: 0,
                    }}
                  />
                );
              }

              const pageEnterF = getSpreadEnterFrame(idx, props);
              const leadProgress = easeReveal(frame, pageEnterF, 13, EASE_CINEMATIC);
              const ruleProgress = easeReveal(frame, pageEnterF + 9, 15, EASE_CINEMATIC);
              const shock = computeRedShock(frame, pageEnterF);

              return (
                <div
                  key={`${sp.pageNum}-title`}
                  style={{
                    position: 'relative',
                    width: 1920,
                    height: 1080,
                    flexShrink: 0,
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      left: sp.titleBox.left,
                      top: sp.titleBox.top,
                      width: sp.titleBox.width,
                      height: sp.titleBox.height,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                    }}
                  >
                    {/* Lead line */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 16,
                        opacity: leadProgress,
                        transform: `translate3d(${shock.pageJoltX * 0.7}px, ${(1 - leadProgress) * 20 + shock.pageJoltY * 0.7}px, 0)`,
                      }}
                    >
                      <div
                        style={{
                          width: 13,
                          height: 60,
                          backgroundColor: COLORS.accentRed,
                          flexShrink: 0,
                          transform: `scaleY(${shock.barPulseY})`,
                          transformOrigin: 'center center',
                        }}
                      />
                      <span
                        style={{
                          fontFamily: FONTS.display,
                          fontSize: 80,
                          fontWeight: 400,
                          lineHeight: 1.08,
                          letterSpacing: '0.05em',
                          whiteSpace: 'nowrap',
                          color: COLORS.ink,
                        }}
                      >
                        {sp.leadCopy}
                      </span>
                    </div>

                    {/* Punchline + crimson shock layers + editorial extending hairline */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 16,
                        marginTop: 12,
                        paddingLeft: 20,
                      }}
                    >
                      <div
                        style={{
                          position: 'relative',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {/* Expanding crimson silhouette wave */}
                        {shock.waveOpacity > 0.01 && (
                          <span
                            style={{
                              position: 'absolute',
                              left: 0,
                              top: 0,
                              fontFamily: FONTS.display,
                              fontSize: 176,
                              fontWeight: 400,
                              lineHeight: 1.0,
                              letterSpacing: '0.04em',
                              whiteSpace: 'nowrap',
                              color: COLORS.accentRed,
                              opacity: shock.waveOpacity,
                              transform: `scale(${shock.waveScale})`,
                              transformOrigin: '45% 52%',
                              pointerEvents: 'none',
                              userSelect: 'none',
                            }}
                          >
                            {sp.punchCopy}
                          </span>
                        )}

                        {/* Counter-phase crimson tremor ghost */}
                        {shock.ghostOpacity > 0.01 && (
                          <span
                            style={{
                              position: 'absolute',
                              left: 0,
                              top: 0,
                              fontFamily: FONTS.display,
                              fontSize: 176,
                              fontWeight: 400,
                              lineHeight: 1.0,
                              letterSpacing: '0.04em',
                              whiteSpace: 'nowrap',
                              color: COLORS.accentRed,
                              opacity: shock.ghostOpacity,
                              transform: `translate3d(${-shock.shakeX * 1.45}px, ${-shock.shakeY * 1.25}px, 0) scale(${shock.slamScale * 1.03})`,
                              transformOrigin: '45% 52%',
                              pointerEvents: 'none',
                              userSelect: 'none',
                            }}
                          >
                            {sp.punchCopy}
                          </span>
                        )}

                        {/* Main crimson punch text */}
                        <span
                          style={{
                            position: 'relative',
                            fontFamily: FONTS.display,
                            fontSize: 176,
                            fontWeight: 400,
                            lineHeight: 1.0,
                            letterSpacing: '0.04em',
                            whiteSpace: 'nowrap',
                            color: COLORS.accentRed,
                            opacity: shock.punchOpacity,
                            transform: `translate3d(${shock.shakeX}px, ${shock.shakeY}px, 0) rotate(${shock.shakeRot}deg) scale(${shock.slamScale})`,
                            transformOrigin: '45% 52%',
                            textShadow:
                              shock.tremorEnv > 0.02
                                ? `0 ${Math.round(6 * shock.tremorEnv)}px ${Math.round(18 * shock.tremorEnv)}px rgba(200, 40, 37, ${(0.32 * shock.tremorEnv).toFixed(3)})`
                                : undefined,
                            display: 'inline-block',
                          }}
                        >
                          {sp.punchCopy}
                        </span>
                      </div>

                      <div
                        style={{
                          flex: 1,
                          minWidth: 32,
                          display: 'flex',
                          alignItems: 'center',
                          transform: 'translateY(4px)',
                          opacity: ruleProgress,
                        }}
                      >
                        <div
                          style={{
                            width: `${ruleProgress * 100}%`,
                            height: 2.5,
                            backgroundColor: 'rgba(28, 27, 26, 0.28)',
                          }}
                        />
                        <div
                          style={{
                            width: 9,
                            height: 9,
                            backgroundColor: COLORS.ink,
                            marginLeft: 6,
                            flexShrink: 0,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Sequence>
      )}

      {/* Magazine spine fold shadow + minimal editorial running header */}
      {showChrome && props.显示页码与折痕 && chromeFade * (1 - p3to4) > 0.005 && (
        <Sequence name="S17_杂志折痕与页码细线" layout="none">
          <AbsoluteFill
            style={{
              pointerEvents: 'none',
              opacity: chromeFade * (1 - p3to4),
              transform: `scale(${chromeScale})`,
            }}
          >
            {/* Subtle center spine fold shadow */}
            <div
              style={{
                position: 'absolute',
                left: 942,
                top: 0,
                width: 36,
                height: 1080,
                background:
                  'linear-gradient(90deg, rgba(28,27,26,0) 0%, rgba(28,27,26,0.09) 50%, rgba(28,27,26,0) 100%)',
              }}
            />

            {/* Top running folio */}
            <div
              style={{
                position: 'absolute',
                left: 68,
                right: 68,
                top: 42,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottom: '1.5px solid rgba(28, 27, 26, 0.22)',
                paddingBottom: 10,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 28, height: 4, backgroundColor: COLORS.accentRed }} />
                <span
                  style={{
                    fontFamily: FONTS.sans,
                    fontSize: 14,
                    fontWeight: 700,
                    letterSpacing: '0.18em',
                    color: COLORS.ink,
                  }}
                >
                  {activeSpread.issueTag}
                </span>
              </div>
              <span
                style={{
                  fontFamily: FONTS.sans,
                  fontSize: 15,
                  fontWeight: 800,
                  letterSpacing: '0.16em',
                  color: COLORS.accentRed,
                }}
              >
                {activeSpread.pageNum}
              </span>
            </div>
          </AbsoluteFill>
        </Sequence>
      )}
    </AbsoluteFill>
  );

  if (isTransparentExport) {
    return <AbsoluteFill style={{ backgroundColor: 'transparent' }}>{content}</AbsoluteFill>;
  }

  return (
    <EditorialPaper variant="light" showGrid={false} textureOpacity={0.34} pushScaleEnd={1.0}>
      {content}
    </EditorialPaper>
  );
};
