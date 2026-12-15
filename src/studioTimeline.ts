import type { StudioSceneId } from './schemas/mainVideoSchema';
import { FPS, SCENES, sec } from './timeline';

export interface VoiceoverPause {
  /** 在哪一镜开头插入停顿（该镜时长会增加 delayFrames，后续所有镜头整体顺延） */
  scene: StudioSceneId;
  /** 插入的停顿 / 配音延后帧数（25fps） */
  delayFrames: number;
}

export interface VoiceoverSegment {
  /** 在总时间线上的起始帧 */
  from: number;
  /** 原旁白音频裁剪起点帧 */
  trimBefore?: number;
  /** 原旁白音频裁剪终点帧（末段为空表示播至结尾） */
  trimAfter?: number;
}

/**
 * 固定旁白气口 / 停顿配置表。
 * 以后需要在任意两句之间加留白，直接在此追加 `{ scene: 'Sxx', delayFrames: N }` 即可，
 * 总时间线画面、时长与「旁白」单轨会自动同步顺延。
 * 注：S15 的停顿由 Studio 右侧参数 `S15.配音延后帧` 实时控制，无需写在此表。
 */
export const STATIC_VOICEOVER_PAUSES: ReadonlyArray<VoiceoverPause> = [];

const sourceScenes = new Map(SCENES.map((scene) => [scene.id, scene]));

const studioCuts = [
  ['S01', '01', '01'],
  ['S02-03', '02', '03'],
  ['S04', '04', '04'],
  ['S05', '05', '05'],
  ['S06', '06', '06'],
  ['S07', '07', '07'],
  ['S08', '08', '08'],
  ['S09', '09', '09'],
  ['S10', '10', '10'],
  ['S11', '11', '11'],
  ['S12-13', '12', '13'],
  ['S14', '14', '14'],
  ['S15', '15', '15'],
  ['S16', '16', '16'],
  ['S17', '17', '17'],
  ['S18', '18', '18'],
  ['S19-20', '19', '20'],
  ['S21', '21', '21'],
  ['S22', '22', '22'],
  ['S23', '23', '23'],
  ['S24', '24', '24'],
  ['S25', '25', '25'],
  ['S26', '26', '26'],
  ['S27', '27a', '27b'],
  ['S28-29', '28', '29'],
] as const satisfies ReadonlyArray<readonly [StudioSceneId, string, string]>;

const studioScenes = studioCuts.map(([id, firstId, lastId]) => {
  const first = sourceScenes.get(firstId);
  const last = sourceScenes.get(lastId);
  if (!first || !last) {
    throw new Error(`Missing timeline entry for ${id}`);
  }

  const hardCut = first.startSec < (sourceScenes.get('14')?.startSec ?? 0);
  return {
    id,
    startSec: first.startSec,
    endSec: last.endSec,
    title: first === last ? first.title : `${first.title} / ${last.title}`,
    transitionOutFrames: hardCut ? 0 : last.transitionOutFrames,
    transitionOutKind: hardCut ? 'none' as const : last.transitionOutKind,
  };
});

const studioSceneStartMap = new Map(studioScenes.map((scene) => [scene.id, scene.startSec]));

/** S15 旁白切分点固定在「举起手机」(69.33s) 与「借地标…」(69.83s) 之间的静音气口 69.56s，避免画面提前至 69.16s 时劈开「机」字 */
export const S15_VO_CUT_SEC = 69.56;
export const S15_VO_START_FRAME = sec(S15_VO_CUT_SEC);

type PauseInput = number | ReadonlyArray<VoiceoverPause>;

/** 合并固定停顿表与动态参数（如 S15.配音延后帧），按时间线先后排序并去重累加 */
export function resolveVoiceoverPauses(input: PauseInput = 0): VoiceoverPause[] {
  const merged = new Map<StudioSceneId, number>();

  for (const pause of STATIC_VOICEOVER_PAUSES) {
    if (pause.delayFrames > 0) {
      merged.set(pause.scene, (merged.get(pause.scene) ?? 0) + pause.delayFrames);
    }
  }

  if (typeof input === 'number') {
    if (input > 0) {
      merged.set('S15', (merged.get('S15') ?? 0) + input);
    }
  } else {
    for (const pause of input) {
      if (pause.delayFrames > 0) {
        merged.set(pause.scene, (merged.get(pause.scene) ?? 0) + pause.delayFrames);
      }
    }
  }

  return Array.from(merged.entries())
    .map(([scene, delayFrames]) => ({ scene, delayFrames }))
    .sort((a, b) => (studioSceneStartMap.get(a.scene) ?? 0) - (studioSceneStartMap.get(b.scene) ?? 0));
}

/** 计算所有停顿的累计延后帧数 */
export function getTotalVoiceoverDelay(input: PauseInput = 0): number {
  return resolveVoiceoverPauses(input).reduce((sum, item) => sum + item.delayFrames, 0);
}

/** 根据停顿表自动切分旁白片段（供 VoiceoverTrack 单轨渲染使用） */
export function getVoiceoverSegments(input: PauseInput = 0): VoiceoverSegment[] {
  const pauses = resolveVoiceoverPauses(input);
  if (pauses.length === 0) {
    return [{ from: 0 }];
  }

  const segments: VoiceoverSegment[] = [];
  let cursorVoFrame = 0;
  let cumulativeDelay = 0;

  for (const pause of pauses) {
    const startSec = pause.scene === 'S15' ? S15_VO_CUT_SEC : studioSceneStartMap.get(pause.scene);
    if (startSec === undefined) {
      continue;
    }
    const cutFrame = sec(startSec);
    if (cutFrame > cursorVoFrame) {
      segments.push({
        from: cursorVoFrame + cumulativeDelay,
        trimBefore: cursorVoFrame > 0 ? cursorVoFrame : undefined,
        trimAfter: cutFrame,
      });
    }
    cumulativeDelay += pause.delayFrames;
    cursorVoFrame = cutFrame;
  }

  segments.push({
    from: cursorVoFrame + cumulativeDelay,
    trimBefore: cursorVoFrame > 0 ? cursorVoFrame : undefined,
  });

  return segments;
}

export function getStudioTimeline(input: PauseInput = 0) {
  const pauses = resolveVoiceoverPauses(input);
  return studioScenes.map((scene) => {
    let beforeDelay = 0;
    let throughDelay = 0;

    for (const pause of pauses) {
      const pauseStartSec = studioSceneStartMap.get(pause.scene);
      if (pauseStartSec === undefined) {
        continue;
      }
      if (pauseStartSec < scene.startSec) {
        beforeDelay += pause.delayFrames;
      }
      if (pauseStartSec <= scene.startSec) {
        throughDelay += pause.delayFrames;
      }
    }

    return {
      ...scene,
      startSec: scene.startSec + beforeDelay / FPS,
      endSec: scene.endSec + throughDelay / FPS,
    };
  });
}

export function getStudioSceneDuration(id: StudioSceneId, input: PauseInput = 0) {
  const scene = getStudioTimeline(input).find((entry) => entry.id === id);
  if (!scene) {
    throw new Error(`Unknown Studio scene ${id}`);
  }
  return sec(scene.endSec) - sec(scene.startSec);
}
