import React from 'react';
import { AbsoluteFill, Easing, Sequence, useCurrentFrame } from 'remotion';
import { DEFAULT_S23_PROPS, S23Props } from '../schemas/s23Schema';
import { useV2Scene } from '../v2/SharedPaperContext';
import { COLORS, EditorialPaper, FONTS } from './EditorialPrimitives';

type Vec3 = [number, number, number];
type Projected = { x: number; y: number; depth: number };

const PAPER_EDGE = '#FAF6EE';
const WARM_SIDE = '#3A3734';
const UP: Vec3 = [0, 1, 0];
const FULL_TURN = 2 * Math.PI;
const DIAL_RADIUS = 1380;
const TRIGGER_ANGLE = -0.04;
const BASE_OMEGA = 0.0175;
const FRAMES_PER_STATION = 9.8;
const STATION_STEP = BASE_OMEGA * FRAMES_PER_STATION;
const FIRST_WORD = 7;
const CHARACTERS = ['一', '次', '投', '放', '', '持', '续', '扩', '散'];
const GROUP_DIVIDER = FIRST_WORD + 4;
const LAST_WORD = FIRST_WORD + CHARACTERS.length - 1;
const TILE_COUNT = 23;
const LAST_TILE = TILE_COUNT - 1;
const FALL_FRAMES = 8;
const REBOUND_FRAMES = 3;
const SETTLED_TILT = 70 * Math.PI / 180;
const V2_BRAKE_FRAME = 46;
const V2_BRAKE_DURATION = 48;
const V2_STOP_ANGLE = -0.265;
const V2_SECOND_WORD_FRAMES = [56, 66, 76, 86];

const fallOffset = (index: number) => (index - FIRST_WORD) * FRAMES_PER_STATION;

const clamp = (value: number, min = 0, max = 1) => Math.max(min, Math.min(max, value));
const smooth = (value: number) => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};
const scale = ([x, y, z]: Vec3, amount: number): Vec3 => [x * amount, y * amount, z * amount];
const add = ([x, y, z]: Vec3, [dx, dy, dz]: Vec3): Vec3 => [x + dx, y + dy, z + dz];
const subtract = ([x, y, z]: Vec3, [dx, dy, dz]: Vec3): Vec3 => [x - dx, y - dy, z - dz];
const dot = ([x, y, z]: Vec3, [dx, dy, dz]: Vec3) => x * dx + y * dy + z * dz;

const makeDial = (frame: number, startFrame: number, rate: number, isV2: boolean) => {
  const dialAngle = (atFrame: number) => -BASE_OMEGA * rate * atFrame;
  // At the default rate, “一” crosses at f10 and reaches -0.39 rad at f30.
  // “散” crosses at f88.4 and finishes its fall and rebound at f99.4.
  const stations = Array.from({ length: TILE_COUNT }, (_, index) =>
    TRIGGER_ANGLE - dialAngle(startFrame) + (index - FIRST_WORD) * STATION_STEP,
  );
  let rotation = dialAngle(frame);
  if (isV2 && frame > V2_BRAKE_FRAME) {
    const t = clamp((frame - V2_BRAKE_FRAME) / V2_BRAKE_DURATION);
    const from = dialAngle(V2_BRAKE_FRAME);
    const stop = V2_STOP_ANGLE - stations[GROUP_DIVIDER + 1];
    const travel = stop - from;
    // Match the original angular velocity at f46 and settle with zero velocity.
    const entryTangent = -BASE_OMEGA * rate * V2_BRAKE_DURATION;
    rotation = from + travel * Easing.out(Easing.cubic)(t)
      + (entryTangent - 3 * travel) * t * (1 - t) ** 2;
  }
  const point = (angle: number, atRadius = DIAL_RADIUS): Vec3 =>
    [atRadius * Math.sin(angle), 0, DIAL_RADIUS - 108 - atRadius * Math.cos(angle)];
  return { radius: DIAL_RADIUS, triggerAngle: TRIGGER_ANGLE, rotation, stations, point };
};

type Dial = ReturnType<typeof makeDial>;

const makeCamera = () => {
  const pitch = 0.91;
  const yaw = -0.19;
  const sinPitch = Math.sin(pitch);
  const cosPitch = Math.cos(pitch);
  const sinYaw = Math.sin(yaw);
  const cosYaw = Math.cos(yaw);
  const distance = 3750;
  const focalLength = 3870;
  const cameraPosition: Vec3 = [
    distance * cosPitch * sinYaw,
    distance * sinPitch,
    distance * cosPitch * cosYaw,
  ];
  const project3D = ([x, y, z]: Vec3): Projected => {
    const cameraX = x * cosYaw - z * sinYaw;
    const turnedZ = x * sinYaw + z * cosYaw;
    const depth = distance - (turnedZ * cosPitch + y * sinPitch);
    const perspective = focalLength / depth;
    return {
      x: 960 + cameraX * perspective,
      y: 462 + (turnedZ * sinPitch - y * cosPitch) * perspective,
      depth,
    };
  };
  return { project3D, cameraPosition };
};

type Project3D = ReturnType<typeof makeCamera>['project3D'];

const makeTiles = (dial: Dial, fallElapsed: (index: number) => number, size: number) =>
  dial.stations.map((station, index) => {
    const theta = station + dial.rotation;
    // The visible plates already left of the needle open upright and continue out of frame.
    const elapsed = index < FIRST_WORD ? 0 : fallElapsed(index);
    const fallProg = clamp(elapsed / FALL_FRAMES);
    const impact = fallProg ** 2 * (3 - 2 * fallProg);
    const rebound = clamp((elapsed - FALL_FRAMES) / REBOUND_FRAMES);
    const flex = Math.sin(rebound * Math.PI) * (1 - rebound) ** 2;
    return {
      index,
      origin: dial.point(theta),
      tangent: [Math.cos(theta), 0, Math.sin(theta)] as Vec3,
      radial: [-Math.sin(theta), 0, Math.cos(theta)] as Vec3,
      width: 202 * size,
      height: 208 * size,
      thickness: 20 * size,
      angle: SETTLED_TILT * impact + 0.025 * flex,
      reveal: smooth((fallProg - 0.18) / (0.85 - 0.18)),
    };
  });

type Tile = ReturnType<typeof makeTiles>[number];
const rearNormal = (tile: Tile) =>
  add(scale(tile.tangent, -Math.cos(tile.angle)), scale(UP, Math.sin(tile.angle)));

const resolveContacts = (tiles: Tile[]) => {
  for (let index = tiles.length - 2; index >= 0; index--) {
    const tile = tiles[index];
    const next = tiles[index + 1];
    const normal = rearNormal(next);
    // The nearest top corner stops at the next slab's rear plane and follows it as it falls.
    const clearance = dot(normal, subtract(tile.origin, next.origin))
      - Math.abs(dot(normal, tile.radial)) * tile.width / 2 - next.thickness - 0.6;
    const alongTrack = -dot(normal, tile.tangent);
    const upward = normal[1];
    const limit = Math.atan2(upward, alongTrack)
      + Math.asin(clamp(clearance / (tile.height * Math.hypot(alongTrack, upward)), -1, 1));
    tile.angle = clamp(tile.angle, 0, Math.max(0, limit));
  }
};

const pointList = (points: Projected[]) => points.map(({ x, y }) => `${x},${y}`).join(' ');
const sampleRim = (project: Project3D, dial: Dial, radius: number) =>
  pointList(Array.from({ length: 241 }, (_, index) =>
    project(dial.point(dial.rotation + FULL_TURN * index / 240, radius)),
  ));

const makeDialTicks = (stations: number[]) => {
  const rim = [...stations, stations[0] + FULL_TURN];
  return stations.flatMap((start, index) => {
    const span = rim[index + 1] - start;
    const intervals = Math.max(1, Math.round(span / STATION_STEP));
    return Array.from({ length: 3 * intervals }, (_, tick) => ({
      angle: start + span * tick / (3 * intervals),
      major: tick % 3 === 0,
      hasTile: tick === 0,
    }));
  });
};

const GroundWave: React.FC<{
  project: Project3D;
  dial: Dial;
  fallElapsed: (index: number) => number;
  rippleAngle: number;
  showTicks: boolean;
  showRed: boolean;
}> = ({ project, dial, fallElapsed, rippleAngle, showTicks, showRed }) => {
  const { radius, triggerAngle, point } = dial;
  // The scale spins with the station angles. The needle and ripple origin stay in world space.
  const pointerTail = project(point(triggerAngle, radius - 365));
  const pointerTip = project(point(triggerAngle));
  const pointerMark = project(point(triggerAngle, radius - 108));
  const outerMarkStart = project(point(triggerAngle, radius + 76));
  const outerMarkEnd = project(point(triggerAngle, radius + 104));
  const triggerPulse = Math.max(...dial.stations.slice(FIRST_WORD).map((_, index) =>
    1 - smooth(Math.abs(fallElapsed(FIRST_WORD + index)) / 2.5),
  ));

  return (
    <>
      {showTicks && (
        <g fill="none" stroke={COLORS.ink}>
          <polyline points={sampleRim(project, dial, radius + 82)} strokeWidth={1.4} opacity={0.30} />
          <polyline points={sampleRim(project, dial, radius + 95)} strokeWidth={1} opacity={0.14} />
          <polyline points={sampleRim(project, dial, radius - 90)} strokeWidth={1} opacity={0.25} />
          <polyline points={sampleRim(project, dial, radius - 167)} strokeWidth={1} opacity={0.14} />
          {makeDialTicks(dial.stations).map(({ angle, major, hasTile }, index) => {
            const theta = angle + dial.rotation;
            const a = project(point(theta, radius - 91));
            const b = project(point(theta, radius - (hasTile ? 158 : major ? 143 : 115)));
            const delta = theta - triggerAngle;
            const distance = Math.abs(Math.atan2(Math.sin(delta), Math.cos(delta)));
            const lit = 1 - smooth(distance / 0.13);
            return (
              <line key={index} x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                strokeWidth={major ? 1.55 : 1.05} opacity={(major ? 0.38 : 0.24) + 0.24 * lit} />
            );
          })}
        </g>
      )}
      {showRed && (
        <g stroke={COLORS.accentRed} strokeWidth={2.2} strokeLinecap="round">
          <line x1={pointerTail.x} y1={pointerTail.y} x2={pointerTip.x} y2={pointerTip.y}
            opacity={0.88} />
          <line x1={outerMarkStart.x} y1={outerMarkStart.y} x2={outerMarkEnd.x} y2={outerMarkEnd.y}
            opacity={0.78} />
          <circle cx={pointerMark.x} cy={pointerMark.y} r={3.4 + 1.6 * triggerPulse}
            fill={COLORS.accentRed} stroke="none" />
        </g>
      )}
      {showRed && [0, 4, 8].map((delay, index) => {
        const elapsed = fallElapsed(LAST_WORD) - 2 - delay;
        const progress = clamp(elapsed / 20);
        if (progress <= 0 || progress >= 1) return null;
        const origin = point(rippleAngle, radius - 8);
        const rippleRadius = 20 + (106 + index * 15) * (1 - (1 - progress) ** 2);
        const ring = Array.from({ length: 64 }, (_, segment) => {
          const angle = FULL_TURN * segment / 64;
          return project(add(origin, [Math.cos(angle) * rippleRadius, 0, Math.sin(angle) * rippleRadius]));
        });
        return (
          <polygon key={index} points={pointList(ring)} fill="none" stroke={COLORS.accentRed}
            strokeWidth={2} opacity={0.56 * smooth(progress / 0.2) * (1 - smooth(progress))} />
        );
      })}
    </>
  );
};

const makeGeometry = (tile: Tile, project: Project3D, cameraPosition: Vec3) => {
  const { origin, tangent, radial, width, height, thickness, angle } = tile;
  const rise = add(scale(tangent, Math.sin(angle)), scale(UP, Math.cos(angle)));
  const back = rearNormal(tile);
  const point = (u: number, v: number, d: number) =>
    add(add(add(origin, scale(radial, u * width / 2)), scale(rise, v * height)), scale(back, d * thickness));
  const vertices = [
    point(-1, 0, 0), point(-1, 1, 0), point(1, 1, 0), point(1, 0, 0),
    point(-1, 0, 1), point(-1, 1, 1), point(1, 1, 1), point(1, 0, 1),
  ];
  const projected = vertices.map(project);
  const faces = [
    { id: 'front', corners: [0, 1, 2, 3], normal: scale(back, -1), fill: '#302D2A' },
    { id: 'letter', corners: [4, 5, 6, 7], normal: back, fill: COLORS.ink },
    { id: 'top', corners: [1, 2, 6, 5], normal: rise, fill: '#57504A' },
    { id: 'base', corners: [0, 3, 7, 4], normal: scale(rise, -1), fill: WARM_SIDE },
    { id: 'outer', corners: [0, 1, 5, 4], normal: scale(radial, -1), fill: WARM_SIDE },
    { id: 'inner', corners: [3, 2, 6, 7], normal: radial, fill: WARM_SIDE },
  ].filter(({ corners, normal }) => dot(normal, subtract(cameraPosition, vertices[corners[0]])) > 0);

  const shadow = vertices.slice(0, 4).map(([x, y, z]) =>
    project([x + 0.16 * y + 7, 0, z + 0.30 * y + 9]),
  );
  return { ...tile, projected, faces, shadow, depth: project(point(0, 0.5, 0.5)).depth };
};

type Geometry = ReturnType<typeof makeGeometry>;

const sortByOcclusion = (tiles: Geometry[], cameraPosition: Vec3) => {
  const previousIsNearer = tiles.slice(1).map((tile) =>
    dot(rearNormal(tile), subtract(cameraPosition, tile.origin)) > tile.thickness,
  );
  const farthestFirst = [...tiles].sort((a, b) => b.depth - a.depth || b.index - a.index);
  const drawn = new Set<number>();
  // Adjacent slabs are separated by the rear plane of the following slab.
  // Where they overlap in projection, paint the slab on the camera's side last.
  return tiles.map(() => {
    const tile = farthestFirst.find(({ index }) => !drawn.has(index)
      && (index === 0 || previousIsNearer[index - 1] || drawn.has(index - 1))
      && (index === LAST_TILE || !previousIsNearer[index] || drawn.has(index + 1)))!;
    drawn.add(tile.index);
    return tile;
  });
};

const FaceArtwork: React.FC<{ tile: Geometry; showRed: boolean }> = ({ tile, showRed }) => {
  const { index, width, height, projected, reveal } = tile;
  const [tl, tr, , bl] = projected.slice(4);
  const a = (tr.x - tl.x) / height;
  const b = (tr.y - tl.y) / height;
  const c = (bl.x - tl.x) / width;
  const d = (bl.y - tl.y) / width;
  const tilt = clamp(Math.atan2(-0.12 * a - b, d + 0.12 * c), -0.58, 0.58);
  const character = CHARACTERS[index - FIRST_WORD];
  const pulseScale = 0.91 + 0.09 * reveal;
  const red = showRed ? COLORS.accentRed : PAPER_EDGE;

  return (
    <g transform={`matrix(${a} ${b} ${c} ${d} ${tl.x} ${tl.y})`}>
      {index === GROUP_DIVIDER && (
        <path d={`M ${height * 0.40} ${width / 2} H ${height * 0.60}`}
          stroke={red} strokeWidth={2.8} strokeLinecap="round" />
      )}
      {index === LAST_WORD && showRed && (
        <rect x={8} y={8} width={height - 16} height={width - 16} rx={2}
          stroke={COLORS.accentRed} strokeWidth={2.2} fill="none" opacity={0.82 * reveal} />
      )}
      {character && reveal > 0 && (
        <g transform={`translate(${height / 2} ${width / 2}) rotate(${tilt * 180 / Math.PI}) scale(${pulseScale})`}>
          <text
            x={0}
            y={0}
            dominantBaseline="central"
            textAnchor="middle"
            fill={PAPER_EDGE}
            opacity={reveal}
            fontFamily={FONTS.display}
            fontSize={width * 0.74}
            fontWeight={400}
          >
            {character}
          </text>
        </g>
      )}
    </g>
  );
};

export const S23DominoWave: React.FC<Partial<S23Props>> = (rawProps) => {
  const props = { ...DEFAULT_S23_PROPS, ...rawProps };
  const frame = useCurrentFrame();
  const isV2 = useV2Scene();
  const layer = props.导出图层;
  const tempo = props.连锁间隔帧 / DEFAULT_S23_PROPS.连锁间隔帧;
  const rate = props.转盘转速 / tempo;
  const beat = (frame - props.首块倾倒帧) * rate;
  const dial = makeDial(frame, props.首块倾倒帧, rate, isV2);
  const fallElapsed = (index: number) => {
    const secondWordFrame = V2_SECOND_WORD_FRAMES[index - GROUP_DIVIDER - 1];
    return isV2 && secondWordFrame !== undefined ? frame - secondWordFrame : beat - fallOffset(index);
  };
  const { project3D, cameraPosition } = makeCamera();
  const showWave = layer === 'all' || layer === 'ripple_wave';
  const showTiles = layer === 'all' || layer === 'domino_chain';
  const tiles = showTiles ? makeTiles(dial, fallElapsed, props.骨牌缩放) : [];
  resolveContacts(tiles);
  const geometry = sortByOcclusion(tiles.map((tile) => makeGeometry(tile, project3D, cameraPosition)), cameraPosition);
  const svgStyle: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    pointerEvents: 'none',
    clipPath: 'inset(0 0 160px)',
    maskImage: 'linear-gradient(to bottom, black 0px, black 865px, transparent 920px)',
  };

  const content = (
    <>
      {showWave && (
        <Sequence name="S23_旋转表盘与固定触发指针" layout="none">
          <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={svgStyle} aria-hidden="true">
            <GroundWave project={project3D} dial={dial} fallElapsed={fallElapsed}
              rippleAngle={isV2 ? dial.stations[LAST_WORD] + dial.rotation : dial.triggerAngle}
              showTicks={props.显示刻度轨道} showRed={props.显示扩散红线} />
          </svg>
        </Sequence>
      )}
      {showTiles && (
        <Sequence name="S23_多米诺倒伏与牌面显字" layout="none">
          <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={svgStyle}>
            <defs>
              <filter id="s23-ground-shadow" x="-40%" y="-80%" width="180%" height="260%">
                <feGaussianBlur stdDeviation={5} />
              </filter>
            </defs>
            <g fill={COLORS.ink} filter="url(#s23-ground-shadow)">
              {geometry.map((tile) => (
                <polygon key={tile.index} points={pointList(tile.shadow)}
                  opacity={tile.index <= LAST_WORD ? 0.18 : 0.11} />
              ))}
            </g>
            {geometry.map((tile) => {
              const outline = tile.index > LAST_WORD;
              const fade = outline ? 1 - 0.44 * tile.reveal : 1;
              return (
                <g key={tile.index} opacity={fade}>
                  {tile.faces.map(({ id, corners, fill }) => (
                    <React.Fragment key={id}>
                      <polygon points={pointList(corners.map((corner) => tile.projected[corner]))}
                        fill={fill} fillOpacity={outline ? 1 - 0.93 * tile.reveal : 1}
                        stroke={outline && tile.reveal > 0.5 ? COLORS.ink : PAPER_EDGE} strokeOpacity={0.77}
                        strokeWidth={1.45} strokeLinejoin="round" />
                      {id === 'letter' && <FaceArtwork tile={tile} showRed={props.显示扩散红线} />}
                    </React.Fragment>
                  ))}
                </g>
              );
            })}
          </svg>
        </Sequence>
      )}
    </>
  );

  if (layer === 'ripple_wave' || layer === 'domino_chain') {
    return <AbsoluteFill style={{ overflow: 'hidden' }}>{content}</AbsoluteFill>;
  }

  return (
    <EditorialPaper variant="light" showGrid={false} textureOpacity={0.30} pushScaleEnd={1.04}>
      {content}
    </EditorialPaper>
  );
};
