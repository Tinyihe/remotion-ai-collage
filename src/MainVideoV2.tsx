import React, { useMemo } from 'react';
import { AbsoluteFill, Freeze, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { TransitionSeries, linearTiming } from '@remotion/transitions';
import { EditorialPaper } from './components/EditorialPrimitives';
import { VoiceoverTrack } from './components/VoiceoverTrack';
import { useLoadFonts } from './hooks/useLoadFonts';
import type { MainVideoProps, StudioSceneId } from './schemas/mainVideoSchema';
import type { MainVideoV2Props } from './schemas/mainVideoV2Schema';
import { renderStudioScene } from './studioScenes';
import { getStudioTimeline, getTotalVoiceoverDelay } from './studioTimeline';
import type { VoiceoverPause } from './studioTimeline';
import { TOTAL_DURATION_FRAMES } from './timeline';
import { buildTransitionTimeline } from './utils/motion';
import type { TransitionTimelineEntry } from './utils/motion';
import { SceneDurationProvider } from './utils/sceneDuration';
import { SharedPaperContext, V2SceneContext } from './v2/SharedPaperContext';
import { V2AudioLayer } from './v2/V2AudioLayer';
import { V2CameraRig } from './v2/V2CameraRig';
import { buildVoSpeechFrameWindows, type BgmSceneStarts } from './v2/v2AudioAutomation';
import { buildV2SfxCues, V2_TRANSITION_MAP } from './v2/v2Choreography';
import { renderV2Transition } from './v2/v2Transitions';

const TransitionLabel: React.FC<{ timeline: TransitionTimelineEntry[] }> = ({ timeline }) => {
  const frame = useCurrentFrame();
  const entry = timeline.find(({ startFrame, baseDuration }) =>
    frame >= startFrame && frame < startFrame + baseDuration);
  if (!entry) return null;

  const id = entry.scene.id as StudioSceneId;
  const kind = entry.transitionOutFrames > 0 ? V2_TRANSITION_MAP[id].transitionOutKind : '切';
  return (
    <div style={{
      position: 'absolute', top: 20, right: 24, padding: '4px 7px', borderRadius: 3,
      color: '#F4F0E8', backgroundColor: 'rgba(28,27,26,0.55)', font: '14px sans-serif',
      pointerEvents: 'none',
    }}>
      {id} · {kind}
    </div>
  );
};

const V2_EXTRA_PAUSES: readonly VoiceoverPause[] = [
  { scene: 'S05', delayFrames: 8 },
  { scene: 'S07', delayFrames: 8 },
  { scene: 'S18', delayFrames: 8 },
  { scene: 'S23', delayFrames: 12 },
  { scene: 'S26', delayFrames: 10 },
];

// The timeline, audio track, and duration helper each resolve the same input
// via resolveVoiceoverPauses, which also merges the project-wide static pauses.
function getV2VoiceoverPauses(baseSceneDefaults: MainVideoProps): VoiceoverPause[] {
  return [
    { scene: 'S01', delayFrames: baseSceneDefaults.S01.配音延后帧 },
    { scene: 'S15', delayFrames: baseSceneDefaults.S15.配音延后帧 },
    ...V2_EXTRA_PAUSES,
  ];
}

export function getV2TotalDuration(baseSceneDefaults: MainVideoProps): number {
  return TOTAL_DURATION_FRAMES + getTotalVoiceoverDelay(getV2VoiceoverPauses(baseSceneDefaults));
}

const HoldSceneOpening: React.FC<{ frames: number; children: React.ReactNode }> = ({
  frames, children,
}) => {
  const frame = useCurrentFrame();
  return <Freeze frame={Math.max(0, frame - frames)}>{children}</Freeze>;
};

export function createMainVideoV2(baseSceneDefaults: MainVideoProps): React.FC<MainVideoV2Props> {
  const voicePauses = getV2VoiceoverPauses(baseSceneDefaults);
  const totalDuration = getV2TotalDuration(baseSceneDefaults);
  const studioTimeline = getStudioTimeline(voicePauses);
  const sceneDefaults = {
    ...baseSceneDefaults,
    S15: { ...baseSceneDefaults.S15, 猫咪视频起始偏移帧: 0 },
  };
  const actionFrames = {
    s01TearFrame: baseSceneDefaults.S01.撕纸起始帧,
    s17PageFrames: [baseSceneDefaults.S17.第2页切换帧, baseSceneDefaults.S17.第3页切换帧, baseSceneDefaults.S17.第4页切换帧] as const,
    logoFrame: baseSceneDefaults['S28-29'].Logo出场帧,
    defaults: sceneDefaults,
  };

  const MainVideoV2: React.FC<MainVideoV2Props> = (props) => {
    useLoadFonts();

    const timeline = useMemo(() => buildTransitionTimeline(
      studioTimeline.map((scene) => ({
        ...scene,
        transitionOutFrames: props.开启衔接动效 ? V2_TRANSITION_MAP[scene.id].transitionOutFrames : 0,
        // The shared helper accepts the V1 SceneDef. V2 presentation kinds stay in V2_TRANSITION_MAP.
        transitionOutKind: 'none' as const,
      })),
      totalDuration,
    ), [props.开启衔接动效]);
    const speechWindows = useMemo(() => buildVoSpeechFrameWindows(voicePauses), []);
    const sceneStarts = useMemo<BgmSceneStarts>(() => {
      const startOf = (id: StudioSceneId) =>
        timeline.find((entry) => entry.scene.id === id)?.startFrame ?? 0;
      return {
        s02Start: startOf('S02-03'),
        s04Start: startOf('S04'),
        s06Start: startOf('S06'),
        s14Start: startOf('S14'),
        s15Start: startOf('S15'),
        s25Start: startOf('S25'),
      };
    }, [timeline]);
    const cues = useMemo(
      () => buildV2SfxCues(timeline, actionFrames, speechWindows),
      [timeline, speechWindows],
    );

    return (
      <AbsoluteFill style={{ backgroundColor: '#F4F0E8', overflow: 'hidden' }}>
        {props.固定共享纸底 && (
          <EditorialPaper variant="light" showGrid={false} textureOpacity={0.28} pushScaleEnd={1.0} />
        )}
        {props.开启配音 && (
          <VoiceoverTrack src={staticFile('assets/audio/vo_v2.mp3')} pauses={voicePauses} volume={1} />
        )}
        <V2AudioLayer
          cues={cues}
          totalDurationInFrames={totalDuration}
          enableSfx={props.开启音效}
          sfxVolume={props.音效音量}
          enableBgm={props.开启BGM}
          bgmVersion={props.BGM版本}
          bgmVolume={props.BGM音量}
          speechWindows={speechWindows}
          sceneStarts={sceneStarts}
        />

        <V2SceneContext.Provider value={true}>
          <SharedPaperContext.Provider value={props.固定共享纸底}>
            <TransitionSeries>
              {timeline.map(({ scene, seqDuration, baseDuration, transitionOutFrames }) => {
                const id = scene.id as StudioSceneId;
                const holdFrames = id === 'S26' && props.开启衔接动效
                  ? V2_TRANSITION_MAP.S25.transitionOutFrames
                  : 0;
                const content = (
                  <SceneDurationProvider durationInFrames={baseDuration - holdFrames}>
                    {renderStudioScene(id, sceneDefaults)}
                  </SceneDurationProvider>
                );
                return (
                  <React.Fragment key={id}>
                    <TransitionSeries.Sequence
                      durationInFrames={seqDuration}
                      name={`${id} ${scene.title}`}
                      premountFor={15}
                    >
                      <V2CameraRig
                        sceneId={id}
                        durationInFrames={baseDuration}
                        intensity={props.运镜强度}
                        enabled={props.开启镜头运镜}
                      >
                        {transitionOutFrames > 0 ? (
                          <Freeze frame={baseDuration - 1} active={(frame) => frame >= baseDuration}>
                            <Sequence durationInFrames={baseDuration} layout="none" showInTimeline={false}>
                              {content}
                            </Sequence>
                          </Freeze>
                        ) : holdFrames > 0 ? (
                          <HoldSceneOpening frames={holdFrames}>{content}</HoldSceneOpening>
                        ) : content}
                      </V2CameraRig>
                    </TransitionSeries.Sequence>
                    {transitionOutFrames > 0 && (
                      <TransitionSeries.Transition
                        presentation={renderV2Transition(V2_TRANSITION_MAP[id].transitionOutKind)}
                        timing={linearTiming({ durationInFrames: transitionOutFrames })}
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </TransitionSeries>
          </SharedPaperContext.Provider>
        </V2SceneContext.Provider>
        {props.显示衔接标签 && <TransitionLabel timeline={timeline} />}
      </AbsoluteFill>
    );
  };

  return MainVideoV2;
}
