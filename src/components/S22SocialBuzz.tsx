import React, { useId } from 'react';
import {
  AbsoluteFill,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { EASE_CINEMATIC, SPRING_SNAPPY, easeReveal, staggerSpring } from '../utils/motion';
import { DEFAULT_S22_PROPS, S22Props } from '../schemas/s22Schema';
import {useSceneDuration} from '../utils/sceneDuration';

const ORBIT = { cx: 960, cy: 515, rx: 590, ry: 195, tilt: -16 };
const ROTATION_RADIANS = ORBIT.tilt * Math.PI / 180;
const COS_TILT = Math.cos(ROTATION_RADIANS);
const SIN_TILT = Math.sin(ROTATION_RADIANS);
const SUBTITLE_SAFE_Y = 940;

const PHONE_PHOTOS = [
  { src: 'assets/photos/s22/1.jpg', whiteBg: true },
  { src: 'assets/photos/s22/2.jpg', whiteBg: true },
  { src: 'assets/photos/s22/3.jpg', whiteBg: true },
  { src: 'assets/photos/s22/4.jpg', whiteBg: true },
  { src: 'assets/photos/s22/5.jpg', whiteBg: false },
];

const SOCIAL_STICKERS = [
  { file: 's22_icon_heart.png', size: 172, rotation: -8 },
  { file: 's22_icon_like.png', size: 164, rotation: 7 },
  { file: 's22_icon_fire.png', size: 170, rotation: -6 },
  { file: 's22_icon_star.png', size: 159, rotation: 8 },
  { file: 's22_icon_comment.png', size: 176, rotation: -5 },
  { file: 's22_icon_share.png', size: 162, rotation: 6 },
];

/** S22：承接 S21 尾帧，定格为手机画面，彩色互动贴纸从手机前后环绕。 */
export const S22SocialBuzz: React.FC<Partial<S22Props>> = (rawProps) => {
  const props: S22Props = { ...DEFAULT_S22_PROPS, ...rawProps };
  const frame = useCurrentFrame();
  const cut=useSceneDuration();
  const { fps } = useVideoConfig();
  const frontGradientId = useId();

  const layer = props.导出图层;
  const showBg = layer === 'all' || layer === 'gray_backdrop';
  const showPhone = layer === 'all' || layer === 'phone_trending';
  const showStickers = layer === 'all' || layer === 'social_stickers';

  const grayProg = easeReveal(frame, 0, 16, EASE_CINEMATIC);
  const phoneSp = staggerSpring(frame, fps, props.手机弹出帧, SPRING_SNAPPY);
  const ringStart = props.贴纸爆发帧 - 4;
  const ringProg = easeReveal(frame, ringStart, 14);
  const drawnArc = 100 * ringProg;
  const showRing = props.显示立体环线 && ringProg > 0;

  const activePhotoSpan = Math.max(1, cut - props.手机弹出帧);
  const firstPhotoEnd = props.手机弹出帧 + Math.round(activePhotoSpan / PHONE_PHOTOS.length) + 7;
  const remainingSpan = Math.max(1, cut - firstPhotoEnd);
  const photoIndex = frame < firstPhotoEnd
    ? 0
    : Math.min(
        PHONE_PHOTOS.length - 1,
        1 + Math.floor(((frame - firstPhotoEnd) * (PHONE_PHOTOS.length - 1)) / remainingSpan)
      );
  const activePhoto = PHONE_PHOTOS[photoIndex];

  const { cx, cy, rx, ry, tilt } = ORBIT;
  const rearArc = `M ${-rx} 0 A ${rx} ${ry} 0 0 1 ${rx} 0`;
  const frontArc = `M ${rx} 0 A ${rx} ${ry} 0 0 1 ${-rx} 0`;
  const glidePhase = (Math.max(0, frame - ringStart) * 0.072 * props.环绕速度) % 1;
  const highlightTail = glidePhase * 112 - 12;
  const highlightStart = Math.max(0, highlightTail);
  const highlightLength = Math.min(drawnArc, highlightTail + 12) - highlightStart;
  const orbitProgress = (frame - props.贴纸爆发帧) * 0.028 * props.环绕速度;

  const stickers = showStickers ? SOCIAL_STICKERS.map((sticker, idx) => {
    const sp = staggerSpring(frame, fps, props.贴纸爆发帧 + idx, SPRING_SNAPPY);
    const theta = 0.18 + idx * Math.PI * 2 / SOCIAL_STICKERS.length + orbitProgress;
    const depth = Math.sin(theta);
    const front = depth >= 0;
    const depthScale = front
      ? interpolate(depth, [0, 1], [0.98, 1.18])
      : interpolate(depth, [-1, 0], [0.76, 0.92]);
    const size = sticker.size * depthScale * sp;
    const lx = Math.cos(theta) * rx;
    const ly = depth * ry;
    const x = cx + lx * COS_TILT - ly * SIN_TILT;
    const floatY = Math.sin(frame * 0.16 + idx) * 8;
    // 图标经过屏幕正前方时稍向下掠过，为屏内主体留出空间。
    const screenClearance = front ? 85 * Math.max(0, 1 - ((x - cx) / 300) ** 2) ** 2 : 0;
    const y = Math.min(cy + lx * SIN_TILT + ly * COS_TILT + floatY + screenClearance, SUBTITLE_SAFE_Y - size / 2);

    return { ...sticker, idx, front, depth, sp, size, x, y };
  }) : [];

  const renderOrbitHalf = (front: boolean) => (
    <Sequence name={front ? 'S22_前半环与贴纸' : 'S22_后半环与贴纸'} layout="none">
      <AbsoluteFill style={{ pointerEvents: 'none' }}>
        {showRing && (
          <svg width="100%" height="100%" viewBox="0 0 1920 1080" aria-hidden="true">
            {front && (
              <defs>
                <linearGradient id={frontGradientId} x1="0%" y1="0%" x2="100%" y2="45%">
                  <stop offset="0%" stopColor="#C82825" />
                  <stop offset="46%" stopColor="#EB5E47" />
                  <stop offset="100%" stopColor="#C82825" />
                </linearGradient>
              </defs>
            )}
            <g transform={`translate(${cx} ${cy}) rotate(${tilt})`} fill="none" strokeLinecap="round">
              <path
                d={front ? frontArc : rearArc}
                pathLength={100}
                stroke={front ? `url(#${frontGradientId})` : '#C82825'}
                strokeWidth={front ? 7.5 : 4.5}
                opacity={front ? 0.96 : 0.55}
                strokeDasharray="100 100"
                strokeDashoffset={100 - drawnArc}
                style={{ filter: front ? 'drop-shadow(0 8px 16px rgba(200, 40, 37, 0.32))' : undefined }}
              />
              {front && highlightLength > 0 && (
                <path
                  d={frontArc}
                  pathLength={100}
                  stroke="#FFF1D5"
                  strokeWidth={3.5}
                  strokeDasharray={`${highlightLength} 100`}
                  strokeDashoffset={-highlightStart}
                  style={{ filter: 'drop-shadow(0 0 4px #FFD180)' }}
                />
              )}
            </g>
          </svg>
        )}
        {stickers.filter((sticker) => sticker.front === front && sticker.sp > 0.002).map((sticker) => {
          const { file, idx, depth, sp, size, rotation, x, y } = sticker;
          const sway = Math.sin(frame * 0.13 + idx) * 4;

          return (
            <Img
              key={file}
              src={staticFile(`assets/v2_jimeng/${file}`)}
              style={{
                position: 'absolute',
                left: x - size / 2,
                top: y - size / 2,
                width: size,
                height: size,
                objectFit: 'contain',
                opacity: interpolate(sp, [0, 0.35, 1], [0, 0.9, 1], { extrapolateRight: 'clamp' }),
                transform: `rotate(${rotation + sway}deg)`,
                filter: front
                  ? 'drop-shadow(0 16px 26px rgba(28, 27, 26, 0.28))'
                  : `contrast(${1 + depth * 0.12}) brightness(${1 + depth * 0.1})`,
              }}
            />
          );
        })}
      </AbsoluteFill>
    </Sequence>
  );

  return (
    <AbsoluteFill style={{ backgroundColor: showBg ? '#E8E2D6' : 'transparent', overflow: 'hidden' }}>
      {showBg && (
        <Sequence name="S22_定格变灰背景" layout="none">
          <AbsoluteFill>
            <Img
              src={staticFile('assets/v2_jimeng/s21_panda_last_frame.jpg')}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                filter: `grayscale(${grayProg}) contrast(${1 - grayProg * 0.07}) brightness(${1 - grayProg * 0.16}) blur(${grayProg * 4}px)`,
                transform: `scale(${interpolate(grayProg, [0, 1], [1.05, 1.1])})`,
                transformOrigin: '52% 42%',
              }}
            />
            <AbsoluteFill style={{ backgroundColor: 'rgba(244, 240, 232, 0.32)', opacity: grayProg }} />
            <AbsoluteFill
              style={{
                background: 'radial-gradient(ellipse at 50% 48%, rgba(28,27,26,0) 64%, rgba(28,27,26,0.28) 100%)',
                opacity: 1 - grayProg,
              }}
            />
          </AbsoluteFill>
        </Sequence>
      )}

      {showStickers && renderOrbitHalf(false)}

      {showPhone && (
        <Sequence name="S22_居中热搜手机框" layout="none">
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '49%',
              width: 666,
              height: 1000,
              marginLeft: -333,
              marginTop: -499,
              opacity: interpolate(phoneSp, [0, 0.3, 1], [0, 0.9, 1]),
              transform: `scale(${interpolate(phoneSp, [0, 1], [1.22, 1]) * props.手机缩放})`,
              filter: 'drop-shadow(0 28px 46px rgba(28, 27, 26, 0.34))',
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: 88,
                top: 68,
                width: 489,
                height: 862,
                borderRadius: 53,
                overflow: 'hidden',
                backgroundColor: activePhoto.whiteBg ? '#FFFFFF' : '#1B1A19',
                padding: activePhoto.whiteBg ? '22px 6px' : 0,
                boxSizing: 'border-box',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Img
                src={staticFile(activePhoto.src)}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: activePhoto.whiteBg ? 'contain' : 'cover',
                  objectPosition: '50% 50%',
                }}
              />
            </div>
            <Img
              src={staticFile('assets/v2_gpt_stickers/s22_phone_frame_9x16_v2.png')}
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain' }}
            />
          </div>
        </Sequence>
      )}

      {showStickers && renderOrbitHalf(true)}
    </AbsoluteFill>
  );
};
