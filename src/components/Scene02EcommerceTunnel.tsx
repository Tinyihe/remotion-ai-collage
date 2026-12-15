import React from 'react';
import { useSharedPaperBackdrop } from '../v2/SharedPaperContext';
import {
  AbsoluteFill,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  COLORS,
  EdgeAnchoredAsset,
  EditorialPaper,
  FONTS,
  LiquidGlassPill,
} from './EditorialPrimitives';
import {
  EASE_CINEMATIC,
  EASE_WHIP,
  SPRING_EDITORIAL,
  SPRING_SNAPPY,
  easeReveal,
  staggerSpring,
} from '../utils/motion';
import { DEFAULT_SCENE02_PROPS, Scene02Props } from '../schemas/scene02Schema';

const EDITORIAL_PRINT_FILTER = 'sepia(0.14) saturate(0.76) contrast(1.06)';

/**
 * 24 个 100% 透明底不规则手工撕纸贴纸（8张 GPT 摄影半调撕纸 + 5张即梦手工撕纸 + 评论气泡贴纸）
 * 零矩形框、零空手机框！
 * 每个贴纸的 (mosaicX, mosaicY) 均按 scene03_tvhead.png（780x780, bottom:-44 -> 画布 y=344..1124）
 * 精确对齐到电视机头（y:-95..+50）、西装躯干（y:+100..+365）与左右摊开双臂（x:±170..±290, y:+150..+220）！
 */
interface FloatingItemDef {
  id: string;
  src: string;
  w: number;
  h: number;
  x0: number;
  y0: number;
  z0: number;
  rot: number;
  mosaicX: number;
  mosaicY: number;
  mosaicScale: number;
}

/**
 * 18 张疏朗排布的全屏透明底手工撕纸贴纸（比 v3 减少约 1/3，视觉通透不拥挤！）
 * 严格避免相似素材相邻，铺满 1920x1080 四角与纵深空间。
 */
const FLOATING_ITEMS: FloatingItemDef[] = [
  // ================= 外圈（四角 + 四边，画面通透饱满）=================
  {
    id: 'p-tl-host',
    src: 'assets/v2_gpt_stickers/sticker_01_live_host.png',
    w: 350,
    h: 320,
    x0: -760,
    y0: -360,
    z0: -160,
    rot: -7,
    mosaicX: -65,
    mosaicY: -45,
    mosaicScale: 0.48,
  },
  {
    id: 'p-tr-cart',
    src: 'assets/v2_gpt_stickers/sticker_04_cart_overflow.png',
    w: 340,
    h: 328,
    x0: 760,
    y0: -350,
    z0: -250,
    rot: 6,
    mosaicX: 80,
    mosaicY: 20,
    mosaicScale: 0.46,
  },
  {
    id: 'p-bl-laptop',
    src: 'assets/v2_gpt_stickers/sticker_03_laptop_shop.png',
    w: 370,
    h: 300,
    x0: -750,
    y0: 340,
    z0: -320,
    rot: -6,
    mosaicX: 0,
    mosaicY: -10,
    mosaicScale: 0.50,
  },
  {
    id: 'p-br-phone',
    src: 'assets/v2_gpt_stickers/sticker_02_phone_live.png',
    w: 315,
    h: 330,
    x0: 760,
    y0: 340,
    z0: -190,
    rot: 7,
    mosaicX: 65,
    mosaicY: -45,
    mosaicScale: 0.48,
  },
  {
    id: 'p-ml-parcels',
    src: 'assets/v2_gpt_stickers/sticker_05_parcel_mountain.png',
    w: 320,
    h: 334,
    x0: -820,
    y0: -10,
    z0: -480,
    rot: -5,
    mosaicX: 0,
    mosaicY: 120,
    mosaicScale: 0.54,
  },
  {
    id: 'p-mr-mega',
    src: 'assets/v2_gpt_stickers/sticker_07_megaphone_promo.png',
    w: 330,
    h: 310,
    x0: 820,
    y0: -15,
    z0: -560,
    rot: 8,
    mosaicX: 275,
    mosaicY: 165,
    mosaicScale: 0.46,
  },
  {
    id: 'p-tc-receipts',
    src: 'assets/v2_gpt_stickers/sticker_08_order_receipts.png',
    w: 320,
    h: 322,
    x0: -180,
    y0: -420,
    z0: -380,
    rot: 4,
    mosaicX: 85,
    mosaicY: 145,
    mosaicScale: 0.48,
  },
  {
    id: 'p-bc-rig',
    src: 'assets/v2_gpt_stickers/sticker_06_ringlight_rig.png',
    w: 275,
    h: 332,
    x0: 190,
    y0: 410,
    z0: -440,
    rot: -4,
    mosaicX: 5,
    mosaicY: -85,
    mosaicScale: 0.46,
  },

  // ================= 中景层（完全不重复的即梦精品撕纸 + 互动贴纸）=================
  {
    id: 'm-ul-jmparcels',
    src: 'assets/v2_jimeng/stickers_torn/sticker_05_parcel_mountain.png',
    w: 300,
    h: 314,
    x0: -390,
    y0: -210,
    z0: -680,
    rot: -4,
    mosaicX: 55,
    mosaicY: 235,
    mosaicScale: 0.52,
  },
  {
    id: 'm-ur-jmmega',
    src: 'assets/v2_jimeng/stickers_torn/sticker_07_megaphone_promo.png',
    w: 265,
    h: 342,
    x0: 410,
    y0: -200,
    z0: -780,
    rot: -9,
    mosaicX: -275,
    mosaicY: 165,
    mosaicScale: 0.44,
  },
  {
    id: 'm-ll-jmcart',
    src: 'assets/v2_jimeng/stickers_torn/sticker_04_cart_overflow.png',
    w: 305,
    h: 342,
    x0: -410,
    y0: 190,
    z0: -880,
    rot: 5,
    mosaicX: -55,
    mosaicY: 235,
    mosaicScale: 0.50,
  },
  {
    id: 'm-lr-jmlaptop',
    src: 'assets/v2_jimeng/stickers_torn/sticker_03_laptop_shop.png',
    w: 330,
    h: 272,
    x0: 420,
    y0: 185,
    z0: -980,
    rot: -5,
    mosaicX: -80,
    mosaicY: 20,
    mosaicScale: 0.46,
  },
  {
    id: 'm-tc-jmreceipts',
    src: 'assets/v2_jimeng/stickers_torn/sticker_08_order_receipts.png',
    w: 310,
    h: 280,
    x0: 270,
    y0: -370,
    z0: -1080,
    rot: 5,
    mosaicX: 0,
    mosaicY: 325,
    mosaicScale: 0.52,
  },
  {
    id: 'm-bc-likes',
    src: 'assets/v2/hand_likes.png',
    w: 265,
    h: 265,
    x0: -260,
    y0: 360,
    z0: -1180,
    rot: 8,
    mosaicX: 185,
    mosaicY: 215,
    mosaicScale: 0.48,
  },

  // ================= 远景轻点缀（4 张评论气泡，绝不挡主体）=================
  {
    id: 'c1',
    src: 'assets/v2/comment_1.png',
    w: 255,
    h: 98,
    x0: -560,
    y0: -290,
    z0: -740,
    rot: -4,
    mosaicX: -85,
    mosaicY: 80,
    mosaicScale: 0.48,
  },
  {
    id: 'c2',
    src: 'assets/v2/comment_2.png',
    w: 255,
    h: 98,
    x0: 580,
    y0: 250,
    z0: -920,
    rot: 4,
    mosaicX: 85,
    mosaicY: 80,
    mosaicScale: 0.48,
  },
  {
    id: 'c3',
    src: 'assets/v2/comment_3.png',
    w: 255,
    h: 98,
    x0: -540,
    y0: 280,
    z0: -1280,
    rot: -5,
    mosaicX: -85,
    mosaicY: 285,
    mosaicScale: 0.48,
  },
  {
    id: 'c4',
    src: 'assets/v2/comment_4.png',
    w: 255,
    h: 98,
    x0: 540,
    y0: -290,
    z0: -1380,
    rot: 5,
    mosaicX: 85,
    mosaicY: 285,
    mosaicScale: 0.48,
  },
];

/**
 * Scene 02（电商狂奔，直播爆发）+ Scene 03（电视机人）无缝转场合成组件
 * 支持双模式切换：
 *   - 「吸入电视机」（方案1）：万屏向中心漩涡吸入复古 CRT 电视机屏幕，随后镜头拉远现出西装电视机人
 *   - 「贴纸堆叠变身」（方案2）：悬浮贴纸聚拢拼贴堆叠成电视机人剪影，一拍干脆定格切出完整半调电视机人
 */
export const Scene02EcommerceTunnel: React.FC<Partial<Scene02Props>> = (rawProps) => {
  const props: Scene02Props = { ...DEFAULT_SCENE02_PROPS, ...rawProps };
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const {
    转场模式: transitionMode,
    导出图层: renderLayer,
    穿梭加速帧: accelFrame,
    转场聚拢帧: gatherFrame,
    电视机定格帧: tvRevealFrame,
    屏海穿梭速度: tunnelSpeed,
    贴纸描边宽: borderPx,
    电视机人X: tvOffsetX,
    电视机人Y: tvOffsetY,
    电视机人缩放: tvUserScale,
    显示成交环绕标签: showOrbitLabels,
  } = props;

  const sharedPaper = useSharedPaperBackdrop();
  const showPaperBg = (renderLayer === 'all' || renderLayer === 'paper_bg') && !sharedPaper;
  const showFloatingScreens = renderLayer === 'all' || renderLayer === 'floating_screens';
  const showTvHead = renderLayer === 'all' || renderLayer === 'tv_head';
  const showOrbitRings = renderLayer === 'all' || renderLayer === 'orbit_rings';

  // ================= 3D TUNNEL TRAVEL DISTANCE (f0 -> gatherFrame) =================
  // Smooth continuous flight, then surges forward on accelFrame ("电商狂奔"!)
  const baseTravel = frame * 15.5 * tunnelSpeed;
  const accelExtra =
    frame > accelFrame
      ? Math.pow(Math.min(frame - accelFrame, Math.max(1, gatherFrame - accelFrame + 10)), 1.55) *
        3.6 *
        tunnelSpeed
      : 0;
  const zTravel = baseTravel + accelExtra;

  // Transition progress [0..1] from gatherFrame ("直播爆发") -> tvRevealFrame ("品牌注意力...")
  const transDur = Math.max(8, tvRevealFrame - gatherFrame);
  const transProg = easeReveal(frame, gatherFrame, transDur, EASE_WHIP);

  // Post-suction shrink + body reveal (f92..f108): TV shrinks 2.18x -> 1.0x while suited body unveils underneath!
  const pullbackProg = easeReveal(frame, tvRevealFrame - 2, 16, EASE_CINEMATIC);
  const stampPop = staggerSpring(frame, fps, tvRevealFrame, SPRING_SNAPPY);

  // Plan 1 ("吸入电视机"):
  //   - Around 3s08f (f83), HUGE CRT TV head pops into DEAD CENTER (scale 1.75x on 980px base, y=+28), body completely hidden (clip 56.5%)!
  //   - All 18 torn-paper stickers spiral & suck into the center CRT screen (f68..f92).
  //   - After suction (f92..f108), TV shrinks 1.75x -> 1.0x AND simultaneously unveils the suited body & shrugging arms (clip 56.5% -> 0%)!
  const tvHeadPop = staggerSpring(frame, fps, gatherFrame + 6, SPRING_EDITORIAL);
  const tvScalePlan1 =
    interpolate(pullbackProg, [0, 1], [1.75, 1.0]) * interpolate(tvHeadPop, [0, 1], [0.78, 1.0]);
  const tvShiftYPlan1 = interpolate(pullbackProg, [0, 1], [28, 0]);
  const tvOpacityPlan1 = interpolate(
    frame,
    [gatherFrame + 4, gatherFrame + 12],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  // Hide suited body completely during suction (56.5% bottom clip = exact bottom of CRT bezel), unveil smoothly as TV shrinks!
  const bodyClipBottomPct = interpolate(pullbackProg, [0, 0.12, 1], [56.5, 56.5, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Plan 2 ("贴纸堆叠变身"): TV-head stamps cleanly out of the stacked collage silhouette right at tvRevealFrame!
  const tvScalePlan2 = interpolate(stampPop, [0, 1], [0.88, 1.0]);
  const tvOpacityPlan2 = interpolate(frame, [tvRevealFrame - 2, tvRevealFrame + 2], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const isSuction = transitionMode === '吸入电视机';
  const tvScale = (isSuction ? tvScalePlan1 : tvScalePlan2) * tvUserScale;
  const tvShiftY = (isSuction ? tvShiftYPlan1 : 0) + tvOffsetY;
  const tvOpacity = isSuction ? tvOpacityPlan1 : tvOpacityPlan2;

  // Luminous 「品牌」 label centered inside the CRT screen (appears cleanly as TV settles)
  const brandReveal = isSuction
    ? easeReveal(frame, tvRevealFrame - 2, 10, EASE_CINEMATIC)
    : easeReveal(frame, tvRevealFrame, 6, EASE_CINEMATIC);
  const brandGlow = 0.90 + Math.sin(frame * 0.22) * 0.10;
  const echoOpacity = interpolate(brandReveal, [0, 1], [0.42, 0.24], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Orbit rings ("成交 / 转化 / 销量") tighten around TV-head after body unveils
  const orbitStart = isSuction ? tvRevealFrame + 10 : tvRevealFrame + 4;
  const orbitOpacity = easeReveal(frame, orbitStart, 12, EASE_CINEMATIC);
  const ringRotate = interpolate(frame, [orbitStart, 156], [0, 28], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const tighten = interpolate(frame, [orbitStart, 148], [1.08, 0.88], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_CINEMATIC,
  });

  const pills = [
    { label: '成交', angleDeg: -144, delay: orbitStart + 4 },
    { label: '转化', angleDeg: -34, delay: orbitStart + 12 },
    { label: '销量', angleDeg: 6, delay: orbitStart + 20 },
  ];

  // Captured live-stream echo inside TV CRT screen (subtle calm print flicker, ZERO harsh flash)
  const echoIdx = Math.floor(Math.max(0, frame - gatherFrame) / 8) % 4;
  const echoSources = [
    'assets/v2_jimeng/ecom_live_studio_01.jpg',
    'assets/v2_jimeng/ecom_shopping_cart_02.jpg',
    'assets/v2_jimeng/ecom_phone_stream_03.jpg',
    'assets/v2_jimeng/ecom_warehouse_rush_04.jpg',
  ];

  const floatingEndFrame = isSuction ? tvRevealFrame + 2 : tvRevealFrame + 10;

  return (
    <>
      {/* ================= TRACK 01: 暖米白复古纸质底图 ================= */}
      {showPaperBg && (
        <Sequence
          name="01_暖米白底纸"
          from={0}
          style={{ backgroundColor: COLORS.paperIvory, overflow: 'hidden' }}
        >
          <EditorialPaper variant="light" showGrid gridOpacity={0.05} textureOpacity={0.30} />
        </Sequence>
      )}

      {/* ================= TRACK 02: 成交/转化/销量环绕紧箍轨道（透明底） ================= */}
      {showOrbitRings && showOrbitLabels && (
        <Sequence name="02_成交紧箍轨道" from={orbitStart} style={{ overflow: 'hidden', pointerEvents: 'none' }}>
          <svg
            width={1920}
            height={1080}
            viewBox="0 0 1920 1080"
            style={{ position: 'absolute', inset: 0, opacity: orbitOpacity, pointerEvents: 'none' }}
          >
            <g transform={`translate(${960 + tvOffsetX}, ${535 + tvOffsetY}) rotate(${ringRotate})`}>
              <circle
                cx={0}
                cy={0}
                r={475 * tighten}
                fill="none"
                stroke="rgba(28,27,26,0.22)"
                strokeWidth={2}
                strokeDasharray="12 11"
              />
              <circle
                cx={0}
                cy={0}
                r={365 * tighten}
                fill="none"
                stroke="rgba(28,27,26,0.15)"
                strokeWidth={1.6}
              />
              <path
                d={`M ${-365 * tighten} 0 A ${365 * tighten} ${365 * tighten} 0 0 1 ${
                  250 * tighten
                } ${-263 * tighten}`}
                fill="none"
                stroke={COLORS.accentRed}
                strokeWidth={4.5}
                strokeLinecap="round"
              />
              <circle cx={250 * tighten} cy={-263 * tighten} r={8} fill={COLORS.accentRed} />
            </g>
          </svg>

          {pills.map((p) => {
            const pIn = staggerSpring(frame, fps, p.delay, SPRING_EDITORIAL);
            const rad = ((p.angleDeg + ringRotate * 0.45) * Math.PI) / 180;
            const radius = 505 * tighten;
            const px = 960 + tvOffsetX + Math.cos(rad) * radius;
            const py = 535 + tvOffsetY + Math.sin(rad) * radius;
            return (
              <div
                key={p.label}
                style={{
                  position: 'absolute',
                  left: px,
                  top: py,
                  transform: `translate(-50%, -50%) scale(${interpolate(pIn, [0, 1], [0.7, 1])})`,
                  opacity: pIn,
                }}
              >
                <LiquidGlassPill
                  text={p.label}
                  theme="warm"
                  showDot={true}
                  size={46}
                  style={{
                    background:
                      'linear-gradient(135deg, rgba(214, 203, 187, 0.88) 0%, rgba(196, 184, 166, 0.82) 100%)',
                    border: '1.5px solid rgba(112, 102, 90, 0.34)',
                    color: '#3B3733',
                    boxShadow:
                      'inset 0 1px 0 rgba(255, 252, 246, 0.65), 0 10px 26px rgba(28, 27, 26, 0.10)',
                  }}
                />
              </div>
            );
          })}
        </Sequence>
      )}

      {/* ================= TRACK 03: 西装电视机人主体（透明底，支持吸入拉远 / 贴纸定格） ================= */}
      {showTvHead && (
        <Sequence
          name="03_电视机人主体"
          from={isSuction ? gatherFrame : tvRevealFrame - 2}
          style={{ overflow: 'hidden', pointerEvents: 'none' }}
        >
          <EdgeAnchoredAsset
            edge="bottom"
            style={{
              bottom: -118,
              display: 'flex',
              justifyContent: 'center',
              opacity: tvOpacity,
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                position: 'relative',
                width: 980,
                height: 980,
                transform: `translate3d(${tvOffsetX}px, ${tvShiftY}px, 0) scale(${tvScale})`,
                transformOrigin: '50% 30%',
                clipPath: isSuction ? `inset(0% 0% ${bodyClipBottomPct}% 0%)` : undefined,
              }}
            >
              <Img
                src={staticFile('assets/generated/scene03_tvhead.png')}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  objectPosition: 'bottom center',
                  filter: `${EDITORIAL_PRINT_FILTER} drop-shadow(0 -10px 28px rgba(28,27,26,0.16))`,
                }}
              />

              {/* Subtle captured livestream/e-commerce collage echo trapped inside the CRT screen */}
              <div
                style={{
                  position: 'absolute',
                  left: '36.13%',
                  top: '20.12%',
                  width: '25.20%',
                  height: '18.36%',
                  borderRadius: 16,
                  overflow: 'hidden',
                  mixBlendMode: 'multiply',
                  opacity: echoOpacity,
                }}
              >
                <Img
                  src={staticFile(echoSources[echoIdx])}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    filter: 'grayscale(100%) contrast(1.25)',
                  }}
                />
              </div>

              {/* Crisp luminous 「品牌」 badge dead-centered inside the CRT TV glass (exact center 48.73%, 29.30%) */}
              {brandReveal > 0.01 && (
                <div
                  style={{
                    position: 'absolute',
                    left: '36.13%',
                    top: '20.12%',
                    width: '25.20%',
                    height: '18.36%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    pointerEvents: 'none',
                    opacity: brandReveal * brandGlow,
                  }}
                >
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '10px 28px',
                      paddingLeft: 'calc(28px + 0.18em)',
                      borderRadius: 10,
                      background: '#FFFFFF',
                      border: '2.5px solid #1C1B1A',
                      boxShadow:
                        '0 0 0 3px rgba(255,255,255,0.92), 0 0 30px rgba(255,255,255,0.72), 0 8px 24px rgba(28,27,26,0.34)',
                      color: COLORS.ink,
                      fontFamily: FONTS.sans,
                      fontWeight: 900,
                      fontSize: 54,
                      lineHeight: 1,
                      letterSpacing: '0.18em',
                      transform: `scale(${interpolate(brandReveal, [0, 1], [0.86, 1])})`,
                    }}
                  >
                    品牌
                  </div>
                </div>
              )}
            </div>
          </EdgeAnchoredAsset>
        </Sequence>
      )}

      {/* ================= TRACK 04: 3D 悬浮电商直播屏海与纸质贴纸（透明底） ================= */}
      {showFloatingScreens && frame < floatingEndFrame && (
        <Sequence
          name="04_3D悬浮屏海与贴纸"
          from={0}
          durationInFrames={floatingEndFrame}
          style={{
            overflow: 'hidden',
            perspective: 1150,
            perspectiveOrigin: '50% 48%',
            pointerEvents: 'none',
          }}
        >
          <AbsoluteFill style={{ transformStyle: 'preserve-3d' }}>
            {FLOATING_ITEMS.map((item, idx) => {
              // Wrap Z smoothly through tunnel [-1500 .. +320] before gatherFrame so the tunnel stays endlessly dense
              const span = 1800;
              const rawZ = item.z0 + zTravel;
              const wrappedZ = (((rawZ + 1500) % span) + span) % span - 1500;

              // Depth-based atmospheric fade & gentle optical blur (crisp in mid-field, soft when far or rushing past lens)
              const tunnelOpacity = interpolate(wrappedZ, [-1480, -1100, 120, 310], [0, 0.96, 1, 0], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              });
              const depthBlur =
                wrappedZ < -950
                  ? interpolate(wrappedZ, [-1450, -950], [3.5, 0], { extrapolateLeft: 'clamp' })
                  : wrappedZ > 60
                  ? interpolate(wrappedZ, [60, 280], [0, 4.5], { extrapolateRight: 'clamp' })
                  : 0;

              // Subtle floating bob
              const bobY = Math.sin(frame * 0.08 + idx * 1.1) * 8;

              let curX = item.x0;
              let curY = item.y0 + bobY;
              let curZ = wrappedZ;
              let curScale = 1.0;
              let curRot = item.rot;
              let curOpacity = tunnelOpacity;

              if (frame >= gatherFrame) {
                if (isSuction) {
                  // === PLAN 1: Gravitational vortex sucking all screens directly into the center CRT TV screen! ===
                  const spiralAngle = transProg * Math.PI * 0.85 * (idx % 2 === 0 ? 1 : -1);
                  const shrink = interpolate(transProg, [0, 1], [1, 0.04]);
                  const rx = item.x0 * Math.cos(spiralAngle) - item.y0 * Math.sin(spiralAngle);
                  const ry = item.x0 * Math.sin(spiralAngle) + item.y0 * Math.cos(spiralAngle);
                  curX = rx * shrink + tvOffsetX;
                  curY = ry * shrink + tvOffsetY;
                  curZ = interpolate(transProg, [0, 1], [Math.min(wrappedZ, 40), -120]);
                  curScale = interpolate(transProg, [0, 0.78, 1], [1, 0.35, 0.05]);
                  curRot = item.rot + spiralAngle * 22;
                  curOpacity =
                    Math.max(tunnelOpacity, 0.75) *
                    interpolate(transProg, [0, 0.72, 1], [1, 0.9, 0]);
                } else {
                  // === PLAN 2: Stickers converge & stack into the exact TV-head silhouette, then peel off on reveal! ===
                  const peelProg = easeReveal(frame, tvRevealFrame, 9, EASE_WHIP);
                  curX = interpolate(transProg, [0, 1], [item.x0, item.mosaicX + tvOffsetX]);
                  curY = interpolate(transProg, [0, 1], [item.y0, item.mosaicY + tvOffsetY]);
                  curZ = interpolate(transProg, [0, 1], [Math.min(wrappedZ, 40), 0]);
                  curScale = interpolate(transProg, [0, 1], [1.0, item.mosaicScale]);
                  curRot = interpolate(transProg, [0, 1], [item.rot, item.rot * 0.35]);
                  // On reveal stamp, stickers smoothly dissolve/peel outward exposing the crisp halftone TV-head
                  if (peelProg > 0.01) {
                    curX += item.mosaicX * peelProg * 0.35;
                    curY += item.mosaicY * peelProg * 0.35;
                    curScale *= interpolate(peelProg, [0, 1], [1, 0.82]);
                  }
                  curOpacity =
                    Math.max(tunnelOpacity, 0.82) * interpolate(peelProg, [0, 0.6, 1], [1, 0.4, 0]);
                }
              }

              if (curOpacity < 0.02) return null;

              const leftPos = 960 + curX - item.w / 2;
              const topPos = 540 + curY - item.h / 2;

              return (
                <div
                  key={item.id}
                  style={{
                    position: 'absolute',
                    left: leftPos,
                    top: topPos,
                    width: item.w,
                    height: item.h,
                    opacity: curOpacity,
                    transform: `translate3d(0, 0, ${curZ}px) rotate(${curRot}deg) scale(${curScale})`,
                    filter: depthBlur > 0.2 ? `blur(${depthBlur.toFixed(1)}px)` : undefined,
                  }}
                >
                  <Img
                    src={staticFile(item.src)}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                      filter: `drop-shadow(0 ${Math.max(4, borderPx * 2)}px ${Math.max(
                        12,
                        borderPx * 4
                      )}px rgba(28,27,26,0.22))`,
                    }}
                  />
                </div>
              );
            })}
          </AbsoluteFill>
        </Sequence>
      )}
    </>
  );
};
