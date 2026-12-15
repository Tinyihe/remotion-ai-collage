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
import { COLORS, EditorialPaper, FONTS } from './EditorialPrimitives';
import {
  EASE_CINEMATIC,
  SPRING_EDITORIAL,
  SPRING_SNAPPY,
  easeReveal,
  staggerSpring,
} from '../utils/motion';
import { DEFAULT_S04_PROPS, S04Props } from '../schemas/s04Schema';

const FG_CITY_FILTER = 'grayscale(100%) sepia(0.06) brightness(1.02) contrast(1.02)';
const BG_CITY_FILTER = 'grayscale(100%) sepia(0.06) brightness(0.94) contrast(1.08)';
const PERSON_PRINT_FILTER = 'sepia(0.10) saturate(0.84) contrast(1.06)';

/**
 * 竖琴式「冲刺攀升 → 撞击硬天花板上不去」包络函数：
 *   - u ∈ [0, 0.42]: 陡峭昂扬攀升，从江面基线一路冲向天花板
 *   - u ∈ [0.42, 1.0]: 撞到硬天花板（ceilingY）后彻底上不去，在天花板下受阻压平
 */
function sampleCappedHarpY(
  u: number,
  ceilingY: number,
  horizonY: number,
  frame: number,
): { y: number; hitCeiling: boolean } {
  const clamped = Math.max(0, Math.min(1, u));
  const peakU = 0.42;

  if (clamped < peakU) {
    const t = clamped / peakU;
    const eased = 1 - Math.pow(1 - t, 2.35);
    const startY = horizonY - 95;
    const y = startY - eased * (startY - ceilingY);
    return { y, hitCeiling: t > 0.88 };
  }

  const v = (clamped - peakU) / (1 - peakU);
  const bumpAttempt = Math.abs(Math.sin(v * Math.PI * 3.5 - frame * 0.14)) * 18;
  const sag = v * 24;
  const y = Math.max(ceilingY + 4, ceilingY + 6 + bumpAttempt + sag);
  return { y, hitCeiling: true };
}

/**
 * S04（线上红利见顶）滨江水平线 + 全幅 16:9 双层纵深城市 + 竖琴撞顶升级版
 * - 全幅 16:9 满宽双层城市建筑群（左右绝不留空缺），扎实落座在滨江水平线（y=936）之上
 * - 水平线下方：克制清透的江面建筑微倒影 + 细水平水波纹，既贴合竖琴底边又保持底部 140px 字幕区干净通透
 * - 竖琴垂直细线精准扎根滨江水平线并横贯至画布最右缘（1920px），带极克制的江面微倒影延展
 * - 严格三段式出场：1) 远近双层城市与滨江水平线升起 → 2) 安福路墨镜时尚女生入画 → 3) 竖琴红黑撞顶线条展开
 */
export const S04OnlinePeakModern: React.FC<Partial<S04Props>> = (rawProps) => {
  const props: S04Props = { ...DEFAULT_S04_PROPS, ...rawProps };
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const layer = props.导出图层;
  const showBg = layer === 'all' || layer === 'paper_bg';
  const showCityFar = layer === 'all' || layer === 'city_bg' || layer === 'city_bg_far';
  const showCityNear = layer === 'all' || layer === 'city_bg' || layer === 'city_bg_near';
  const showPerson = layer === 'all' || layer === 'megaphone_person';
  const showHarp = layer === 'all' || layer === 'harp_lines';
  const showPeakTitle = (layer === 'all' && props.显示红利见顶标题) || layer === 'peak_title';

  // 滨江水平线 / 城市基线 Y（位于底部 140px 字幕安全区上沿，让城市、江面、竖琴三条线精准合一！）
  const horizonY = 936;
  const waterHeight = 1080 - horizonY; // 144px

  // === 第 0 步：江面从左到右波浪翻涌式铺开（f0..f20）===
  const riverProg = easeReveal(frame, 0, 22, EASE_CINEMATIC);
  const riverHeadX = riverProg * 2040; // sweep past 1920 so wave crest exits cleanly

  // === 第 1 步：双层全幅 16:9 城市错落纵深上升（紧随江面铺开后升起）===
  const farCityIn = easeReveal(frame, props.城市上升帧 + 4, 24, EASE_CINEMATIC);
  const nearCityIn = easeReveal(frame, props.城市上升帧 + 9, 24, EASE_CINEMATIC);
  const horizonIn = riverProg;

  // Subtle horizontal parallax drift (both layers are oversized 2080px wide so they NEVER expose edges)
  const farDriftX = interpolate(frame, [0, 170], [0, -18], { extrapolateRight: 'clamp' });
  const nearDriftX = interpolate(frame, [0, 170], [0, -38], { extrapolateRight: 'clamp' });

  // === 第 2 步：左下角上海安福路墨镜女生入画（从下到上弹出 + 出场后轻微跳动）===
  const personLocalFrame = Math.max(0, frame - props.人物出场帧);
  const personPop = spring({
    frame: personLocalFrame,
    fps,
    config: { damping: 11, stiffness: 190, mass: 0.75 },
  });
  const personOpacity = interpolate(
    frame,
    [props.人物出场帧, props.人物出场帧 + 3],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const personPopY = interpolate(personPop, [0, 1], [620, 0]);
  const personPopScaleY = interpolate(personPop, [0, 0.6, 1], [0.92, 1.04, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const bounceBlend = interpolate(personLocalFrame, [16, 26], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const bouncePhase = Math.max(0, personLocalFrame - 16) * 0.14;
  const idleBounceY = -Math.abs(Math.sin(bouncePhase)) * 9 * bounceBlend;
  const idleBounceScaleY = 1 + Math.abs(Math.sin(bouncePhase)) * 0.015 * bounceBlend;
  const idleBounceScaleX = 1 - Math.abs(Math.sin(bouncePhase)) * 0.008 * bounceBlend;
  const personTilt =
    interpolate(personPop, [0, 1], [-2.5, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }) +
    Math.sin(bouncePhase) * 1.1 * bounceBlend;

  // === 第 3 步：竖琴垂直细线精准扎根滨江水平线，横贯至画布最右缘（1920px）===
  const harpCount = props.琴弦密度;
  const harpStartX = 260;
  const harpEndX = 1920; // full right edge bleed — no short cutoff!
  const ceilingY = props.天花板高度Y;
  const sweepDuration = 36;
  const ceilingHitFrame = props.竖琴线条起始帧 + Math.round(sweepDuration * 0.42);
  const ceilingLock = staggerSpring(frame, fps, ceilingHitFrame, SPRING_SNAPPY);

  const risingCrestPts: string[] = [];
  const cappedCrestPts: string[] = [];

  const strings = Array.from({ length: harpCount }, (_, i) => {
    const u = i / Math.max(1, harpCount - 1);
    const x = harpStartX + u * (harpEndX - harpStartX);
    const sampled = sampleCappedHarpY(u, ceilingY, horizonY, frame);

    const stringDelay = props.竖琴线条起始帧 + u * sweepDuration;
    const grow = staggerSpring(frame, fps, stringDelay, SPRING_SNAPPY);
    const rawTopY = interpolate(grow, [0, 1], [horizonY, sampled.y]);
    const currentTopY = sampled.hitCeiling ? Math.max(ceilingY + 3, rawTopY) : rawTopY;

    if (grow > 0.05) {
      const ptStr = `${x.toFixed(1)},${currentTopY.toFixed(1)}`;
      if (sampled.hitCeiling) {
        if (cappedCrestPts.length === 0 && risingCrestPts.length > 0) {
          cappedCrestPts.push(risingCrestPts[risingCrestPts.length - 1]);
        }
        cappedCrestPts.push(ptStr);
      } else {
        risingCrestPts.push(ptStr);
      }
    }

    // Proportional subtle water reflection depth under the horizon line
    const stringH = Math.max(0, horizonY - currentTopY);
    const reflectDepth = Math.min(58, stringH * 0.085);

    return {
      i,
      x,
      currentTopY,
      grow,
      hitCeiling: sampled.hitCeiling,
      reflectDepth,
    };
  });

  const peakX = harpStartX + 0.42 * (harpEndX - harpStartX);

  const personSrc =
    props.人物素材 === '上海安福路墨镜时尚女生(GPT)'
      ? 'assets/v2_gpt_stickers/s04_shanghai_chic_sunglasses.png'
      : props.人物素材 === '上海甜美版(GPT)'
        ? 'assets/v2_gpt_stickers/s04_shanghai_girl_megaphone.png'
        : 'assets/v2_gpt_stickers/s04_modern_megaphone.png';

  const content = (
    <AbsoluteFill>
      {/* 轨道 1A：全幅 16:9 远景浅淡城市层（严丝合缝铺满左右，落座滨江水平线 horizonY） */}
      {showCityFar && props.城市素材 === '双层清透纵深城市(GPT)' && (
        <Sequence from={0} name="01A_全幅远景淡层城市">
          {/* 水平线以上的远景城市剪影 */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 0,
              height: horizonY,
              overflow: 'hidden',
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: -40,
                width: 2020,
                bottom: 0,
                height: 980,
                opacity: farCityIn * props.远景城市透明度,
                transformOrigin: '50% 100%',
                transform: `translate3d(${farDriftX}px, ${interpolate(farCityIn, [0, 1], [170, 0])}px, 0) scale(${props.城市缩放})`,
              }}
            >
              <Img
                src={staticFile('assets/v2_gpt_stickers/s04_city_bg_mist.png')}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'fill',
                  filter: BG_CITY_FILTER,
                }}
              />
            </div>
          </div>
        </Sequence>
      )}

      {/* 轨道 1B：全幅 16:9 近景清透城市层 + 滨江江面微倒影 */}
      {showCityNear && (
        <Sequence from={0} name="01B_全幅近景城市与江面倒影">
          {/* 水平线以上的近景城市群（满宽 2080px 彻底覆盖 16:9 左右边缘！） */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 0,
              height: horizonY,
              overflow: 'hidden',
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: -40,
                width: 2020,
                bottom: 0,
                height: 920,
                opacity: nearCityIn * props.近景城市透明度,
                transformOrigin: '50% 100%',
                transform: `translate3d(${nearDriftX}px, ${interpolate(nearCityIn, [0, 1], [210, 0])}px, 0) scale(${props.城市缩放})`,
              }}
            >
              <Img
                src={staticFile(
                  props.城市素材 === '双层清透纵深城市(GPT)'
                    ? 'assets/v2_gpt_stickers/s04_city_fg_modern.png'
                    : 'assets/v2_gpt_stickers/s04_city_skyline_collage.png',
                )}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'fill',
                  filter: FG_CITY_FILTER,
                }}
              />
            </div>
          </div>

          {/* 水平线以下（y = 936..1080）：纸媒高级冷灰蓝江面（开场从左到右波浪翻涌式铺开！） */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: horizonY,
              height: waterHeight,
              overflow: 'hidden',
              pointerEvents: 'none',
            }}
          >
            {/* 动态波浪前沿遮罩（让江面像真正潮水一样从左向右带浪头涌出） */}
            <svg width={0} height={0} style={{ position: 'absolute' }}>
              <defs>
                <clipPath id="s04RiverWaveClip">
                  <path
                    d={`M -40 0 L ${riverHeadX} 0 C ${riverHeadX + 52} 28, ${riverHeadX - 38} 58, ${riverHeadX + 26} 92 C ${riverHeadX + 64} 116, ${riverHeadX - 24} 134, ${riverHeadX - 10} ${waterHeight} L -40 ${waterHeight} Z`}
                  />
                </clipPath>
              </defs>
            </svg>

            <div
              style={{
                position: 'absolute',
                inset: 0,
                clipPath: 'url(#s04RiverWaveClip)',
                WebkitClipPath: 'url(#s04RiverWaveClip)',
                background:
                  'linear-gradient(180deg, #D5D9D8 0%, #DFE1DF 38%, #E7E7E3 74%, #EEECE7 100%)',
              }}
            >
              {/* 柔和翻转建筑江面倒影（冷调微晃） */}
              <div
                style={{
                  position: 'absolute',
                  left: -40,
                  width: 2020,
                  top: 0,
                  height: 440,
                  opacity: nearCityIn * 0.30,
                  transformOrigin: '50% 0%',
                  transform: `translate3d(${nearDriftX}px, 0, 0) scaleY(-0.36) scale(${props.城市缩放})`,
                  maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.90) 0%, rgba(0,0,0,0) 68%)',
                  WebkitMaskImage:
                    'linear-gradient(to bottom, rgba(0,0,0,0.90) 0%, rgba(0,0,0,0) 68%)',
                }}
              >
                <Img
                  src={staticFile(
                    props.城市素材 === '双层清透纵深城市(GPT)'
                      ? 'assets/v2_gpt_stickers/s04_city_fg_modern.png'
                      : 'assets/v2_gpt_stickers/s04_city_skyline_collage.png',
                  )}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'fill',
                    filter: `${FG_CITY_FILTER} blur(1px)`,
                  }}
                />
              </div>

              {/* 纸媒版画风三层流动江面波浪 + 浪花高光 */}
              <svg
                width={1920}
                height={waterHeight}
                viewBox={`0 0 1920 ${waterHeight}`}
                style={{ position: 'absolute', inset: 0 }}
              >
                {/* 3 条优雅流动的正弦波浪带 */}
                {[
                  { y: 22, amp: 5.5, freq: 0.011, speed: 0.10, color: 'rgba(255,255,255,0.78)', width: 2.2 },
                  { y: 52, amp: 7.0, freq: 0.0085, speed: -0.08, color: 'rgba(42,58,68,0.26)', width: 1.6 },
                  { y: 84, amp: 6.0, freq: 0.010, speed: 0.07, color: 'rgba(255,255,255,0.62)', width: 1.8 },
                  { y: 114, amp: 4.5, freq: 0.012, speed: -0.06, color: 'rgba(42,58,68,0.18)', width: 1.3 },
                ].map((wave, wIdx) => {
                  const pts: string[] = [];
                  for (let x = 0; x <= 1920; x += 24) {
                    const wy =
                      wave.y +
                      Math.sin(x * wave.freq + frame * wave.speed + wIdx * 1.7) * wave.amp;
                    pts.push(`${x === 0 ? 'M' : 'L'} ${x} ${wy.toFixed(1)}`);
                  }
                  return (
                    <path
                      key={wIdx}
                      d={pts.join(' ')}
                      fill="none"
                      stroke={wave.color}
                      strokeWidth={wave.width}
                      strokeLinecap="round"
                    />
                  );
                })}

                {/* 精致短促江面反光水纹（版画感） */}
                {[12, 36, 66, 98].map((ry, idx) => {
                  const drift = Math.sin(frame * 0.07 + idx * 1.9) * 24;
                  return (
                    <line
                      key={`glint-${idx}`}
                      x1={0}
                      y1={ry}
                      x2={1920}
                      y2={ry}
                      stroke={idx % 2 === 0 ? 'rgba(255,255,255,0.65)' : 'rgba(28,42,52,0.20)'}
                      strokeWidth={idx === 0 ? 1.6 : 1.1}
                      strokeDasharray={idx % 2 === 0 ? '72 44 26 38' : '48 34 110 42'}
                      strokeDashoffset={drift}
                    />
                  );
                })}
              </svg>
            </div>

            {/* 推进中的浪花前沿装饰（仅在江面从左向右涌出过程 f0..f22 显示翻涌浪头与飞溅浪花点） */}
            {riverProg > 0.02 && riverProg < 0.98 && (
              <svg
                width={1920}
                height={waterHeight}
                viewBox={`0 0 1920 ${waterHeight}`}
                style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
              >
                {/* 翻卷浪头白边 */}
                <path
                  d={`M ${riverHeadX - 6} 2 C ${riverHeadX + 50} 28, ${riverHeadX - 36} 58, ${riverHeadX + 24} 92 C ${riverHeadX + 60} 116, ${riverHeadX - 20} 134, ${riverHeadX - 8} ${waterHeight}`}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth={4.5}
                  strokeLinecap="round"
                  opacity={0.92}
                />
                <path
                  d={`M ${riverHeadX - 18} 6 C ${riverHeadX + 34} 32, ${riverHeadX - 46} 62, ${riverHeadX + 12} 96`}
                  fill="none"
                  stroke="#A3ABA9"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  opacity={0.72}
                />
                {/* 随浪头飞溅的小浪花水滴 */}
                {[
                  { dx: 38, dy: 14, r: 5 },
                  { dx: 64, dy: 34, r: 3.5 },
                  { dx: 24, dy: 52, r: 4 },
                  { dx: 54, dy: 82, r: 4.5 },
                  { dx: 76, dy: 108, r: 3 },
                ].map((drop, dIdx) => (
                  <circle
                    key={dIdx}
                    cx={riverHeadX + drop.dx}
                    cy={drop.dy + Math.sin(frame * 0.5 + dIdx) * 4}
                    r={drop.r}
                    fill={dIdx % 2 === 0 ? '#FFFFFF' : '#BEC3C1'}
                    stroke="#969D9B"
                    strokeWidth={0.8}
                    opacity={0.86}
                  />
                ))}
              </svg>
            )}
          </div>

          {/* 滨江大道 / 江面水平主基准线（随浪头从左向右同步铺开！） */}
          <svg
            width={1920}
            height={1080}
            viewBox="0 0 1920 1080"
            style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
          >
            <line
              x1={0}
              y1={horizonY}
              x2={Math.min(1920, riverHeadX)}
              y2={horizonY}
              stroke={COLORS.ink}
              strokeWidth={2.6}
              opacity={0.82}
            />
          </svg>
        </Sequence>
      )}

      {/* 轨道 2：竖琴式撞顶见顶曲线（扎根滨江水平线 horizonY，横贯至画布最右缘 1920px！） */}
      {showHarp && (
        <Sequence from={0} name="03_竖琴式撞顶曲线">
          <svg
            width={1920}
            height={1080}
            viewBox="0 0 1920 1080"
            style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
          >
            <defs>
              <pattern
                id="s04CeilingHatch"
                width="14"
                height="14"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(45)"
              >
                <line
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="14"
                  stroke={COLORS.accentRed}
                  strokeWidth="2"
                  opacity="0.32"
                />
              </pattern>
            </defs>

            {strings.map((s) => {
              if (s.grow <= 0.01) return null;
              return (
                <g key={s.i} opacity={s.grow}>
                  {/* 主琴弦：100% 精准平齐扎根在滨江水平线 horizonY 上，绝不越界！ */}
                  <line
                    x1={s.x}
                    y1={horizonY}
                    x2={s.x}
                    y2={s.currentTopY}
                    stroke={s.hitCeiling ? COLORS.accentRed : COLORS.ink}
                    strokeWidth={s.hitCeiling ? 2.6 : 2.1}
                    strokeLinecap="butt"
                    opacity={s.hitCeiling ? 0.88 : 0.74}
                  />
                  {/* 顶端压平节点圆点 */}
                  <circle
                    cx={s.x}
                    cy={s.currentTopY}
                    r={s.hitCeiling ? 2.8 : 2.1}
                    fill={s.hitCeiling ? COLORS.accentRed : COLORS.ink}
                    opacity={s.hitCeiling ? 0.96 : 0.84}
                  />
                </g>
              );
            })}

            {/* 压在琴弦底部的滨江水平基准线：确保城市、江面、折线 100% 严丝合缝零误差 */}
            <line
              x1={0}
              y1={horizonY}
              x2={1920 * horizonIn}
              y2={horizonY}
              stroke={COLORS.ink}
              strokeWidth={2.8}
              opacity={0.86}
            />

            {risingCrestPts.length > 2 && (
              <polyline
                points={risingCrestPts.join(' ')}
                fill="none"
                stroke={COLORS.ink}
                strokeWidth={3.2}
                strokeLinejoin="round"
                strokeLinecap="round"
                opacity={0.92}
              />
            )}
            {cappedCrestPts.length > 2 && (
              <polyline
                points={cappedCrestPts.join(' ')}
                fill="none"
                stroke={COLORS.accentRed}
                strokeWidth={3.8}
                strokeLinejoin="round"
                strokeLinecap="round"
                opacity={0.96}
              />
            )}

            {/* 红利天花板硬压制条（横贯至最右缘 1920px） */}
            {props.显示天花板压制条 && ceilingLock > 0.02 && (
              <g opacity={ceilingLock}>
                <rect
                  x={peakX - 40}
                  y={ceilingY - 22}
                  width={(1920 - peakX + 40) * ceilingLock}
                  height={22}
                  fill="url(#s04CeilingHatch)"
                />
                <line
                  x1={peakX - 40}
                  y1={ceilingY}
                  x2={peakX - 40 + (1920 - peakX + 40) * ceilingLock}
                  y2={ceilingY}
                  stroke={COLORS.accentRed}
                  strokeWidth={4.2}
                  strokeLinecap="round"
                />
                <line
                  x1={peakX - 40}
                  y1={ceilingY - 22}
                  x2={peakX - 40 + (1920 - peakX + 40) * ceilingLock}
                  y2={ceilingY - 22}
                  stroke={COLORS.accentRed}
                  strokeWidth={1.6}
                  opacity={0.7}
                />

                {[0.08, 0.29, 0.50, 0.71, 0.92].map((ratio, idx) => {
                  const ax = peakX + ratio * (1920 - peakX);
                  const bob = Math.sin(frame * 0.22 + idx * 0.9) * 3.5;
                  return (
                    <polygon
                      key={idx}
                      points={`${ax},${ceilingY - 3 + bob} ${ax - 7},${ceilingY - 14 + bob} ${ax + 7},${ceilingY - 14 + bob}`}
                      fill={COLORS.accentRed}
                      opacity={0.92}
                    />
                  );
                })}

                <circle
                  cx={peakX}
                  cy={ceilingY}
                  r={18 * ceilingLock}
                  fill="rgba(200,40,37,0.16)"
                  stroke={COLORS.accentRed}
                  strokeWidth={2.2}
                />
                <circle cx={peakX} cy={ceilingY} r={6} fill={COLORS.accentRed} />
              </g>
            )}
          </svg>
        </Sequence>
      )}

      {/* 轨道 3：左下角上海安福路墨镜时尚女生（第 2 步入画） */}
      {showPerson && (
        <Sequence from={0} name="02_左下角上海墨镜时尚女生">
          <div
            style={{
              position: 'absolute',
              left: -14 + props.人物X,
              bottom: -64 - props.人物Y,
              width: 620,
              height: 620,
              transformOrigin: '15% 100%',
              transform: `translate3d(0px, ${personPopY + idleBounceY}px, 0) scale(${props.人物缩放 * idleBounceScaleX}, ${props.人物缩放 * personPopScaleY * idleBounceScaleY}) rotate(${personTilt}deg)`,
              opacity: personOpacity,
              pointerEvents: 'none',
            }}
          >
            <Img
              src={staticFile(personSrc)}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                objectPosition: 'bottom left',
                filter: `${PERSON_PRINT_FILTER} drop-shadow(12px -6px 24px rgba(28,27,26,0.20))`,
              }}
            />
          </div>
        </Sequence>
      )}
      {/* 轨道 4：右上角曲线上方「红利见顶」动态弹出大字（支持 peak_title 透明底单独导出） */}
      {showPeakTitle && (
        <Sequence from={Math.max(0, props.红利见顶出场帧)} name="04_右上角红利见顶动态字">
          <div
            style={{
              position: 'absolute',
              right: 96,
              top: Math.max(36, ceilingY - 160),
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              fontFamily: FONTS.display,
              fontSize: props.红利见顶字号,
              fontWeight: 400,
              lineHeight: 1.05,
              color: COLORS.accentRed,
              textShadow: '0 6px 20px rgba(28, 27, 26, 0.10)',
              pointerEvents: 'none',
              zIndex: 25,
            }}
          >
            {['红', '利', '见', '顶'].map((char, idx) => {
              const sp = staggerSpring(frame, fps, props.红利见顶出场帧 + idx * 4, SPRING_SNAPPY);
              return (
                <span
                  key={char}
                  style={{
                    display: 'inline-block',
                    opacity: interpolate(sp, [0, 0.3, 1], [0, 0.92, 1]),
                    transform: `translate3d(0, ${interpolate(sp, [0, 1], [38, 0])}px, 0) scale(${interpolate(sp, [0, 1], [0.76, 1])})`,
                  }}
                >
                  {char}
                </span>
              );
            })}
          </div>
        </Sequence>
      )}
    </AbsoluteFill>
  );

  if (!showBg) {
    return content;
  }

  return (
    <EditorialPaper variant="light" showGrid gridOpacity={0.05} textureOpacity={0.30}>
      {content}
    </EditorialPaper>
  );
};
