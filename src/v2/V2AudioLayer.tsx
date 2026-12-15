import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import {
  getBgmEnvelope,
  getS01AmbienceVolume,
  type BgmSceneStarts,
  type FrameWindow,
} from './v2AudioAutomation';
import type { V2SfxCue } from './v2Choreography';

interface V2AudioLayerProps {
  cues: V2SfxCue[];
  totalDurationInFrames: number;
  enableSfx: boolean;
  sfxVolume: number;
  enableBgm: boolean;
  bgmVersion: 'V1' | 'V2';
  bgmVolume: number;
  speechWindows: readonly FrameWindow[];
  sceneStarts: BgmSceneStarts;
}

const BGM_SRC_MAP = {
  V1: 'assets/audio/bgm_v2/funky_city_edit_v1.mp3',
  V2: 'assets/audio/bgm_v2/seedmusic_v2.mp3',
} as const;

const S01_AMBIENCE_SRC = 'assets/audio/sfx_v25/fs_697217_Looping-Gentle-Wind-Ambience-on-an-Open-.mp3';

const clampUnit = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => x * x * (3 - 2 * x);

const CueAudio: React.FC<{ cue: V2SfxCue; frames: number; gain: number }> = ({ cue, frames, gain }) => {
  const frame = useCurrentFrame();
  const last = frames - 1;
  const fadeLength = Math.min(6, last - Math.ceil(cue.peakFrameInCue));
  const envelope = fadeLength > 0 ? smooth(clampUnit((last - frame) / fadeLength)) : 1;
  return <Audio src={staticFile(cue.src)} trimBefore={cue.trimBefore} volume={cue.volume * gain * envelope} />;
};

const Bgm: React.FC<{
  src: string;
  frames: number;
  gain: number;
  speechWindows: readonly FrameWindow[];
  sceneStarts: BgmSceneStarts;
}> = ({ src, frames, gain, speechWindows, sceneStarts }) => (
  <Audio
    src={staticFile(src)}
    volume={(f) => gain * getBgmEnvelope(f, {
      totalDurationInFrames: frames,
      speechWindows,
      sceneStarts,
    })}
  />
);

export const V2AudioLayer: React.FC<V2AudioLayerProps> = ({
  cues,
  totalDurationInFrames,
  enableSfx,
  sfxVolume,
  enableBgm,
  bgmVersion,
  bgmVolume,
  speechWindows,
  sceneStarts,
}) => (
  <>
    {(enableBgm || enableSfx) && (
      <Sequence
        name="S01 环境声"
        from={0}
        durationInFrames={sceneStarts.s02Start + 20}
        layout="none"
      >
        <Audio
          src={staticFile(S01_AMBIENCE_SRC)}
          volume={(f) =>
            getS01AmbienceVolume(f, sceneStarts.s02Start, speechWindows) *
            (enableSfx ? Math.max(0.6, sfxVolume) : 0.85)
          }
        />
      </Sequence>
    )}
    {enableBgm && (
      <Sequence name={`V2 BGM (${bgmVersion})`} durationInFrames={totalDurationInFrames} layout="none">
        <Bgm
          src={BGM_SRC_MAP[bgmVersion]}
          frames={totalDurationInFrames}
          gain={bgmVolume}
          speechWindows={speechWindows}
          sceneStarts={sceneStarts}
        />
      </Sequence>
    )}
    {enableSfx && (
      <Sequence name="V2 音效" durationInFrames={totalDurationInFrames} layout="none">
        {cues.map((cue) => {
          const frames = Math.min(cue.durationInFrames, totalDurationInFrames - cue.from);
          if (frames <= 0) return null;
          return (
            <Sequence key={cue.id} name={cue.id} from={cue.from} durationInFrames={frames} layout="none" showInTimeline={false}>
              <CueAudio cue={cue} frames={frames} gain={sfxVolume} />
            </Sequence>
          );
        })}
      </Sequence>
    )}
  </>
);
