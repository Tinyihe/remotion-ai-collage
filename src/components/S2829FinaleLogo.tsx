import React from 'react';
import {
  AbsoluteFill,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { COLORS, FONTS } from './EditorialPrimitives';
import { useSharedPaperBackdrop } from '../v2/SharedPaperContext';
import { SPRING_EDITORIAL, easeReveal, staggerSpring } from '../utils/motion';
import { DEFAULT_S2829_PROPS, S2829Props } from '../schemas/s2829Schema';

// 26 lightweight 240px thumbnails (~530KB total vs ~135MB originals) for silky-smooth Studio playback
const photos = Array.from(
  { length: 26 },
  (_, i) => `assets/mosaic_thumbs/tile_${String(i + 1).padStart(2, '0')}.jpg`,
);

// Mosaic grid shaped strictly by the Yongda logo icon silhouette (tilted D + two upper petals, no text).
const MARK_W = 840;
const MARK_H = 728;
const COLS = 8;
const ROWS = 7;
const CELL_W = MARK_W / COLS;
const CELL_H = MARK_H / ROWS;
const tiles = Array.from({ length: COLS * ROWS }, (_, i) => {
  const col = i % COLS;
  const row = Math.floor(i / COLS);
  return { x: col * CELL_W, y: row * CELL_H, w: CELL_W, h: CELL_H };
});

const Mosaic: React.FC<{ time: number }> = ({ time }) => {
  const exit = easeReveal(time, 78, 10);
  const pulse = Math.sin(Math.PI * 2 * (time - 38) / 40) * 0.015 * easeReveal(time, 38, 5);
  const landed = time >= 38;
  const flash = landed && time < 78;
  const beat = Math.floor(Math.max(0, Math.min(39, time - 38)) / 2.5);
  const maskUrl = staticFile('assets/logos/yongda_mark_separated_mask.png');
  return (
    <div style={{
      position: 'absolute', left: (1920 - MARK_W) / 2, top: 106, width: MARK_W, height: MARK_H,
      transform: `scale(${(1 + pulse) * (1 - exit)})`, opacity: 1 - exit,
      ...(landed ? {
        WebkitMaskImage: `url(${maskUrl})`,
        maskImage: `url(${maskUrl})`,
        WebkitMaskSize: `${MARK_W}px ${MARK_H}px`,
        maskSize: `${MARK_W}px ${MARK_H}px`,
        WebkitMaskRepeat: 'no-repeat',
        maskRepeat: 'no-repeat',
      } : {}),
    }}>
      {tiles.map(({ x, y, w, h }, i) => {
        const seed = (i * 19 + 7) % 56;
        const travel = landed ? 0 : 1 - easeReveal(time, seed % 10, 38 - seed % 10);
        const dx = x + w / 2 - MARK_W / 2;
        const dy = y + h / 2 - MARK_H / 2;
        const distance = Math.max(1, Math.hypot(dx, dy));
        const tick = Math.floor((beat + seed % 4) / 4);
        const shifted = flash && (seed + beat) % 4 === 0;
        const slot = (seed + 7 * beat) % 56;
        const tinted = flash && slot < 8;
        const colorSlot = ((beat * 8 + slot) * 7) % 20;
        const tint = colorSlot < 9 ? 'rgba(248,183,0,0.72)'
          : colorSlot < 16 ? 'rgba(89,182,52,0.68)' : 'rgba(223,54,130,0.64)';
        return <div key={i} style={{
          position: 'absolute', left: x, top: y, width: w + 1, height: h + 1, overflow: 'hidden',
          background: '#EAE4D8',
          ...(tinted ? { isolation: 'isolate' as const } : {}),
          ...(!landed ? {
            WebkitMaskImage: `url(${maskUrl})`,
            maskImage: `url(${maskUrl})`,
            WebkitMaskSize: `${MARK_W}px ${MARK_H}px`,
            maskSize: `${MARK_W}px ${MARK_H}px`,
            WebkitMaskPosition: `${-x}px ${-y}px`,
            maskPosition: `${-x}px ${-y}px`,
            WebkitMaskRepeat: 'no-repeat',
            maskRepeat: 'no-repeat',
            transform: `translate(${dx / distance * travel * 1060}px,${dy / distance * travel * 720}px) rotate(${travel * ((seed % 25) - 12)}deg)`,
          } : {}),
        }}>
          <Img src={staticFile(photos[(seed * 7 + tick * (1 + seed % 7)) % photos.length])}
            style={{ width: '100%', height: '100%', objectFit: 'cover',
              filter: 'grayscale(100%) contrast(1.18)',
              transform: shifted ? `scale(1.18) translateX(${seed % 2 ? 6 : -6}px)` : 'none' }} />
          {tinted && <AbsoluteFill style={{ backgroundColor: tint, mixBlendMode: 'multiply' }} />}
        </div>;
      })}
    </div>
  );
};

export const S2829FinaleLogo: React.FC<Partial<S2829Props>> = (rawProps) => {
  const props: S2829Props = { ...DEFAULT_S2829_PROPS, ...rawProps };
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const layer = props.导出图层;
  const sharedPaper = useSharedPaperBackdrop();
  const showPaper = layer === 'all' || layer === 'paper_bg';
  const showS28 = layer === 'all' || layer === 's28_minimal_stage';
  const showS29 = layer === 'all' || layer === 's29_yongda_logo';

  const time = frame * 188 / props.Logo出场帧;
  const stageOut = 1 - easeReveal(time, 184, 4);
  const first = easeReveal(time, 88, 32);
  const second = easeReveal(time, 128, 34);
  const titleLine = easeReveal(time, 88, 18);

  const logoSp = staggerSpring(frame, fps, props.Logo出场帧, SPRING_EDITORIAL);

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      {showPaper && (
        <AbsoluteFill>
          {!sharedPaper && (
            <Img src={staticFile('assets/v2_jimeng/s27_28_warm_cream_bg_jimeng.png')}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          )}
          {props.显示底部暗纹城市 && time < 188 && (
            <Img src={staticFile('assets/collage/skyline_alpha.png')}
              style={{ position: 'absolute', bottom: 0, width: '100%', height: 360,
                objectFit: 'cover', objectPosition: 'bottom', filter: 'grayscale(1)',
                opacity: 0.10 * stageOut }} />
          )}
        </AbsoluteFill>
      )}

      {showS28 && time < 88 && <Mosaic time={time} />}
      {showS28 && time >= 88 && time < 188 && (
        <AbsoluteFill style={{ bottom: 140, height: 'auto', alignItems: 'center', justifyContent: 'center',
          opacity: stageOut, color: COLORS.accentRed, fontFamily: FONTS.display }}>
          <div style={{
            height: 3.5,
            width: 240 * titleLine,
            backgroundColor: COLORS.ink,
            marginBottom: 30,
          }} />
          {['无法复制的位置', '定义无法替代的品牌'].map((line, i) => {
            const progress = i === 0 ? first : second;
            return <div key={line} style={{
              fontWeight: 400, fontSize: 154, letterSpacing: 8, lineHeight: 1.32,
              color: COLORS.accentRed, opacity: progress,
              textShadow: '0 4px 28px rgba(244, 240, 232, 0.95)',
              transform: `translateY(${(1-progress)*16}px) scale(${0.975+0.025*progress})`,
            }}>{line}</div>;
          })}
          <div style={{
            height: 2.5,
            width: 420 * titleLine,
            background: 'linear-gradient(90deg, rgba(28,27,26,0) 0%, rgba(28,27,26,0.78) 50%, rgba(28,27,26,0) 100%)',
            marginTop: 30,
          }} />
        </AbsoluteFill>
      )}

      {/* S29: Yongda Media Official Logo Lockup */}
      {showS29 && frame >= props.Logo出场帧 - 2 && (
        <Sequence name="S29_永达传媒Logo落版" from={Math.max(0, props.Logo出场帧 - 2)} layout="none">
          <AbsoluteFill
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              paddingBottom: 60,
              boxSizing: 'border-box',
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                opacity: interpolate(logoSp, [0, 0.35, 1], [0, 0.85, 1]),
                transform: `translate3d(0, ${interpolate(logoSp, [0, 1], [28, 0])}px, 0) scale(${
                  interpolate(logoSp, [0, 1], [0.92, 1]) * props.Logo缩放
                })`,
              }}
            >
              <Img
                src={staticFile('assets/logos/yongda_dark.png')}
                style={{
                  width: 560,
                  height: 'auto',
                  objectFit: 'contain',
                  filter: 'drop-shadow(0 12px 24px rgba(28, 27, 26, 0.08))',
                }}
              />
            </div>
          </AbsoluteFill>
        </Sequence>
      )}
    </AbsoluteFill>
  );

};
