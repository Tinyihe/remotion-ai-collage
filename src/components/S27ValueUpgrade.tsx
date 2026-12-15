import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { COLORS, FONTS } from './EditorialPrimitives';
import { useSharedPaperBackdrop } from '../v2/SharedPaperContext';
import { S26CollageWall } from './S26FastLifeCuts';
import { S26_TORN_EDGES, S26_TORN_PAPER } from './S26CollageData';
import { SPRING_EDITORIAL, SPRING_SNAPPY, breathe, easeReveal, staggerSpring } from '../utils/motion';
import { DEFAULT_S27_PROPS, S27Props } from '../schemas/s27Schema';

const S27A_KEYWORDS = [
  { text: '用户心智', hitFrame: 6, left: 220, top: 155, rot: -3.2, clipPath: S26_TORN_EDGES[0] },
  { text: '品牌资产', hitFrame: 20, left: 650, top: 385, rot: 2.4, clipPath: S26_TORN_EDGES[1] },
  { text: '长期主义', hitFrame: 34, left: 1010, top: 615, rot: -2, clipPath: S26_TORN_EDGES[2] },
] as const;

const cutout = (name: string) => staticFile(`assets/v2_jimeng/s27b_${name}_jimeng.png`);
const cards = [
  { x: 130, y: 205, w: 465, h: 292, angle: -9, image: 'card_old_billboard' },
  { x: 277, y: 534, w: 414, h: 240, angle: 5, image: 'card_wall_poster' },
  { x: 1285, y: 136, w: 419, h: 267, angle: 7, image: 'card_vintage_tv_paper' },
  { x: 1334, y: 452, w: 447, h: 325, angle: -5, image: 'card_vintage_radio' },
  { x: 535, y: 235, w: 850, h: 470, angle: 0, image: '' },
];
const cast = [
  { name: 'city_landmark_cutout', x: 126, bottom: 176, w: 800, h: 555, delay: 1 },
  { name: 'shanghai_girl_newspaper_v2', x: 690, bottom: 145, w: 540, h: 720, delay: 0 },
  { name: 'magnifying_eye', x: 1190, bottom: 274, w: 520, h: 485, delay: 3 },
];

export const S27ValueUpgrade: React.FC<Partial<S27Props>> = (rawProps) => {
  const props: S27Props = { ...DEFAULT_S27_PROPS, ...rawProps };
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const layer = props.导出图层;
  const sharedPaper = useSharedPaperBackdrop();
  const showPaperBg = layer === 'all' || layer === 'paper_bg';
  const showS27a = layer === 'all' || layer === 's27a_stickers';
  const showBillboards = layer === 'all' || layer === 's27b_billboards';
  const showUpgrade = layer === 'all' || layer === 's27b_upgrade_cast';

  const splitF = props.转场切换帧;
  const inS27a = frame < splitF;
  const inS27b = frame >= splitF;

  const lift = Math.max(splitF + 4, props.广告牌倒下帧);
  const turnStart = lift + 10;
  const edge = Math.max(turnStart + 8, props.人物立起帧 + 10);
  const rotation = 180 * easeReveal(frame, turnStart, 2 * (edge - turnStart), Easing.inOut(Easing.cubic));
  const arc = Math.sin(rotation * Math.PI / 180);
  const tilt = easeReveal(frame, lift, 10) * (1 - rotation / 180);
  const wave = easeReveal(frame, edge + 3, 24);

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      {showPaperBg && inS27a && (
        <Sequence name="S27a_照片拼贴墙" durationInFrames={splitF} layout="none">
          <S26CollageWall recede={easeReveal(frame, 0, 14, Easing.inOut(Easing.quad))} />
        </Sequence>
      )}

      {showS27a && inS27a && (
        <Sequence name="S27a_三张关键词撕纸贴纸" durationInFrames={splitF} layout="none">
          <AbsoluteFill style={{ pointerEvents: 'none' }}>
            {S27A_KEYWORDS.map((card, index) => {
              const localFrame = frame - card.hitFrame;
              if (localFrame < 0) return null;

              const press = staggerSpring(frame, fps, card.hitFrame, SPRING_SNAPPY);
              const float = breathe(localFrame, 1.5, 96, index * 1.4) * easeReveal(localFrame, 9, 12);
              const y = -54 * (1 - press) + float;
              const scale = 1 + 0.30 * (1 - press);

              return (
                <div
                  key={card.text}
                  style={{
                    position: 'absolute',
                    left: card.left,
                    top: card.top,
                    width: 580,
                    height: 164,
                    opacity: interpolate(localFrame, [0, 2], [0.65, 1], { extrapolateRight: 'clamp' }),
                    transform: `translateY(${y}px) rotate(${card.rot}deg) scale(${scale})`,
                    filter: 'drop-shadow(0 15px 19px rgba(28, 27, 26, 0.23)) drop-shadow(0 3px 3px rgba(28, 27, 26, 0.15))',
                  }}
                >
                  <AbsoluteFill
                    style={{
                      backgroundColor: S26_TORN_PAPER,
                      clipPath: card.clipPath,
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxSizing: 'border-box',
                      paddingLeft: 30,
                      color: COLORS.ink,
                      fontFamily: FONTS.display,
                      fontSize: 88,
                      fontWeight: 400,
                      letterSpacing: 7,
                      lineHeight: 1,
                    }}
                  >
                    <div style={{ position: 'absolute', inset: 14, border: `1px solid ${COLORS.ink}` }} />
                    <div style={{ position: 'absolute', left: 26, top: 26, bottom: 26, width: 11, backgroundColor: COLORS.accentRed }} />
                    <div style={{ position: 'absolute', right: 26, top: 26, width: 6, height: 6, borderRadius: '50%', backgroundColor: COLORS.accentRed }} />
                    {card.text}
                  </AbsoluteFill>
                </div>
              );
            })}
          </AbsoluteFill>
        </Sequence>
      )}

      {showPaperBg && inS27b && !sharedPaper && (
        <Img src={staticFile('assets/v2_jimeng/s27_28_warm_cream_bg_jimeng.png')}
          style={{ width: '100%', height: '100%', objectFit: 'cover',
            transform: `scale(${1 + 0.03 * easeReveal(frame, splitF, 168 - splitF)})` }} />
      )}

      {showBillboards && inS27b && rotation < 180 && (
        <AbsoluteFill style={{ perspective: 1400 }}>
          {cards.map((card, i) => {
            const hero = !card.image;
            const enter = easeReveal(frame, splitF, hero ? 9 : 12 + i);
            const sweep = hero ? 0 : rotation / 180;
            const side = card.x < 960 ? -1 : 1;
            return (
              <div key={card.x} style={{
                position: 'absolute', left: card.x, top: card.y, width: card.w, height: card.h,
                overflow: 'hidden', borderRadius: hero ? 26 : 18, backfaceVisibility: 'hidden',
                backgroundColor: '#EAE4D8',
                boxShadow: '0 18px 35px rgba(28,27,26,.22)',
                opacity: 1 - sweep,
                transform: `translate3d(${side * sweep * 490}px,${(1-enter)*38 - tilt*16}px,${hero ? arc*96 : -sweep*420}px) rotateZ(${card.angle}deg) rotateX(${-6*tilt}deg) rotateY(${hero ? rotation : side*sweep*112}deg) scale(${0.96 + 0.04*enter})`,
              }}>
                <Img src={cutout(hero ? 'vintage_media_collage' : card.image)}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(0.92) sepia(0.14) contrast(1.12)' }} />
                {hero && <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
                  <span style={{ background: '#F4F0E8', color: '#1C1B1A', padding: '8px 32px',
                    fontFamily: FONTS.display, fontWeight: 400, fontSize: 94, letterSpacing: 8 }}>传统媒体</span>
                </AbsoluteFill>}
              </div>
            );
          })}
        </AbsoluteFill>
      )}

      {showUpgrade && inS27b && frame >= edge && (
        <AbsoluteFill style={{ perspective: 1400 }}>
          <AbsoluteFill style={{ transformOrigin: '50% 470px',
            transform: `translateZ(${arc*96}px) rotateX(${-6*tilt}deg) rotateY(${rotation-180}deg)` }}>
            <div style={{ position: 'absolute', left: 757, top: 198, width: 420, height: 420,
              borderRadius: '50%', background: '#DDD5C7', border: '2px solid rgba(28,27,26,0.22)' }} />
            <div style={{ position: 'absolute', left: 737, top: 178, width: 460, height: 460,
              borderRadius: '50%', border: '1.5px dashed rgba(28,27,26,0.20)' }} />
            <svg width="1920" height="940" style={{ position: 'absolute' }}>
              <path d="M938 475 H1152 L1190 445 L1224 500 L1266 338 L1310 559 L1355 448 L1383 475 H1790"
                fill="none" stroke="#1C1B1A" strokeWidth="8" pathLength="1"
                strokeDasharray="1" strokeDashoffset={1-wave} />
            </svg>
            {cast.map((item) => {
              const rise = staggerSpring(frame, fps, edge + item.delay, SPRING_EDITORIAL);
              const eye = item.name === 'magnifying_eye';
              const float = eye ? breathe(frame-edge, 3, 82) * rise : 0;
              return <Img key={item.name} src={cutout(item.name)} style={{
                position: 'absolute', left: item.x, bottom: item.bottom, width: item.w, height: item.h,
                objectFit: 'contain', objectPosition: 'center bottom', transformOrigin: 'center bottom',
                opacity: Math.min(1, rise*3),
                transform: `translate(${eye ? (1-rise)*120 : 0}px,${(1-rise)*42 + float}px) rotateX(${(1-rise)*57}deg) rotateZ(${eye ? -7*rise : 0}deg)`,
                filter: 'grayscale(1) contrast(1.12) drop-shadow(0 13px 12px rgba(28,27,26,.15))',
              }} />;
            })}
          </AbsoluteFill>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
