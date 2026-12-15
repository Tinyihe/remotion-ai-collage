import React from 'react';
import { Audio, staticFile } from 'remotion';
import { S19TimeSpaceAnchors } from './components/S19TimeSpaceAnchors';
import { S19Props } from './schemas/s19Schema';

/**
 * S19-20（97.48s..100.60s，78 帧 @ 25fps），音频从第 2437 帧对齐
 */
export const S19Studio: React.FC<S19Props> = (props) => {
  return (
    <>
      <S19TimeSpaceAnchors {...props} />
      {props.开启配音 && (
        <Audio src={staticFile('assets/audio/vo_v2.mp3')} startFrom={2437} volume={1.0} />
      )}
    </>
  );
};
