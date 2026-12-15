import React from 'react';
import { Audio, staticFile } from 'remotion';
import { S18AllSpaceStage } from './components/S18AllSpaceStage';
import { S18Props } from './schemas/s18Schema';

/**
 * S18（依托永达全时空吸睛传播体系）
 * 对应全片 94.52s..97.48s（74 帧 @ 25fps），音频从第 2363 帧对齐！
 */
export const S18Studio: React.FC<S18Props> = (props) => {
  return (
    <>
      <S18AllSpaceStage {...props} />
      {props.开启配音 && (
        <Audio src={staticFile('assets/audio/vo_v2.mp3')} startFrom={2363} volume={1.0} />
      )}
    </>
  );
};
