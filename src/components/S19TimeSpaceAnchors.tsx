import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import type { S19Props } from '../schemas/s19Schema';

const PAPER = '#F4F0E8';
const INK = '#1C1B1A';
const RED = '#C82825';
const CENTER_Y = 470;
const DISC_SIZE = 580;
const FRAMES_PER_WORD = 5;

const TIME_WORDS = ['春运', '暑运', '节假日', '新品上市', '代言人官宣'];
const SPACE_WORDS = ['进站', '安检', '候车', '乘车', '到达'];

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const footageStyle: React.CSSProperties = {
  width: '100%',
  height: '100%',
  objectFit: 'cover',
  filter: 'grayscale(1) contrast(1.08)',
};

type CapsuleListProps = {
  words: readonly string[];
  left: number;
  frame: number;
  firstEntry: number;
  scanStart: number;
  opacity: number;
  shift: number;
  holdLast?: boolean;
};

const CapsuleList: React.FC<CapsuleListProps> = ({
  words,
  left,
  frame,
  firstEntry,
  scanStart,
  opacity,
  shift,
  holdLast,
}) => {
  const scanIndex = Math.floor((frame - scanStart) / FRAMES_PER_WORD);
  const activeIndex = holdLast ? Math.min(scanIndex, words.length - 1) : scanIndex;

  return (
    <AbsoluteFill style={{ opacity, transform: `translateX(${shift}px)` }}>
      {words.map((word, index) => {
        const age = frame - firstEntry - index * 2;
        const entryOpacity = interpolate(age, [0, 2], [0, 1], clamp);
        const entryScale = interpolate(age, [0, 2, 4], [0.86, 1.025, 1], clamp);
        const entryY = interpolate(age, [0, 3], [20, 0], clamp);
        const active = index === activeIndex;
        const emphasis = active
          ? interpolate(frame - scanStart - index * FRAMES_PER_WORD, [0, 1], [0.75, 1], clamp)
          : 0;

        return (
          <div
            key={word}
            style={{
              position: 'absolute',
              left,
              top: CENTER_Y + (index - (words.length - 1) / 2) * 118 - 42,
              width: 530,
              height: 84,
              display: 'flex',
              alignItems: 'center',
              opacity: entryOpacity,
              transform: `translateY(${entryY}px) scale(${entryScale})`,
              transformOrigin: 'left center',
            }}
          >
            {active && (
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  width: 76,
                  height: 76,
                  display: 'grid',
                  placeItems: 'center',
                  boxSizing: 'border-box',
                  border: `2px solid ${RED}`,
                  borderRadius: '50%',
                  color: RED,
                  fontFamily: 'Arial, sans-serif',
                  fontSize: 42,
                  lineHeight: 1,
                }}
              >
                →
              </div>
            )}
            <div
              style={{
                marginLeft: active ? 84 + emphasis * 12 : 0,
                width: 374 + emphasis * 46,
                height: '100%',
                display: 'grid',
                placeItems: 'center',
                boxSizing: 'border-box',
                border: `${2 + emphasis * 0.5}px solid ${RED}`,
                borderRadius: 42,
                backgroundColor: active ? 'rgba(255, 253, 248, 0.7)' : 'rgba(255, 253, 248, 0.28)',
                color: INK,
                fontSize: 48,
                fontWeight: 700,
                whiteSpace: 'nowrap',
              }}
            >
              {word}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const S19TimeSpaceAnchors: React.FC<S19Props> = (props) => {
  const frame = useCurrentFrame();
  const layer = props.导出图层;
  const cutFrame = props.S20切换帧;
  const flipFrame = cutFrame + 1;
  const discX = interpolate(frame, [cutFrame - 2, cutFrame + 4, cutFrame + 6], [520, 1434, 1400], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const discScale = props.圆盘缩放 * interpolate(frame, [0, 2, 5], [0.82, 1.045, 1], clamp);
  const turnBoost = interpolate(frame, [cutFrame - 2, cutFrame + 6], [0, 42], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const rotation = -8 + (frame * 0.34 + turnBoost) * props.旋转速度;
  const isSpace = frame >= flipFrame;
  const badgeAngle = isSpace
    ? interpolate(frame, [flipFrame, cutFrame + 5], [-90, 0], clamp)
    : interpolate(frame, [cutFrame - 2, flipFrame], [0, 90], clamp);
  const isOverhead = props.圆内画面模式 === '黑白俯拍人群';
  const timeListExit = interpolate(frame, [cutFrame - 4, cutFrame], [0, 1], clamp);

  return (
    <AbsoluteFill
      style={{
        overflow: 'hidden',
        fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
      }}
    >
      {(layer === 'all' || layer === 'paper_bg') && (
        <Sequence name="S19-20_01_纸底" from={0}>
          <AbsoluteFill style={{ background: `linear-gradient(160deg, ${PAPER} 42%, #EAE4D8 100%)` }}>
            <Img
              src={staticFile('assets/v2_jimeng/s19_city_street_bg_s16tone.png')}
              style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.94 }}
            />
          </AbsoluteFill>
        </Sequence>
      )}

      {(layer === 'all' || layer === 'rotating_circle') && (
        <Sequence name="S19-20_02_圆盘与徽标" from={0}>
          <div
            style={{
              position: 'absolute',
              left: discX - DISC_SIZE / 2,
              top: CENTER_Y - DISC_SIZE / 2,
              width: DISC_SIZE,
              height: DISC_SIZE,
              display: 'grid',
              placeItems: 'center',
              transform: `scale(${discScale})`,
              opacity: interpolate(frame, [0, 2], [0.68, 1], clamp),
            }}
          >
            <AbsoluteFill style={{ overflow: 'hidden', borderRadius: '50%', backgroundColor: '#A9A6A0' }}>
              <div style={{ position: 'absolute', inset: '-2%', transform: `rotate(${rotation}deg)` }}>
                {props.圆内画面模式 === '真实动态逆光人流' ? (
                  <OffthreadVideo
                    src={staticFile('assets/v2_jimeng/s19_travelers_silhouette_m2v.mp4')}
                    muted
                    style={footageStyle}
                  />
                ) : (
                  <Img
                    src={staticFile(isOverhead
                      ? 'assets/v2/crowd_walk_top.png'
                      : 'assets/v2_jimeng/s19_travelers_silhouette_bg.png')}
                    style={footageStyle}
                  />
                )}
              </div>
            </AbsoluteFill>
            <div
              style={{
                position: 'relative',
                width: 228,
                height: 228,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 54,
                backgroundColor: RED,
                color: '#FFFDF8',
                fontSize: 64,
                fontWeight: 800,
                letterSpacing: '0.04em',
                lineHeight: 1.08,
                transform: `perspective(600px) rotateY(${badgeAngle}deg)`,
              }}
            >
              <span>{isSpace ? '空间' : '时间'}</span>
              <span>{isSpace ? '触点' : '锚点'}</span>
            </div>
          </div>
        </Sequence>
      )}

      {(layer === 'all' || layer === 'capsule_list') && (
        <Sequence name="S19-20_03_胶囊与箭头" from={0}>
          {frame < cutFrame && (
            <CapsuleList
              words={TIME_WORDS}
              left={1226}
              frame={frame}
              firstEntry={0}
              scanStart={cutFrame - 27}
              opacity={1 - timeListExit}
              shift={timeListExit * 56}
            />
          )}
          {frame >= cutFrame + 2 && (
            <CapsuleList
              words={SPACE_WORDS}
              left={320}
              frame={frame}
              firstEntry={cutFrame + 2}
              scanStart={cutFrame + 6}
              opacity={1}
              shift={0}
              holdLast
            />
          )}
        </Sequence>
      )}
    </AbsoluteFill>
  );
};
