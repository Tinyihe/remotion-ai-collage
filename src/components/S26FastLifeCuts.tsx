import React from 'react';
import {
  AbsoluteFill,
  Img,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { COLORS } from './EditorialPrimitives';
import {
  S26_COLLAGE_CARDS,
  S26_CUT_IMAGES,
  S26_PAPER_BACKGROUND,
  S26_TORN_PAPER,
} from './S26CollageData';
import { DEFAULT_S26_PROPS, S26Props } from '../schemas/s26Schema';

const COLLAGE_START_FRAME = 54;
const COLLAGE_SETTLE_FRAME = 78; // 79 帧组合的最后可见帧
const BURST_DURATION = COLLAGE_SETTLE_FRAME - COLLAGE_START_FRAME;
const PHOTO_INSET = 13;
const MIN_CUT_FRAMES = 3;

const EDGE_MASK = 'radial-gradient(ellipse 46% 46% at 50% 50%, transparent 0%, rgba(0, 0, 0, 0.16) 52%, rgba(0, 0, 0, 0.84) 82%, black 100%)';
const EDGE_TRAILS = [
  { zoom: 0.038, blur: 3.5, opacity: 0.42 },
  { zoom: 0.082, blur: 8, opacity: 0.34 },
];
const cutPhotoStyle: React.CSSProperties = {
  position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover',
};

const S26FocusCut: React.FC<{
  image: (typeof S26_CUT_IMAGES)[number];
  index: number;
  activeIndex: number;
  duration: number;
  localFrame: number;
}> = ({ image, index, activeIndex, duration, localFrame }) => {
  const visible = index === activeIndex;
  const progress = visible ? localFrame / (duration - 1) : 0;
  const isLastCut = index === S26_CUT_IMAGES.length - 1;
  const src = staticFile(image.src);
  let scale = 1.02;
  let blurIntensity = index === 0 ? 0.15 : 0.52;

  if (visible && localFrame > 0) {
    const atExit = localFrame === duration - 1;
    if (isLastCut) {
      scale += 0.06 * (1 - (1 - progress) ** 2);
    } else {
      scale = atExit ? 1.24 : 1.07 + 0.06 * (localFrame - 1) / Math.max(1, duration - 3);
    }
    blurIntensity = atExit ? (isLastCut ? 0.2 : 0.95) : 0.14;
  }

  return (
    <AbsoluteFill style={{ overflow: 'hidden', visibility: 'visible', opacity: 1, zIndex: visible ? 20 : index === activeIndex - 1 ? 10 : 1 }}>
      <Img src={src} style={{ ...cutPhotoStyle, willChange: 'transform', transform: `scale(${scale})` }} />
      {EDGE_TRAILS.map((trail) => (
        <Img key={trail.zoom} src={src} style={{
          ...cutPhotoStyle,
          transform: `scale(${scale * (1 + trail.zoom * blurIntensity)})`,
          filter: `blur(${(trail.blur * blurIntensity).toFixed(1)}px)`,
          opacity: visible ? trail.opacity * blurIntensity : 0,
          maskImage: EDGE_MASK,
          WebkitMaskImage: EDGE_MASK,
        }} />
      ))}
    </AbsoluteFill>
  );
};

export const S26CollageWall: React.FC<{ burstFrame?: number; recede?: number }> = ({
  burstFrame,
  recede = 0,
}) => {
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ background: S26_PAPER_BACKGROUND, overflow: 'hidden' }}>
      <AbsoluteFill
        style={{
          transform: `scale(${1 - 0.04 * recede})`,
          opacity: 1 - 0.52 * recede,
          filter: `saturate(${1 - 0.35 * recede})`,
        }}
      >
        {S26_COLLAGE_CARDS.map((card, index) => {
          const image = S26_CUT_IMAGES[card.imageIndex];
          const isLastCut = card.imageIndex === S26_CUT_IMAGES.length - 1;
          const delay = isLastCut ? 0 : index % 3;
          const progress = burstFrame === undefined
            ? 1
            : Math.min(1.025, spring({
                fps,
                frame: Math.max(0, burstFrame - delay),
                durationInFrames: BURST_DURATION - delay,
                config: { damping: 16, stiffness: 132, mass: 0.8 },
              }));
          const remaining = 1 - progress;
          const direction = Math.sign(card.rot);
          const scale = 1 + remaining * (isLastCut ? 0.34 : -0.55);
          const depth = remaining * (isLastCut ? 82 : -112);
          const rotX = card.rotX + remaining * direction * 24;
          const rotY = card.rotY - remaining * direction * 29;
          const rot = card.rot + remaining * direction * 9;

          return (
            <div
              key={image.src}
              style={{
                position: 'absolute',
                left: card.x + remaining * (960 - card.w / 2 - card.x),
                top: card.y + remaining * (480 - card.h / 2 - card.y),
                width: card.w,
                height: card.h,
                zIndex: card.zIndex,
                transform: `perspective(1400px) translateZ(${depth}px) rotateX(${rotX}deg) rotateY(${rotY}deg) rotate(${rot}deg) scale(${scale})`,
                filter: 'drop-shadow(0 8px 12px rgba(28, 27, 26, 0.18)) drop-shadow(0 2px 2px rgba(28, 27, 26, 0.10))',
              }}
            >
              <AbsoluteFill style={{ backgroundColor: S26_TORN_PAPER, clipPath: card.clipPath }}>
                <Img
                  src={staticFile(image.src)}
                  style={{
                    position: 'absolute',
                    left: PHOTO_INSET,
                    top: PHOTO_INSET,
                    width: card.w - 2 * PHOTO_INSET,
                    height: card.h - 2 * PHOTO_INSET,
                    objectFit: 'cover',
                  }}
                />
              </AbsoluteFill>
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const S26FastLifeCuts: React.FC<Partial<S26Props>> = (rawProps) => {
  const props: S26Props = { ...DEFAULT_S26_PROPS, ...rawProps };
  const frame = useCurrentFrame();
  const inFastCuts = frame < COLLAGE_START_FRAME;
  const globalScale = 1 + 0.09 * Math.pow(Math.max(0, Math.min(1, frame / (COLLAGE_START_FRAME - 1))), 1.35);
  const showCuts = props.导出图层 === 'all' || props.导出图层 === 'fast_cuts';
  const showFrame = props.导出图层 === 'all' || props.导出图层 === 'paper_frame';

  const pairCount = S26_CUT_IMAGES.length / 2;
  const averageCut = COLLAGE_START_FRAME / S26_CUT_IMAGES.length;
  const preferredLeadCut = Math.round(averageCut + (props.单切帧数 - 8) * 0.25);

  const cuts = S26_CUT_IMAGES.map((image, index) => {
    // 每组两张共用固定时长，调节单切帧数时保留两张照片和 f54 锚点。
    const pair = Math.floor(index / 2);
    const start = Math.round(pair * COLLAGE_START_FRAME / pairCount);
    const end = Math.round((pair + 1) * COLLAGE_START_FRAME / pairCount);
    const leadDuration = Math.min(end - start - MIN_CUT_FRAMES, Math.max(MIN_CUT_FRAMES, preferredLeadCut));
    const isLead = index % 2 === 0;
    const from = isLead ? start : start + leadDuration;
    const duration = isLead ? leadDuration : end - from;
    return { image, from, duration };
  });
  const activeIndex = cuts.findIndex(({ from, duration }) => frame >= from && frame < from + duration);

  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: showCuts && inFastCuts ? '#F4F0E8' : 'transparent' }}>
      {showCuts && frame >= cuts[cuts.length - 1].from && (
        <AbsoluteFill style={{ isolation: 'isolate' }}>
          <S26CollageWall burstFrame={frame < COLLAGE_SETTLE_FRAME ? Math.max(0, frame - COLLAGE_START_FRAME) : undefined} />
        </AbsoluteFill>
      )}
      {showCuts && inFastCuts && (
        <AbsoluteFill style={{ transform: `scale(${globalScale})` }}>
          {cuts.map(({ image, from, duration }, index) => (
            <S26FocusCut key={image.src} image={image} index={index} activeIndex={activeIndex}
              duration={duration} localFrame={frame - from} />
          ))}
        </AbsoluteFill>
      )}



      {showFrame && inFastCuts && props.显示纸媒胶片边 && (
        <Sequence name="S26_纸媒细框" layout="none">
          <AbsoluteFill
            style={{
              border: '18px solid #F4F0E8',
              boxSizing: 'border-box',
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: 28,
                top: 24,
                width: 12,
                height: 12,
                borderRadius: '50%',
                backgroundColor: COLORS.accentRed,
              }}
            />
          </AbsoluteFill>
        </Sequence>
      )}
    </AbsoluteFill>
  );
};
