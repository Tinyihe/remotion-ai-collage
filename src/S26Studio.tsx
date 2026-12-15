import React from 'react';
import { Audio, staticFile } from 'remotion';
import { S26FastLifeCuts } from './components/S26FastLifeCuts';
import { S26Props } from './schemas/s26Schema';

/**
 * S26（从追逐短期曝光到沉淀用户心智，高铁地标营销时代的到来）
 * 对应全片 121.80s..124.96s（79 帧 @ 25fps），音频从第 3045 帧对齐！
 */
export const S26Studio: React.FC<S26Props> = (props) => {
  return (
    <>
      <S26FastLifeCuts {...props} />
      {props.开启配音 && (
        <Audio src={staticFile('assets/audio/vo_v2.mp3')} startFrom={3045} volume={1.0} />
      )}
    </>
  );
};
