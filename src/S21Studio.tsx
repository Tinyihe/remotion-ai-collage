import React from 'react';
import { Audio, staticFile } from 'remotion';
import { S21ChengduPanda3D } from './components/S21ChengduPanda3D';
import { S21Props } from './schemas/s21Schema';

/**
 * S21（100.60s..102.72s，53 帧 @ 25fps），音频从第 2515 帧对齐
 */
export const S21Studio: React.FC<S21Props> = (props) => {
  return (
    <>
      <S21ChengduPanda3D {...props} />
      {props.开启配音 && (
        <Audio src={staticFile('assets/audio/vo_v2.mp3')} startFrom={2515} volume={1.0} />
      )}
    </>
  );
};
