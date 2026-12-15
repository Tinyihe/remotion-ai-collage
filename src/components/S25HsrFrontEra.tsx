import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  Sequence,
  getRemotionEnvironment,
  getStaticFiles,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { DEFAULT_S25_PROPS } from '../schemas/s25Schema';
import type { S25Props } from '../schemas/s25Schema';
import { FONTS } from './EditorialPrimitives';

const ASSET_ROOT = 'assets/v2_gpt_stickers/s25_v2';
const TRAIN_ASSET = `${ASSET_ROOT}/s25_hsr_front_hero.png`;
const PAPER = '#F4F0E8';
const INK = '#1C1B1A';
const RED = '#C82825';
const CX = 960;
const HORIZON = 583.2;
const SAFE_BOTTOM = 940;
const PERSPECTIVE = 1120;
const FLOOR = 292;
const ANGLE = 80;
const ANGLE_RAD = ANGLE * Math.PI / 180;
const SEG_LEN = 1080;
const SEGMENTS = 6;
const TOTAL_DEPTH = SEG_LEN * SEGMENTS;
const NEAR_Z = 300;
const WALL_WIDTH = SEG_LEN / Math.sin(ANGLE_RAD) + 360;
const SIDES = [
  { sign: -1, image: `${ASSET_ROOT}/s25_city_wall_left.png` },
  { sign: 1, image: `${ASSET_ROOT}/s25_city_wall_right.png` },
] as const;
const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const SEAM_MASK = 'linear-gradient(90deg, transparent, #000 9%, #000 91%, transparent)';

const groundPoint = (x: number, z: number) => {
  const scale = PERSPECTIVE / (PERSPECTIVE - z);
  return { x: CX + x * scale, y: HORIZON + FLOOR * scale, scale };
};

const CityTunnel: React.FC<{ travel: number; arch: boolean; sides: ReadonlyArray<(typeof SIDES)[number]> }> = (
  { travel, arch, sides },
) => {
  const railFade = React.useId();
  const trackEnd = (1 - FLOOR / (SAFE_BOTTOM - HORIZON)) * PERSPECTIVE;
  const sleeperSpacing = 155;
  const sleeperCount = 29;

  return (
    <AbsoluteFill style={{ backgroundColor: PAPER }}>
      <div style={{ position: 'absolute', inset: '0 0 auto', height: SAFE_BOTTOM, overflow: 'hidden' }}>
        <AbsoluteFill style={{ perspective: PERSPECTIVE, perspectiveOrigin: `50% ${HORIZON}px` }}>
          <AbsoluteFill style={{ transformStyle: 'preserve-3d' }}>
            {Array.from({ length: SEGMENTS }, (_, seg) => {
              const rawZ = (seg * SEG_LEN + travel) % TOTAL_DEPTH;
              const z = rawZ - TOTAL_DEPTH + NEAR_Z;
              const far = interpolate(z, [-4600, -1600], [0, 1], CLAMP);
              const near = interpolate(z, [-80, NEAR_Z], [1, 0], CLAMP);
              const opacity = far * near;

              return sides.map(({ sign, image }) => {
                // The X offset shares the wall angle so successive panoramas meet on the same plane.
                const x = sign * (610 + z / Math.tan(ANGLE_RAD));
                const turn = `translate3d(${x}px, 0, ${z}px) rotateY(${-sign * ANGLE}deg)`;
                const plane: React.CSSProperties = {
                  position: 'absolute',
                  left: CX - WALL_WIDTH / 2,
                  width: WALL_WIDTH,
                  objectFit: 'fill',
                  transformOrigin: '50% 100%',
                  maskImage: SEAM_MASK,
                };

                return (
                  <React.Fragment key={`${seg}-${sign}`}>
                    <Img
                      src={staticFile(image)}
                      style={{
                        ...plane,
                        height: 650,
                        top: HORIZON + FLOOR - 650,
                        transform: turn,
                        opacity,
                      }}
                    />
                    {arch && (
                      <Img
                        src={staticFile(image)}
                        style={{
                          ...plane,
                          height: 610,
                          top: 385 - 610,
                          transform: `${turn} rotateX(-61deg)`,
                          opacity: opacity * 0.24,
                          filter: 'saturate(0.35) brightness(1.1)',
                        }}
                      />
                    )}
                  </React.Fragment>
                );
              });
            })}
          </AbsoluteFill>
        </AbsoluteFill>
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse 28% 37% at 50% 54%, ${PAPER} 0%, rgba(244,240,232,0.58) 40%, rgba(244,240,232,0) 100%)`,
          }}
        />
        <svg width="1920" height={SAFE_BOTTOM} style={{ position: 'absolute', inset: 0 }} fill="none">
          <defs>
            <linearGradient id={railFade} x1="0" y1={HORIZON} x2="0" y2={SAFE_BOTTOM} gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor={INK} stopOpacity="0" />
              <stop offset="0.32" stopColor={INK} stopOpacity="0.23" />
              <stop offset="0.90" stopColor={INK} stopOpacity="0.76" />
              <stop offset="1" stopColor={INK} stopOpacity="0" />
            </linearGradient>
          </defs>
          {Array.from({ length: sleeperCount }, (_, index) => {
            const z = (index * sleeperSpacing + travel) % (sleeperCount * sleeperSpacing)
              - sleeperCount * sleeperSpacing + trackEnd;
            const left = groundPoint(-145, z);
            const right = groundPoint(145, z);
            return (
              <line
                key={index}
                x1={left.x}
                x2={right.x}
                y1={left.y}
                y2={right.y}
                stroke={`url(#${railFade})`}
                strokeWidth={10 * left.scale}
                opacity={0.47}
              />
            );
          })}
          {[-1, 1].map((side) => {
            const inner = groundPoint(side * 98, trackEnd);
            const outer = groundPoint(side * 110, trackEnd);
            return (
              <path
                key={side}
                d={`M ${CX} ${HORIZON} L ${inner.x} ${SAFE_BOTTOM} H ${outer.x} Z`}
                fill={`url(#${railFade})`}
              />
            );
          })}
        </svg>
        <div style={{
          position: 'absolute',
          inset: 'auto 0 0',
          height: 18,
          background: `linear-gradient(transparent, ${PAPER})`,
        }} />
      </div>
    </AbsoluteFill>
  );
};

const WindLines: React.FC<{ travel: number }> = ({ travel }) => (
  <svg width="1920" height={SAFE_BOTTOM} style={{ position: 'absolute', inset: 0 }}>
    {SIDES.map(({ sign }) => (
      <g key={sign}>
        {[-0.28, -0.12, 0.06, 0.20, 0.34, 0.46].map((slope, index) => {
          const phase = (index * 0.23 + (sign + 1) * 0.08 + travel / 2450) % 1;
          const start = 235 + phase * 680;
          const end = start + 37 + phase * 140;
          const red = index === 1 || index === 4;
          return (
            <line
              key={slope}
              x1={CX + sign * start}
              x2={CX + sign * end}
              y1={HORIZON + slope * start}
              y2={HORIZON + slope * end}
              stroke={red ? RED : INK}
              strokeWidth={red ? 2 : 1.5}
              strokeLinecap="round"
              opacity={Math.sin(Math.PI * phase) * (red ? 0.42 : 0.27)}
            />
          );
        })}
      </g>
    ))}
  </svg>
);

/** S25 · 118.48s–121.80s。f26 高铁营销，f61 地标时代。 */
export const S25HsrFrontEra: React.FC<Partial<S25Props>> = (incomingProps) => {
  const props = { ...DEFAULT_S25_PROPS, ...incomingProps };
  const frame = useCurrentFrame();
  const { isStudio } = getRemotionEnvironment();
  const studioFiles = isStudio ? getStaticFiles() : undefined;
  const hasAsset = (path: string) => !studioFiles || studioFiles.some(({ name }) => name === path);
  const layer = props.导出图层;
  const show = (candidate: S25Props['导出图层']) => layer === 'all' || layer === candidate;
  const travel = frame * 75 * props.隧道推进速度;
  const trainScale = interpolate(frame, [0, 82], [0.92, 1.045], {
    ...CLAMP,
    easing: Easing.inOut(Easing.quad),
  }) * props.高铁缩放;
  const railMicroHumY = Math.sin(frame * 1.9) * 0.55 + Math.cos(frame * 3.1) * 0.25;

  const titleOpacity = interpolate(frame, [21, 26], [0, 1], CLAMP);
  const titleDrop = interpolate(frame, [21, 26, 29, 33], [-62, 0, 3, 0], CLAMP);
  const titleScale = interpolate(frame, [21, 26, 29, 33], [1.09, 1, 0.991, 1], CLAMP);
  const titleJolt = interpolate(frame, [60, 61, 62, 64, 66], [0, -2.5, 1.5, -0.5, 0], CLAMP);
  const redLine = interpolate(frame, [60, 61, 68], [0, 0.46, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });
  const fontSize = Math.min(184, 1680 / Math.max(1, Array.from(props.主标题文字).length));
  const borderOpacity = interpolate(frame, [0, 14], [0, 0.72], CLAMP);

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      {show('city_tunnel_bg') && (
        <Sequence name="S25_01_城市隧道与铁轨" layout="none">
          <CityTunnel
            travel={travel}
            arch={props.隧道形态 === '环抱拱形城市隧道'}
            sides={SIDES.filter(({ image }) => hasAsset(image))}
          />
        </Sequence>
      )}

      {show('center_title') && props.显示主标题 && (
        <Sequence name="S25_03_主标题" layout="none">
          <AbsoluteFill style={{ opacity: titleOpacity, pointerEvents: 'none' }}>
            <div style={{
              position: 'absolute',
              inset: '256px 70px auto',
              color: RED,
              fontFamily: FONTS.display,
              fontSize,
              fontWeight: 400,
              letterSpacing: '0.03em',
              lineHeight: 1.06,
              textAlign: 'center',
              whiteSpace: 'nowrap',
              textShadow: '0 6px 26px rgba(244, 240, 232, 0.94)',
              transform: `translateY(${titleDrop + titleJolt}px) scale(${titleScale})`,
            }}>
              {props.主标题文字}
            </div>
            <div style={{
              position: 'absolute',
              left: 430,
              right: 430,
              top: 454,
              height: 2.5,
              opacity: 0.82,
              backgroundColor: RED,
              transform: `translateY(${titleJolt}px) scaleX(${redLine})`,
            }} />
          </AbsoluteFill>
        </Sequence>
      )}

      {show('hsr_train') && (
        <Sequence name="S25_02_高铁与破风线" layout="none">
          <WindLines travel={travel} />
          {hasAsset(TRAIN_ASSET) && (
            <Img
              src={staticFile(TRAIN_ASSET)}
              style={{
                position: 'absolute',
                left: CX - 230,
                top: 924 - 432,
                width: 460,
                height: 432,
                objectFit: 'contain',
                objectPosition: 'center bottom',
                transform: `translateY(${railMicroHumY}px) scale(${trainScale})`,
                transformOrigin: 'center bottom',
              }}
            />
          )}
        </Sequence>
      )}

      {show('editorial_frame') && props.显示杂志细框 && (
        <Sequence name="S25_04_杂志细框" layout="none">
          <AbsoluteFill style={{ opacity: borderOpacity, pointerEvents: 'none' }}>
            <svg width="1920" height={SAFE_BOTTOM} fill="none">
              <rect x="52" y="46" width="1816" height="878" stroke={INK} strokeWidth="1.2" opacity="0.4" />
              <line x1="920" y1="46" x2="1000" y2="46" stroke={RED} strokeWidth="3" />
            </svg>
          </AbsoluteFill>
        </Sequence>
      )}
    </AbsoluteFill>
  );
};
