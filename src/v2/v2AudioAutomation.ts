import {
  S15_VO_CUT_SEC,
  getStudioTimeline,
  resolveVoiceoverPauses,
  type VoiceoverPause,
} from '../studioTimeline';
import { sec } from '../timeline';

export interface FrameWindow {
  start: number;
  end: number;
}

export interface BgmSceneStarts {
  s02Start: number;
  s04Start: number;
  s06Start: number;
  s14Start: number;
  s15Start: number;
  s25Start: number;
}

/**
 * Merged VO speech intervals (seconds in raw vo_v2.mp3), derived from
 * .v2_meta/vo_v2_timestamps.json with gaps < 0.35s merged into continuous phrases.
 */
export const VO_SPEECH_INTERVALS_SEC: readonly (readonly [number, number])[] = [
  [0.27, 5.63],
  [6.25, 9.39],
  [9.85, 11.87],
  [12.47, 14.53],
  [14.93, 18.61],
  [19.37, 22.47],
  [22.93, 26.57],
  [27.09, 29.11],
  [29.49, 35.11],
  [35.51, 38.59],
  [39.13, 39.55],
  [39.95, 42.61],
  [43.05, 45.99],
  [46.77, 49.37],
  [49.85, 52.53],
  [53.09, 55.59],
  [56.07, 61.25],
  [61.87, 64.07],
  [64.57, 66.49],
  [66.97, 69.33],
  [69.83, 73.93],
  [74.35, 78.37],
  [78.77, 79.31],
  [79.73, 83.13],
  [83.49, 85.23],
  [85.87, 87.79],
  [88.27, 89.85],
  [90.25, 91.85],
  [92.23, 94.09],
  [94.93, 100.33],
  [100.83, 102.59],
  [102.99, 104.77],
  [105.21, 108.93],
  [109.61, 118.27],
  [118.69, 119.05],
  [119.53, 121.67],
  [122.05, 124.69],
  [125.23, 127.01],
  [127.61, 129.37],
  [129.81, 131.37],
  [131.95, 132.95],
  [133.35, 139.05],
];

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smoothstep = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * clamp01(t);

/** Maps raw VO speech intervals onto V2-总 timeline frames using active pauses. */
export function buildVoSpeechFrameWindows(
  pauses: ReadonlyArray<VoiceoverPause>,
): FrameWindow[] {
  const resolved = resolveVoiceoverPauses(pauses);
  const timeline = getStudioTimeline(0);
  const baseStartSec = new Map(timeline.map((s) => [s.id, s.startSec]));
  const pauseCuts = resolved
    .map((p) => ({
      cutSec: p.scene === 'S15' ? S15_VO_CUT_SEC : baseStartSec.get(p.scene),
      delayFrames: p.delayFrames,
    }))
    .filter((x): x is { cutSec: number; delayFrames: number } => x.cutSec !== undefined);

  const shiftSecToFrame = (voSec: number) => {
    const delay = pauseCuts.reduce(
      (sum, cut) => (voSec >= cut.cutSec ? sum + cut.delayFrames : sum),
      0,
    );
    return sec(voSec) + delay;
  };

  return VO_SPEECH_INTERVALS_SEC.map(([startSec, endSec]) => ({
    start: shiftSecToFrame(startSec),
    end: shiftSecToFrame(endSec),
  }));
}

/** True when `frame` falls inside (or within `padFrames` of) any active VO speech window. */
export function isFrameInVoSpeech(
  frame: number,
  speechWindows: readonly FrameWindow[],
  padFrames = 2,
): boolean {
  for (const w of speechWindows) {
    if (frame >= w.start - padFrames && frame <= w.end + padFrames) {
      return true;
    }
  }
  return false;
}

/** Smoothly ducks gain to `duckGain` whenever VO is speaking. */
function getVoDuckingMultiplier(
  frame: number,
  speechWindows: readonly FrameWindow[],
  duckGain = 0.48,
): number {
  let mult = 1;
  for (const w of speechWindows) {
    const attackStart = w.start - 2;
    const attackEnd = w.start + 2;
    const releaseEnd = w.end + 8;
    if (frame < attackStart || frame > releaseEnd) continue;

    let current = duckGain;
    if (frame < attackEnd) {
      current = lerp(1, duckGain, smoothstep((frame - attackStart) / (attackEnd - attackStart)));
    } else if (frame > w.end) {
      current = lerp(duckGain, 1, smoothstep((frame - w.end) / (releaseEnd - w.end)));
    }
    if (current < mult) mult = current;
  }
  return mult;
}

/**
 * Combined V2-总 BGM volume envelope:
 * - S01 silent (ambience + VO only), smooth entry at S02-03
 * - S04 muffle dip -> S06 open lift (paired with baked FFmpeg lowpass curve)
 * - S14 hard stop -> S15 groove return
 * - S25 one-beat drop -> hit back on title
 * - Continuous VO auto-ducking + clean tail fade
 */
export function getBgmEnvelope(
  frame: number,
  {
    totalDurationInFrames,
    speechWindows,
    sceneStarts,
  }: {
    totalDurationInFrames: number;
    speechWindows: readonly FrameWindow[];
    sceneStarts: BgmSceneStarts;
  },
): number {
  const { s02Start, s04Start, s06Start, s14Start, s15Start, s25Start } = sceneStarts;

  // 1. S01 silent, fade in across S02-03 entry
  if (frame < s02Start - 2) return 0;
  const s02Entry = frame < s02Start + 2
    ? smoothstep((frame - (s02Start - 2)) / 4)
    : 1;

  // 2. S04 muffled pocket -> S06 bright open lift
  let sectionCurve = 1;
  if (frame >= s04Start - 4 && frame < s06Start - 3) {
    const down = frame < s04Start + 6
      ? lerp(1, 0.85, smoothstep((frame - (s04Start - 4)) / 10))
      : 0.85;
    sectionCurve = down;
  } else if (frame >= s06Start - 3 && frame < s06Start + 58) {
    if (frame < s06Start + 5) {
      sectionCurve = lerp(0.85, 1.05, smoothstep((frame - (s06Start - 3)) / 8));
    } else if (frame > s06Start + 38) {
      sectionCurve = lerp(1.05, 1.0, smoothstep((frame - (s06Start + 38)) / 20));
    } else {
      sectionCurve = 1.05;
    }
  }

  // 3. S14 abrupt stop -> S15 resume
  let s14Stop = 1;
  if (frame >= s14Start && frame < s15Start + 4) {
    if (frame < s14Start + 3) {
      s14Stop = 1 - smoothstep((frame - s14Start) / 3);
    } else if (frame < s15Start) {
      s14Stop = 0;
    } else {
      s14Stop = smoothstep((frame - s15Start) / 4);
    }
  }

  // 4. S25 one-beat gap (~13 frames at 113 BPM) before title smash
  let s25Gap = 1;
  if (frame >= s25Start && frame < s25Start + 16) {
    if (frame < s25Start + 2) {
      s25Gap = 1 - smoothstep((frame - s25Start) / 2);
    } else if (frame < s25Start + 13) {
      s25Gap = 0;
    } else {
      s25Gap = smoothstep((frame - (s25Start + 13)) / 3);
    }
  }

  // 5. VO auto-ducking
  const voDuck = getVoDuckingMultiplier(frame, speechWindows, 0.48);

  // 6. Tail safety fade (last 25 frames)
  const tailFade = frame > totalDurationInFrames - 25
    ? smoothstep((totalDurationInFrames - 1 - frame) / 24)
    : 1;

  return s02Entry * sectionCurve * s14Stop * s25Gap * voDuck * tailFade;
}

/** S01 opening wind/city ambience envelope before BGM enters at S02-03. */
export function getS01AmbienceVolume(
  frame: number,
  s02Start: number,
  speechWindows: readonly FrameWindow[],
): number {
  if (frame < 0 || frame > s02Start + 18) return 0;
  const fadeIn = frame < 15 ? smoothstep(frame / 15) : 1;
  const fadeOut = frame > s02Start - 10
    ? 1 - smoothstep((frame - (s02Start - 10)) / 28)
    : 1;
  const voDuck = getVoDuckingMultiplier(frame, speechWindows, 0.62);
  return 0.24 * fadeIn * fadeOut * voDuck;
}
