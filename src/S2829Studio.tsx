import React from 'react';
import { Audio, staticFile } from 'remotion';
import { S2829FinaleLogo } from './components/S2829FinaleLogo';
import { S2829Props } from './schemas/s2829Schema';

/**
 * S28-29（无法复制的位置 定义无法替代的品牌 + 永达传媒 Logo 落版）
 * 对应全片 131.68s..143.00s（283 帧 @ 25fps），音频从第 3292 帧对齐！
 */
export const S2829Studio: React.FC<S2829Props> = (props) => {
  return (
    <>
      <S2829FinaleLogo {...props} />
      {props.开启配音 && (
        <Audio src={staticFile('assets/audio/vo_v2.mp3')} startFrom={3292} volume={1.0} />
      )}
    </>
  );
};
