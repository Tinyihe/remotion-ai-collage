import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { COLORS, FONTS } from './EditorialPrimitives';
import { EASE_CINEMATIC, easeReveal } from '../utils/motion';
import { DEFAULT_S18_PROPS, S18Props } from '../schemas/s18Schema';
import { useSceneDuration } from '../utils/sceneDuration';

const TILE_IMAGES = Array.from({ length: 12 }, (_, i) => {
  const idx = String(i + 1).padStart(2, '0');
  return `assets/v2_jimeng/s18_tunnel_v2/s18_v2_${idx}.jpg`;
});

/**
 * Deterministic tile picker so adjacent rings and columns never repeat side-by-side.
 */
const pickTileIndex = (ring: number, col: number): number => {
  return (ring * 5 + col * 7 + (ring % 2) * 3) % TILE_IMAGES.length;
};

/**
 * S18（94.52s–97.48s，74 帧 @ 25fps）：全时空吸睛传播 · 浅暖高明度 3D 纵深滚动图片隧道
 * - 12 张高明度浅暖米白微泛黄摄影图（8 张高铁 + 4 张明亮城市地标），干净留白、主体醒目清晰
 * - 浅暖米白底色 + 洁净暖白细边框分隔（呼应剪贴板网格的高级通透质感），彻底告别暗黑糊成一团
 * - 中央深炭黑大标题「全时空吸睛传播」+ 克制朱红细线点缀，严格保留底部 140px 安全区
 */
export const S18AllSpaceStage: React.FC<Partial<S18Props>> = (rawProps) => {
  const props: S18Props = { ...DEFAULT_S18_PROPS, ...rawProps };
  const frame = useCurrentFrame();
  const sceneDuration = useSceneDuration();

  const layer = props.导出图层;
  const isTransparentExport = layer !== 'all' && layer !== 'tunnel_bg';
  const showTunnel = layer === 'all' || layer === 'tunnel_bg';
  const showTitle = (layer === 'all' || layer === 'center_title') && props.显示大标题;

  const p = interpolate(frame, [0, sceneDuration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Smooth cinematic forward travel along Z axis
  const travelProgress = p + 0.12 * (1 - Math.pow(1 - Math.min(p * 2.2, 1), 3));
  const zTravel = travelProgress * 1380 * props.推进速度;

  // Title reveal timed to VO "全时空" (f28 = 95.65s) and subtle pulse on "吸睛" (f45 = 96.31s)
  const titleReveal = easeReveal(frame, 18, 16, EASE_CINEMATIC);
  const titleZScale = interpolate(titleReveal, [0, 1], [0.68, 1]);
  const titleTracking = interpolate(titleReveal, [0, 1], [32, 14]);
  const accentPulse =
    frame >= 42
      ? 1 +
        0.025 *
          Math.sin(
            interpolate(frame, [42, 58], [0, Math.PI], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            })
          )
      : 1;
  const lineExpand = easeReveal(frame, 24, 18, EASE_CINEMATIC);

  // Cylinder geometry: 10 wider columns per ring so every train/city tile reads clearly at a glance
  const cylinderCells = useMemo(() => {
    const rings = 11;
    const cols = 10;
    const arr: Array<{ ring: number; col: number; tileIdx: number }> = [];
    for (let r = 0; r < rings; r++) {
      for (let c = 0; c < cols; c++) {
        arr.push({ ring: r, col: c, tileIdx: pickTileIndex(r, c) });
      }
    }
    return { rings, cols, arr };
  }, []);

  const corridorCells = useMemo(() => {
    const rings = 11;
    const walls = 4;
    const slotsPerWall = 3;
    const arr: Array<{ ring: number; wall: number; slot: number; tileIdx: number }> = [];
    for (let r = 0; r < rings; r++) {
      for (let w = 0; w < walls; w++) {
        for (let s = 0; s < slotsPerWall; s++) {
          arr.push({ ring: r, wall: w, slot: s, tileIdx: pickTileIndex(r * 2 + w, s) });
        }
      }
    }
    return { rings, arr };
  }, []);

  // Gentle vintage warm tint while keeping images bright & crisp
  const sepiaAmt = props.泛黄做旧强度 * 0.72;
  const isCylinder = props.隧道形态 === '圆柱滚筒隧道(图1)';

  // Cylinder tunnel constants (spacious & crisp)
  const CYL_SPACING = 385;
  const CYL_TOTAL_DEPTH = cylinderCells.rings * CYL_SPACING;
  const CYL_RADIUS = 665;
  const CYL_CARD_W = 412;
  const CYL_CARD_H = 355;

  // Corridor tunnel constants
  const COR_SPACING = 380;
  const COR_TOTAL_DEPTH = corridorCells.rings * COR_SPACING;
  const COR_HALF_W = 690;
  const COR_HALF_H = 430;

  const cameraRoll = isCylinder
    ? interpolate(p, [0, 1], [-5, 5])
    : interpolate(p, [0, 1], [-2, 2]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: isTransparentExport ? 'transparent' : '#EFEAE0',
        overflow: 'hidden',
      }}
    >
      {/* Layer 1: Bright Warm-Ivory 3D Depth Rolling Photo Tunnel */}
      {showTunnel && (
        <Sequence name="S18_3D浅暖高铁城市纵深隧道" layout="none">
          <AbsoluteFill
            style={{
              perspective: isCylinder ? '880px' : '920px',
              perspectiveOrigin: '50% 46%',
              overflow: 'hidden',
              backgroundColor: '#EFEAE0',
            }}
          >
            {/* 3D World Container */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                transformStyle: 'preserve-3d',
                transform: `rotateZ(${cameraRoll}deg)`,
              }}
            >
              {isCylinder
                ? cylinderCells.arr.map(({ ring, col, tileIdx }) => {
                    const rawZ = (ring * CYL_SPACING + zTravel) % CYL_TOTAL_DEPTH;
                    const z = rawZ - (CYL_TOTAL_DEPTH - 680); // [-3555 .. +680]
                    const dir = ring % 2 === 0 ? 1 : 0.65;
                    const ringRoll = props.滚动转速 * p * dir + (ring % 2) * 18;
                    const theta = (col / cylinderCells.cols) * 360 + ringRoll;

                    // Soft bright-fog depth fade (no harsh black void)
                    const farFade = interpolate(z, [-3555, -2400], [0, 1], {
                      extrapolateLeft: 'clamp',
                      extrapolateRight: 'clamp',
                    });
                    const nearFade = interpolate(z, [360, 660], [1, 0], {
                      extrapolateLeft: 'clamp',
                      extrapolateRight: 'clamp',
                    });
                    const opacity = farFade * nearFade;
                    if (opacity <= 0.01) return null;

                    // Keep every tile bright & legible; slight warmth/contrast lift toward foreground
                    const brightness = interpolate(z, [-3200, -1400, 180], [0.98, 1.02, 1.04], {
                      extrapolateLeft: 'clamp',
                      extrapolateRight: 'clamp',
                    });

                    return (
                      <div
                        key={`cyl-${ring}-${col}`}
                        style={{
                          position: 'absolute',
                          left: '50%',
                          top: '46%',
                          width: CYL_CARD_W,
                          height: CYL_CARD_H,
                          marginLeft: -CYL_CARD_W / 2,
                          marginTop: -CYL_CARD_H / 2,
                          transform: `translate3d(0, 0, ${z}px) rotateZ(${theta}deg) translateY(${-CYL_RADIUS}px) rotateX(-90deg)`,
                          backfaceVisibility: 'visible',
                          opacity,
                          backgroundColor: '#F7F3EA',
                          border: '6px solid #FAF7F0',
                          boxSizing: 'border-box',
                          overflow: 'hidden',
                          boxShadow: '0 4px 18px rgba(40, 34, 26, 0.14)',
                        }}
                      >
                        <Img
                          src={staticFile(TILE_IMAGES[tileIdx])}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            filter: `sepia(${sepiaAmt}) saturate(0.92) contrast(1.04) brightness(${brightness})`,
                          }}
                        />
                      </div>
                    );
                  })
                : corridorCells.arr.map(({ ring, wall, slot, tileIdx }) => {
                    const rawZ = (ring * COR_SPACING + zTravel) % COR_TOTAL_DEPTH;
                    const z = rawZ - (COR_TOTAL_DEPTH - 640);

                    const farFade = interpolate(z, [-3540, -2400], [0, 1], {
                      extrapolateLeft: 'clamp',
                      extrapolateRight: 'clamp',
                    });
                    const nearFade = interpolate(z, [340, 620], [1, 0], {
                      extrapolateLeft: 'clamp',
                      extrapolateRight: 'clamp',
                    });
                    const opacity = farFade * nearFade;
                    if (opacity <= 0.01) return null;

                    const brightness = interpolate(z, [-3200, -1300, 160], [0.98, 1.02, 1.04], {
                      extrapolateLeft: 'clamp',
                      extrapolateRight: 'clamp',
                    });

                    const lateralShift =
                      interpolate(p, [0, 1], [-1, 1]) *
                      (props.滚动转速 * 1.8) *
                      (wall % 2 === 0 ? 1 : -1);

                    let cardW = 410;
                    let cardH = 325;
                    let transform = '';

                    if (wall === 0) {
                      const x = (slot - 1) * 440 + lateralShift * 0.6;
                      transform = `translate3d(${x}px, ${-COR_HALF_H}px, ${z}px) rotateX(-90deg)`;
                    } else if (wall === 1) {
                      const x = (slot - 1) * 440 - lateralShift * 0.6;
                      transform = `translate3d(${x}px, ${COR_HALF_H}px, ${z}px) rotateX(90deg)`;
                    } else if (wall === 2) {
                      cardW = 325;
                      cardH = 260;
                      const y = (slot - 1) * 285 + lateralShift * 0.4;
                      transform = `translate3d(${-COR_HALF_W}px, ${y}px, ${z}px) rotateY(90deg)`;
                    } else {
                      cardW = 325;
                      cardH = 260;
                      const y = (slot - 1) * 285 - lateralShift * 0.4;
                      transform = `translate3d(${COR_HALF_W}px, ${y}px, ${z}px) rotateY(-90deg)`;
                    }

                    return (
                      <div
                        key={`cor-${ring}-${wall}-${slot}`}
                        style={{
                          position: 'absolute',
                          left: '50%',
                          top: '46%',
                          width: cardW,
                          height: cardH,
                          marginLeft: -cardW / 2,
                          marginTop: -cardH / 2,
                          transform,
                          backfaceVisibility: 'visible',
                          opacity,
                          backgroundColor: '#F7F3EA',
                          border: '6px solid #FAF7F0',
                          borderRadius: 3,
                          boxSizing: 'border-box',
                          overflow: 'hidden',
                          boxShadow: '0 6px 22px rgba(40, 34, 26, 0.16)',
                        }}
                      >
                        <Img
                          src={staticFile(TILE_IMAGES[tileIdx])}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            filter: `sepia(${sepiaAmt}) saturate(0.92) contrast(1.04) brightness(${brightness})`,
                          }}
                        />
                      </div>
                    );
                  })}
            </div>

            {/* Soft warm-ivory central depth haze to create airy vanishing point & clean backdrop for hero title */}
            <AbsoluteFill
              style={{
                pointerEvents: 'none',
                background:
                  'radial-gradient(ellipse 42% 34% at 50% 46%, rgba(244, 240, 232, 0.96) 0%, rgba(244, 240, 232, 0.78) 44%, rgba(244, 240, 232, 0.16) 76%, rgba(244, 240, 232, 0.0) 100%)',
              }}
            />
          </AbsoluteFill>
        </Sequence>
      )}

      {/* Layer 2: Central Hero Title "全时空吸睛传播" (Deep Charcoal Ink on Airy Warm-Ivory Center) */}
      {showTitle && (
        <Sequence name="S18_中央大标题_全时空吸睛传播" layout="none">
          <AbsoluteFill
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              paddingBottom: 86, // Optical center y≈46%, respecting 140px bottom subtitle safe zone
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                opacity: titleReveal,
                transform: `scale(${titleZScale * accentPulse})`,
              }}
            >
              {/* Top charcoal accent */}
              {props.显示朱红装饰线 && (
                <div
                  style={{
                    width: interpolate(lineExpand, [0, 1], [0, 220]),
                    height: 3.5,
                    backgroundColor: COLORS.ink,
                    marginBottom: 22,
                  }}
                />
              )}

              {/* Main Title */}
              <div
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 118,
                  lineHeight: 1.08,
                  color: COLORS.accentRed,
                  letterSpacing: `${titleTracking}px`,
                  paddingLeft: `${titleTracking}px`,
                  textShadow: '0 4px 28px rgba(244, 240, 232, 0.95)',
                  whiteSpace: 'nowrap',
                }}
              >
                {props.主标题文字}
              </div>

              {/* Bottom charcoal accent */}
              {props.显示朱红装饰线 && (
                <div
                  style={{
                    width: interpolate(lineExpand, [0, 1], [0, 360]),
                    height: 2.5,
                    background:
                      'linear-gradient(90deg, rgba(28,27,26,0) 0%, rgba(28,27,26,0.78) 50%, rgba(28,27,26,0) 100%)',
                    marginTop: 22,
                  }}
                />
              )}
            </div>
          </AbsoluteFill>
        </Sequence>
      )}
    </AbsoluteFill>
  );
};
