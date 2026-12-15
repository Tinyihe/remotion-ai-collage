import React from 'react';
import {
  AbsoluteFill,
  Freeze,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { useSceneDuration } from '../utils/sceneDuration';
import { useV2Scene } from '../v2/SharedPaperContext';
import { COLORS, FONTS } from './EditorialPrimitives';
import { DEFAULT_S1213_PROPS, HEFEI_VIDEO_SRC, S1213Props } from '../schemas/s1213Schema';

const LANDMARK_CLIPS = [
  { id: 'beijing', label: '01 · BEIJING SOUTH HUB', src: 'assets/videos/s12_beijing.mp4' },
  { id: 'hongqiao', label: '02 · SHANGHAI HONGQIAO', src: 'assets/videos/s12_hongqiao.mp4' },
  { id: 'jinan', label: '03 · JINAN WEST HUB', src: 'assets/videos/s12_jinan.mp4' },
  { id: 'xian', label: '04 · XI’AN NORTH HUB', src: 'assets/videos/s12_xian.mp4' },
  { id: 'chengdu', label: '05 · CHENGDU EAST HUB', src: 'assets/videos/s13_chengdu.mp4' },
  { id: 'guangzhou', label: '06 · GUANGZHOU SOUTH', src: 'assets/videos/s13_guangzhou.mp4' },
  { id: 'hankou', label: '07 · HANKOU STATION', src: 'assets/videos/s13_hankou.mp4' },
  { id: 'hefei', label: '08 · HEFEI SOUTH HUB', src: HEFEI_VIDEO_SRC },
];

const HEFEI_INDEX = LANDMARK_CLIPS.length - 1;

/**
 * S12-13（55.84s–66.72s，272 帧 @ 25fps）：8 大枢纽创意地标屏满屏延时混剪
 * - 全部 muted 静音、单实例 Sequence 切镜防闪烁、无白闪、零硬写大字
 */
export const S1213LandmarkMontage: React.FC<Partial<S1213Props>> = (rawProps) => {
  const props: S1213Props = { ...DEFAULT_S1213_PROPS, ...rawProps };
  const frame = useCurrentFrame();
  const durationInFrames = useSceneDuration();
  const isV2 = useV2Scene();

  const layer = props.导出图层;
  const isTransparentExport = layer === 'editorial_frame';
  const showVideo = layer === 'all' || layer === 'video_montage';
  const showFrame = layer === 'all' || layer === 'editorial_frame';

  const hefeiDuration = Math.round(props.单段播放帧数);
  const earlierDuration = durationInFrames - hefeiDuration;
  const segments = LANDMARK_CLIPS.map((clip, index) => {
    const start = Math.round((index * earlierDuration) / HEFEI_INDEX);
    const end = index === HEFEI_INDEX
      ? durationInFrames
      : Math.round(((index + 1) * earlierDuration) / HEFEI_INDEX);
    return { clip, start, end };
  });
  const activeIdx = segments.findIndex(({ end }) => frame < end);
  const activeClip = LANDMARK_CLIPS[activeIdx];
  const hefeiIn = Math.min(props.合肥南入点帧, props.合肥南出点帧);
  const hefeiSpan = props.合肥南出点帧 - hefeiIn;
  const hefeiRate = Math.max(1, hefeiSpan / (hefeiDuration - 1));

  return (
    <AbsoluteFill style={{
      backgroundColor: isTransparentExport ? 'transparent' : isV2 ? '#403B36' : '#141312',
      overflow: 'hidden',
    }}>
      {showVideo &&
        segments.map(({ clip, start, end }) => {
          const isHefei = clip.id === 'hefei';
          const video = (
            <OffthreadVideo
              src={staticFile(clip.src)}
              muted
              pauseWhenBuffering={isV2 || undefined}
              trimBefore={isHefei ? hefeiIn : undefined}
              playbackRate={isHefei ? hefeiRate : 1}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          );

          return (
            <Sequence
              key={clip.id}
              name={`S12-13_${clip.id}`}
              from={start}
              durationInFrames={end - start}
              {...(isV2 ? { premountFor: 10 } : { layout: 'none' as const })}
            >
              <AbsoluteFill style={{ overflow: 'hidden' }}>
                {isHefei && hefeiSpan < hefeiDuration - 1 ? (
                  <Freeze frame={hefeiSpan} active={(localFrame) => localFrame >= hefeiSpan}>
                    {video}
                  </Freeze>
                ) : video}
              </AbsoluteFill>
            </Sequence>
          );
        })}

      {/* Subtle warm editorial corner index tag & red progress indicator (respects 140px bottom safe zone) */}
      {showFrame && props.显示站点角标 && (
        <Sequence name="S12-13_纸媒坐标角标" layout="none">
          <AbsoluteFill style={{ pointerEvents: 'none' }}>
            {/* Top-left crisp ivory paper station index */}
            <div
              style={{
                position: 'absolute',
                left: 56,
                top: 48,
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '8px 16px',
                backgroundColor: 'rgba(244, 240, 232, 0.90)',
                borderLeft: `4px solid ${COLORS.accentRed}`,
                boxShadow: '0 8px 20px rgba(0, 0, 0, 0.24)',
              }}
            >
              <div
                style={{
                  fontFamily: FONTS.sans,
                  fontSize: 14,
                  fontWeight: 700,
                  letterSpacing: '0.14em',
                  color: COLORS.ink,
                }}
              >
                {activeClip.label}
              </div>
            </div>

            {/* Subtle top-right 8-dot montage rhythm bar */}
            <div
              style={{
                position: 'absolute',
                right: 56,
                top: 56,
                display: 'flex',
                gap: 8,
              }}
            >
              {LANDMARK_CLIPS.map((c, idx) => (
                <div
                  key={c.id}
                  style={{
                    width: idx === activeIdx ? 28 : 8,
                    height: 6,
                    borderRadius: 3,
                    backgroundColor:
                      idx === activeIdx ? COLORS.accentRed : 'rgba(250, 246, 238, 0.55)',
                  }}
                />
              ))}
            </div>
          </AbsoluteFill>
        </Sequence>
      )}
    </AbsoluteFill>
  );
};
