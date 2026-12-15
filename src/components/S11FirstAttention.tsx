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
import { easeReveal } from '../utils/motion';
import { DEFAULT_S11_PROPS, S11Props } from '../schemas/s11Schema';

const PAPER_COLOR = '#FEF2D7';
const LENS_ZOOM = 1.12;
const HAND_IMAGE = {
  width: 1024,
  height: 1536,
  // Center and radii of the transparent opening in the source PNG.
  lensX: 685,
  lensY: 332,
  lensRadiusX: 290,
  lensRadiusY: 291,
};

export const S11FirstAttention: React.FC<Partial<S11Props>> = (rawProps) => {
  const props: S11Props = { ...DEFAULT_S11_PROPS, ...rawProps };
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const layer = props.导出图层;
  const sharedPaper = useSharedPaperBackdrop();
  const showPaper = (layer === 'all' || layer === 'paper_bg') && !sharedPaper;
  const showBackdrop = layer === 'all' || layer === 'hub_backdrop';
  const showHand = layer === 'all' || layer === 'magnifying_hand';

  const titleX = width / 2 + props.标题X;
  const titleY = height / 2 + 12 + props.标题Y;
  const useDisplayFont = props.标题字体 === '优设标题黑';
  // The title reaches full opacity as the voiceover starts “第一” at f49.
  const titleOpacity = easeReveal(frame, 42, 7, Easing.linear);
  const entrance = easeReveal(frame, props.放大镜入画帧, 16);
  const scan = easeReveal(
    frame,
    Math.max(30, props.放大镜入画帧 + 14),
    38,
    Easing.inOut(Easing.quad),
  );
  const lensX = titleX + interpolate(scan, [0, 1], [-258, 258]) - (1 - entrance) * 180 + props.放大镜X;
  const lensY = titleY + (1 - entrance) * 340 + props.放大镜Y;
  const handScale = 0.59 * props.放大镜缩放;
  const lensRadiusX = HAND_IMAGE.lensRadiusX * handScale;
  const lensRadiusY = HAND_IMAGE.lensRadiusY * handScale;

  const backdrop = (
    <AbsoluteFill>
      <Img
        src={staticFile('assets/v2_jimeng/s11_city_sketch_bg_s16tone.png')}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: 0.92,
        }}
      />
      <svg
        width={width}
        height={height}
        style={{ position: 'absolute', inset: 0, opacity: titleOpacity }}
      >
        <g
          textAnchor="middle"
          dominantBaseline="central"
          strokeLinejoin="round"
          paintOrder="stroke fill"
          style={{
            fontFamily: useDisplayFont ? FONTS.display : FONTS.sans,
            fontWeight: useDisplayFont ? 400 : 900,
            fontSize: props.标题字号,
            letterSpacing: props.标题字距,
          }}
        >
          {props.标题描边宽度 > 0 && (
            <text
              x={titleX}
              y={titleY}
              fill="#FAF6EE"
              stroke="#FAF6EE"
              strokeWidth={props.标题描边宽度 * 2}
              aria-hidden
            >
              {props.标题文案}
            </text>
          )}
          <text
            x={titleX}
            y={titleY}
            fill={props.标题颜色}
            stroke={props.标题描边颜色}
            strokeWidth={props.标题描边宽度}
          >
            {props.标题文案}
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );

  return (
    <AbsoluteFill
      style={{ backgroundColor: showPaper ? PAPER_COLOR : 'transparent', overflow: 'hidden' }}
    >
      {showBackdrop && (
        <Sequence name="S11_城市底景与第一注意力" layout="none">
          {backdrop}
        </Sequence>
      )}

      {showHand && (
        <Sequence name="S11_放大镜从左到右扫描" layout="none">
          <AbsoluteFill style={{ opacity: entrance, pointerEvents: 'none' }}>
            <AbsoluteFill
              aria-hidden
              style={{
                clipPath: `ellipse(${lensRadiusX}px ${lensRadiusY}px at ${lensX}px ${lensY}px)`,
              }}
            >
              <AbsoluteFill
                style={{
                  backgroundColor: PAPER_COLOR,
                  transform: `scale(${LENS_ZOOM})`,
                  transformOrigin: `${lensX}px ${lensY}px`,
                }}
              >
                {backdrop}
              </AbsoluteFill>
            </AbsoluteFill>
            <Img
              src={staticFile('assets/v2_gpt_stickers/s11_magnifying_hand.png')}
              style={{
                position: 'absolute',
                left: lensX - HAND_IMAGE.lensX * handScale,
                top: lensY - HAND_IMAGE.lensY * handScale,
                width: HAND_IMAGE.width * handScale,
                height: HAND_IMAGE.height * handScale,
              }}
            />
            {props.显示聚焦红环 && (
              <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
                <ellipse
                  cx={lensX}
                  cy={lensY}
                  rx={lensRadiusX - 8}
                  ry={lensRadiusY - 8}
                  fill="none"
                  stroke={COLORS.accentRed}
                  strokeWidth={2}
                  strokeDasharray="8 10"
                  opacity={0.65}
                />
              </svg>
            )}
          </AbsoluteFill>
        </Sequence>
      )}
    </AbsoluteFill>
  );
};
