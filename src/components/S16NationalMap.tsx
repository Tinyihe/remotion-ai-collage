import React from 'react';
import { useSharedPaperBackdrop } from '../v2/SharedPaperContext';
import {
  AbsoluteFill,
  Easing,
  Img,
  Sequence,
  getRemotionEnvironment,
  getStaticFiles,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { COLORS, FONTS } from './EditorialPrimitives';
import { DEFAULT_S16_PROPS, type S16Props } from '../schemas/s16Schema';
import { S16_CITY_POINTS as cityPoints } from './S16ChinaMapData';
import { S16NewsBroadsheetBg } from './S16NewsBroadsheetBg';
import { S16_HUB_ORDER, S16_HUB_REVEAL_OFFSET, S16RailNetwork, S16TrainSticker } from './S16RailNetwork';

const CREAM = '#FAF6EE';
const LANDMARK_ASSET = 'assets/s16_yongda_3d_landmark.png';
const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const SPRING = { damping: 15, stiffness: 170, mass: 0.8 };
const CAMERA_ORIGIN = [930, 480] as const;
const TAG_WIDTH = 82;
const TAG_HEIGHT = 34;

type Point = readonly [number, number];
type City = {
  name: string;
  point: Point;
  tag: Point;
  elbow: Point;
  tagJoint: Point;
};

const CITIES: Record<typeof S16_HUB_ORDER[number], Omit<City, 'point'>> = {
  shenyang:  { name: '沈阳', tag: [74, -30],  elbow: [18, -30], tagJoint: [33, -30] },
  beijing:   { name: '北京', tag: [-8, -56],  elbow: [-8, -22], tagJoint: [-8, -39] },
  jinan:     { name: '济南', tag: [94, -10],  elbow: [24, -10], tagJoint: [53, -10] },
  zhengzhou: { name: '郑州', tag: [14, -76],  elbow: [10, -30], tagJoint: [14, -59] },
  xian:      { name: '西安', tag: [-36, 48],  elbow: [-12, 31], tagJoint: [-36, 31] },
  chengdu:   { name: '成都', tag: [-84, 0],   elbow: [-20, 0],  tagJoint: [-43, 0] },
  hefei:     { name: '合肥', tag: [8, -54],   elbow: [8, -22],  tagJoint: [8, -37] },
  nanjing:   { name: '南京', tag: [104, -40], elbow: [26, -40], tagJoint: [63, -40] },
  shanghai:  { name: '上海', tag: [92, 0],    elbow: [24, 0],   tagJoint: [51, 0] },
  hangzhou:  { name: '杭州', tag: [102, 32],  elbow: [26, 32],  tagJoint: [61, 32] },
  hankou:    { name: '汉口', tag: [-82, 12],  elbow: [-22, 12], tagJoint: [-41, 12] },
  nanchang:  { name: '南昌', tag: [82, 50],   elbow: [22, 50],  tagJoint: [41, 50] },
  changsha:  { name: '长沙', tag: [-84, 14],  elbow: [-22, 14], tagJoint: [-43, 14] },
  guangzhou: { name: '广州', tag: [84, 10],   elbow: [22, 10],  tagJoint: [43, 10] },
};

const HubPin: React.FC<{
  city: City;
  age: number;
  fps: number;
  showName: boolean;
}> = ({ city, age, fps, showName }) => {
  if (age < 0) return null;
  const enter = spring({ frame: age + 1, fps, config: SPRING, durationInFrames: 16 });
  const pulse = (age % 46) / 46;
  const [tagX, tagY] = city.tag;
  const tagFloat = Math.sin(Math.max(0, age - 16) * 0.12) * 2.2;
  const leader = `0,0 ${city.elbow.join(',')} ${city.tagJoint.join(',')}`;
  return (
    <g transform={`translate(${city.point.join(' ')})`}>
      <g transform={`scale(${enter})`} opacity={Math.min(enter, 1)}>
        {showName && (
          <>
            <polyline points={leader} fill="none" stroke={COLORS.ink} strokeWidth={1.3} strokeLinejoin="round" />
            <g transform={`translate(${tagX - TAG_WIDTH / 2} ${tagY - TAG_HEIGHT / 2 + tagFloat})`}>
              <rect x={2} y={4} width={TAG_WIDTH} height={TAG_HEIGHT} rx={2} fill={COLORS.ink} opacity={0.12} />
              <rect x={0} y={0} width={TAG_WIDTH} height={TAG_HEIGHT} rx={2} fill={CREAM} stroke={COLORS.ink} strokeWidth={1.25} />
              <rect x={1} y={1} width={4.5} height={TAG_HEIGHT - 2} fill={COLORS.accentRed} />
              <text x={TAG_WIDTH / 2 + 2} y={24} textAnchor="middle" fill={COLORS.ink}
                fontFamily={FONTS.sans} fontSize={20} fontWeight={700} letterSpacing={1}>
                {city.name}
              </text>
            </g>
          </>
        )}
        <circle r={13.5 + pulse * 13} fill="none" stroke={COLORS.accentRed} strokeWidth={1.5}
          opacity={(1 - pulse) ** 2 * 0.56} />
        <g transform={`rotate(${age * 0.64})`} fill="none">
          <circle r={11.5} stroke={CREAM} strokeWidth={4.5} opacity={0.78} />
          <circle r={10.2} pathLength={120} stroke={COLORS.accentRed} strokeWidth={1.2} strokeDasharray="1.3 3.7" opacity={0.84} />
          <circle r={13.5} pathLength={120} stroke={COLORS.ink} strokeWidth={1.0} strokeDasharray="3 2" opacity={0.55} />
        </g>
        <circle r={6.4} fill={COLORS.accentRed} stroke={CREAM} strokeWidth={2.2} />
        <circle r={1.4} fill={CREAM} />
      </g>
    </g>
  );
};

const YongdaLandmark: React.FC<{ age: number; fps: number; scale: number }> = ({ age, fps, scale }) => {
  const [x, y] = cityPoints.landmark;
  const { isStudio, isRendering } = getRemotionEnvironment();
  const hasSculpture = (isStudio || isRendering) && getStaticFiles().some(({ name }) => name === LANDMARK_ASSET);
  const enter = spring({ frame: age + 1, fps, config: SPRING, durationInFrames: 18 });
  const rise = interpolate(age, [0, 3, 17], [22, 10, 0], CLAMP);
  const breath = Math.sin(Math.max(0, age - 18) * 0.1) * 2.5;
  const alpha = interpolate(age, [0, 3, 8], [0, 0.8, 1], CLAMP);
  const ripple = interpolate(age, [1, 27], [0, 1], CLAMP);
  return (
    <>
      <svg width={1920} height={1080} aria-hidden style={{ position: 'absolute', inset: 0 }}>
        <g transform={`translate(${x} ${y})`}>
          <ellipse rx={55 * scale} ry={9 * scale} fill={COLORS.ink} opacity={alpha * 0.26} style={{ filter: 'blur(6px)' }} />
          <ellipse rx={19 + 51 * ripple} ry={6 + 18 * ripple} fill="none" stroke={COLORS.accentRed}
            strokeWidth={2} opacity={alpha * (1 - ripple) * 0.85} />
          <ellipse rx={12 + 39 * ripple} ry={4 + 13 * ripple} fill="none" stroke={COLORS.accentRed}
            strokeWidth={1.4} opacity={alpha * (1 - ripple) * 0.49} />
        </g>
      </svg>
      <div style={{
        position: 'absolute', left: x, top: y, width: 192, height: 170, opacity: alpha,
        transformOrigin: '50% 100%',
        transform: `translate(-50%, -100%) translateY(${rise - breath}px) scale(${scale * (0.54 + enter * 0.46)})`,
      }}>
        {hasSculpture ? (
          <Img src={staticFile(LANDMARK_ASSET)} alt="永达立体地标"
            style={{ width: '100%', height: '100%', objectFit: 'contain', objectPosition: 'center bottom' }} />
        ) : (
          <>
            <div style={{
              position: 'absolute', bottom: 0, left: 32, width: 128, height: 21,
              clipPath: 'polygon(10% 0, 88% 0, 100% 37%, 100% 83%, 90% 100%, 10% 100%, 0 82%, 0 38%)',
              background: 'linear-gradient(#AE8A4F 0 33%, #292521 36% 80%, #6B5234 84% 100%)',
            }} />
            <Img src={staticFile('assets/logos/yongda_mark_only.png')} alt="永达图形标志" style={{
              position: 'absolute', left: 14, bottom: 16, width: 164, height: 142, objectFit: 'contain',
              filter: 'drop-shadow(2px 3px 1px rgba(55,40,21,.32))',
            }} />
          </>
        )}
      </div>
    </>
  );
};

/** S16，79.52s–85.56s。地图和透明网络分轨共享相机坐标。 */
export const S16NationalMap: React.FC<Partial<S16Props>> = ({
  导出图层: layer = DEFAULT_S16_PROPS.导出图层,
  地图推镜幅度: push = DEFAULT_S16_PROPS.地图推镜幅度,
  标注起始帧: annotationStart = DEFAULT_S16_PROPS.标注起始帧,
  显示城市标注名: showNames = DEFAULT_S16_PROPS.显示城市标注名,
  显示永达立体地标: showLandmark = DEFAULT_S16_PROPS.显示永达立体地标,
  永达地标起始帧: landmarkStart = DEFAULT_S16_PROPS.永达地标起始帧,
  永达地标缩放: landmarkScale = DEFAULT_S16_PROPS.永达地标缩放,
  大字报背景透明度: newsOpacity = DEFAULT_S16_PROPS.大字报背景透明度,
  显示高铁贴纸元素: showTrain = DEFAULT_S16_PROPS.显示高铁贴纸元素,
  特写缩放: closeZoom = DEFAULT_S16_PROPS.特写缩放,
  特写时长帧: closeDuration = DEFAULT_S16_PROPS.特写时长帧,
  拉远结束帧: pullEnd = DEFAULT_S16_PROPS.拉远结束帧,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  void push;
  const sharedPaper = useSharedPaperBackdrop();
  const hasPaper = layer === 'all' || layer === 'paper_bg';
  const showMap = layer === 'all' || layer === 'folded_map';
  const showNetwork = layer === 'all' || layer === 'hub_network';
  const mapAlpha = interpolate(frame, [0, 6], [0.75, 1], CLAMP);

  const safePullEnd = Math.max(closeDuration + 1, pullEnd);
  const logoFocusX = cityPoints.landmark[0];
  const logoFocusY = cityPoints.landmark[1] - 70;
  const [wideFocusX, wideFocusY] = CAMERA_ORIGIN;

  let s: number;
  let fx: number;
  let fy: number;
  if (frame < closeDuration) {
    s = interpolate(frame, [0, Math.max(1, closeDuration)], [closeZoom * 0.7, closeZoom], {
      ...CLAMP,
      easing: Easing.out(Easing.cubic),
    });
    fx = logoFocusX;
    fy = logoFocusY;
  } else if (frame < safePullEnd) {
    const pullT = interpolate(frame, [closeDuration, safePullEnd], [0, 1], {
      ...CLAMP,
      easing: Easing.bezier(0.22, 1, 0.36, 1),
    });
    s = interpolate(pullT, [0, 1], [closeZoom, 1]);
    fx = interpolate(pullT, [0, 1], [logoFocusX, wideFocusX]);
    fy = interpolate(pullT, [0, 1], [logoFocusY, wideFocusY]);
  } else {
    s = 1;
    fx = wideFocusX;
    fy = wideFocusY;
  }

  const rawTx = 960 - fx * s;
  const ty = 510 - fy * s;

  return (
    <AbsoluteFill style={{
      background: hasPaper && !sharedPaper ? `radial-gradient(ellipse at 48% 42%, ${COLORS.paperIvory} 40%, ${COLORS.paperWarm} 100%)` : 'transparent',
    }}>
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
        {hasPaper && <S16NewsBroadsheetBg opacity={newsOpacity} />}
        <div style={{
          position: 'absolute', width: 1920, height: 1080,
          transformOrigin: '0 0',
          transform: `translate(${rawTx}px, ${ty}px) scale(${s})`,
        }}>
          {showMap && (
            <Sequence name="S16 中国地图与南海诸岛贴纸" layout="none">
              <Img src={staticFile('assets/s16_china_map_sticker.svg')} alt="中国地图与南海诸岛附图"
                style={{ position: 'absolute', inset: 0, width: 1920, height: 1080, opacity: mapAlpha }} />
            </Sequence>
          )}
          {showNetwork && (
            <Sequence name="S16 永达地标与十四城高铁网络" layout="none">
              <S16RailNetwork frame={frame} start={annotationStart} mapOpacity={mapAlpha} />
              <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
                {S16_HUB_ORDER.map((id) => (
                  <HubPin key={id} city={{ ...CITIES[id], point: cityPoints[id] }}
                    age={frame - annotationStart - S16_HUB_REVEAL_OFFSET[id]}
                    fps={fps} showName={showNames} />
                ))}
              </svg>
              {showLandmark && frame >= landmarkStart && (
                <YongdaLandmark age={frame - landmarkStart} fps={fps} scale={landmarkScale} />
              )}
            </Sequence>
          )}
        </div>
        {showNetwork && showTrain && (
          <Sequence name="S16 复兴号贴纸" layout="none">
            <S16TrainSticker age={frame - safePullEnd} />
          </Sequence>
        )}
      </div>
    </AbsoluteFill>
  );
};
