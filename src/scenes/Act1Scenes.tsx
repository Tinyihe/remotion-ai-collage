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
import { COLORS, EditorialPaper, FONTS } from '../components/EditorialPrimitives';
import {
  EASE_CINEMATIC,
  EASE_WHIP,
  SPRING_SNAPPY,
  easeReveal,
  staggerSpring,
} from '../utils/motion';
import { CrowdSuspenseOpening } from '../components/CrowdSuspenseOpening';
import { DEFAULT_SCENE01_PROPS, Scene01Props } from '../schemas/scene01Schema';

/** Unified warm editorial print filter so every cutout lives in the exact same color world */
const EDITORIAL_PRINT_FILTER = 'sepia(0.14) saturate(0.76) contrast(1.06)';

/* ============================================================================
 * SCENE 01 (0.00–6.00s): 米黄半调碎裂人脸拼贴（拥挤） → 撕纸揭幕 → 暖米白统一色调城市逐层升起 + 独特地标大楼「独一无二」
 * - 100% UNIFIED warm ivory paper palette throughout (NO jarring pitch-black void!)
 * - Opening 0.00–2.56s uses Beige Fragmented-Faces Halftone Collage (mosaic blocks + hand-ripped torn shards)
 * - ZERO top-left chrome, ZERO narration text, ZERO micro-wobble
 * ============================================================================ */
export const Scene01Intro: React.FC<Partial<Scene01Props>> = (rawProps) => {
  const props: Scene01Props = {
    ...DEFAULT_SCENE01_PROPS,
    ...rawProps,
    中央主楼: { ...DEFAULT_SCENE01_PROPS.中央主楼, ...rawProps.中央主楼 },
    左前悬挑楼: { ...DEFAULT_SCENE01_PROPS.左前悬挑楼, ...rawProps.左前悬挑楼 },
    左中复古楼: { ...DEFAULT_SCENE01_PROPS.左中复古楼, ...rawProps.左中复古楼 },
    左内次塔: { ...DEFAULT_SCENE01_PROPS.左内次塔, ...rawProps.左内次塔 },
    右内次塔: { ...DEFAULT_SCENE01_PROPS.右内次塔, ...rawProps.右内次塔 },
    右前弧形楼: { ...DEFAULT_SCENE01_PROPS.右前弧形楼, ...rawProps.右前弧形楼 },
  };
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const renderLayer = props.导出图层;
  const frostEndFrame = props.毛玻璃散去帧;
  const rippleStartFrame = props.涟漪起始帧;
  const rippleDurationFrames = props.涟漪时长帧;
  const swapIntervalFrames = props.切图间隔帧;
  const tearStartFrame = props.撕纸起始帧;
  const tearDurationFrames = props.撕纸时长帧;
  const videoPlaybackRate = props.人群视频倍速;
  const tileBorderPx = props.纸质描边宽;
  const showRedHalo = props.显示红圈光环;

  const mapBuilding = (b: Scene01Props['中央主楼']) => ({
    visible: b.显示,
    enterFrame: b.出场帧,
    x: b.左右X,
    y: b.上下Y,
    scale: b.缩放,
  });

  const heroTower = mapBuilding(props.中央主楼);
  const leftWing = mapBuilding(props.左前悬挑楼);
  const leftBrownstone = mapBuilding(props.左中复古楼);
  const leftInnerTower = mapBuilding(props.左内次塔);
  const rightInnerTower = mapBuilding(props.右内次塔);
  const rightCurveTower = mapBuilding(props.右前弧形楼);

  const isTransparentTrack =
    renderLayer === 'ripple_tiles' ||
    renderLayer === 'city_layers' ||
    renderLayer === 'hero_tower';

  const showPaperBg = renderLayer === 'all' || renderLayer === 'paper_bg';
  const showCityLayers = renderLayer === 'all' || renderLayer === 'city_layers';
  const showHeroTower = renderLayer === 'all' || renderLayer === 'hero_tower';
  const showOpeningLayer =
    renderLayer === 'all' || renderLayer === 'crowd_video' || renderLayer === 'ripple_tiles';

  const tearStart = tearStartFrame;
  const tearProg = easeReveal(frame, tearStart, tearDurationFrames, EASE_WHIP);
  const leftSplitX = interpolate(tearProg, [0, 1], [0, -1060]);
  const rightSplitX = interpolate(tearProg, [0, 1], [0, 1060]);
  const splitOpacity = interpolate(tearProg, [0, 0.86, 1], [1, 1, 0]);

  // Independent spring entrance for every single building
  const skylineStart = tearStart + 2;
  const tier1In = staggerSpring(frame, fps, skylineStart, SPRING_SNAPPY);
  const leftBrownstoneIn = staggerSpring(frame, fps, leftBrownstone.enterFrame, SPRING_SNAPPY);
  const leftInnerTowerIn = staggerSpring(frame, fps, leftInnerTower.enterFrame, SPRING_SNAPPY);
  const rightInnerTowerIn = staggerSpring(frame, fps, rightInnerTower.enterFrame, SPRING_SNAPPY);
  const leftWingIn = staggerSpring(frame, fps, leftWing.enterFrame, SPRING_SNAPPY);
  const rightCurveTowerIn = staggerSpring(frame, fps, rightCurveTower.enterFrame, SPRING_SNAPPY);
  const heroTowerIn = staggerSpring(frame, fps, heroTower.enterFrame, SPRING_SNAPPY);
  const haloIn = easeReveal(frame, heroTower.enterFrame + 1, 12, EASE_CINEMATIC);

  const leftOuterParallaxX = interpolate(heroTowerIn, [0, 1], [0, -18]);
  const leftInnerParallaxX = interpolate(heroTowerIn, [0, 1], [0, -10]);
  const rightInnerParallaxX = interpolate(heroTowerIn, [0, 1], [0, 10]);
  const rightOuterParallaxX = interpolate(heroTowerIn, [0, 1], [0, 18]);

  const heroRotateY = interpolate(heroTowerIn, [0, 1], [-4, 0]);
  const heroRotateX = 0;

  const leftTearClip =
    'polygon(0% 0%, 50.4% 0%, 49.6% 9%, 50.5% 18%, 49.5% 28%, 50.3% 38%, 49.4% 49%, 50.5% 60%, 49.6% 71%, 50.4% 82%, 49.7% 92%, 50.2% 100%, 0% 100%)';
  const rightTearClip =
    'polygon(50.2% 0%, 100% 0%, 100% 100%, 50.0% 100%, 49.5% 92%, 50.2% 82%, 49.4% 71%, 50.3% 60%, 49.2% 49%, 50.1% 38%, 49.3% 28%, 50.3% 18%, 49.4% 9%)';

  const openingMode: 'all' | 'crowd_video' | 'ripple_tiles' =
    renderLayer === 'crowd_video'
      ? 'crowd_video'
      : renderLayer === 'ripple_tiles'
      ? 'ripple_tiles'
      : 'all';

  const openingContent = (
    <CrowdSuspenseOpening
      mode={openingMode}
      frostEndFrame={frostEndFrame}
      rippleStartFrame={rippleStartFrame}
      rippleDurationFrames={rippleDurationFrames}
      swapIntervalFrames={swapIntervalFrames}
      tearStartFrame={tearStartFrame}
      videoPlaybackRate={videoPlaybackRate}
      tileBorderPx={tileBorderPx}
    />
  );

  const openingDuration = Math.min(durationInFrames, tearStart + tearDurationFrames + 2);

  return (
    <>
      {/* ================= TRACK 01: 暖米白底纸背景 ================= */}
      {showPaperBg && (
        <Sequence name="01_底纸背景" from={0} style={{ backgroundColor: COLORS.paperIvory, overflow: 'hidden' }}>
          <EditorialPaper variant="light" showGrid gridOpacity={0.05} textureOpacity={0.32} pushScaleEnd={1.04} />
        </Sequence>
      )}

      {/* ================= TRACK 02: 远景天际线 ================= */}
      {showCityLayers && (
        <Sequence name="02_远景天际线" from={skylineStart} style={{ overflow: 'hidden', pointerEvents: 'none' }}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              height: 540,
              transform: `translate3d(0, ${interpolate(tier1In, [0, 1], [320, 0])}px, 0)`,
              opacity: tier1In * 0.28,
              pointerEvents: 'none',
            }}
          >
            <Img
              src={staticFile('assets/collage/skyline_alpha.png')}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'bottom center',
                filter: 'grayscale(100%) sepia(0.22) contrast(1.05)',
              }}
            />
          </div>
        </Sequence>
      )}

      {/* ================= TRACK 03: 左中_复古棕石楼 ================= */}
      {showCityLayers && leftBrownstone.visible && (
        <Sequence name="03_左中复古楼" from={leftBrownstone.enterFrame}>
          <Img
            src={staticFile('assets/v2/arch_brownstone.png')}
            style={{
              position: 'absolute',
              left: 110 + leftBrownstone.x,
              bottom: -20 - leftBrownstone.y,
              height: 520,
              transform: `perspective(1400px) translate3d(${leftOuterParallaxX}px, ${interpolate(leftBrownstoneIn, [0, 1], [380, 0])}px, 0) rotateY(5deg) scale(${leftBrownstone.scale})`,
              transformOrigin: '50% 100%',
              opacity: leftBrownstoneIn,
              filter: `${EDITORIAL_PRINT_FILTER} drop-shadow(0 18px 28px rgba(28,27,26,0.16))`,
              pointerEvents: 'none',
            }}
          />
        </Sequence>
      )}

      {/* ================= TRACK 04: 左内_次级塔楼 ================= */}
      {showCityLayers && leftInnerTower.visible && (
        <Sequence name="04_左内次塔" from={leftInnerTower.enterFrame}>
          <Img
            src={staticFile('assets/v2/arch_tower_classic.png')}
            style={{
              position: 'absolute',
              left: 480 + leftInnerTower.x,
              bottom: -160 - leftInnerTower.y,
              height: 640,
              transform: `perspective(1400px) translate3d(${leftInnerParallaxX}px, ${interpolate(leftInnerTowerIn, [0, 1], [380, 0])}px, 0) rotateY(4deg) scale(${leftInnerTower.scale})`,
              transformOrigin: '50% 100%',
              opacity: leftInnerTowerIn * 0.72,
              filter: 'grayscale(90%) sepia(0.18) brightness(1.06)',
              pointerEvents: 'none',
            }}
          />
        </Sequence>
      )}

      {/* ================= TRACK 05: 右内_次级塔楼 ================= */}
      {showCityLayers && rightInnerTower.visible && (
        <Sequence name="05_右内次塔" from={rightInnerTower.enterFrame}>
          <Img
            src={staticFile('assets/v2/arch_tower_classic.png')}
            style={{
              position: 'absolute',
              right: 470 - rightInnerTower.x,
              bottom: -140 - rightInnerTower.y,
              height: 620,
              transform: `perspective(1400px) translate3d(${rightInnerParallaxX}px, ${interpolate(rightInnerTowerIn, [0, 1], [380, 0])}px, 0) rotateY(-4deg) scaleX(${-rightInnerTower.scale}) scaleY(${rightInnerTower.scale})`,
              transformOrigin: '50% 100%',
              opacity: rightInnerTowerIn * 0.72,
              filter: 'grayscale(90%) sepia(0.18) brightness(1.06)',
              pointerEvents: 'none',
            }}
          />
        </Sequence>
      )}

      {/* ================= TRACK 06: 左前_悬挑现代楼 ================= */}
      {showCityLayers && leftWing.visible && (
        <Sequence name="06_左前悬挑楼" from={leftWing.enterFrame}>
          <Img
            src={staticFile('assets/v2/arch_cantilever.png')}
            style={{
              position: 'absolute',
              left: 0 + leftWing.x,
              bottom: 0 - leftWing.y,
              height: 640,
              transform: `perspective(1400px) translate3d(${leftOuterParallaxX}px, ${interpolate(leftWingIn, [0, 1], [420, 0])}px, 0) rotateY(6deg) scale(${leftWing.scale})`,
              transformOrigin: '0% 100%',
              opacity: leftWingIn,
              filter:
                'grayscale(95%) sepia(0.14) contrast(1.08) drop-shadow(12px 0 24px rgba(28,27,26,0.14))',
              pointerEvents: 'none',
            }}
          />
        </Sequence>
      )}

      {/* ================= TRACK 07: 右前_弧形摩天楼 ================= */}
      {showCityLayers && rightCurveTower.visible && (
        <Sequence name="07_右前弧形楼" from={rightCurveTower.enterFrame}>
          <Img
            src={staticFile('assets/v2/arch_tower_curve.png')}
            style={{
              position: 'absolute',
              right: 0 - rightCurveTower.x,
              bottom: 0 - rightCurveTower.y,
              height: 760,
              transform: `perspective(1400px) translate3d(${rightOuterParallaxX}px, ${interpolate(rightCurveTowerIn, [0, 1], [420, 0])}px, 0) rotateY(-6deg) scale(${rightCurveTower.scale})`,
              transformOrigin: '100% 100%',
              opacity: rightCurveTowerIn,
              filter:
                'grayscale(95%) sepia(0.14) contrast(1.08) drop-shadow(-12px 0 24px rgba(28,27,26,0.14))',
              pointerEvents: 'none',
            }}
          />
        </Sequence>
      )}

      {/* ================= TRACK 08: 中央核心主楼 + 红圈光环 ================= */}
      {showHeroTower && heroTower.visible && (
        <Sequence name="08_中央核心主楼" from={heroTower.enterFrame}>
          {showRedHalo && (
            <svg
              width={1920}
              height={1080}
              viewBox="0 0 1920 1080"
              style={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                opacity: haloIn,
                transform: `translate3d(${heroTower.x}px, ${heroTower.y}px, 0)`,
              }}
            >
              <circle cx={960} cy={420} r={270} fill="rgba(234, 224, 206, 0.72)" />
              <circle
                cx={960}
                cy={420}
                r={305}
                fill="none"
                stroke={COLORS.accentRed}
                strokeWidth={2}
                strokeDasharray="10 8"
                opacity={0.55}
              />
              <circle
                cx={960}
                cy={420}
                r={345}
                fill="none"
                stroke="rgba(28, 27, 26, 0.14)"
                strokeWidth={1.2}
              />
            </svg>
          )}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              perspective: 1400,
              perspectiveOrigin: '50% 56%',
              transformStyle: 'preserve-3d',
              zIndex: 10,
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: '50%',
                bottom: -40,
                transform: `translate3d(calc(-50% + ${heroTower.x}px), ${
                  interpolate(heroTowerIn, [0, 1], [480, 0]) + heroTower.y
                }px, 0) scale(${heroTower.scale}) rotateY(${heroRotateY}deg) rotateX(${heroRotateX}deg)`,
                transformOrigin: '50% 100%',
                transformStyle: 'preserve-3d',
                opacity: heroTowerIn,
                pointerEvents: 'none',
              }}
            >
              <Img
                src={staticFile('assets/v2_jimeng/s01_hero_skyscraper_3d_billboard.png')}
                style={{
                  height: 920,
                  display: 'block',
                  filter:
                    'sepia(0.10) saturate(0.92) contrast(1.06) drop-shadow(0 24px 44px rgba(28,27,26,0.26))',
                }}
              />
            </div>
          </div>
        </Sequence>
      )}

      {/* ================= TRACK 08B: 卡点大字「独一无二」（对齐 vo_v2 4.85s–5.63s） ================= */}
      {showHeroTower && (
        <Sequence
          name="08B_独一无二"
          from={Math.max(0, props.配音延后帧 + 121)}
          style={{ pointerEvents: 'none', zIndex: 20 }}
        >
          <AbsoluteFill
            style={{
              alignItems: 'center',
              justifyContent: 'flex-start',
              paddingTop: 72,
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                fontFamily: FONTS.display,
                fontSize: 128,
                fontWeight: 400,
                lineHeight: 1.05,
                color: COLORS.accentRed,
                textShadow: '0 6px 28px rgba(244, 240, 232, 0.96)',
              }}
            >
              {[
                { char: '独', offset: 0 },
                { char: '一', offset: 6 },
                { char: '无', offset: 11 },
                { char: '二', offset: 15 },
              ].map(({ char, offset }) => {
                const sp = staggerSpring(frame, fps, props.配音延后帧 + 121 + offset, SPRING_SNAPPY);
                return (
                  <span
                    key={char}
                    style={{
                      display: 'inline-block',
                      opacity: interpolate(sp, [0, 0.35, 1], [0, 0.9, 1]),
                      transform: `translate3d(0, ${interpolate(sp, [0, 1], [34, 0])}px, 0) scale(${interpolate(sp, [0, 1], [0.84, 1])})`,
                    }}
                  >
                    {char}
                  </span>
                );
              })}
            </div>
          </AbsoluteFill>
        </Sequence>
      )}

      {/* ================= TRACK 09: 动态人群 + 涟漪纸质拼贴 + 中缝撕纸 ================= */}
      {showOpeningLayer && (
        <Sequence name="09_人群与涟漪撕纸" from={0} durationInFrames={openingDuration}>
          {frame < tearStart ? (
            <AbsoluteFill style={{ pointerEvents: 'none' }}>
              {openingMode !== 'all' ? (
                openingContent
              ) : (
                <EditorialPaper variant="light" showGrid gridOpacity={0.055} textureOpacity={0.34}>
                  {openingContent}
                </EditorialPaper>
              )}
            </AbsoluteFill>
          ) : (
            splitOpacity > 0.01 && (
              <AbsoluteFill style={{ opacity: splitOpacity, pointerEvents: 'none' }}>
                {[
                  { side: 'left', clip: leftTearClip, tx: leftSplitX },
                  { side: 'right', clip: rightTearClip, tx: rightSplitX },
                ].map(({ side, clip, tx }) => (
                  <AbsoluteFill
                    key={side}
                    style={{
                      clipPath: clip,
                      transform: `translate3d(${tx}px, 0, 0)`,
                      filter:
                        tearProg > 0.01
                          ? 'drop-shadow(0 0 24px rgba(28, 27, 26, 0.30))'
                          : undefined,
                    }}
                  >
                    {openingMode !== 'all' ? (
                      openingContent
                    ) : (
                      <EditorialPaper variant="light" showGrid gridOpacity={0.055} textureOpacity={0.34}>
                        {openingContent}
                      </EditorialPaper>
                    )}
                  </AbsoluteFill>
                ))}
              </AbsoluteFill>
            )
          )}
        </Sequence>
      )}
    </>
  );
};
