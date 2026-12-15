import React from 'react';
import { Audio, staticFile } from 'remotion';
import { S1213LandmarkMontage } from './components/S1213LandmarkMontage';
import { S1213Props } from './schemas/s1213Schema';

/**
 * S12-13（独占C位极致表达 · 超大画布让广告从物料变成作品）
 * 独立中文调参 & 透明底分轨导出合成
 * 对应全片 55.84s..66.72s（272 帧 @ 25fps），音频从第 1396 帧（55.84s）对齐！
 */
export const S1213Studio: React.FC<S1213Props> = (props) => {
  return (
    <>
      <S1213LandmarkMontage {...props} />
      {props.开启配音 && (
        <Audio src={staticFile('assets/audio/vo_v2.mp3')} startFrom={1396} volume={1.0} />
      )}
    </>
  );
};
