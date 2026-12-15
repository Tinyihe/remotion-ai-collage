import React, { useId } from 'react';
import {
  AbsoluteFill,
  Easing,
  Freeze,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { useSceneDuration } from '../utils/sceneDuration';
import { S14Props } from '../schemas/s14Schema';
import { HEFEI_DEFAULT_OUT_FRAME, HEFEI_VIDEO_SRC } from '../schemas/s1213Schema';

const PHONE_VISITOR_SCALE = 1.3;
const PHONE_VISITORS = [
  { file: 's14_phone_child_v3.png', name: '奶白卫衣少年', x: 735, bottom: -102, height: 268, delay: 5 },
  { file: 's14_young_cobalt_v4.png', name: '灰蓝牛仔青年', x: 963, bottom: -85, height: 306, delay: 3 },
  { file: 's14_phone_center_left_v2.png', name: '藏青外套青年', x: 1177, bottom: -110, height: 295, delay: 6 },
  { file: 's14_young_oat_v4.png', name: '燕麦色外套女生', x: 489, bottom: -89, height: 348, delay: 2 },
  { file: 's14_phone_right_v2.png', name: '深灰外套青年', x: 1772, bottom: -179, height: 390, delay: 4 },
  { file: 's14_green_mirrorless_v4.png', name: '绿衣女生举微单', x: 1460, bottom: -161, height: 414, delay: 1 },
  { file: 's14_phone_left_v2.png', name: '左侧风衣女生', x: 166, bottom: -162, height: 490, delay: 0 },
];

const FRAME_STYLE: React.CSSProperties = {
  position: 'absolute',
  width: '100%',
  height: '100%',
  objectFit: 'cover',
};

/**
 * S14 尾帧定格态（手绘漫画底图 + 已落位的拍照人群），供 S15 开场无缝衔接使用。
 */
export const S14SettledBackdrop: React.FC<{ 人群上下Y?: number }> = ({ 人群上下Y = 0 }) => (
  <AbsoluteFill style={{ backgroundColor: '#F4F0E8', overflow: 'hidden' }}>
    <AbsoluteFill style={{ transform: 'scale(1.025)' }}>
      <Img
        src={staticFile('assets/v2_jimeng/s14_hefei_flyout_comic_s16tone.png')}
        style={FRAME_STYLE}
      />
    </AbsoluteFill>
    {PHONE_VISITORS.map((visitor) => (
      <Img
        key={visitor.file}
        src={staticFile(`assets/v2_gpt_stickers/${visitor.file}`)}
        style={{
          position: 'absolute',
          left: visitor.x,
          bottom: visitor.bottom,
          height: visitor.height * PHONE_VISITOR_SCALE,
          width: 'auto',
          transform: `translate(-50%, ${人群上下Y}px)`,
        }}
      />
    ))}
  </AbsoluteFill>
);

/**
 * S14（66.72s–69.56s，71 帧 @ 25fps）：停下脚步，举起手机（手绘漫画地标大屏）
 */
export const S14ComicScreen: React.FC<S14Props> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durationInFrames = useSceneDuration();
  const comicFilterId = `hefei-comic-${useId().replace(/[^a-z0-9_-]/gi, '')}`;

  const layer = props.导出图层;
  const showScene = layer === 'all' || layer === 'comic_scene';
  const showCrowd = layer === 'all' || layer === 'phone_crowd';
  const showUi = (layer === 'all' || layer === 'viewfinder_ui') && props.显示取景对焦框;

  const comicProgress = interpolate(frame, [props.定格卡点帧, props.定格卡点帧 + props.转绘时长帧], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const revealPct = interpolate(comicProgress, [0, 1], [0, 100]);
  const zoom = `scale(${1 + comicProgress * 0.025})`;
  const usePaintedFrame = props.合肥南出点帧 === HEFEI_DEFAULT_OUT_FRAME;

  // 手机取景框显现（呼应「举起手机」）
  const uiSpring = spring({
    frame: Math.max(0, frame - props.取景框显现帧),
    fps,
    config: { damping: 16, stiffness: 140 },
  });
  const uiOpacity = interpolate(
    frame,
    [props.取景框显现帧, props.取景框显现帧 + 8],
    [0, 0.9],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const uiScale = interpolate(uiSpring, [0, 1], [1.14, 1.0]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: showScene ? '#F4F0E8' : 'transparent',
        overflow: 'hidden',
      }}
    >
      {showScene && (
        <Sequence name="S14_01_合肥南尾帧定格转手绘" durationInFrames={durationInFrames}>
          {usePaintedFrame ? (
            <AbsoluteFill style={{ transform: zoom }}>
              <Img src={staticFile('assets/v2_gpt_stickers/s14_hefei_flyout_freeze.webp')} style={FRAME_STYLE} />
              <Img
                src={staticFile('assets/v2_jimeng/s14_hefei_flyout_comic_s16tone.png')}
                style={{
                  ...FRAME_STYLE,
                  clipPath: comicProgress >= 1 ? undefined : `inset(0 ${100 - revealPct}% 0 0)`,
                }}
              />
            </AbsoluteFill>
          ) : (
            <>
              <svg width="0" height="0" style={{ position: 'absolute' }}>
                <defs>
                  <filter id={comicFilterId} colorInterpolationFilters="sRGB">
                    <feGaussianBlur stdDeviation="0.8" />
                    <feColorMatrix type="saturate" values="0.84" />
                    <feComponentTransfer>
                      <feFuncR type="discrete" tableValues="0.04 0.12 0.22 0.31 0.41 0.51 0.61 0.71 0.82 0.9 0.96 1" />
                      <feFuncG type="discrete" tableValues="0.04 0.12 0.21 0.3 0.4 0.5 0.6 0.7 0.8 0.88 0.94 0.98" />
                      <feFuncB type="discrete" tableValues="0.03 0.11 0.2 0.29 0.39 0.49 0.59 0.69 0.79 0.87 0.93 0.97" />
                    </feComponentTransfer>
                    <feComposite in2="SourceGraphic" operator="arithmetic" k2={comicProgress} k3={1 - comicProgress} />
                  </filter>
                </defs>
              </svg>
              <Freeze frame={0}>
                <OffthreadVideo
                  src={staticFile(HEFEI_VIDEO_SRC)}
                  trimBefore={props.合肥南出点帧}
                  muted
                  style={{ ...FRAME_STYLE, transform: zoom, filter: `url(#${comicFilterId})` }}
                />
              </Freeze>
            </>
          )}
        </Sequence>
      )}

      {showCrowd && PHONE_VISITORS.map((visitor) => {
        const start = props.人群入画帧 + visitor.delay;
        const rise = interpolate(frame, [start, start + 13], [700, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.cubic),
        });
        return (
          <Sequence key={visitor.file} name={`S14_拍照_${visitor.name}`} from={start}>
            <Img
              src={staticFile(`assets/v2_gpt_stickers/${visitor.file}`)}
              style={{
                position: 'absolute',
                left: visitor.x,
                bottom: visitor.bottom,
                height: visitor.height * PHONE_VISITOR_SCALE,
                width: 'auto',
                transform: `translate(-50%, ${rise + props.人群上下Y}px)`,
              }}
            />
          </Sequence>
        );
      })}

      {showUi && (
        <Sequence name="S14_03_手机取景对焦框" from={0} durationInFrames={durationInFrames}>
          <AbsoluteFill
            style={{
              opacity: uiOpacity,
              transform: `scale(${uiScale})`,
              pointerEvents: 'none',
            }}
          >
            <svg width="1920" height="1080" viewBox="0 0 1920 1080" fill="none">
              {/* 外围取景角标 */}
              <path d="M 220 170 L 220 110 L 285 110" stroke="#1C1B1A" strokeWidth="3.5" />
              <path d="M 1700 170 L 1700 110 L 1635 110" stroke="#1C1B1A" strokeWidth="3.5" />
              <path d="M 220 830 L 220 890 L 285 890" stroke="#1C1B1A" strokeWidth="3.5" />
              <path d="M 1700 830 L 1700 890 L 1635 890" stroke="#1C1B1A" strokeWidth="3.5" />
              {/* 居中偏左大屏对焦红框 */}
              <rect
                x="560"
                y="340"
                width="140"
                height="140"
                stroke="#C82825"
                strokeWidth="2.5"
                strokeDasharray="18 12"
                opacity="0.88"
              />
              <circle cx="630" cy="410" r="5" fill="#C82825" />
            </svg>
          </AbsoluteFill>
        </Sequence>
      )}
    </AbsoluteFill>
  );
};
