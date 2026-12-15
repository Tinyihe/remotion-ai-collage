import React from 'react';
import {
  AbsoluteFill,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { useSceneDuration } from '../utils/sceneDuration';
import { COLORS, EditorialPaper } from './EditorialPrimitives';
import { EASE_CINEMATIC, easeReveal } from '../utils/motion';
import { DEFAULT_S09_PROPS, S09Props } from '../schemas/s09Schema';

const V1_SPEED_LINES = [
  { y: 245, len: 420, weight: 3, speed: 58, color: COLORS.ink, opacity: 0.42 },
  { y: 335, len: 580, weight: 2, speed: 74, color: COLORS.accentRed, opacity: 0.65 },
  { y: 465, len: 680, weight: 4, speed: 86, color: COLORS.ink, opacity: 0.48 },
  { y: 580, len: 520, weight: 2.5, speed: 68, color: COLORS.accentRed, opacity: 0.55 },
  { y: 695, len: 460, weight: 2, speed: 62, color: COLORS.ink, opacity: 0.36 },
  { y: 785, len: 360, weight: 1.5, speed: 50, color: COLORS.ink, opacity: 0.28 },
];

/**
 * V2 五座不同风貌透明底城市（GPT 真 RGBA 透明底，清透微做旧、无著名真实地标）
 * bottomOffset 用于对齐各图底部地平线（城市4底部自带约18px透明边距）
 */
const V2_CITIES = [
  {
    id: 'city01',
    label: '玻璃金融城',
    src: 'assets/v2_gpt_stickers/s09_v2/s09_city_01_glass_cbd.png',
    bottomOffset: 0,
    scaleBias: 1.41,
    streakTint: 'rgba(126, 152, 174, 0.34)',
  },
  {
    id: 'city02',
    label: '滨海湾区新城',
    src: 'assets/v2_gpt_stickers/s09_v2/s09_city_02_waterfront_bay.png',
    bottomOffset: 0,
    scaleBias: 2.08,
    streakTint: 'rgba(138, 168, 178, 0.32)',
  },
  {
    id: 'city03',
    label: '立体山城',
    src: 'assets/v2_gpt_stickers/s09_v2/s09_city_03_mountain_tiered.png',
    bottomOffset: 0,
    scaleBias: 1.38,
    streakTint: 'rgba(164, 156, 138, 0.34)',
  },
  {
    id: 'city04',
    label: '温润古都新城',
    src: 'assets/v2_gpt_stickers/s09_v2/s09_city_04_heritage_modern.png',
    bottomOffset: -22,
    scaleBias: 1.86,
    streakTint: 'rgba(176, 146, 122, 0.34)',
  },
  {
    id: 'city05',
    label: '科创生态园区',
    src: 'assets/v2_gpt_stickers/s09_v2/s09_city_05_tech_campus.png',
    bottomOffset: 0,
    scaleBias: 1.39,
    streakTint: 'rgba(136, 158, 136, 0.34)',
  },
] as const;

// 环绕复兴号车身周围的高速破风气流与拉丝动线（坐标均为相对列车中心线 trainCenterY 的偏移 dy）
const TRAIN_BACK_STREAKS = [
  { dy: -102, h: 8, w: 620, speed: 126, color: 'rgba(28, 27, 26, 0.24)', blur: 7 },
  { dy: -74, h: 12, w: 820, speed: 156, color: 'rgba(200, 40, 37, 0.34)', blur: 10 },
  { dy: -32, h: 14, w: 940, speed: 174, color: 'rgba(244, 240, 232, 0.52)', blur: 12 },
  { dy: 24, h: 10, w: 780, speed: 162, color: 'rgba(200, 40, 37, 0.30)', blur: 9 },
  { dy: 68, h: 14, w: 860, speed: 148, color: 'rgba(42, 40, 38, 0.26)', blur: 11 },
];

// 紧贴车身四周的锐利高速风线（置于列车前景之上，随列车微震联动，强化破风速度感）
const TRAIN_AROUND_LINES = [
  { dy: -82, len: 520, weight: 2.2, speed: 138, color: COLORS.ink, opacity: 0.42 },
  { dy: -64, len: 680, weight: 2.6, speed: 168, color: COLORS.accentRed, opacity: 0.72 },
  { dy: -46, len: 420, weight: 1.4, speed: 152, color: '#FAF6EE', opacity: 0.65 },
  { dy: -12, len: 560, weight: 1.8, speed: 184, color: '#FAF6EE', opacity: 0.54 },
  { dy: 16, len: 640, weight: 2.2, speed: 176, color: COLORS.accentRed, opacity: 0.64 },
  { dy: 44, len: 480, weight: 1.6, speed: 158, color: COLORS.ink, opacity: 0.38 },
  { dy: 66, len: 580, weight: 2.0, speed: 144, color: COLORS.ink, opacity: 0.32 },
];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/**
 * S09（38.88s–46.36s，187 帧 @ 25fps）
 * 支持双版本一键切换：
 * - V2_平行高铁+五城高速穿梭（默认）：严格正侧面平行复兴号+高架桥居中锁焦，后方5座透明底城市高速横移切换，带参考图式纯横向动态模糊拉丝
 * - V1_复兴号横穿揭幕：保留旧版横穿方案
 */
export const S09TrainSweep: React.FC<Partial<S09Props>> = (rawProps) => {
  const props: S09Props = { ...DEFAULT_S09_PROPS, ...rawProps };
  const frame = useCurrentFrame();
  const durationInFrames = useSceneDuration();

  const layer = props.导出图层;
  const isTransparentExport = layer !== 'all' && layer !== 'paper_bg';
  const showPaperBg = layer === 'all' || layer === 'paper_bg';
  const showCityReveal = layer === 'all' || layer === 'city_reveal';
  const showSpeedLines = layer === 'all' || layer === 'speed_lines';
  const showTrain = layer === 'all' || layer === 'hsr_train';

  // ==================== V1 经典横穿方案 ====================
  if (props.呈现模式 === 'V1_复兴号横穿揭幕') {
    const trainEnd = props.高铁入画帧 + props.高铁横穿时长帧;
    const trainProg = interpolate(frame, [props.高铁入画帧, trainEnd], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const trainX = interpolate(trainProg, [0, 1], [2020, -2380]);
    const revealPct = interpolate(trainProg, [0.14, 0.88], [0, 100], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const bandReveal = easeReveal(frame, props.高铁入画帧 + 4, 24, EASE_CINEMATIC);
    const bandHeight = interpolate(
      frame,
      [props.高铁入画帧, props.高铁入画帧 + 32, trainEnd + 18],
      [16, 178, 126],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
    );
    const speedOpacity = interpolate(
      frame,
      [props.高铁入画帧, props.高铁入画帧 + 12, trainEnd - 10, trainEnd + 24],
      [0, 1, 0.9, 0.14],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
    );
    const drift = interpolate(frame, [0, durationInFrames], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

    const v1Content = (
      <AbsoluteFill style={{ overflow: 'hidden' }}>
        {showPaperBg && props.显示朱红速度带 && (
          <Sequence name="S09_V1_朱红速度横带" layout="none">
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: 500 + props.高铁垂直Y - bandHeight / 2,
                height: bandHeight,
                backgroundColor: COLORS.accentRed,
                opacity: bandReveal * 0.88,
                clipPath: `inset(0 0 0 ${100 - Math.min(100, revealPct * 1.18)}%)`,
                pointerEvents: 'none',
              }}
            />
          </Sequence>
        )}

        {showCityReveal && props.显示揭示城市群 && (
          <Sequence name="S09_V1_高铁扫过揭示城市地标" layout="none">
            <AbsoluteFill
              style={{
                clipPath: `inset(0 0 0 ${100 - revealPct}%)`,
                pointerEvents: 'none',
              }}
            >
              <Img
                src={staticFile('assets/collage/skyline_alpha.png')}
                style={{
                  position: 'absolute',
                  left: 0,
                  bottom: 145,
                  width: '100%',
                  height: 540,
                  objectFit: 'cover',
                  objectPosition: 'bottom center',
                  filter: 'grayscale(100%) sepia(0.18) contrast(1.08)',
                  opacity: 0.28,
                  transform: `scale(${interpolate(drift, [0, 1], [1.0, 1.05])})`,
                }}
              />
              <Img
                src={staticFile('assets/v2_gpt_stickers/s06_landmark_cluster_right.png')}
                style={{
                  position: 'absolute',
                  right: 110,
                  bottom: 130,
                  height: 620,
                  width: 'auto',
                  opacity: 0.86,
                  filter: 'sepia(0.10) contrast(1.06) drop-shadow(0 18px 28px rgba(28,27,26,0.16))',
                  transform: `translate3d(${interpolate(drift, [0, 1], [18, -12])}px, 0, 0)`,
                }}
              />
              <Img
                src={staticFile('assets/v2/arch_cantilever.png')}
                style={{
                  position: 'absolute',
                  left: 115,
                  bottom: 140,
                  height: 460,
                  width: 'auto',
                  opacity: 0.78,
                  filter: 'grayscale(100%) sepia(0.14) contrast(1.08)',
                  transform: `translate3d(${interpolate(drift, [0, 1], [-16, 12])}px, 0, 0)`,
                }}
              />
            </AbsoluteFill>
          </Sequence>
        )}

        {showSpeedLines && props.显示朱红速度带 && speedOpacity > 0.01 && (
          <Sequence name="S09_V1_高速气流速度线" layout="none">
            <svg
              width={1920}
              height={1080}
              viewBox="0 0 1920 1080"
              style={{ position: 'absolute', inset: 0, opacity: speedOpacity, pointerEvents: 'none' }}
            >
              {V1_SPEED_LINES.map((line, i) => {
                const offset = ((frame * line.speed + i * 310) % 2600) - 400;
                const x1 = 1920 - offset;
                const x2 = x1 + line.len;
                return (
                  <line
                    key={i}
                    x1={x1}
                    y1={line.y + props.高铁垂直Y * 0.4}
                    x2={x2}
                    y2={line.y + props.高铁垂直Y * 0.4}
                    stroke={line.color}
                    strokeWidth={line.weight}
                    strokeLinecap="round"
                    opacity={line.opacity}
                  />
                );
              })}
            </svg>
          </Sequence>
        )}

        {showTrain && (
          <Sequence name="S09_V1_复兴号高铁横穿主体" layout="none">
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 230 + props.高铁垂直Y,
                width: 2100,
                transform: `translate3d(${trainX}px, 0, 0) scale(${props.高铁缩放})`,
                transformOrigin: 'left center',
                filter: 'drop-shadow(0 28px 34px rgba(28, 27, 26, 0.28))',
                pointerEvents: 'none',
              }}
            >
              <Img
                src={staticFile('assets/v2_jimeng/s09_hsr_side_cutout.png')}
                style={{ width: '100%', height: 'auto', display: 'block' }}
              />
            </div>
          </Sequence>
        )}
      </AbsoluteFill>
    );

    if (isTransparentExport) {
      return <AbsoluteFill style={{ backgroundColor: 'transparent' }}>{v1Content}</AbsoluteFill>;
    }
    return (
      <EditorialPaper variant="light" showGrid={false} textureOpacity={0.32} pushScaleEnd={1.04}>
        {v1Content}
      </EditorialPaper>
    );
  }

  // ==================== V2 平行高铁 + 多城高速动态模糊穿梭 ====================
  const activeCities = V2_CITIES.slice(
    0,
    Math.max(1, Math.min(V2_CITIES.length, props.穿梭城市数量)),
  );
  const cityCount = activeCities.length;
  const slotDuration = durationInFrames / cityCount; // ~37.4 帧/城（5城）或 ~17.7 帧/城（3城）
  const halfTrans = props.切换模糊帧数 / 2;

  // 计算当前帧是否处于任意一次城际切换的模糊峰值，用于同步驱动高速拉丝光带
  let switchPeakEnergy = 0;
  for (let b = 1; b < cityCount; b++) {
    const boundary = b * slotDuration;
    const dist = Math.abs(frame - boundary);
    if (dist < halfTrans * 1.15) {
      const energy = Math.cos((dist / (halfTrans * 1.15)) * (Math.PI / 2));
      switchPeakEnergy = Math.max(switchPeakEnergy, energy * energy);
    }
  }
  // 开场前 10 帧自带高速切入余韵
  const introEnergy = interpolate(frame, [0, 12], [0.72, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const totalSpeedEnergy = Math.max(switchPeakEnergy, introEnergy);

  // 列车入画定焦（f0..f14 从右侧微滑入正中锁定，之后极轻微轨道微震）
  const trainSettle = easeReveal(frame, 0, 14, EASE_CINEMATIC);
  const trainSlideInX = interpolate(trainSettle, [0, 1], [150, 0]);
  const railMicroHumY = Math.sin(frame * 1.9) * 0.75 + Math.cos(frame * 3.1) * 0.4;
  // 切换瞬间列车几乎纹丝不动，仅极轻微 2px 惯性张力，凸显「车清景糊」的锁焦大片感
  const trainPulseScale = 1 + totalSpeedEnergy * 0.008;

  // 城市底层严格触底（绝不悬空）：bottom <= 0，默认 0 严丝合缝贴齐视频最底边
  const cityBaseBottom = Math.min(0, -props.城市垂直Y);
  const trainWidth = 1920 * props.高铁缩放;
  const trainHeight = (trainWidth * 9) / 16;
  // 高铁与高架桥墩严格触底锚定（至少压入底边 6px 防止微震露缝；高铁垂直Y 越大越下沉）
  const trainBottom = Math.min(-6, -6 - props.高铁垂直Y);
  // 复兴号车身垂直中线（车身中线位于图底上方 46.5% 处，随缩放与垂直偏移自动精准联动）
  const trainCenterY = 1080 - trainBottom - trainHeight * 0.465;

  const v2Content = (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      {/* 全局 SVG 横向动态模糊滤镜定义（每城独立 ID，确保切换期双向独立模糊值） */}
      <svg
        width={0}
        height={0}
        style={{ position: 'absolute', pointerEvents: 'none' }}
        aria-hidden="true"
      >
        <defs>
          {activeCities.map((city, i) => {
            const start = i * slotDuration;
            const end = (i + 1) * slotDuration;

            let blurIn = 0;
            if (i === 0) {
              blurIn = interpolate(frame, [0, 11], [props.高速模糊强度 * 0.58, 0], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              });
            } else if (frame >= start - halfTrans && frame <= start + halfTrans) {
              const t = clamp01((frame - (start - halfTrans)) / (2 * halfTrans));
              blurIn = props.高速模糊强度 * Math.pow(1 - t, 1.55);
            }

            let blurOut = 0;
            if (i < cityCount - 1 && frame >= end - halfTrans && frame <= end + halfTrans) {
              const t = clamp01((frame - (end - halfTrans)) / (2 * halfTrans));
              blurOut = props.高速模糊强度 * Math.pow(t, 1.55);
            } else if (i === cityCount - 1 && frame >= durationInFrames - 10) {
              const t = clamp01((frame - (durationInFrames - 10)) / 10);
              blurOut = props.高速模糊强度 * 0.45 * t * t;
            }

            const stdX = Math.max(0, Number((blurIn + blurOut).toFixed(2)));
            return (
              <filter
                key={city.id}
                id={`s09-motion-blur-${city.id}`}
                x="-25%"
                y="-8%"
                width="150%"
                height="116%"
                colorInterpolationFilters="sRGB"
              >
                <feGaussianBlur stdDeviation={`${stdX} 0`} edgeMode="none" />
              </filter>
            );
          })}
        </defs>
      </svg>

      {/* 1. 克制朱红速度核心氛围带（紧贴车身中线，强化车身周围的速度张力） */}
      {showPaperBg && props.显示朱红速度带 && (
        <Sequence name="S09_V2_车身核心朱红速度带" layout="none">
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: trainCenterY,
              height: 44 + totalSpeedEnergy * 24,
              background: `linear-gradient(90deg, rgba(200,40,37,0.06) 0%, rgba(200,40,37,0.68) 22%, rgba(200,40,37,0.78) 78%, rgba(200,40,37,0.10) 100%)`,
              opacity: 0.24 + totalSpeedEnergy * 0.34,
              filter: `blur(${4 + totalSpeedEnergy * 10}px)`,
              transform: 'translateY(-50%)',
              pointerEvents: 'none',
            }}
          />
        </Sequence>
      )}

      {/* 2. 背景五座透明底城市高速穿梭层（列车朝左飞驰 → 城市向右高速掠过 + 纯横向模糊切换） */}
      {showCityReveal && (
        <Sequence name="S09_V2_五城高速动态模糊切换" layout="none">
          <AbsoluteFill style={{ pointerEvents: 'none' }}>
            {activeCities.map((city, i) => {
              const start = i * slotDuration;
              const end = (i + 1) * slotDuration;

              // 仅渲染当前活跃或正在过渡的城市，零多余开销
              const visibleStart = i === 0 ? -1 : start - halfTrans - 1;
              const visibleEnd = i === cityCount - 1 ? durationInFrames + 1 : end + halfTrans + 1;
              if (frame < visibleStart || frame > visibleEnd) {
                return null;
              }

              // 巡航期内平稳向右滑移（体现列车持续向左高速行驶）
              const cruiseX = interpolate(
                frame,
                [start, end],
                [-props.城市巡航漂移px * 0.5, props.城市巡航漂移px * 0.5],
                { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
              );

              // 入画高速甩入（左侧高速掠入定焦）
              let whipInX = 0;
              let opacityIn = 1;
              let blurIn = 0;
              if (i === 0) {
                const t0 = clamp01(frame / 11);
                const easeOut0 = 1 - Math.pow(1 - t0, 3);
                whipInX = interpolate(easeOut0, [0, 1], [-260, 0]);
                blurIn = (1 - t0) * props.高速模糊强度 * 0.58;
              } else if (frame < start + halfTrans) {
                const t = clamp01((frame - (start - halfTrans)) / (2 * halfTrans));
                const easeOut = 1 - Math.pow(1 - t, 3);
                whipInX = interpolate(easeOut, [0, 1], [-680, 0]);
                opacityIn = interpolate(t, [0, 0.32, 0.68], [0, 0.88, 1], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                });
                blurIn = props.高速模糊强度 * Math.pow(1 - t, 1.55);
              }

              // 出画高速甩出（向右加速拉丝飞出）
              let whipOutX = 0;
              let opacityOut = 1;
              let blurOut = 0;
              if (i < cityCount - 1 && frame > end - halfTrans) {
                const t = clamp01((frame - (end - halfTrans)) / (2 * halfTrans));
                const easeIn = Math.pow(t, 3);
                whipOutX = interpolate(easeIn, [0, 1], [0, 680]);
                opacityOut = interpolate(t, [0.32, 0.68, 1], [1, 0.88, 0], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                });
                blurOut = props.高速模糊强度 * Math.pow(t, 1.55);
              } else if (i === cityCount - 1 && frame >= durationInFrames - 10) {
                const t = clamp01((frame - (durationInFrames - 10)) / 10);
                whipOutX = t * t * 180;
                blurOut = props.高速模糊强度 * 0.45 * t * t;
              }

              const totalBlur = blurIn + blurOut;
              const opacity = Math.min(opacityIn, opacityOut);
              if (opacity <= 0.005) return null;

              // 切换瞬间叠加轻微横向速度拉伸（强化快门拖影感）
              const stretchX = 1 + (totalBlur / 210);
              const cityScale = props.城市缩放 * city.scaleBias;
              const imgWidth = 2120 * cityScale;

              return (
                <div
                  key={city.id}
                  style={{
                    position: 'absolute',
                    left: '50%',
                    bottom: cityBaseBottom + city.bottomOffset,
                    width: imgWidth,
                    opacity,
                    transform: `translate3d(calc(-50% + ${cruiseX + whipInX + whipOutX}px), 0, 0) scaleX(${stretchX})`,
                    transformOrigin: 'center bottom',
                    filter: totalBlur > 0.4 ? `url(#s09-motion-blur-${city.id})` : 'none',
                    willChange: 'transform, opacity',
                  }}
                >
                  <Img
                    src={staticFile(city.src)}
                    style={{
                      width: '100%',
                      height: 'auto',
                      display: 'block',
                    }}
                  />
                </div>
              );
            })}
          </AbsoluteFill>
        </Sequence>
      )}

      {/* 3. 车身后景紧贴高速气流带（包裹在车身正后方，强化车速拖尾） */}
      {showSpeedLines && props.显示高速动态线 && (
        <Sequence name="S09_V2_车身周围后景气流带" layout="none">
          <AbsoluteFill style={{ pointerEvents: 'none' }}>
            {TRAIN_BACK_STREAKS.map((s, idx) => {
              const x = ((frame * s.speed + idx * 470) % (1920 + s.w + 260)) - s.w - 130;
              const dynOpacity = 0.36 + totalSpeedEnergy * 0.56;
              return (
                <div
                  key={`train-back-${idx}`}
                  style={{
                    position: 'absolute',
                    left: x,
                    top: trainCenterY + s.dy + railMicroHumY * 0.6,
                    width: s.w * (1 + totalSpeedEnergy * 0.42),
                    height: s.h,
                    borderRadius: 999,
                    background: `linear-gradient(90deg, transparent 0%, ${s.color} 26%, ${s.color} 74%, transparent 100%)`,
                    filter: `blur(${s.blur}px)`,
                    opacity: dynOpacity,
                  }}
                />
              );
            })}
          </AbsoluteFill>
        </Sequence>
      )}

      {/* 4. 严格正侧面居中平行复兴号 + 触底高架桥主体（锁焦锐利层，桥墩严丝合缝扎根底部） */}
      {showTrain && (
        <Sequence name="S09_V2_平行复兴号与触底高架桥" layout="none">
          <div
            style={{
              position: 'absolute',
              left: '50%',
              bottom: trainBottom,
              width: trainWidth,
              transform: `translate3d(calc(-50% + ${trainSlideInX}px), ${railMicroHumY}px, 0) scale(${trainPulseScale})`,
              transformOrigin: 'center bottom',
              filter: 'drop-shadow(0 18px 24px rgba(28, 27, 26, 0.22))',
              pointerEvents: 'none',
            }}
          >
            <Img
              src={staticFile('assets/v2_jimeng/s09_v2/s09_hsr_parallel_viaduct_grounded.png')}
              style={{
                width: '100%',
                height: 'auto',
                display: 'block',
              }}
            />
          </div>
        </Sequence>
      )}

      {/* 5. 紧贴车身四周的前景破风动线（车头破风弧线 + 车顶/窗带/车底锐利高速流线） */}
      {showSpeedLines && props.显示高速动态线 && (
        <Sequence name="S09_V2_车身周围前景破风动线" layout="none">
          <svg
            width={1920}
            height={1080}
            viewBox="0 0 1920 1080"
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              transform: `translate3d(${trainSlideInX * 0.5}px, ${railMicroHumY}px, 0)`,
            }}
          >
            <defs>
              <linearGradient id="s09-wind-red" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={COLORS.accentRed} stopOpacity="0" />
                <stop offset="22%" stopColor={COLORS.accentRed} stopOpacity="0.92" />
                <stop offset="78%" stopColor={COLORS.accentRed} stopOpacity="0.65" />
                <stop offset="100%" stopColor={COLORS.accentRed} stopOpacity="0" />
              </linearGradient>
              <linearGradient id="s09-wind-ink" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={COLORS.ink} stopOpacity="0" />
                <stop offset="25%" stopColor={COLORS.ink} stopOpacity="0.78" />
                <stop offset="80%" stopColor={COLORS.ink} stopOpacity="0.45" />
                <stop offset="100%" stopColor={COLORS.ink} stopOpacity="0" />
              </linearGradient>
              <linearGradient id="s09-wind-light" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#FAF6EE" stopOpacity="0" />
                <stop offset="28%" stopColor="#FAF6EE" stopOpacity="0.95" />
                <stop offset="80%" stopColor="#FAF6EE" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#FAF6EE" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* 左侧车头鼻尖破风弧线（紧贴流线型车头向右侧高速拉出） */}
            <path
              d={`M 75 ${trainCenterY + 6} Q 180 ${trainCenterY - 62} 660 ${trainCenterY - 64} L ${1180 + totalSpeedEnergy * 260} ${trainCenterY - 64}`}
              fill="none"
              stroke="url(#s09-wind-red)"
              strokeWidth={2.4 + totalSpeedEnergy * 1.2}
              strokeLinecap="round"
              strokeDasharray="340 160 180 120"
              strokeDashoffset={-frame * 54}
              opacity={0.55 + totalSpeedEnergy * 0.35}
            />
            <path
              d={`M 55 ${trainCenterY + 14} Q 155 ${trainCenterY - 78} 540 ${trainCenterY - 80} L ${1420 + totalSpeedEnergy * 200} ${trainCenterY - 80}`}
              fill="none"
              stroke="url(#s09-wind-ink)"
              strokeWidth={1.6}
              strokeLinecap="round"
              strokeDasharray="240 200 140 160"
              strokeDashoffset={-frame * 66}
              opacity={0.36 + totalSpeedEnergy * 0.32}
            />
            <path
              d={`M 85 ${trainCenterY + 26} Q 190 ${trainCenterY + 56} 620 ${trainCenterY + 58} L ${1320 + totalSpeedEnergy * 220} ${trainCenterY + 58}`}
              fill="none"
              stroke="url(#s09-wind-light)"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeDasharray="280 190 150 140"
              strokeDashoffset={-frame * 60}
              opacity={0.44 + totalSpeedEnergy * 0.34}
            />

            {/* 紧贴车身四周高速掠过的水平破风速度线 */}
            {TRAIN_AROUND_LINES.map((line, idx) => {
              const span = 1920 + line.len + 240;
              const x1 = ((frame * line.speed + idx * 370) % span) - line.len - 120;
              const len = line.len * (1 + totalSpeedEnergy * 0.45);
              const strokeGrad =
                line.color === COLORS.accentRed
                  ? 'url(#s09-wind-red)'
                  : line.color === COLORS.ink
                    ? 'url(#s09-wind-ink)'
                    : 'url(#s09-wind-light)';
              return (
                <line
                  key={`around-${idx}`}
                  x1={x1}
                  y1={trainCenterY + line.dy}
                  x2={x1 + len}
                  y2={trainCenterY + line.dy}
                  stroke={strokeGrad}
                  strokeWidth={line.weight}
                  strokeLinecap="round"
                  opacity={Math.min(1, line.opacity * (0.72 + totalSpeedEnergy * 0.65))}
                />
              );
            })}
          </svg>
        </Sequence>
      )}
    </AbsoluteFill>
  );

  if (isTransparentExport) {
    return <AbsoluteFill style={{ backgroundColor: 'transparent' }}>{v2Content}</AbsoluteFill>;
  }

  return (
    <EditorialPaper variant="light" showGrid={false} textureOpacity={0.28} pushScaleEnd={1.03}>
      {v2Content}
    </EditorialPaper>
  );
};
