import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Freeze,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { easeReveal } from '../utils/motion';
import { DEFAULT_S15_PROPS, S15Props } from '../schemas/s15Schema';
import { useV2Scene } from '../v2/SharedPaperContext';
import { S14SettledBackdrop } from './S14ComicScreen';

const INITIAL_SEAM_Y = -1080;

const INVERTED_CITY_LAYERS = [
  {
    id: 'far',
    name: '远景摩天楼层',
    file: 'assets/v2_jimeng/s15_city_layer1_far_v2.png',
    baseHeight: 1080,
    zIndex: 1,
    shadow: 'drop-shadow(0 -12px 20px rgba(28,27,26,0.18))',
  },
  {
    id: 'mid',
    name: '中景古塔楼群层',
    file: 'assets/v2_jimeng/s15_city_layer2_mid_v2.png',
    baseHeight: 780,
    zIndex: 2,
    shadow: 'drop-shadow(0 -14px 22px rgba(28,27,26,0.22))',
  },
  {
    id: 'near',
    name: '近景城墙绿树层',
    file: 'assets/v2_jimeng/s15_city_layer3_near_v2.png',
    baseHeight: 490,
    zIndex: 3,
    shadow: 'drop-shadow(0 -10px 16px rgba(28,27,26,0.20))',
  },
] as const;

/**
 * S15：01:09:09（frame 0）三层满画幅倒置南京城市开始下拉覆盖 S14（seamY: -1080 -> 0），
 * 在 seamY=0 处与上方正面猫咪视频底部严丝合缝连接，同步下拉至 01:10:06（frame 22）猫视频满屏。
 */
export const S15InvertedCityCat: React.FC<Partial<S15Props>> = (rawProps) => {
  const props: S15Props = { ...DEFAULT_S15_PROPS, ...rawProps };
  const frame = useCurrentFrame();
  const isV2 = useV2Scene();

  const layer = props.导出图层;
  const isTransparentExport = layer === 'inverted_city';
  const showS14Backdrop = layer === 'all' || layer === 'paper_bg';
  const showInvertedCity = layer === 'all' || layer === 'inverted_city';
  const showCatVideo = layer === 'all' || layer === 'nanjing_cat_video';

  const pullStart = props.下拉起始帧;
  // 默认 27 帧：前 12 帧倒置城市盖满整个 1080p 画面（seamY: -1080 -> 0），
  // 后 15 帧接住正面猫咪视频底部一起下拉至满屏（seamY: 0 -> 1080）
  const coverFrames = Math.max(4, Math.round(props.下拉时长帧 * (12 / 27)));
  const revealFrames = Math.max(6, props.下拉时长帧 - coverFrames);
  const catConnectFrame = pullStart + coverFrames;
  // Stay inside the playable range of the 262-frame v3 source (262 - 3 = 259).
  const maxPlayable = Math.max(1, 259 - props.猫咪视频起始偏移帧);

  const coverProg = easeReveal(frame, pullStart, coverFrames, Easing.in(Easing.quad));
  const revealProg = easeReveal(frame, catConnectFrame, revealFrames, Easing.out(Easing.quad));

  const seamY =
    frame < catConnectFrame
      ? interpolate(coverProg, [0, 1], [INITIAL_SEAM_Y, 0])
      : interpolate(revealProg, [0, 1], [0, 1080]);

  const tornSeamClip =
    'polygon(0% 35%, 7% 12%, 15% 42%, 24% 8%, 33% 38%, 44% 10%, 53% 40%, 63% 14%, 74% 38%, 84% 10%, 93% 36%, 100% 16%, 100% 82%, 91% 92%, 80% 72%, 69% 94%, 57% 74%, 46% 90%, 35% 70%, 22% 92%, 11% 74%, 0% 88%)';

  return (
    <AbsoluteFill
      style={{
        backgroundColor: isTransparentExport ? 'transparent' : '#F4F0E8',
        overflow: 'hidden',
      }}
    >
      {/* Layer 0: S14 尾帧定格态静止不动，仅由上方 S15 倒置城市与猫咪视频下拉覆盖 */}
      {showS14Backdrop && revealProg < 0.999 && (
        <Sequence name="S15_承接S14画面" layout="none">
          <AbsoluteFill style={{ zIndex: 0 }}>
            <S14SettledBackdrop />
          </AbsoluteFill>
        </Sequence>
      )}

      {/* Layer 1: 正面南京南猫咪视频（底边 y = seamY，在 seamY=0 时接住倒置城市底边同步下拉） */}
      {showCatVideo && (isV2 || frame >= catConnectFrame) && (
        <Sequence
          name="S15_南京南地标屏猫咪跳出"
          from={catConnectFrame}
          {...(isV2 ? { premountFor: 10 } : { layout: 'none' as const })}
        >
          <AbsoluteFill
            style={{
              transform: `translate3d(0, ${seamY - 1080}px, 0)`,
              zIndex: 2,
              overflow: 'hidden',
            }}
          >
            <Freeze frame={maxPlayable} active={(localFrame) => isV2 && localFrame >= maxPlayable}>
              <OffthreadVideo
                src={staticFile('assets/videos/s15_nanjing_cat_v3.mp4')}
                startFrom={props.猫咪视频起始偏移帧}
                muted
                pauseWhenBuffering={isV2 || undefined}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                }}
              />
            </Freeze>
          </AbsoluteFill>
        </Sequence>
      )}

      {/* Layer 2: 三层满画幅倒置南京城市（倒转的底边贴合 seamY，下拉盖满全屏后连同猫视频一起下拉出画） */}
      {showInvertedCity && revealProg < 0.999 && (
        <Sequence name="S15_三层倒置南京城市" layout="none">
          <AbsoluteFill
            style={{
              transform: `translate3d(0, ${seamY}px, 0)`,
              zIndex: 3,
              pointerEvents: 'none',
            }}
          >
            {INVERTED_CITY_LAYERS.map((city) => {
              const layerHeight = Math.round(city.baseHeight * props.城市整体高度缩放);

              return (
                <div
                  key={city.id}
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    width: 1920,
                    height: layerHeight,
                    zIndex: city.zIndex,
                  }}
                >
                  <Img
                    src={staticFile(city.file)}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: 'center bottom',
                      transform: 'scaleY(-1)',
                      filter: city.shadow,
                    }}
                  />
                </div>
              );
            })}

            {/* 可选暖米白手撕纸接缝边，居中压在 seamY 上 */}
            {props.显示手撕接缝边 && frame >= catConnectFrame && (
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: -18,
                  height: 36,
                  backgroundColor: '#FAF6EE',
                  clipPath: tornSeamClip,
                  zIndex: 5,
                  filter: 'drop-shadow(0 4px 10px rgba(28,27,26,0.16))',
                }}
              />
            )}
          </AbsoluteFill>
        </Sequence>
      )}
    </AbsoluteFill>
  );
};
