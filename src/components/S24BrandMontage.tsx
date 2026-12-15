import React from 'react';
import {
  AbsoluteFill,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { useSceneDuration } from '../utils/sceneDuration';
import { useV2Scene } from '../v2/SharedPaperContext';
import { COLORS, FONTS } from './EditorialPrimitives';
import { DEFAULT_S24_PROPS, S24Props } from '../schemas/s24Schema';

const BRAND_CLIPS = [
  {
    id: 'arey', label: '01 · CHINA BRANDS · HSR LANDMARK', src: 'assets/videos/s24_arey.mp4',
    filter: 'brightness(1.02) contrast(1.06) saturate(0.96)',
  },
  {
    id: 'bright', label: '02 · CHINA BRANDS · HSR LANDMARK', src: 'assets/videos/s24_bright.mp4',
    filter: 'brightness(1.18) contrast(1.08) saturate(1.02)',
  },
  {
    id: 'fast2', label: '03 · CHINA BRANDS · HSR LANDMARK', src: 'assets/videos/s24_fast2.mp4',
    filter: 'brightness(1.04) contrast(1.05) saturate(0.96)',
  },
  {
    id: 'nanjing', label: '04 · CHINA BRANDS · HSR LANDMARK', src: 'assets/videos/s24_nanjing_fast.mp4',
    filter: 'brightness(1.03) contrast(1.06) saturate(0.98)',
  },
  {
    id: 'wechat', label: '05 · CHINA BRANDS · HSR LANDMARK', src: 'assets/videos/s24_wechat.mp4',
    filter: 'brightness(1.06) contrast(1.07) saturate(0.96)',
  },
];

/**
 * S24（109.28s–118.48s，230 帧 @ 25fps）：各赛道中国品牌高铁地标满屏混剪
 * - 全部 muted 静音、单实例 Sequence 切镜零闪烁、无白闪
 */
export const S24BrandMontage: React.FC<Partial<S24Props>> = (rawProps) => {
  const props: S24Props = { ...DEFAULT_S24_PROPS, ...rawProps };
  const frame = useCurrentFrame();
  const durationInFrames = useSceneDuration();
  const isV2 = useV2Scene();

  const layer = props.导出图层;
  const isTransparentExport = layer === 'editorial_chrome';
  const showVideos = layer === 'all' || layer === 'brand_videos';
  const showChrome = layer === 'all' || layer === 'editorial_chrome';

  const segLen = Math.max(20, props.单段播放帧数);
  const activeIdx = Math.floor(frame / segLen) % BRAND_CLIPS.length;
  const activeClip = BRAND_CLIPS[activeIdx];
  const localF = frame % segLen;

  const segments: Array<{ start: number; duration: number; clipIdx: number; key: string }> = [];
  let cursor = 0;
  let i = 0;
  while (cursor < durationInFrames) {
    const dur = Math.min(segLen, durationInFrames - cursor);
    segments.push({ start: cursor, duration: dur, clipIdx: i % BRAND_CLIPS.length, key: `b_${i}` });
    cursor += dur;
    i += 1;
  }

  const pushScale = interpolate(localF, [0, segLen], [1.01, 1.01 + props.微推镜幅度], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{
      backgroundColor: isTransparentExport ? 'transparent' : isV2 ? '#403B36' : '#141312',
      overflow: 'hidden',
    }}>
      {showVideos &&
        segments.map((seg) => {
          const clip = BRAND_CLIPS[seg.clipIdx];
          return (
            <Sequence
              key={seg.key}
              name={`S24_${clip.id}`}
              from={seg.start}
              durationInFrames={seg.duration}
              {...(isV2 ? { premountFor: 10 } : { layout: 'none' as const })}
            >
              <AbsoluteFill style={{ overflow: 'hidden' }}>
                <OffthreadVideo
                  src={staticFile(clip.src)}
                  muted
                  pauseWhenBuffering={isV2 || undefined}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transform: `scale(${pushScale})`,
                    filter: isV2 ? clip.filter : undefined,
                  }}
                />
              </AbsoluteFill>
            </Sequence>
          );
        })}

      {showChrome && props.显示角标 && (
        <Sequence name="S24_纸媒角标" layout="none">
          <AbsoluteFill style={{ pointerEvents: 'none' }}>
            <div
              style={{
                position: 'absolute',
                left: 56,
                top: 48,
                padding: '8px 16px',
                backgroundColor: 'rgba(244, 240, 232, 0.90)',
                borderLeft: `4px solid ${COLORS.accentRed}`,
                boxShadow: '0 8px 20px rgba(0, 0, 0, 0.24)',
                fontFamily: FONTS.sans,
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: '0.14em',
                color: COLORS.ink,
              }}
            >
              {activeClip.label}
            </div>
            <div style={{ position: 'absolute', right: 56, top: 56, display: 'flex', gap: 8 }}>
              {BRAND_CLIPS.map((c, idx) => (
                <div
                  key={c.id}
                  style={{
                    width: idx === activeIdx ? 30 : 8,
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
