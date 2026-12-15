import React from 'react';
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { useSceneDuration } from '../utils/sceneDuration';
import { EditorialPaper } from './EditorialPrimitives';
import { EASE_CINEMATIC, easeReveal } from '../utils/motion';
import { DEFAULT_S06_PROPS, S06Props } from '../schemas/s06Schema';

interface HeroBirdSpec {
  id: number;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  arcLift: number;
  size: number;
  delay: number;
  speed: number;
  flapRate: number;
  phase: number;
  rotBias: number;
  opacity: number;
}

// 10 foreground/midground hero swallows sampled from the 3x2 GPT sprite sheet (s06_birds_flock_sheet.png)
const HERO_BIRDS: HeroBirdSpec[] = [
  { id: 1, startX: -180, startY: 860, endX: 1620, endY: -120, arcLift: -90, size: 220, delay: -8, speed: 1.05, flapRate: 4, phase: 0, rotBias: -8, opacity: 0.96 },
  { id: 2, startX: -240, startY: 740, endX: 1840, endY: -60, arcLift: -70, size: 175, delay: -2, speed: 1.0, flapRate: 5, phase: 2, rotBias: -6, opacity: 0.94 },
  { id: 3, startX: -120, startY: 940, endX: 1960, endY: 110, arcLift: -85, size: 195, delay: 4, speed: 1.12, flapRate: 4, phase: 4, rotBias: -10, opacity: 0.95 },
  { id: 4, startX: -280, startY: 640, endX: 2040, endY: 40, arcLift: -55, size: 145, delay: 8, speed: 0.96, flapRate: 5, phase: 1, rotBias: -5, opacity: 0.90 },
  { id: 5, startX: -160, startY: 820, endX: 1880, endY: 20, arcLift: -100, size: 165, delay: 14, speed: 1.08, flapRate: 4, phase: 3, rotBias: -7, opacity: 0.92 },
  { id: 6, startX: -220, startY: 700, endX: 1980, endY: -90, arcLift: -65, size: 130, delay: 18, speed: 1.02, flapRate: 5, phase: 5, rotBias: -4, opacity: 0.86 },
  { id: 7, startX: -90, startY: 900, endX: 2060, endY: 160, arcLift: -75, size: 155, delay: 22, speed: 1.15, flapRate: 4, phase: 2, rotBias: -9, opacity: 0.92 },
  { id: 8, startX: -260, startY: 580, endX: 2080, endY: -40, arcLift: -50, size: 118, delay: 26, speed: 0.98, flapRate: 5, phase: 0, rotBias: -3, opacity: 0.84 },
  { id: 9, startX: -140, startY: 790, endX: 1920, endY: 65, arcLift: -80, size: 140, delay: 32, speed: 1.06, flapRate: 4, phase: 4, rotBias: -6, opacity: 0.88 },
  { id: 10, startX: -200, startY: 960, endX: 2020, endY: 180, arcLift: -60, size: 210, delay: 38, speed: 1.18, flapRate: 4, phase: 1, rotBias: -11, opacity: 0.95 },
];

// Order of sprite cells in the 3x2 sheet for natural wingbeat cycle
const SPRITE_CELLS: Array<{ col: number; row: number }> = [
  { col: 0, row: 0 }, // high upstroke
  { col: 1, row: 0 }, // mid glide
  { col: 2, row: 0 }, // downstroke
  { col: 2, row: 1 }, // swept glide
  { col: 1, row: 1 }, // wide upstroke
  { col: 0, row: 1 }, // bank turn
];

const SpriteBird: React.FC<{
  spec: HeroBirdSpec;
  frame: number;
  startFrame: number;
  speedMult: number;
}> = ({ spec, frame, startFrame, speedMult }) => {
  const localF = frame - (startFrame + spec.delay);
  const flightDuration = 82 / (spec.speed * speedMult);
  const t = localF / flightDuration;
  if (t < -0.05 || t > 1.15) return null;

  const x = interpolate(t, [0, 1], [spec.startX, spec.endX]);
  const baseY = interpolate(t, [0, 1], [spec.startY, spec.endY]);
  const arcY = Math.sin(Math.max(0, Math.min(1, t)) * Math.PI) * spec.arcLift;
  const y = baseY + arcY;

  // Perspective shrink as birds migrate toward upper-right horizon
  const depthScale = interpolate(t, [0, 1], [1.08, 0.56], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fade = interpolate(t, [0, 0.08, 0.88, 1.02], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const cellIdx =
    ((Math.floor(Math.max(0, frame) / spec.flapRate) + spec.phase) % SPRITE_CELLS.length +
      SPRITE_CELLS.length) %
    SPRITE_CELLS.length;
  const cell = SPRITE_CELLS[cellIdx];

  // s06_birds_flock_sheet.png is 3x2 grid (aspect ~3:2)
  const cellW = spec.size;
  const cellH = Math.round(spec.size * 0.92);

  return (
    <div
      style={{
        position: 'absolute',
        left: x - cellW / 2,
        top: y - cellH / 2,
        width: cellW,
        height: cellH,
        overflow: 'hidden',
        opacity: fade * spec.opacity,
        transform: `scale(${depthScale}) rotate(${spec.rotBias}deg)`,
        filter: 'drop-shadow(0 12px 14px rgba(28, 27, 26, 0.16))',
        pointerEvents: 'none',
      }}
    >
      <Img
        src={staticFile('assets/v2_gpt_stickers/s06_origami_birds_sheet.png')}
        style={{
          position: 'absolute',
          width: cellW * 3,
          height: cellH * 2,
          left: -cell.col * cellW,
          top: -cell.row * cellH,
          objectFit: 'fill',
        }}
      />
    </div>
  );
};

/**
 * S06（22.68s–26.84s，104 帧 @ 25fps）：云层上方视角 · 超级地标破云而出 · 飞鸟剪影迁徙浪潮
 * - 完整支持 3 种呈现模式 + 6 条独立透明底 ProRes 4444 分轨导出
 * - 底部预留 140px 字幕安全区，零硬写大字
 */
export const S06CloudMigration: React.FC<Partial<S06Props>> = (rawProps) => {
  const props: S06Props = { ...DEFAULT_S06_PROPS, ...rawProps };
  const frame = useCurrentFrame();
  const durationInFrames = useSceneDuration();

  const layer = props.导出图层;
  const mode = props.呈现模式;
  const isTransparentExport = layer !== 'all' && layer !== 'paper_bg';

  const showPaperBg = layer === 'all' || layer === 'paper_bg';
  const showCloudBack = layer === 'all' || layer === 'cloud_back';
  const showLandmarks = layer === 'all' || layer === 'landmarks';
  const showCloudMid = layer === 'all' || layer === 'cloud_mid';
  const showBirds = layer === 'all' || layer === 'birds_flock';
  const showCloudFront = layer === 'all' || layer === 'cloud_front';

  // Camera & parallax progress
  const p = interpolate(frame, [0, durationInFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const parallax = props.云海视差幅度;

  // Cloud drifts (smooth organic continuous flowing motion across all cloud planes)
  const cloudBackX = interpolate(p, [0, 1], [45, -75]) * parallax;
  const cloudMidX = interpolate(p, [0, 1], [-70, 85]) * parallax;
  const cloudMidY = Math.sin(p * Math.PI * 2) * 8 * parallax;
  const cloudFrontX = interpolate(p, [0, 1], [95, -115]) * parallax;
  const cloudFrontY = (interpolate(p, [0, 1], [8, 34]) + Math.cos(p * Math.PI * 1.6) * 7) * parallax;
  const cloudTopX = interpolate(p, [0, 1], [-85, 95]) * parallax;
  const cloudTopY = Math.sin(p * Math.PI * 1.5) * 10 * parallax;

  // Landmarks rising smoothly through the cloud gap on "超级地标"
  const leftTowerReveal = easeReveal(frame, props.地标显现帧, 30, EASE_CINEMATIC);

  // Midground origami bird wave sweeping from bottom-left to top-right
  const flockProg = interpolate(
    frame,
    [Math.max(0, props.飞鸟入画帧 - 12), durationInFrames],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const flockSpeed = props.飞鸟速度倍率;
  const waveX = interpolate(flockProg * flockSpeed, [0, 1], [-420, 440]);
  const waveY = interpolate(flockProg * flockSpeed, [0, 1], [210, -190]);
  const waveScale = interpolate(flockProg, [0, 1], [1.06, 0.94]);
  const waveOpacity = interpolate(
    frame,
    [Math.max(0, props.飞鸟入画帧 - 10), props.飞鸟入画帧 + 12, durationInFrames - 8, durationInFrames],
    [0, 0.94, 0.94, 0.85],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const isV1 = mode === 'V1_多层透明撕纸视差';
  const isV2 = mode === 'V2_即梦云海+透明飞鸟';
  const isV3 = mode === 'V3_即梦真实动态视频';
  const isV4 = mode === 'V4_立体江城+纸艺流云';
  const isV5 = mode === 'V5_V2立体黑白江城+真实云层';

  // V3: Video mode (Seedance 2.5 real dynamic video)
  if (isV3) {
    return (
      <AbsoluteFill style={{ backgroundColor: isTransparentExport ? 'transparent' : '#F4F0E8' }}>
        {showPaperBg && (
          <Sequence name="S06_V3_即梦Seedance动态飞鸟云海" layout="none">
            <AbsoluteFill style={{ overflow: 'hidden' }}>
              <OffthreadVideo
                src={staticFile('assets/v2_jimeng/s06_clouds_birds_bright_m2v.mp4')}
                muted
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  transform: `scale(${interpolate(p, [0, 1], [1.02, 1.07])})`,
                }}
              />
            </AbsoluteFill>
          </Sequence>
        )}
        {showCloudFront && (
          <Sequence name="S06_V3_前景水彩撕纸云团" layout="none">
            <Img
              src={staticFile('assets/v2_gpt_stickers/s06_cloud_front.png')}
              style={{
                position: 'absolute',
                left: -120 + cloudFrontX,
                bottom: -45 - cloudFrontY,
                width: 2160,
                height: 1215,
                objectFit: 'cover',
                opacity: 0.72,
                pointerEvents: 'none',
              }}
            />
          </Sequence>
        )}
      </AbsoluteFill>
    );
  }

  const content = (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      {/* Optional Jimeng 5.5 atmospheric paper-cloud & city backdrop (V2 or optional blend) */}
      {showPaperBg && (isV2 || props.叠加即梦云海氛围 > 0.01) && (
        <Sequence name="S06_V2_即梦5.5纸云海氛围层" layout="none">
          <AbsoluteFill
            style={{
              opacity: isV2 ? 1 : props.叠加即梦云海氛围,
              transform: `scale(${interpolate(p, [0, 1], [1.01, 1.08])})`,
              pointerEvents: 'none',
            }}
          >
            <Img
              src={staticFile('assets/v2_jimeng/s06_clouds_city_bg.png')}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </AbsoluteFill>
        </Sequence>
      )}

      {/* Layer 1: Far torn rice-paper clouds (V1, V4 & V5 subtle upper horizon atmosphere) */}
      {(isV1 || isV4 || isV5) && showCloudBack && (
        <Sequence name="S06_远景薄绵撕纸云海" layout="none">
          <Img
            src={staticFile('assets/v2_gpt_stickers/s06_cloud_back.png')}
            style={{
              position: 'absolute',
              left: -110 + cloudBackX,
              bottom: 360,
              width: 2140,
              height: 1204,
              objectFit: 'cover',
              opacity: isV5 ? 0.24 : isV4 ? 0.30 : 0.36,
              pointerEvents: 'none',
            }}
          />
        </Sequence>
      )}

      {/* Layer 2: High-altitude aerial riverside city with diagonal river flight corridor (V1 pale / V4 sculpted / V5 V2-style sculpted stone-paper + realistic clouds) */}
      {(isV1 || isV4 || isV5) && showLandmarks && (
        <Sequence
          name={
            isV5
              ? 'S06_V5_V2立体纸感江城与绕城真云'
              : isV4
              ? 'S06_V4_立体江城高空底图'
              : 'S06_V1_浅灰江城高空底图'
          }
          layout="none"
        >
          <AbsoluteFill style={{ pointerEvents: 'none' }}>
            <Img
              src={staticFile(
                isV5
                  ? 'assets/v2_gpt_stickers/s06_v5_river_city_clouds.png'
                  : isV4
                  ? 'assets/v2_gpt_stickers/s06_v4_sculpted_river_city.png'
                  : 'assets/v2_gpt_stickers/s06_aerial_river_city.png'
              )}
              style={{
                position: 'absolute',
                left: -40 + props.左次地标X * 0.4 + interpolate(p, [0, 1], [18, -28]) * parallax,
                top: isV5
                  ? props.左次地标Y * 0.4
                  : props.左次地标Y * 0.4 + interpolate(leftTowerReveal, [0, 1], [22, 0]),
                width: 2000,
                height: 1125,
                objectFit: 'cover',
                opacity: isV5
                  ? 0.96
                  : interpolate(
                      leftTowerReveal,
                      [0, 0.35, 1],
                      [0.86, 0.94, isV4 ? 0.96 : 0.92]
                    ),
                // V5: lift heavy blacks into matte stone-paper editorial tone (lighter & papery like V4, yet cool-ash enough to separate from warm-cream bottom clouds & origami birds)
                filter: isV5
                  ? 'brightness(1.16) contrast(0.76) sepia(0.16) saturate(0.68)'
                  : undefined,
                transform: `scale(${interpolate(p, [0, 1], [1.01, 1.07]) * props.右主地标缩放})`,
                transformOrigin: isV5 ? 'center center' : 'center 58%',
                maskImage: isV5
                  ? 'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.82) 10%, black 22%, black 100%)'
                  : 'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.72) 15%, black 30%, black 100%)',
                WebkitMaskImage: isV5
                  ? 'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.82) 10%, black 22%, black 100%)'
                  : 'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.72) 15%, black 30%, black 100%)',
              }}
            />
          </AbsoluteFill>
        </Sequence>
      )}

      {/* Layer 3: Midground drifting torn-paper clouds (V1 sparse / V4 lush / V5 solid opaque V4-style under-cloud wave) */}
      {(isV1 || isV4 || isV5) && showCloudMid && (
        <Sequence name="S06_中景流动撕纸云海" layout="none">
          <Img
            src={staticFile('assets/v2_gpt_stickers/s06_cloud_mid.png')}
            style={{
              position: 'absolute',
              left: -130 + cloudMidX,
              bottom: (isV4 || isV5 ? -95 : -210) + cloudMidY,
              width: 2180,
              height: 1226,
              objectFit: 'cover',
              opacity: isV5 ? 1 : isV4 ? 0.72 : 0.42,
              filter: 'drop-shadow(0 -8px 18px rgba(40, 34, 24, 0.08))',
              pointerEvents: 'none',
            }}
          />
        </Sequence>
      )}

      {/* Layer 4: Dual-depth migrating origami birds flock */}
      {showBirds && (
        <Sequence name="S06_双层折纸飞鸟迁徙浪潮" layout="none">
          <AbsoluteFill style={{ pointerEvents: 'none' }}>
            {/* Midground luminous 3D origami paper-birds flock wave (GPT transparent PNG) */}
            <Img
              src={staticFile('assets/v2_gpt_stickers/s06_origami_birds_wave.png')}
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                opacity: waveOpacity,
                transform: `translate3d(${waveX}px, ${waveY}px, 0) scale(${waveScale})`,
                filter: 'drop-shadow(0 12px 18px rgba(45, 36, 26, 0.14))',
              }}
            />

            {/* Foreground animated flapping 3D origami hero birds (GPT 3x2 sheet) */}
            {props.显示前景振翅单鸟 &&
              HERO_BIRDS.map((bird) => (
                <SpriteBird
                  key={bird.id}
                  spec={bird}
                  frame={frame}
                  startFrame={props.飞鸟入画帧}
                  speedMult={props.飞鸟速度倍率}
                />
              ))}
          </AbsoluteFill>
        </Sequence>
      )}

      {/* Layer 5A-V5: Upper pure white realistic clouds with delicate translucent feathered edges */}
      {isV5 && showCloudFront && (
        <Sequence name="S06_V5_上方纯白柔边真实流云" layout="none">
          <Img
            src={staticFile('assets/v2_gpt_stickers/s06_v5_realistic_clouds_white.png')}
            style={{
              position: 'absolute',
              left: -135 + cloudTopX * 0.72,
              top: -22 + cloudTopY * 0.8,
              width: 2190,
              height: 1232,
              objectFit: 'cover',
              opacity: 0.92,
              pointerEvents: 'none',
            }}
          />
        </Sequence>
      )}

      {/* Layer 5A (V4 & V5): Top lightweight drifting paper cloud wisps softly fusing with upper sky */}
      {(isV4 || isV5) && showCloudFront && (
        <Sequence name="S06_顶部轻盈撕纸流云点缀" layout="none">
          <Img
            src={staticFile('assets/v2_gpt_stickers/s06_v4_cloud_top_wisps.png')}
            style={{
              position: 'absolute',
              left: -130 + cloudTopX * (isV5 ? 1.08 : 1),
              top: -18 + cloudTopY,
              width: 2180,
              height: 1226,
              objectFit: 'cover',
              opacity: isV5 ? 0.76 : 0.88,
              filter: 'drop-shadow(0 10px 20px rgba(34, 28, 20, 0.08))',
              pointerEvents: 'none',
            }}
          />
        </Sequence>
      )}

      {/* Layer 5B: Foreground lush watercolor torn-paper cloud wave (V5 fully opaque V4-style bottom clouds; V2 & V4 full rich; V1 lower) */}
      {showCloudFront && (
        <Sequence name="S06_前景厚磅水彩撕纸云团" layout="none">
          <Img
            src={staticFile('assets/v2_gpt_stickers/s06_cloud_front.png')}
            style={{
              position: 'absolute',
              left: -140 + cloudFrontX,
              bottom: (isV1 ? -185 : isV4 || isV5 ? -45 : -35) - cloudFrontY,
              width: 2200,
              height: 1238,
              objectFit: 'cover',
              opacity: isV1 ? 0.68 : isV5 ? 1 : 0.96,
              filter: 'drop-shadow(0 -12px 24px rgba(34, 28, 20, 0.12))',
              pointerEvents: 'none',
            }}
          />
        </Sequence>
      )}
    </AbsoluteFill>
  );

  if (isTransparentExport) {
    return <AbsoluteFill style={{ backgroundColor: 'transparent' }}>{content}</AbsoluteFill>;
  }

  return (
    <EditorialPaper variant="light" showGrid={false} textureOpacity={0.34} pushScaleEnd={1.04}>
      {content}
    </EditorialPaper>
  );
};
