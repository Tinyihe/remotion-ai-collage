import React from 'react';
import { Audio, staticFile } from 'remotion';
import { S11FirstAttention } from './components/S11FirstAttention';
import { useLoadFonts } from './hooks/useLoadFonts';
import { S11Props } from './schemas/s11Schema';

/**
 * S11（它抢占的正是用户的“第一注意力”）
 * 对应全片 52.76s..55.84s（77 帧 @ 25fps），音频从第 1319 帧对齐！
 */
export const S11Studio: React.FC<S11Props> = (props) => {
  useLoadFonts();

  return (
    <>
      <S11FirstAttention {...props} />
      {props.开启配音 && (
        <Audio src={staticFile('assets/audio/vo_v2.mp3')} startFrom={1319} volume={1.0} />
      )}
    </>
  );
};
