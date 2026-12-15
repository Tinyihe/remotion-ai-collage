import React, { useMemo } from 'react';
import { Audio, Sequence } from 'remotion';
import {
  getVoiceoverSegments,
  type VoiceoverPause,
  type VoiceoverSegment,
} from '../studioTimeline';

interface VoiceoverTrackProps {
  src: string;
  pauses: number | ReadonlyArray<VoiceoverPause>;
  segments?: ReadonlyArray<VoiceoverSegment>;
  name?: string;
  volume?: number;
}

/**
 * 统一旁白单轨组件：
 * 无论在 studioTimeline 中配置了多少处气口/停顿，
 * 内部切分片段全部折叠隐藏，Studio 底部时间线永远只显示 1 条「旁白」轨。
 */
export const VoiceoverTrack: React.FC<VoiceoverTrackProps> = ({
  src,
  pauses,
  segments,
  name = '旁白',
  volume = 1,
}) => {
  const resolvedSegments = useMemo(
    () => segments ?? getVoiceoverSegments(pauses),
    [segments, pauses],
  );

  return (
    <Sequence name={name} layout="none">
      {resolvedSegments.map((seg, index) => (
        <Sequence
          key={`${seg.from}-${seg.trimBefore ?? 0}-${seg.trimAfter ?? 'end'}-${index}`}
          from={seg.from}
          layout="none"
          showInTimeline={false}
        >
          <Audio
            src={src}
            trimBefore={seg.trimBefore}
            trimAfter={seg.trimAfter}
            volume={volume}
          />
        </Sequence>
      ))}
    </Sequence>
  );
};
