import React from 'react';
import {
  AbsoluteFill,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { useSceneDuration } from '../utils/sceneDuration';
import { COLORS, EditorialPaper, FONTS } from './EditorialPrimitives';
import { EASE_CINEMATIC, SPRING_EDITORIAL, easeReveal, staggerSpring } from '../utils/motion';
import { DEFAULT_S08_PROPS, S08Props } from '../schemas/s08Schema';

const CLIPS = [
  { id: 'times_square', label: 'TIMES SQUARE · NYC', src: 'assets/videos/s08_times_square.mp4' },
  { id: 'piccadilly', label: 'PICCADILLY · LDN', src: 'assets/videos/s08_piccadilly.mp4' },
  { id: 'shibuya', label: 'SHIBUYA · TYO', src: 'assets/videos/s08_shibuya.mp4' },
  { id: 'sphere', label: 'MSG SPHERE · LAS', src: 'assets/videos/s08_sphere.mp4' },
];

// 横屏手机比例（约 1.92:1，完美契合 16:9 全球地标大屏实拍视频）
const PHONE_W = 920;
const PHONE_H = 480;

// 最多 5 层朱红同心线框视觉层级配置（由内到外，等距整齐排列）
const RED_LINE_STYLES = [
  { borderWidth: 2.2, opacity: 0.82, padW: 18, padH: 18, radius: 52 },
  { borderWidth: 1.9, opacity: 0.62, padW: 36, padH: 36, radius: 57 },
  { borderWidth: 1.6, opacity: 0.44, padW: 54, padH: 54, radius: 62 },
  { borderWidth: 1.4, opacity: 0.28, padW: 72, padH: 72, radius: 67 },
  { borderWidth: 1.2, opacity: 0.18, padW: 90, padH: 90, radius: 72 },
];

/**
 * S08（32.64s–38.88s，156 帧 @ 25fps）：
 * - 横屏手机居中混剪全球 4 大地标大屏（Times Square / Piccadilly / Shibuya / MSG Sphere）
 * - 手机背后保留 3–5 层等距整齐的朱红细线框，所有线条同频同步呼吸/微移，左移时整体同步跟随
 * - 按旁白脚本节奏平滑左移，右侧分两拍揭示「顶级的品牌」「顶级的位置」，仅保留上下线条修饰
 */
export const S08PhoneShowcase: React.FC<Partial<S08Props>> = (rawProps) => {
  const props: S08Props = { ...DEFAULT_S08_PROPS, ...rawProps };
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durationInFrames = useSceneDuration();

  const layer = props.导出图层;
  const isTransparentExport = layer !== 'all' && layer !== 'paper_bg';
  const showBackdrop = layer === 'all' || layer === 'collage_backdrop';
  const showPhone = layer === 'all' || layer === 'phone_unit';
  const showRightGuide = layer === 'all' || layer === 'right_guide';

  // 入场弹性 + 按脚本平滑左移
  const enterSp = staggerSpring(frame, fps, 0, SPRING_EDITORIAL);
  const slideProg = easeReveal(frame, props.左移起始帧, props.左移时长帧, EASE_CINEMATIC);

  const phoneX = interpolate(slideProg, [0, 1], [0, props.左移目标X]);
  const phoneScale =
    interpolate(enterSp, [0, 1], [0.88, 1]) *
    interpolate(slideProg, [0, 1], [props.居中缩放, props.左移后缩放]);
  const phoneY = interpolate(enterSp, [0, 1], [64, 0]) + props.手机上下Y;

  // 4 段实拍地标视频无闪烁单实例切换
  const segLen = Math.max(12, props.视频切换帧数);
  const activeClipIdx = Math.floor(frame / segLen) % CLIPS.length;
  const activeClip = CLIPS[activeClipIdx];
  const segLocalFrame = frame % segLen;

  const segments: Array<{ start: number; duration: number; clipIndex: number; key: string }> = [];
  let cursor = 0;
  let segCount = 0;
  while (cursor < durationInFrames) {
    const dur = Math.min(segLen, durationInFrames - cursor);
    segments.push({
      start: cursor,
      duration: dur,
      clipIndex: segCount % CLIPS.length,
      key: `seg_${segCount}`,
    });
    cursor += dur;
    segCount += 1;
  }

  // 右侧文案与朱红导轨分段入场（严格卡旁白「最顶级的品牌」「总在最顶级的位置出现」）
  const barReveal = easeReveal(frame, props.左移起始帧 + 4, 16, EASE_CINEMATIC);
  const line1Reveal = easeReveal(frame, props.第一行出现帧, 15, EASE_CINEMATIC);
  const line2Reveal = easeReveal(frame, props.第二行出现帧, 15, EASE_CINEMATIC);
  const bottomRuleReveal = easeReveal(frame, props.第二行出现帧 + 4, 18, EASE_CINEMATIC);

  const redLayerCount = Math.max(3, Math.min(5, Math.round(props.红线层数)));
  const amp = props.红线往复幅度;
  // 所有红线共享同一相位，保持整齐并行、同频同步微动
  const syncWave = Math.sin(frame * 0.08);
  const syncExpand = syncWave * 7 * amp * enterSp;
  const syncShiftX = syncWave * 10 * amp * enterSp;
  const syncShiftY = syncWave * 6 * amp * enterSp;

  const content = (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      {/* 手机背后 3–5 层等距整齐朱红线框（同向同频同步运动，左移同步跟随） */}
      {showBackdrop && (
        <Sequence name="S08_手机背后整齐同步朱红线框" layout="none">
          {Array.from({ length: redLayerCount })
            .map((_, idx) => redLayerCount - 1 - idx) // 从最外层到最内层渲染
            .map((i) => {
              const styleCfg = RED_LINE_STYLES[i] ?? RED_LINE_STYLES[RED_LINE_STYLES.length - 1];
              const step = i + 1;
              const boxW = PHONE_W + (styleCfg.padW + syncExpand * step) * enterSp;
              const boxH = PHONE_H + (styleCfg.padH + syncExpand * step) * enterSp;

              return (
                <div
                  key={`red_card_line_${i}`}
                  style={{
                    position: 'absolute',
                    left: '50%',
                    top: '50%',
                    width: boxW,
                    height: boxH,
                    marginLeft: -boxW / 2,
                    marginTop: -boxH / 2,
                    borderRadius: styleCfg.radius,
                    border: `${styleCfg.borderWidth}px solid ${COLORS.accentRed}`,
                    boxSizing: 'border-box',
                    opacity: styleCfg.opacity * enterSp,
                    transform: `translate3d(${phoneX + syncShiftX}px, ${phoneY + syncShiftY}px, 0) scale(${phoneScale})`,
                    pointerEvents: 'none',
                  }}
                />
              );
            })}
        </Sequence>
      )}

      {/* 横屏智能手机主体 + 全球地标大屏实拍混剪 */}
      {showPhone && (
        <Sequence name="S08_横屏手机框全球地标混剪" layout="none">
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: PHONE_W,
              height: PHONE_H,
              marginLeft: -PHONE_W / 2,
              marginTop: -PHONE_H / 2,
              transform: `translate3d(${phoneX}px, ${phoneY}px, 0) scale(${phoneScale})`,
              opacity: enterSp,
              filter: 'drop-shadow(0 26px 44px rgba(28, 27, 26, 0.26))',
            }}
          >
            {/* 顶部与底部机身侧边金属按键细节（强化横屏手机辨识度） */}
            <div
              style={{
                position: 'absolute',
                top: -3,
                left: 170,
                width: 58,
                height: 4,
                borderRadius: '3px 3px 0 0',
                backgroundColor: '#3A3735',
              }}
            />
            <div
              style={{
                position: 'absolute',
                top: -3,
                left: 242,
                width: 58,
                height: 4,
                borderRadius: '3px 3px 0 0',
                backgroundColor: '#3A3735',
              }}
            />
            <div
              style={{
                position: 'absolute',
                bottom: -3,
                left: 205,
                width: 84,
                height: 4,
                borderRadius: '0 0 3px 3px',
                backgroundColor: '#3A3735',
              }}
            />

            {/* 外层磨砂深炭黑铝合金机身 */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: 48,
                background: 'linear-gradient(145deg, #2D2B29 0%, #151413 100%)',
                padding: 14,
                boxSizing: 'border-box',
                border: '2px solid rgba(250, 246, 238, 0.24)',
              }}
            >
              {/* 内层横屏 OLED 显示区 */}
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  height: '100%',
                  borderRadius: 36,
                  overflow: 'hidden',
                  backgroundColor: '#11100F',
                }}
              >
                {segments.map((seg) => {
                  const clip = CLIPS[seg.clipIndex];
                  return (
                    <Sequence
                      key={seg.key}
                      from={seg.start}
                      durationInFrames={seg.duration}
                      layout="none"
                    >
                      <OffthreadVideo
                        src={staticFile(clip.src)}
                        muted
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                        }}
                      />
                    </Sequence>
                  );
                })}

                {/* 横屏左侧竖置灵动岛 */}
                <div
                  style={{
                    position: 'absolute',
                    left: 14,
                    top: '50%',
                    width: 24,
                    height: 104,
                    marginTop: -52,
                    borderRadius: 14,
                    backgroundColor: '#0E0D0D',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.48)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <div
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      background: 'radial-gradient(circle at 35% 35%, #2B394A 0%, #090A0C 75%)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      transform: 'translateY(-22px)',
                    }}
                  />
                </div>

                {/* 底部微渐变 + 地标地名角标与 4 段播放进度条 */}
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    bottom: 0,
                    height: 82,
                    background:
                      'linear-gradient(180deg, rgba(16,15,14,0) 0%, rgba(16,15,14,0.76) 100%)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-end',
                    padding: '0 32px 18px 54px',
                    boxSizing: 'border-box',
                  }}
                >
                  <div
                    style={{
                      fontFamily: FONTS.sans,
                      fontSize: 13,
                      fontWeight: 600,
                      letterSpacing: '0.18em',
                      color: 'rgba(250, 246, 238, 0.90)',
                      marginBottom: 8,
                    }}
                  >
                    {activeClip.label}
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {CLIPS.map((c, idx) => {
                      const fill =
                        idx < activeClipIdx
                          ? 1
                          : idx === activeClipIdx
                            ? Math.min(1, segLocalFrame / segLen)
                            : 0;
                      return (
                        <div
                          key={c.id}
                          style={{
                            flex: 1,
                            height: 3,
                            borderRadius: 2,
                            backgroundColor: 'rgba(255, 255, 255, 0.28)',
                            overflow: 'hidden',
                          }}
                        >
                          <div
                            style={{
                              width: `${fill * 100}%`,
                              height: '100%',
                              backgroundColor: idx === activeClipIdx ? COLORS.accentRed : '#FAF6EE',
                            }}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Sequence>
      )}

      {/* 右侧脚本主文案与极简朱红导轨（严守底部 140px 字幕安全区） */}
      {showRightGuide && props.显示右侧文案 && barReveal > 0.01 && (
        <Sequence name="S08_右侧脚本主文案与朱红导轨" layout="none">
          <div
            style={{
              position: 'absolute',
              left: 1120,
              top: 316,
              width: 700,
              pointerEvents: 'none',
            }}
          >
            {/* 顶部朱红短横线 */}
            <div
              style={{
                marginBottom: 34,
                opacity: barReveal,
              }}
            >
              <div
                style={{
                  width: interpolate(barReveal, [0, 1], [0, 84]),
                  height: 5,
                  backgroundColor: COLORS.accentRed,
                }}
              />
            </div>

            {/* 第一行：顶级的品牌（深炭黑，遮罩上浮入场） */}
            <div style={{ overflow: 'hidden', paddingBottom: 8 }}>
              <div
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 106,
                  lineHeight: 1.12,
                  letterSpacing: '0.06em',
                  color: COLORS.ink,
                  opacity: interpolate(line1Reveal, [0, 0.25, 1], [0, 1, 1]),
                  transform:
                    line1Reveal >= 0.999
                      ? 'none'
                      : `translate3d(0, ${Math.round(interpolate(line1Reveal, [0, 1], [96, 0]))}px, 0)`,
                }}
              >
                {props.右侧文案第一行}
              </div>
            </div>

            {/* 第二行：顶级的位置（克制朱红点题，遮罩上浮入场） */}
            <div style={{ overflow: 'hidden', marginTop: 14, paddingBottom: 10 }}>
              <div
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 106,
                  lineHeight: 1.12,
                  letterSpacing: '0.06em',
                  color: COLORS.accentRed,
                  opacity: interpolate(line2Reveal, [0, 0.25, 1], [0, 1, 1]),
                  transform:
                    line2Reveal >= 0.999
                      ? 'none'
                      : `translate3d(0, ${Math.round(interpolate(line2Reveal, [0, 1], [96, 0]))}px, 0)`,
                }}
              >
                {props.右侧文案第二行}
              </div>
            </div>

            {/* 底部细线 */}
            <div style={{ marginTop: 34, opacity: bottomRuleReveal }}>
              <div
                style={{
                  width: interpolate(bottomRuleReveal, [0, 1], [0, 580]),
                  height: 1.5,
                  backgroundColor: 'rgba(28, 27, 26, 0.22)',
                }}
              />
            </div>
          </div>
        </Sequence>
      )}
    </AbsoluteFill>
  );

  if (isTransparentExport) {
    return <AbsoluteFill style={{ backgroundColor: 'transparent' }}>{content}</AbsoluteFill>;
  }

  return (
    <EditorialPaper variant="light" showGrid={false} textureOpacity={0.32} pushScaleEnd={1.03}>
      {content}
    </EditorialPaper>
  );
};
