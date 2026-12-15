import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { useSceneDuration } from '../utils/sceneDuration';
import { S21Props } from '../schemas/s21Schema';

/**
 * S21（100.60s–102.72s，53 帧 @ 25fps）：成都东裸眼 3D 大屏大熊猫探头招手
 */
export const S21ChengduPanda3D: React.FC<S21Props> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durationInFrames = useSceneDuration();

  const layer = props.导出图层;
  const showVideo = layer === 'all' || layer === 'panda_video';
  const showFrame = (layer === 'all' || layer === 'cinema_frame') && props.显示胶片压边;
  const isTransparent = layer !== 'all' && layer !== 'panda_video';

  // 当前输出帧覆盖到约 5.00 秒时，使用与 S22 相同的精确尾帧。
  const sourceFrameAtEnd = props.视频起始帧偏移 + (frame + 1) * props.视频倍速;
  const showLastFrame = Math.round(sourceFrameAtEnd) >= Math.round(5 * fps);
  const scale = interpolate(
    frame,
    [0, Math.max(1, durationInFrames - 1)],
    [1.01, 1.01 + props.镜头微推幅度],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.quad) }
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: isTransparent ? 'transparent' : '#1C1B1A',
        overflow: 'hidden',
      }}
    >
      {/* 轨道 1：成都东裸眼 3D 大熊猫实拍动态视频 */}
      {showVideo && (
        <Sequence name="S21_01_成都裸眼3D大熊猫" from={0} durationInFrames={durationInFrames}>
          <AbsoluteFill
            style={{
              transform: `scale(${scale})`,
              transformOrigin: '52% 42%',
            }}
          >
            {showLastFrame ? (
              <Img
                src={staticFile('assets/v2_jimeng/s21_panda_last_frame.jpg')}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <OffthreadVideo
                src={staticFile('assets/v2_jimeng/s21_chengdu_panda_3d_m2v.mp4')}
                startFrom={props.视频起始帧偏移}
                playbackRate={props.视频倍速}
                muted
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            )}
          </AbsoluteFill>
        </Sequence>
      )}

      {/* 轨道 2：纸媒胶片统一暗角与极细边框 */}
      {showFrame && (
        <Sequence name="S21_02_胶片统一压边" from={0} durationInFrames={durationInFrames}>
          <AbsoluteFill
            style={{
              background:
                'radial-gradient(ellipse at 50% 48%, rgba(28,27,26,0) 64%, rgba(28,27,26,0.28) 100%)',
              pointerEvents: 'none',
            }}
          />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};
