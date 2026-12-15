import React from 'react';
import { Audio, staticFile } from 'remotion';
import { S16NationalMap } from './components/S16NationalMap';
import { S16Props } from './schemas/s16Schema';

/**
 * S16（近年，永达倾力打造高铁创意地标媒体，遍布全国各大交通枢纽）
 * 对应全片 79.52s..85.56s（151 帧 @ 25fps），音频从第 1988 帧对齐！
 */
export const S16Studio: React.FC<S16Props> = (props) => {
  return (
    <>
      <S16NationalMap {...props} />
      {props.开启配音 && (
        <Audio src={staticFile('assets/audio/vo_v2.mp3')} startFrom={1988} volume={1.0} />
      )}
    </>
  );
};
