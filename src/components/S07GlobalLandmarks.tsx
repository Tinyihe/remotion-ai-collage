import React from 'react';
import {
  AbsoluteFill,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { useSceneDuration } from '../utils/sceneDuration';
import { evolvePath } from '@remotion/paths';
import { COLORS, EditorialPaper, FONTS } from './EditorialPrimitives';
import { EASE_CINEMATIC, SPRING_EDITORIAL, easeReveal, staggerSpring } from '../utils/motion';
import { DEFAULT_S07_PROPS, S07Props } from '../schemas/s07Schema';
import { useV2Scene } from '../v2/SharedPaperContext';

const DEAL_SPRING = { damping: 14, stiffness: 190, mass: 0.75 };

interface LandmarkCardMeta {
  key: 'card_1_times_square' | 'card_2_piccadilly' | 'card_3_shibuya' | 'card_4_sphere';
  propKey: '纽约时代广场' | '伦敦皮卡迪利' | '东京涩谷' | '拉斯维加斯球体';
  seqName: string;
  src: string;
  code: string;
  baseLeft: number;
  baseTop: number;
  width: number;
  height: number;
  enterFromX: number;
  enterFromY: number;
}

// Clean staggered 2x2 modern Apple-style bento gallery keeping bottom 140px safe zone clear (max bottom <= 924px)
export const LANDMARK_CARDS: LandmarkCardMeta[] = [
  {
    key: 'card_1_times_square',
    propKey: '纽约时代广场',
    seqName: 'S07_01_纽约时代广场',
    src: 'assets/photos/s07_times_square.jpg',
    code: '01 · NYC',
    baseLeft: 132,
    baseTop: 46,
    width: 744,
    height: 416,
    enterFromX: -120,
    enterFromY: -50,
  },
  {
    key: 'card_2_piccadilly',
    propKey: '伦敦皮卡迪利',
    seqName: 'S07_02_伦敦皮卡迪利广场',
    src: 'assets/photos/s07_piccadilly.jpg',
    code: '02 · LDN',
    baseLeft: 1012,
    baseTop: 58,
    width: 744,
    height: 416,
    enterFromX: 120,
    enterFromY: -45,
  },
  {
    key: 'card_3_shibuya',
    propKey: '东京涩谷',
    seqName: 'S07_03_东京涩谷十字路口',
    src: 'assets/photos/s07_shibuya.jpg',
    code: '03 · TYO',
    baseLeft: 168,
    baseTop: 496,
    width: 744,
    height: 416,
    enterFromX: -110,
    enterFromY: 70,
  },
  {
    key: 'card_4_sphere',
    propKey: '拉斯维加斯球体',
    seqName: 'S07_04_拉斯维加斯Sphere',
    src: 'assets/photos/s07_sphere.jpg',
    code: '04 · LAS',
    baseLeft: 1044,
    baseTop: 508,
    width: 744,
    height: 416,
    enterFromX: 110,
    enterFromY: 70,
  },
];

const THREAD_PATH = 'M 504 254 Q 876 165 1384 266 Q 960 445 540 704 Q 980 760 1416 716';

const APPLE_TRAFFIC_LIGHTS = ['#FF5F57', '#FEBC2E', '#28C840'] as const;

/**
 * S07（26.84s–32.64s，145 帧 @ 25fps）：全球知名地标依次展开 · 现代苹果风画廊窗口
 * - 纽约时代广场巨幕 → 伦敦皮卡迪利弧屏 → 东京涩谷十字路口 → 拉斯维加斯 MSG Sphere 依旁白精准依次展开
 * - 现代 Apple macOS / Keynote 磨砂白圆角窗口边框 + 同心圆角内嵌照片 + 顶栏地标标题，底部预留 140px 安全区
 */
export const S07GlobalLandmarks: React.FC<Partial<S07Props>> = (rawProps) => {
  const props: S07Props = {
    ...DEFAULT_S07_PROPS,
    ...rawProps,
    纽约时代广场: { ...DEFAULT_S07_PROPS.纽约时代广场, ...rawProps.纽约时代广场 },
    伦敦皮卡迪利: { ...DEFAULT_S07_PROPS.伦敦皮卡迪利, ...rawProps.伦敦皮卡迪利 },
    东京涩谷: { ...DEFAULT_S07_PROPS.东京涩谷, ...rawProps.东京涩谷 },
    拉斯维加斯球体: { ...DEFAULT_S07_PROPS.拉斯维加斯球体, ...rawProps.拉斯维加斯球体 },
  };

  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durationInFrames = useSceneDuration();
  const isV2 = useV2Scene();

  const layer = props.导出图层;
  const isTransparentExport = layer !== 'all' && layer !== 'paper_bg';
  const showPaperBg = layer === 'all' || layer === 'paper_bg';
  const showRedThread = layer === 'all' || layer === 'red_thread';

  const threadProg = easeReveal(frame, 10, 86, EASE_CINEMATIC);
  const threadDraw = evolvePath(threadProg, THREAD_PATH);

  const subtleDrift = interpolate(frame, [0, durationInFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const content = (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      {/* Faint editorial world-latitude coordinates on paper background */}
      {showPaperBg && (
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: 'absolute', inset: 0, opacity: 0.16, pointerEvents: 'none' }}
        >
          <ellipse cx={960} cy={490} rx={820} ry={380} fill="none" stroke={COLORS.ink} strokeWidth={1.2} strokeDasharray="6 10" />
          <ellipse cx={960} cy={490} rx={520} ry={380} fill="none" stroke={COLORS.ink} strokeWidth={1} strokeDasharray="4 10" />
          <line x1={120} y1={490} x2={1800} y2={490} stroke={COLORS.ink} strokeWidth={1} strokeDasharray="5 9" />
          <line x1={960} y1={70} x2={960} y2={910} stroke={COLORS.ink} strokeWidth={1} strokeDasharray="5 9" />
        </svg>
      )}

      {/* Vermilion red connecting thread between the 4 global landmarks */}
      {showRedThread && props.显示朱红连线 && (
        <Sequence name="S07_朱红坐标连线" layout="none">
          <svg
            width={1920}
            height={1080}
            viewBox="0 0 1920 1080"
            style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
          >
            <path
              d={THREAD_PATH}
              fill="none"
              stroke={COLORS.accentRed}
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeDasharray={threadDraw.strokeDasharray}
              strokeDashoffset={threadDraw.strokeDashoffset}
              opacity={0.55}
            />
            {[
              { cx: 504, cy: 254, f: props.纽约时代广场.出场帧 },
              { cx: 1384, cy: 266, f: props.伦敦皮卡迪利.出场帧 },
              { cx: 540, cy: 704, f: props.东京涩谷.出场帧 },
              { cx: 1416, cy: 716, f: props.拉斯维加斯球体.出场帧 },
            ].map((pt, idx) => {
              const pop = staggerSpring(frame, fps, pt.f + 4, SPRING_EDITORIAL);
              return (
                <g key={idx} opacity={pop}>
                  <circle cx={pt.cx} cy={pt.cy} r={14 * pop} fill="none" stroke={COLORS.accentRed} strokeWidth={1.8} opacity={0.45} />
                  <circle cx={pt.cx} cy={pt.cy} r={5 * pop} fill={COLORS.accentRed} />
                </g>
              );
            })}
          </svg>
        </Sequence>
      )}

      {/* 4 modern Apple-style macOS/Keynote gallery window cards */}
      {LANDMARK_CARDS.map((card, idx) => {
        const cfg = props[card.propKey];
        if (!cfg.显示) return null;
        if (layer !== 'all' && layer !== card.key) return null;

        const sp = isV2
          ? spring({ frame: Math.max(0, frame - cfg.出场帧), fps, config: DEAL_SPRING })
          : staggerSpring(frame, fps, cfg.出场帧, SPRING_EDITORIAL);
        if (isV2 ? frame < cfg.出场帧 : sp <= 0.002) return null;

        const fromX = idx % 2 === 0 ? -1050 : 1050;
        const fromY = idx < 2 ? -620 : 640;
        const rotFrom = idx % 2 === 0 ? -8 : 8;
        const tx = isV2
          ? interpolate(sp, [0, 1], [fromX, cfg.左右X])
          : interpolate(sp, [0, 1], [card.enterFromX, 0]) + cfg.左右X;
        const ty = isV2
          ? interpolate(sp, [0, 1], [fromY, cfg.上下Y])
          : interpolate(sp, [0, 1], [card.enterFromY, 0]) + cfg.上下Y;
        const scale = isV2
          ? interpolate(sp, [0, 1], [0.9, cfg.缩放])
          : interpolate(sp, [0, 1], [0.88, 1]) * cfg.缩放;
        const rot = interpolate(sp, [0, 1], [isV2 ? rotFrom : cfg.角度 * 1.8, cfg.角度]);
        const kenBurns = interpolate(subtleDrift, [0, 1], [1.02, 1.09 + idx * 0.01]);

        return (
          <Sequence key={card.key} name={card.seqName} layout="none">
            <div
              style={{
                position: 'absolute',
                left: card.baseLeft,
                top: card.baseTop,
                width: card.width,
                height: card.height,
                opacity: isV2 ? 1 : interpolate(sp, [0, 0.35, 1], [0, 0.92, 1]),
                transform: `translate3d(${tx}px, ${ty}px, 0) scale(${scale}) rotate(${rot}deg)`,
                transformOrigin: 'center center',
                borderRadius: 22,
                background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(248, 248, 250, 0.94) 100%)',
                border: '1px solid rgba(255, 255, 255, 0.95)',
                boxShadow:
                  '0 0 0 1px rgba(28, 27, 26, 0.08), 0 24px 48px -12px rgba(28, 27, 26, 0.20), 0 8px 18px -6px rgba(28, 27, 26, 0.09), inset 0 1px 0 rgba(255, 255, 255, 0.98)',
                display: 'flex',
                flexDirection: 'column',
                padding: '0 8px 8px',
                boxSizing: 'border-box',
              }}
            >
              {/* Apple macOS-style translucent title bar */}
              <div
                style={{
                  position: 'relative',
                  height: 48,
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0 14px',
                }}
              >
                {/* Classic macOS traffic-light dots */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, zIndex: 1 }}>
                  {APPLE_TRAFFIC_LIGHTS.map((dotColor, dotIdx) => (
                    <span
                      key={dotIdx}
                      style={{
                        width: 11,
                        height: 11,
                        borderRadius: '50%',
                        backgroundColor: dotColor,
                        boxShadow: 'inset 0 0 0 0.5px rgba(0, 0, 0, 0.14)',
                        display: 'block',
                      }}
                    />
                  ))}
                </div>

                {/* Centered crisp Apple-style landmark title */}
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    textAlign: 'center',
                    fontFamily: `-apple-system, BlinkMacSystemFont, "SF Pro Display", ${FONTS.sans}`,
                    fontSize: 21,
                    fontWeight: 600,
                    letterSpacing: '0.02em',
                    color: '#1D1D1F',
                    lineHeight: 1,
                    pointerEvents: 'none',
                  }}
                >
                  {cfg.标题}
                </div>

                {/* Minimal Apple pill badge for city code */}
                {props.显示城市角标 ? (
                  <div
                    style={{
                      zIndex: 1,
                      padding: '4px 10px',
                      borderRadius: 999,
                      backgroundColor: 'rgba(29, 29, 31, 0.055)',
                      border: '1px solid rgba(29, 29, 31, 0.06)',
                      fontFamily: `-apple-system, BlinkMacSystemFont, "SF Pro Text", ${FONTS.sans}`,
                      fontSize: 12,
                      fontWeight: 600,
                      letterSpacing: '0.08em',
                      color: '#6E6E73',
                      lineHeight: 1,
                    }}
                  >
                    {card.code}
                  </div>
                ) : (
                  <div style={{ width: 64 }} />
                )}
              </div>

              {/* Concentric rounded photo viewport */}
              <div
                style={{
                  position: 'relative',
                  flex: 1,
                  borderRadius: 14,
                  overflow: 'hidden',
                  backgroundColor: '#1C1C1E',
                  boxShadow: 'inset 0 0 0 1px rgba(0, 0, 0, 0.08)',
                }}
              >
                <Img
                  src={staticFile(card.src)}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transform: `scale(${kenBurns})`,
                    filter: 'contrast(1.04) saturate(0.98)',
                  }}
                />
                {/* Subtle inner hairline border on top of image for bright-sky edge definition */}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: 14,
                    boxShadow: 'inset 0 0 0 1px rgba(0, 0, 0, 0.08)',
                    pointerEvents: 'none',
                  }}
                />
              </div>
            </div>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );

  if (isTransparentExport) {
    return <AbsoluteFill style={{ backgroundColor: 'transparent' }}>{content}</AbsoluteFill>;
  }

  return (
    <EditorialPaper variant="light" showGrid={false} textureOpacity={0.32} pushScaleEnd={1.03}>
      {content}
    </EditorialPaper>
  );
};
