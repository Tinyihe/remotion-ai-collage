import React from 'react';
import { Audio, staticFile } from 'remotion';
import { S25HsrFrontEra } from './components/S25HsrFrontEra';
import { S25Props } from './schemas/s25Schema';

/**
 * S25（118.48s..121.80s，83 帧 @ 25fps），音频从第 2962 帧对齐
 */
export const S25Studio: React.FC<S25Props> = (props) => {
  return (
    <>
      <S25HsrFrontEra {...props} />
      {props.开启配音 && (
        <Audio src={staticFile('assets/audio/vo_v2.mp3')} startFrom={2962} volume={1.0} />
      )}
    </>
  );
};
