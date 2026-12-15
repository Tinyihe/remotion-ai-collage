import React from 'react';
import { Easing, Img, interpolate, staticFile } from 'remotion';
import { evolvePath, getLength, getPointAtLength } from '@remotion/paths';
import { COLORS } from './EditorialPrimitives';
import { S16_CITY_POINTS } from './S16ChinaMapData';

const PAPER = '#FAF6EE';
const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
type Point = readonly [number, number];

export const S16_HUB_ORDER = [
  'beijing',
  'shanghai',
  'guangzhou',
  'hangzhou',
  'nanjing',
  'chengdu',
  'nanchang',
  'hefei',
  'shenyang',
  'zhengzhou',
  'xian',
  'changsha',
  'hankou',
  'jinan',
] as const;

const STATION_LOCATIONS = {
  长春: [125.32, 43.82],
  哈尔滨: [126.53, 45.80],
  呼和浩特: [111.75, 40.84],
  太原: [112.55, 37.87],
  石家庄: [114.51, 38.04],
  天津: [117.20, 39.08],
  福州: [119.30, 26.08],
  南宁: [108.37, 22.82],
  海口: [110.20, 20.04],
  兰州: [103.83, 36.06],
  西宁: [101.78, 36.62],
  格尔木: [94.90, 36.41],
  库尔勒: [86.15, 41.76],
  喀什: [75.99, 39.47],
  阿勒泰: [88.14, 47.84],
  乌鲁木齐: [87.62, 43.83],
  银川: [106.23, 38.49],
  重庆: [106.55, 29.56],
  贵阳: [106.63, 26.65],
  昆明: [102.83, 24.88],
  拉萨: [91.17, 29.65],
} as const;

type HubName = typeof S16_HUB_ORDER[number];
type StationName = keyof typeof STATION_LOCATIONS;
type StopName = HubName | StationName;

function isSecondaryStation(stop: StopName): stop is StationName {
  return stop in STATION_LOCATIONS;
}

function pointForStop(stop: StopName): Point {
  if (!isSecondaryStation(stop)) return S16_CITY_POINTS[stop];
  const [lon, lat] = STATION_LOCATIONS[stop];
  // Match the map's equidistant cylindrical projection, anchored at Beijing.
  const [beijingX, beijingY] = S16_CITY_POINTS.beijing;
  return [beijingX + (lon - 116.4074) * 17.947, beijingY - (lat - 39.9042) * 21.909];
}

// 画面示意脉络，十四大枢纽和 21 座次级城市共用同一张地图投影。
const BRANCHES: Record<HubName, readonly (readonly StopName[])[]> = {
  xian: [
    ['兰州', '西宁', '格尔木', '拉萨'],
    ['兰州', '西宁', '格尔木', '库尔勒', '乌鲁木齐', '阿勒泰'],
    ['兰州', '西宁', '格尔木', '库尔勒', '喀什'],
    ['银川', '呼和浩特'],
    ['太原'],
    ['chengdu'],
    ['zhengzhou'],
  ],
  zhengzhou: [
    ['石家庄', 'beijing'],
    ['jinan'],
    ['hankou'],
    ['hefei'],
  ],
  hankou: [
    ['changsha', 'guangzhou'],
    ['nanchang'],
    ['重庆', 'chengdu'],
  ],
  chengdu: [
    ['兰州'],
    ['昆明'],
    ['重庆', '贵阳', '昆明', '南宁'],
    ['重庆', '贵阳', '南宁', '海口'],
    ['重庆', '贵阳', 'guangzhou'],
  ],
  hefei: [
    ['nanjing'],
    ['nanchang'],
    ['jinan'],
  ],
  nanjing: [
    ['shanghai'],
    ['jinan'],
  ],
  nanchang: [
    ['changsha', '贵阳', '昆明'],
    ['guangzhou'],
    ['福州'],
  ],
  changsha: [
    ['贵阳', '昆明'],
    ['guangzhou'],
  ],
  jinan: [
    ['天津', 'beijing'],
    ['shanghai'],
  ],
  shanghai: [
    ['hangzhou', '福州', 'guangzhou'],
  ],
  hangzhou: [
    ['福州', 'guangzhou', '南宁'],
    ['福州', 'guangzhou', '海口'],
  ],
  beijing: [
    ['呼和浩特', '太原', '石家庄'],
  ],
  guangzhou: [
    ['南宁'],
    ['海口'],
  ],
  shenyang: [
    ['长春', '哈尔滨'],
    ['呼和浩特'],
  ],
};

const ROUTE_BENDS: Partial<Record<`${StopName}|${StopName}`, number>> = {
  'nanjing|shanghai': -11,
  'shanghai|hangzhou': -10,
  'shanghai|jinan': 58,
  'jinan|shanghai': -58,
  'hangzhou|福州': -33,
  '福州|guangzhou': -24,
  'guangzhou|海口': 25,
  '南宁|海口': -18,
  '西宁|格尔木': -6,
  '格尔木|拉萨': 12,
  '格尔木|库尔勒': -12,
  '库尔勒|乌鲁木齐': 10,
  '库尔勒|喀什': 14,
  '乌鲁木齐|阿勒泰': 12,
  '呼和浩特|shenyang': -22,
  '银川|呼和浩特': -14,
};

function curve(from: Point, to: Point, bend: number) {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const length = Math.hypot(dx, dy);
  const control = [from[0] + dx / 2 - dy * bend / length, from[1] + dy / 2 + dx * bend / length];
  return `Q${control.map((n) => n.toFixed(2)).join(' ')} ${to.join(' ')}`;
}

type Segment = { path: string; length: number };
const corridorSegments = new Map<string, Segment>();

function branchGeometry(hub: HubName, stops: readonly StopName[], offset: number) {
  let current: StopName = hub;
  let length = 0;
  const legs: { segment: Segment; startDistance: number }[] = [];
  const arrivals: { station: StationName; frame: number }[] = [];

  for (const next of stops) {
    const key = `${current}|${next}` as const;
    let segment = corridorSegments.get(key);
    if (!segment) {
      const from = pointForStop(current);
      const to = pointForStop(next);
      const bend = ROUTE_BENDS[key] ?? Math.min(13, Math.hypot(to[0] - from[0], to[1] - from[1]) * 0.086);
      const path = `M${from.join(' ')} ${curve(from, to, bend)}`;
      segment = { path, length: getLength(path) };
      corridorSegments.set(key, segment);
    }
    legs.push({ segment, startDistance: length });
    length += segment.length;
    // Invert the distance curve age * (8 + age) to light each dot on arrival.
    if (isSecondaryStation(next)) arrivals.push({ station: next, frame: Math.sqrt(16 + length) - 4 });
    current = next;
  }

  return { offset, legs, length, arrivals };
}

const TRUNKS = [
  { from: 'nanjing',  to: 'beijing',   bend: 20,  offset: 0,  duration: 10 }, // t=10
  { from: 'nanjing',  to: 'shanghai',  bend: -11, offset: 4,  duration: 10 }, // t=14
  { from: 'nanjing',  to: 'guangzhou', bend: -20, offset: 5,  duration: 13 }, // t=18
  { from: 'shanghai', to: 'hangzhou',  bend: -10, offset: 14, duration: 8  }, // t=22
  { from: 'nanjing',  to: 'chengdu',   bend: -18, offset: 14, duration: 14 }, // t=28
  { from: 'hangzhou', to: 'nanchang',  bend: 12,  offset: 22, duration: 10 }, // t=32
  { from: 'nanjing',  to: 'hefei',     bend: 8,   offset: 26, duration: 9  }, // t=35
  { from: 'beijing',  to: 'shenyang',  bend: -14, offset: 28, duration: 11 }, // t=39
  { from: 'beijing',  to: 'zhengzhou', bend: 16,  offset: 31, duration: 11 }, // t=42
  { from: 'chengdu',  to: 'xian',      bend: -16, offset: 35, duration: 10 }, // t=45
  { from: 'nanchang', to: 'changsha',  bend: 8,   offset: 39, duration: 9  }, // t=48
  { from: 'hefei',    to: 'hankou',    bend: 10,  offset: 42, duration: 9  }, // t=51
  { from: 'beijing',  to: 'jinan',     bend: -12, offset: 45, duration: 9  }, // t=54
] as const;

export const S16_HUB_REVEAL_OFFSET: Record<HubName, number> = {
  nanjing: 0,
  ...(Object.fromEntries(
    TRUNKS.map((trunk) => [trunk.to, trunk.offset + trunk.duration]),
  ) as Omit<Record<HubName, number>, 'nanjing'>),
};

const branchRoutes = S16_HUB_ORDER.flatMap((hub) =>
  BRANCHES[hub].map((stops) => branchGeometry(hub, stops, S16_HUB_REVEAL_OFFSET[hub])),
);
const trunkRoutes = TRUNKS.map(({ from, to, bend, offset, duration }) => {
  const start = S16_CITY_POINTS[from];
  const end = S16_CITY_POINTS[to];
  const path = `M${start.join(' ')} ${curve(start, end, bend)}`;
  return { path, offset, duration, length: getLength(path) };
});
const baseTrack = [...new Set([
  ...Array.from(corridorSegments.values(), ({ path }) => path),
  ...trunkRoutes.map(({ path }) => path),
])].join(' ');

const RailStroke: React.FC<{ path: string; progress?: number; trunk?: boolean }> = ({
  path, progress = 1, trunk = false,
}) => {
  const dash = progress < 1 ? evolvePath(progress, path) : undefined;
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round" {...dash}>
      <path d={path} stroke={PAPER} strokeWidth={trunk ? 7.4 : 4.5} opacity={trunk ? 0.89 : 0.7} />
      <path d={path} stroke={COLORS.accentRed} strokeWidth={trunk ? 3.8 : 1.9} opacity={trunk ? 0.92 : 0.79} />
    </g>
  );
};

const FlowLight: React.FC<{
  path: string; length: number; flow: number; opacity: number; tail?: boolean;
}> = ({ path, length, flow, opacity, tail = false }) => {
  if (flow <= 0 || opacity <= 0.01) return null;
  const distance = flow * length;
  const point = getPointAtLength(path, distance);
  if (!point) return null;
  const trailStart = Math.max(0, distance - 39);
  const coreStart = Math.max(0, distance - 18);

  return (
    <g opacity={opacity}>
      {tail && (
        <g fill="none" strokeLinecap="round">
          <path d={path} stroke="#EFA969" strokeWidth={4.6} opacity={0.48}
            strokeDasharray={`${distance - trailStart} ${length}`} strokeDashoffset={-trailStart} />
          <path d={path} stroke={PAPER} strokeWidth={1.9} opacity={0.89}
            strokeDasharray={`${distance - coreStart} ${length}`} strokeDashoffset={-coreStart} />
        </g>
      )}
      <circle cx={point.x} cy={point.y} r={tail ? 5.2 : 3.8} fill="#E6A768" opacity={0.56} />
      <circle cx={point.x} cy={point.y} r={tail ? 2.7 : 1.85} fill={PAPER} />
    </g>
  );
};

export const S16RailNetwork: React.FC<{ frame: number; start: number; mapOpacity: number }> = ({
  frame, start, mapOpacity,
}) => {
  const time = frame - start;
  const segmentProgress = new Map<Segment, number>();
  const branchLights = new Map<string, { segment: Segment; progress: number; opacity: number }>();
  const stationAges = new Map<StationName, { sinceFirst: number; sinceLatest: number }>();

  for (const route of branchRoutes) {
    const age = time - route.offset;
    if (age < 0) continue;
    const distance = age * (8 + age);

    for (const { segment, startDistance } of route.legs) {
      const progress = Math.min(1, (distance - startDistance) / segment.length);
      if (progress < 0) break;
      segmentProgress.set(segment, Math.max(segmentProgress.get(segment) ?? 0, progress));
      if (progress < 1) {
        const opacity = interpolate(distance, [0, 8, route.length - 5, route.length], [0, 0.94, 0.94, 0], CLAMP);
        branchLights.set(`${route.offset}:${segment.path}`, { segment, progress, opacity });
        break;
      }
    }

    for (const { station, frame: arrival } of route.arrivals) {
      const stationAge = age - arrival;
      if (stationAge < 0) break;
      const previous = stationAges.get(station);
      stationAges.set(station, {
        sinceFirst: Math.max(stationAge, previous?.sinceFirst ?? 0),
        sinceLatest: Math.min(stationAge, previous?.sinceLatest ?? Infinity),
      });
    }
  }

  const activeSegments = Array.from(segmentProgress);
  const settledPath = activeSegments.filter(([, progress]) => progress === 1).map(([segment]) => segment.path).join(' ');

  return (
    <svg width={1920} height={1080} aria-hidden style={{ position: 'absolute', inset: 0, opacity: mapOpacity }}>
      <path d={baseTrack} fill="none" stroke="rgba(105,92,76,0.20)" strokeWidth={1.0} strokeDasharray="3 4" />
      {settledPath && <RailStroke path={settledPath} />}
      {activeSegments.map(([segment, progress]) => progress > 0 && progress < 1 && (
        <RailStroke key={segment.path} path={segment.path} progress={progress} />
      ))}
      {trunkRoutes.map(({ path, offset, duration, length }, index) => {
        const age = time - offset;
        if (age <= 0) return null;
        const progress = interpolate(age, [0, duration], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.cubic) });
        const cruiseAge = Math.max(0, age - duration - 3 - index * 2);
        const flow = age <= duration ? progress : (cruiseAge % 48) / 48;
        return (
          <g key={path}>
            <RailStroke path={path} progress={progress} trunk />
            <FlowLight path={path} length={length} flow={flow} tail
              opacity={Math.sin(flow * Math.PI) * (age <= duration ? 0.97 : 0.62)} />
          </g>
        );
      })}
      {Array.from(stationAges, ([station, { sinceFirst, sinceLatest }]) => {
        const [x, y] = pointForStop(station);
        const alpha = interpolate(sinceFirst, [0, 1, 8], [0.56, 0.96, 0.69], CLAMP);
        const pulse = interpolate(sinceLatest, [0, 1, 7], [0.30, 0.54, 0], CLAMP);
        return (
          <g key={station} opacity={alpha}>
            <circle cx={x} cy={y} r={4.6} fill="#E6A768" opacity={pulse} />
            <circle cx={x} cy={y} r={2.2} fill={COLORS.accentRed} stroke={PAPER} strokeWidth={0.85} />
          </g>
        );
      })}
      {Array.from(branchLights, ([key, { segment, progress, opacity }]) => (
        <FlowLight key={key} path={segment.path} length={segment.length} flow={progress} opacity={opacity} />
      ))}
    </svg>
  );
};

export const S16TrainSticker: React.FC<{ age: number }> = ({ age }) => {
  if (age < 0) return null;

  const trainStart = 5;
  const trainEnd = 17;
  const trainSlide = interpolate(age, [trainStart, trainEnd], [0, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });
  const trainAlpha = interpolate(age, [trainStart, trainStart + 5], [0, 1], CLAMP);
  const advance = interpolate(age, [trainStart, trainStart + 45], [0, 14], CLAMP);
  const slideOffset = 14;

  return (
    <>
      <svg width={0} height={0} aria-hidden style={{ position: 'absolute' }}>
        <defs>
          <filter
            id="s16-train-rim"
            x="-8%"
            y="-12%"
            width="116%"
            height="124%"
            colorInterpolationFilters="sRGB"
          >
            <feMorphology in="SourceAlpha" operator="dilate" radius="3.5" result="rim" />
            <feTurbulence type="fractalNoise" baseFrequency="0.1" numOctaves="2" seed="16" result="fiber" />
            <feDisplacementMap in="rim" in2="fiber" scale="2.2" xChannelSelector="R" yChannelSelector="G" result="edge" />
            <feDropShadow in="edge" dx="0" dy="6" stdDeviation="8" floodColor="#1C1B1A" floodOpacity="0.16" result="shade" />
            <feFlood floodColor={PAPER} result="paper" />
            <feComposite in="paper" in2="edge" operator="in" result="whiteEdge" />
            <feMerge>
              <feMergeNode in="shade" />
              <feMergeNode in="whiteEdge" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
      </svg>

      <Img
        src={staticFile('assets/v2_jimeng/s16_map_train_drawn_isolated.png')}
        alt="复兴号高铁"
        style={{
          position: 'absolute',
          left: 112,
          top: 710,
          width: 507,
          height: 'auto',
          opacity: trainAlpha,
          transform: `translate3d(${-slideOffset * (1 - trainSlide) + advance}px, 0, 0)`,
          filter: 'url(#s16-train-rim)',
        }}
      />
    </>
  );
};
