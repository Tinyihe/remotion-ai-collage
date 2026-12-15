import React from 'react';
import { Audio, staticFile } from 'remotion';
import { S22SocialBuzz } from './components/S22SocialBuzz';
import { S22Props } from './schemas/s22Schema';

/**
 * S22（再到线上线下话题发酵）
 * 对应全片 102.72s..104.96s（56 帧 @ 25fps），音频从第 2568 帧对齐！
 */
export const S22Studio: React.FC<S22Props> = (props) => {
  return (
    <>
      <S22SocialBuzz {...props} />
      {props.开启配音 && (
        <Audio src={staticFile('assets/audio/vo_v2.mp3')} startFrom={2568} volume={1.0} />
      )}
    </>
  );
};
