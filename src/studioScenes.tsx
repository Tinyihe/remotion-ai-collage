import React from 'react';
import { studioSceneSchemas } from './schemas/mainVideoSchema';
import type { MainVideoProps, StudioSceneId, StudioSceneProps } from './schemas/mainVideoSchema';
import { getStudioSceneDuration } from './studioTimeline';
import { FPS, HEIGHT, WIDTH } from './timeline';
import { Scene01Studio } from './Scene01Studio';
import { Scene02Studio } from './Scene02Studio';
import { S04Studio } from './S04Studio';
import { S05Studio } from './S05Studio';
import { S06Studio } from './S06Studio';
import { S07Studio } from './S07Studio';
import { S08Studio } from './S08Studio';
import { S09Studio } from './S09Studio';
import { S10Studio } from './S10Studio';
import { S11Studio } from './S11Studio';
import { S1213Studio } from './S1213Studio';
import { S14Studio } from './S14Studio';
import { S15Studio } from './S15Studio';
import { S16Studio } from './S16Studio';
import { S17Studio } from './S17Studio';
import { S18Studio } from './S18Studio';
import { S19Studio } from './S19Studio';
import { S21Studio } from './S21Studio';
import { S22Studio } from './S22Studio';
import { S23Studio } from './S23Studio';
import { S24Studio } from './S24Studio';
import { S25Studio } from './S25Studio';
import { S26Studio } from './S26Studio';
import { S27Studio } from './S27Studio';
import { S2829Studio } from './S2829Studio';

const components: { [Id in StudioSceneId]: React.FC<StudioSceneProps[Id]> } = {
  S01: Scene01Studio,
  'S02-03': Scene02Studio,
  S04: S04Studio,
  S05: S05Studio,
  S06: S06Studio,
  S07: S07Studio,
  S08: S08Studio,
  S09: S09Studio,
  S10: S10Studio,
  S11: S11Studio,
  'S12-13': S1213Studio,
  S14: S14Studio,
  S15: S15Studio,
  S16: S16Studio,
  S17: S17Studio,
  S18: S18Studio,
  'S19-20': S19Studio,
  S21: S21Studio,
  S22: S22Studio,
  S23: S23Studio,
  S24: S24Studio,
  S25: S25Studio,
  S26: S26Studio,
  S27: S27Studio,
  'S28-29': S2829Studio,
};

function getSceneProps<Id extends StudioSceneId>(id: Id, settings: MainVideoProps) {
  const trim = id === 'S12-13'
    ? { 合肥南入点帧: settings.合肥南入点帧, 合肥南出点帧: settings.合肥南出点帧 }
    : id === 'S14' ? { 合肥南出点帧: settings.合肥南出点帧 } : {};

  return { ...settings[id], ...trim, 导出图层: 'all', 开启配音: true } as StudioSceneProps[Id];
}

function renderScene<Id extends StudioSceneId>(id: Id, props: StudioSceneProps[Id]) {
  const Scene: React.FC<StudioSceneProps[Id]> = components[id];
  return React.createElement(Scene, { ...props, key: id });
}

export function renderStudioScene(id: StudioSceneId, settings: MainVideoProps) {
  return renderScene(id, { ...getSceneProps(id, settings), 开启配音: false });
}

function standaloneComposition<Id extends StudioSceneId>(id: Id, defaults: MainVideoProps) {
  const settings = getSceneProps(id, defaults);
  const schema = studioSceneSchemas[id];
  const Scene: React.FC<Partial<StudioSceneProps[Id]>> = (props) =>
    renderScene(id, {
      ...settings,
      ...Object.fromEntries(Object.entries(props).filter(([, value]) => value !== undefined)),
    });

  Scene.displayName = id;
  const timedScene: 'S01' | 'S15' | undefined = id === 'S01' ? 'S01' : id === 'S15' ? 'S15' : undefined;
  const defaultDelay = timedScene ? defaults[timedScene].配音延后帧 : 0;
  const durationForDelay = (delayFrames: number) =>
    getStudioSceneDuration(id, timedScene ? [{ scene: timedScene, delayFrames }] : []);

  return {
    component: Scene,
    schema: schema.partial().extend({
      导出图层: schema.shape.导出图层,
      开启配音: schema.shape.开启配音,
    }),
    durationInFrames: durationForDelay(defaultDelay),
    ...(timedScene && {
      calculateMetadata: ({ props }: { props: Record<string, unknown> }) => ({
        durationInFrames: durationForDelay(
          typeof props.配音延后帧 === 'number' ? props.配音延后帧 : defaultDelay,
        ),
      }),
    }),
    fps: FPS,
    width: WIDTH,
    height: HEIGHT,
  };
}

export function getStandaloneCompositions(defaults: MainVideoProps) {
  const ids = Object.keys(components) as StudioSceneId[];
  return Object.fromEntries(ids.map((id) => [id, standaloneComposition(id, defaults)])) as
    Record<StudioSceneId, ReturnType<typeof standaloneComposition>>;
}
