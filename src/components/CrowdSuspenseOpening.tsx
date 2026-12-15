import React from 'react';
import { useSharedPaperBackdrop } from '../v2/SharedPaperContext';
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';

const CROWD_SOURCES = [
  'assets/v2_jimeng/crowd_corridor_hero.jpg', // 0: 全屏走廊光影与拖影人流
  'assets/v2_jimeng/crowd_blur_screen.jpg',   // 1: 长曝光人影匆匆拖影
  'assets/v2_jimeng/crowd_overhead_01.jpg',   // 2: 俯拍人流长影
  'assets/v2_jimeng/crowd_commuters_02.jpg',  // 3: 车站大厅逆光通勤剪影
  'assets/v2_jimeng/crowd_station_03.jpg',    // 4: 街头十字路口匆匆人潮
  'assets/v2_jimeng/crowd_shadows_04.jpg',    // 5: 逆光侧影群像
] as const;

type ToneVariant = 'light' | 'mid' | 'deep';

const TONE_FILTER: Record<ToneVariant, string> = {
  light: 'grayscale(100%) sepia(0.24) contrast(1.12) brightness(1.03)',
  mid: 'grayscale(100%) sepia(0.22) contrast(1.20) brightness(0.94)',
  deep: 'grayscale(100%) sepia(0.18) contrast(1.30) brightness(0.84)',
};

const FOCUS_PRESETS = [
  '30% 35%',
  '50% 62%',
  '50% 45%',
  '45% 55%',
  '65% 55%',
  '25% 60%',
  '72% 60%',
  '40% 70%',
];

const TONES: ToneVariant[] = ['mid', 'deep', 'light', 'mid', 'light', 'deep'];

/** Deterministic fast hash for clean editorial random switching */
const hash2d = (a: number, b: number) => {
  const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return n - Math.floor(n);
};

export interface CrowdSuspenseOpeningProps {
  mode?: 'all' | 'crowd_video' | 'ripple_tiles';
  frostEndFrame?: number;
  rippleStartFrame?: number;
  rippleDurationFrames?: number;
  swapIntervalFrames?: number;
  tearStartFrame?: number;
  videoPlaybackRate?: number;
  tileBorderPx?: number;
}

export const CrowdSuspenseOpening: React.FC<CrowdSuspenseOpeningProps> = ({
  mode = 'all',
  frostEndFrame = 26,
  rippleStartFrame = 44,
  rippleDurationFrames = 24,
  swapIntervalFrames = 6,
  tearStartFrame = 152,
  videoPlaybackRate = 1.0,
  tileBorderPx = 5,
}) => {
  const frame = useCurrentFrame();
  const cols = 7;
  const rows = 5;
  const cellW = 1920 / cols;
  const cellH = 1080 / rows;
  const maxDist = Math.hypot(960 - cellW / 2, 540 - cellH / 2);
  const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
  const dropStartFrame = Math.min(rippleStartFrame - 8, frostEndFrame + 4);
  const drop = interpolate(frame, [dropStartFrame, rippleStartFrame], [0, 1], clamp);
  const fall = Math.pow(Math.max(0, (drop - 0.18) / 0.82), 2.4);
  const lift = Math.sin(Math.PI * Math.min(1, drop / 0.24));
  const edge = Math.min(1, drop * 5);
  const impact = frame - rippleStartFrame;
  const squash = interpolate(impact, [-1, 0, 2, 4], [0, 0.045, -0.017, 0], clamp);
  const shake = interpolate(impact, [-1, 0, 1, 2, 3], [0, 4, -2.5, 1, 0], clamp);
  const frost = frostEndFrame > 0 ? Math.min(1, frame / frostEndFrame) : 1;
  const blur = interpolate(frost, [0, 0.45, 1], [26, 8, 0]);
  const veil = interpolate(frost, [0, 0.45, 1], [0.78, 0.36, 0]);
  const heroSize = 1;
  const targetScaleX = (cellW * heroSize) / 1920;
  const targetScaleY = (cellH * heroSize) / 1080;
  const heroScaleX = 1 + (targetScaleX - 1) * fall;
  const heroScaleY = 1 + (targetScaleY - 1) * fall;
  const waveFrames = Math.min(12, rippleDurationFrames - 1);
  const travel = rippleDurationFrames - waveFrames;
  const swapStartFrame = rippleStartFrame + rippleDurationFrames + 4;
  const beat = Math.floor((frame - swapStartFrame) / swapIntervalFrames);
  const centerStep = Math.floor(beat / 2);
  const centerCurrent = (centerStep + 1) % CROWD_SOURCES.length;
  const ringRadius = Math.max(0, (impact - waveFrames * 0.28) / travel * maxDist);
  const seamStart = Math.max(swapStartFrame, tearStartFrame - 10);
  const seamOpacity = interpolate(frame, [seamStart, Math.max(seamStart + 1, tearStartFrame - 1)], [0, 0.65], clamp);

  const sharedPaper = useSharedPaperBackdrop();
  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: mode === 'all' && !sharedPaper ? '#F4F0E8' : 'transparent'}}>
      <AbsoluteFill style={{transform: shake !== 0 ? `translate3d(${shake * 0.7}px, ${shake}px, 0)` : undefined}}>
        {mode !== 'crowd_video' && frame >= dropStartFrame && (
          <AbsoluteFill style={{perspective: 1400}}>
            {Array.from({length: cols * rows}, (_, idx) => {
              const col = idx % cols;
              const row = Math.floor(idx / cols);
              const dx = (col - (cols - 1) / 2) * cellW;
              const dy = (row - (rows - 1) / 2) * cellH;
              const dist = Math.hypot(dx, dy);
              if (!dist) return null;
              const normWaveDist = dist / maxDist;
              const phase = Math.max(0, Math.min(1, (impact - normWaveDist * travel) / waveFrames));
              const crest = interpolate(phase, [0, 0.28, 0.72, 0.86, 1], [0, 1, 0, -0.11, 0], clamp);
              const awake = Math.min(1, phase / 0.28);
              const nx = dx / dist;
              const ny = dy / dist;
              const liftZ = 94;
              const angle = 18;
              const scale = 1 - 0.06 * (1 - awake) + crest * 0.11;
              const base = (idx * 7 + row * 3) % CROWD_SOURCES.length;
              const r = beat >= 0 ? hash2d(idx, beat) : 0;
              const current = beat >= 0 && r > 0.8 ? (base + 1 + Math.floor(r * 17) + beat) % CROWD_SOURCES.length : base;
              const dimOpacity = (1 - awake) * 0.32;
              const isMoving = crest !== 0 || awake < 1;
              return (
                <div key={idx} style={{
                  position: 'absolute', left: col * cellW, top: row * cellH, width: cellW, height: cellH,
                  padding: tileBorderPx, boxSizing: 'border-box', background: '#FAF6EE',
                  opacity: 0.84 + 0.16 * awake,
                  transform: isMoving
                    ? `translate3d(${nx * crest * 12}px,${ny * crest * 12}px,${crest * liftZ}px) rotateY(${nx * crest * angle}deg) rotateX(${-ny * crest * angle}deg) scale(${scale})`
                    : undefined,
                  boxShadow: '0 4px 12px rgba(28,27,26,0.22)',
                  zIndex: crest > 0.15 ? 2 : 1,
                }}>
                  <div style={{position: 'relative', overflow: 'hidden', height: '100%'}}>
                    <Img
                      src={staticFile(CROWD_SOURCES[current])}
                      style={{
                        position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover',
                        objectPosition: FOCUS_PRESETS[(idx * 5 + col) % FOCUS_PRESETS.length],
                        transform: `scale(${1.38 + (idx % 4) * 0.08})`,
                        filter: TONE_FILTER[TONES[(idx + row) % TONES.length]],
                      }}
                    />
                    {dimOpacity > 0.01 && (
                      <div style={{position: 'absolute', inset: 0, backgroundColor: '#1C1B1A', opacity: dimOpacity}}/>
                    )}
                  </div>
                </div>
              );
            })}
          </AbsoluteFill>
        )}
        {mode !== 'ripple_tiles' && (
          <AbsoluteFill style={{perspective: 1400, pointerEvents: 'none', zIndex: 2}}>
            <div style={{
              position: 'absolute', left: 0, top: 0, width: 1920, height: 1080,
              boxSizing: 'border-box', overflow: 'hidden',
              background: '#FAF6EE',
              transformOrigin: '50% 50%',
              transform: `translate3d(0, 0, ${lift * 25}px) rotateX(${edge * (1 - fall) * 4}deg) scale(${heroScaleX * (1 + squash)}, ${heroScaleY * (1 - squash)})`,
              boxShadow: edge > 0.01 ? '0 18px 36px rgba(28,27,26,0.34)' : undefined,
            }}>
              <div style={{
                position: 'absolute',
                inset: edge > 0.01 ? `${(tileBorderPx / Math.max(0.12, heroScaleY)) * edge}px ${(tileBorderPx / Math.max(0.12, heroScaleX)) * edge}px` : 0,
                overflow: 'hidden',
              }}>
                {beat >= 0 ? (
                  <Img
                    src={staticFile(CROWD_SOURCES[centerCurrent])}
                    style={{
                      width: '100%', height: '100%', objectFit: 'cover',
                      objectPosition: FOCUS_PRESETS[(17 + centerStep * 3) % FOCUS_PRESETS.length],
                      transform: 'scale(1.38)',
                      filter: TONE_FILTER[TONES[centerStep % TONES.length]],
                    }}
                  />
                ) : (
                  <OffthreadVideo muted startFrom={10} playbackRate={videoPlaybackRate}
                    src={staticFile('assets/v2_jimeng/crowd_corridor_walking_v2.mp4')}
                    style={{
                      width: '100%', height: '100%', objectFit: 'cover',
                      transform: blur > 0.1 ? `scale(${1 + blur / 240})` : undefined,
                      filter: blur > 0.1
                        ? `blur(${blur}px) grayscale(100%) sepia(0.22) contrast(1.10) brightness(1.02)`
                        : 'grayscale(100%) sepia(0.22) contrast(1.10) brightness(1.02)',
                    }}/>
                )}
                {veil > 0 && <AbsoluteFill style={{background: '#F4F0E8', opacity: veil}}/>}
                {veil > 0 && <AbsoluteFill style={{opacity: veil * 0.87, backgroundPositionX: frost * 12,
                  backgroundImage: 'repeating-linear-gradient(90deg,rgba(255,253,248,0.44) 0 5px,rgba(28,27,26,0.04) 5px 13px)'}}/>}
              </div>
            </div>
          </AbsoluteFill>
        )}
        {mode !== 'crowd_video' && ringRadius > 0 && impact < rippleDurationFrames && (
          <svg width={1920} height={1080} style={{position: 'absolute', zIndex: 1, opacity: 0.5 * (1 - impact / rippleDurationFrames)}}>
            <circle cx={960} cy={540} r={ringRadius} fill="none" stroke="#FAF6EE" strokeWidth={9}/>
            <circle cx={960} cy={540} r={Math.max(0, ringRadius - 8)} fill="none" stroke="#C82825" strokeWidth={2}/>
          </svg>
        )}
        {mode !== 'crowd_video' && seamOpacity > 0 && (
          <div style={{position: 'absolute', zIndex: 3, top: 40, bottom: 140, left: '50%',
            borderLeft: '2px dashed rgba(200,40,37,0.55)', opacity: seamOpacity}}/>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
