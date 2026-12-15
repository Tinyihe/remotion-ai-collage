import React from 'react';
import { Audio, staticFile } from 'remotion';
import { S27ValueUpgrade } from './components/S27ValueUpgrade';
import { S27Props } from './schemas/s27Schema';

/**
 * S27a-27b（用户心智/品牌资产/长期主义 → 传统媒体广告牌倒下与品牌价值观升级）
 * 对应全片 124.96s..131.68s（168 帧 @ 25fps），音频从第 3124 帧对齐！
 */
export const S27Studio: React.FC<S27Props> = (props) => {
  return (
    <>
      <S27ValueUpgrade {...props} />
      {props.开启配音 && (
        <Audio src={staticFile('assets/audio/vo_v2.mp3')} startFrom={3124} volume={1.0} />
      )}
    </>
  );
};
