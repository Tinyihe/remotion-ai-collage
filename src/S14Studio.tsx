import React from 'react';
import { Audio, staticFile } from 'remotion';
import { S14ComicScreen } from './components/S14ComicScreen';
import { S14Props } from './schemas/s14Schema';

/**
 * S14（66.72s..69.56s，71 帧 @ 25fps），音频从第 1668 帧对齐
 */
export const S14Studio: React.FC<S14Props> = (props) => {
  return (
    <>
      <S14ComicScreen {...props} />
      {props.开启配音 && (
        <Audio src={staticFile('assets/audio/vo_v2.mp3')} startFrom={1668} volume={1.0} />
      )}
    </>
  );
};
