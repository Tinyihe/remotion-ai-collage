import React from 'react';
import { Audio, Sequence, staticFile } from 'remotion';
import { Scene01Intro } from './scenes/Act1Scenes';
import { Scene01Props } from './schemas/scene01Schema';

/**
 * 独立可调参、可按图层导出透明底分轨的 Scene 01 Studio 合成
 * 顶层使用 Fragment（不套额外 AbsoluteFill），让 Remotion Studio 底部时间线直接展开所有独立轨道！
 */
export const Scene01Studio: React.FC<Scene01Props> = (props) => {
  return (
    <>
      <Scene01Intro {...props} />
      {props.开启配音 && (
        <Sequence from={Math.max(0, props.配音延后帧)} layout="none" name="旁白">
          <Audio src={staticFile('assets/audio/vo_v2.mp3')} volume={1.0} />
        </Sequence>
      )}
    </>
  );
};
