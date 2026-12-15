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
import { COLORS, EditorialPaper } from './EditorialPrimitives';
import {
  EASE_CINEMATIC,
  SPRING_EDITORIAL,
  SPRING_SNAPPY,
  easeReveal,
  staggerSpring,
} from '../utils/motion';
import { DEFAULT_S05_PROPS, S05CircleColor, S05Props } from '../schemas/s05Schema';

const MONO_ARCH_FILTER = 'grayscale(100%) sepia(0.08) contrast(1.14)';
const PERSON_PRINT_FILTER = 'sepia(0.10) saturate(0.92) contrast(1.06)';

const CIRCLE_PALETTES: Record<
  S05CircleColor,
  { main: string; accent: string; ringStroke: string; sector: string }
> = {
  莫兰迪雾蓝: {
    main: '#7A8E9B',
    accent: '#A64B42',
    ringStroke: 'rgba(122,142,155,0.34)',
    sector: '#CFC6B8',
  },
  莫兰迪鼠尾草绿: {
    main: '#869689',
    accent: '#A64B42',
    ringStroke: 'rgba(134,150,137,0.34)',
    sector: '#D2C9BC',
  },
  莫兰迪暖灰驼: {
    main: '#B6A694',
    accent: '#9E4F46',
    ringStroke: 'rgba(150,134,116,0.34)',
    sector: '#D9D0C3',
  },
  莫兰迪烟灰粉陶: {
    main: '#B48D82',
    accent: '#4A4643',
    ringStroke: 'rgba(180,141,130,0.34)',
    sector: '#D5CBC0',
  },
};

/**
 * S05（于是，品牌开始重新审视“场”的价值）
 * 严格遵循分镜参考图（圆形几何“场” + 多元素破框拼贴汇聚）：
 *   1. 暖米白纸底 + 底部浅灰双折斜坡纸片地平线
 *   2. 居中圆形几何母体：朱红主圆 + 左上黑白半调网点外弧 + 右下暖灰褐扇形拼贴块 + 外圈旋转引力刻度环
 *   3. 4 栋独立透明建筑摩天楼从四周向圆心汇聚并破框耸立
 *   4. 独立流线型高铁列车沿透视轨从左侧高速切入圆心并破框定格
 *   5. 左右两位独立透明商旅行人向圆形“场”汇聚落位
 *   6. 画面纯净无多余文字，严格预留底部 140px 字幕安全区，支持透明底分轨导出
 */
export const S05FieldCircleCollage: React.FC<Partial<S05Props>> = (rawProps) => {
  const props: S05Props = { ...DEFAULT_S05_PROPS, ...rawProps };
  const palette = CIRCLE_PALETTES[props.中心圆配色] ?? CIRCLE_PALETTES['莫兰迪烟灰粉陶'];
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const layer = props.导出图层;
  const showBg = layer === 'all' || layer === 'paper_bg';
  const showCircle = layer === 'all' || layer === 'field_circle';
  const showTowers = layer === 'all' || layer === 'city_towers';
  const showTrain = layer === 'all' || layer === 'hsr_train';
  const showTravelers = layer === 'all' || layer === 'travelers';

  // Core center of the circular "场" badge (above 140px bottom subtitle safe zone)
  const cx = 960;
  const cy = 468;

  // Animation timings
  const circleIn = staggerSpring(frame, fps, props.圆环展开帧, SPRING_EDITORIAL);
  const dotArcIn = staggerSpring(frame, fps, props.圆环展开帧 + 5, SPRING_EDITORIAL);
  const sectorIn = staggerSpring(frame, fps, props.圆环展开帧 + 9, SPRING_SNAPPY);

  const b1In = staggerSpring(frame, fps, props.楼群汇聚帧, SPRING_EDITORIAL);
  const b2In = staggerSpring(frame, fps, props.楼群汇聚帧 + 4, SPRING_EDITORIAL);
  const b3In = staggerSpring(frame, fps, props.楼群汇聚帧 + 7, SPRING_EDITORIAL);
  const b4In = staggerSpring(frame, fps, props.楼群汇聚帧 + 10, SPRING_EDITORIAL);

  const trainProg = easeReveal(frame, props.高铁驶入帧, 30, EASE_CINEMATIC);
  const trainSettle = staggerSpring(frame, fps, props.高铁驶入帧 + 4, SPRING_EDITORIAL);

  const pLeftIn = staggerSpring(frame, fps, props.行人汇聚帧, SPRING_EDITORIAL);
  const pRightIn = staggerSpring(frame, fps, props.行人汇聚帧 + 6, SPRING_EDITORIAL);

  // Subtle living motion after convergence
  const ringRot = frame * 0.35;
  const counterRingRot = -frame * 0.22;
  const gentleFloat = Math.sin(frame * 0.08) * 4;

  // Wrapper transform for whole circular hub cluster
  const clusterStyle: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    transform: `translate3d(${props.中心圆X}px, ${props.中心圆Y}px, 0) scale(${props.中心圆缩放})`,
    transformOrigin: `${cx}px ${cy}px`,
    pointerEvents: 'none',
  };

  const content = (
    <AbsoluteFill>
      {/* 轨道 1：纸底斜坡地平线（复刻参考图底部几何浅灰纸片质感，仅在底图轨显示） */}
      {showBg && (
        <Sequence from={0} name="纸片斜坡地平线">
          <svg
            width={1920}
            height={1080}
            viewBox="0 0 1920 1080"
            style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
          >
            <polygon
              points="0,780 960,725 1920,795 1920,1080 0,1080"
              fill="#E4DEC9"
              opacity={0.55}
            />
            <line
              x1={0}
              y1={780}
              x2={960}
              y2={725}
              stroke="rgba(28,27,26,0.12)"
              strokeWidth={1.5}
            />
            <line
              x1={960}
              y1={725}
              x2={1920}
              y2={795}
              stroke="rgba(28,27,26,0.12)"
              strokeWidth={1.5}
            />
          </svg>
        </Sequence>
      )}

      {/* 轨道 2：居中圆形几何“场”（朱红主圆 + 左上半调网点圆弧 + 右下暖褐扇形 + 引力刻度环） */}
      {showCircle && (
        <Sequence from={0} name="圆形几何场母体">
          <div style={clusterStyle}>
            <svg width={1920} height={1080} viewBox="0 0 1920 1080">
              <defs>
                {/* Authentic halftone dot pattern for upper-left crescent */}
                <pattern
                  id="s05HalftoneDots"
                  width="12"
                  height="12"
                  patternUnits="userSpaceOnUse"
                  patternTransform="rotate(28)"
                >
                  <circle cx="6" cy="6" r="2.2" fill="rgba(28,27,26,0.38)" />
                </pattern>
              </defs>

              {/* 外圈向心引力旋转刻度环 */}
              {props.显示向心引力环 && (
                <g transform={`translate(${cx}, ${cy})`} opacity={circleIn * 0.85}>
                  <g transform={`rotate(${ringRot})`}>
                    <circle
                      cx={0}
                      cy={0}
                      r={370}
                      fill="none"
                      stroke="rgba(28,27,26,0.18)"
                      strokeWidth={1.4}
                      strokeDasharray="10 12"
                    />
                    {/* 4 converging cardinal arrows pointing inward */}
                    {[0, 90, 180, 270].map((deg) => (
                      <g key={deg} transform={`rotate(${deg})`}>
                        <line
                          x1={0}
                          y1={-412}
                          x2={0}
                          y2={-382}
                          stroke={palette.accent}
                          strokeWidth={2.4}
                        />
                        <polygon points="0,-376 -5,-386 5,-386" fill={palette.accent} />
                      </g>
                    ))}
                  </g>
                  <g transform={`rotate(${counterRingRot})`}>
                    <circle
                      cx={0}
                      cy={0}
                      r={332}
                      fill="none"
                      stroke={palette.ringStroke}
                      strokeWidth={1.3}
                      strokeDasharray="4 14"
                    />
                  </g>
                </g>
              )}

              {/* 左上外扩黑白半调网点圆（参考图标志性拼贴层次） */}
              <g
                transform={`translate(${cx - 95}, ${cy - 72}) scale(${interpolate(dotArcIn, [0, 1], [0.55, 1])})`}
                opacity={dotArcIn}
              >
                <circle cx={0} cy={0} r={225} fill="url(#s05HalftoneDots)" />
              </g>

              {/* 居中核心几何主圆（视觉锚点“场”，采用非红配色避免日本国旗感） */}
              <g
                transform={`translate(${cx}, ${cy}) scale(${interpolate(circleIn, [0, 1], [0.35, 1])})`}
                opacity={circleIn}
              >
                <circle cx={0} cy={0} r={274} fill={palette.main} />
                {/* Subtle inner crisp hairline ring */}
                <circle
                  cx={0}
                  cy={0}
                  r={256}
                  fill="none"
                  stroke="rgba(250,246,238,0.30)"
                  strokeWidth={1.4}
                />
              </g>

              {/* 右下撞色暖褐牛皮纸扇形块（复刻参考图右下角撞色扇区） */}
              <g
                transform={`translate(${cx + 15}, ${cy + 50}) rotate(${interpolate(sectorIn, [0, 1], [-24, 12])}) scale(${interpolate(sectorIn, [0, 1], [0.6, 1])})`}
                opacity={sectorIn}
              >
                <path
                  d="M 0 0 L 285 0 A 285 285 0 0 1 -90 270 Z"
                  fill={palette.sector}
                  opacity={0.92}
                />
              </g>
            </svg>
          </div>
        </Sequence>
      )}

      {/* 轨道 3：城市摩天楼群向圆心汇聚（多栋独立透明楼体错落拼贴 + 破框耸立） */}
      {showTowers && (
        <Sequence from={0} name="城市摩天楼群汇聚">
          <div style={clusterStyle}>
            {/* 圆形内柔和城市天际线衬底 */}
            <div
              style={{
                position: 'absolute',
                left: cx - 274,
                top: cy - 274,
                width: 548,
                height: 548,
                borderRadius: '50%',
                overflow: 'hidden',
                opacity: b1In * 0.55,
              }}
            >
              <Img
                src={staticFile('assets/collage/skyline_alpha.png')}
                style={{
                  position: 'absolute',
                  bottom: 20,
                  left: -60,
                  width: 680,
                  height: 360,
                  objectFit: 'cover',
                  filter: MONO_ARCH_FILTER,
                }}
              />
            </div>

            {/* 建筑 1：左中现代阶梯地标摩天楼（破框冲出圆顶左侧） */}
            <div
              style={{
                position: 'absolute',
                left: cx - 255,
                top: cy - 415,
                width: 265,
                height: 615,
                opacity: b1In,
                transform: `translate3d(${interpolate(b1In, [0, 1], [-180, 0])}px, ${interpolate(b1In, [0, 1], [120, 0])}px, 0)`,
              }}
            >
              <Img
                src={staticFile('assets/s05_v2/cutouts/arch_1_hero_tower.png')}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  objectPosition: 'bottom center',
                  filter: `${MONO_ARCH_FILTER} drop-shadow(0 16px 26px rgba(28,27,26,0.28))`,
                }}
              />
            </div>

            {/* 建筑 2：右中弧形旋转玻璃摩天楼（破框冲出圆顶右侧） */}
            <div
              style={{
                position: 'absolute',
                left: cx + 62,
                top: cy - 355,
                width: 210,
                height: 530,
                opacity: b2In,
                transform: `translate3d(${interpolate(b2In, [0, 1], [190, 0])}px, ${interpolate(b2In, [0, 1], [110, 0])}px, 0)`,
              }}
            >
              <Img
                src={staticFile('assets/s05_v2/cutouts/arch_2_curve_tower.png')}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  objectPosition: 'bottom center',
                  filter: `${MONO_ARCH_FILTER} drop-shadow(0 16px 26px rgba(28,27,26,0.26))`,
                }}
              />
            </div>

            {/* 建筑 3：左下现代悬挑地标（从左下方汇聚贴合圆弧） */}
            <div
              style={{
                position: 'absolute',
                left: cx - 350,
                top: cy - 110,
                width: 270,
                height: 220,
                opacity: b3In,
                transform: `translate3d(${interpolate(b3In, [0, 1], [-220, 0])}px, ${interpolate(b3In, [0, 1], [80, 0])}px, 0)`,
              }}
            >
              <Img
                src={staticFile('assets/s05_v2/cutouts/arch_3_cantilever.png')}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  objectPosition: 'bottom center',
                  filter: `${MONO_ARCH_FILTER} drop-shadow(0 14px 22px rgba(28,27,26,0.24))`,
                }}
              />
            </div>

            {/* 建筑 4：右下现代阶梯商业楼（平衡右侧构图） */}
            <div
              style={{
                position: 'absolute',
                left: cx + 150,
                top: cy - 110,
                width: 195,
                height: 310,
                opacity: b4In,
                transform: `translate3d(${interpolate(b4In, [0, 1], [210, 0])}px, ${interpolate(b4In, [0, 1], [75, 0])}px, 0)`,
              }}
            >
              <Img
                src={staticFile('assets/s05_v2/cutouts/arch_4_terrace.png')}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  objectPosition: 'bottom center',
                  filter: `${MONO_ARCH_FILTER} drop-shadow(0 14px 22px rgba(28,27,26,0.22))`,
                }}
              />
            </div>
          </div>
        </Sequence>
      )}

      {/* 轨道 4：流线型高铁列车穿入圆心“场”（破框冲出圆环右侧 + 动感红轨线） */}
      {showTrain && (
        <Sequence from={0} name="高铁列车汇聚穿行">
          <div style={clusterStyle}>
            {/* 透视高架轨道速度线 */}
            <svg
              width={1920}
              height={1080}
              viewBox="0 0 1920 1080"
              style={{ position: 'absolute', inset: 0, opacity: trainSettle }}
            >
              <line
                x1={cx - 540}
                y1={cy + 98}
                x2={cx - 540 + 1060 * trainProg}
                y2={cy + 98 + 118 * trainProg}
                stroke={COLORS.ink}
                strokeWidth={5}
                strokeLinecap="round"
                opacity={0.62}
              />
              <line
                x1={cx - 520}
                y1={cy + 108}
                x2={cx - 520 + 1040 * trainProg}
                y2={cy + 108 + 116 * trainProg}
                stroke={palette.accent}
                strokeWidth={2.6}
                strokeLinecap="round"
                opacity={0.85}
              />
            </svg>

            {/* 独立真实复兴号 CR400AF 手工撕纸暖白毛边贴纸 */}
            <div
              style={{
                position: 'absolute',
                left: cx - 470 + props.高铁X,
                top: cy - 42 + props.高铁Y,
                width: 920,
                opacity: interpolate(trainProg, [0, 0.18], [0, 1], { extrapolateRight: 'clamp' }),
                transform: `translate3d(${interpolate(trainProg, [0, 1], [-580, 0])}px, ${interpolate(trainProg, [0, 1], [-58, 0]) + gentleFloat * 0.4}px, 0) scale(${props.高铁缩放}) rotate(1.6deg)`,
                transformOrigin: '50% 50%',
              }}
            >
              <Img
                src={staticFile('assets/s05_v3/cutouts/hsr_fuxing_torn.png')}
                style={{
                  width: '100%',
                  height: 'auto',
                  filter: 'contrast(1.03) drop-shadow(0 18px 26px rgba(28,27,26,0.22))',
                }}
              />
            </div>
          </div>
        </Sequence>
      )}

      {/* 轨道 5：左右奔跑跃动的年轻潮人向圆形“场”汇聚落位 */}
      {showTravelers && (
        <Sequence from={0} name="商旅行人汇聚">
          <div style={clusterStyle}>
            {/* 左侧：活力跃跑向右的复古潮酷年轻女孩 */}
            <div
              style={{
                position: 'absolute',
                left: cx - 650,
                top: cy + 38,
                width: 330,
                height: 390,
                opacity: pLeftIn,
                transform: `translate3d(${interpolate(pLeftIn, [0, 1], [-240, 0])}px, ${interpolate(pLeftIn, [0, 1], [50, 0]) + gentleFloat * 0.45}px, 0) scale(${props.左侧行人缩放})`,
                transformOrigin: '50% 100%',
              }}
            >
              <Img
                src={staticFile('assets/s05_v3/cutouts/runner_girl_left.png')}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  filter: `${PERSON_PRINT_FILTER} drop-shadow(0 18px 24px rgba(28,27,26,0.22))`,
                }}
              />
            </div>

            {/* 右侧：活力跃跑向左的复古潮酷年轻男生 */}
            <div
              style={{
                position: 'absolute',
                left: cx + 395,
                top: cy + 34,
                width: 320,
                height: 395,
                opacity: pRightIn,
                transform: `translate3d(${interpolate(pRightIn, [0, 1], [250, 0])}px, ${interpolate(pRightIn, [0, 1], [50, 0]) - gentleFloat * 0.45}px, 0) scale(${props.右侧行人缩放})`,
                transformOrigin: '50% 100%',
              }}
            >
              <Img
                src={staticFile('assets/s05_v3/cutouts/runner_boy_right.png')}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  filter: `${PERSON_PRINT_FILTER} drop-shadow(0 18px 24px rgba(28,27,26,0.22))`,
                }}
              />
            </div>
          </div>
        </Sequence>
      )}
    </AbsoluteFill>
  );

  if (!showBg) {
    return content;
  }

  return (
    <EditorialPaper variant="light" showGrid gridOpacity={0.05} textureOpacity={0.30}>
      {content}
    </EditorialPaper>
  );
};
