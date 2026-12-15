import React from 'react';
import { Audio, staticFile } from 'remotion';
import { S23DominoWave } from './components/S23DominoWave';
import { S23Props } from './schemas/s23Schema';

/**
 * S23（让一次地标投放变成一场持续扩散的品牌事件）
 * 对应全片 104.96s..109.28s（108 帧 @ 25fps），音频从第 2624 帧对齐！
 */
export const S23Studio: React.FC<S23Props> = (props) => {
  return (
    <>
      <S23DominoWave {...props} />
      {props.开启配音 && (
        <Audio src={staticFile('assets/audio/vo_v2.mp3')} startFrom={2624} volume={1.0} />
      )}
    </>
  );
};
