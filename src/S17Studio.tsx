import React from 'react';
import { Audio, staticFile } from 'remotion';
import { S17MagazineSpreads } from './components/S17MagazineSpreads';
import { S17Props } from './schemas/s17Schema';

/**
 * S17（杂志三联页：巨大 / 绝了 / 出圈）
 * 对应全片 85.56s..94.52s（224 帧 @ 25fps），音频从第 2139 帧对齐！
 */
export const S17Studio: React.FC<S17Props> = (props) => {
  return (
    <>
      <S17MagazineSpreads {...props} />
      {props.开启配音 && (
        <Audio src={staticFile('assets/audio/vo_v2.mp3')} startFrom={2139} volume={1.0} />
      )}
    </>
  );
};
