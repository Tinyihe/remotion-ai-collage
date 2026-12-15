import React from 'react';
import { Audio, staticFile } from 'remotion';
import { S09TrainSweep } from './components/S09TrainSweep';
import { S09Props } from './schemas/s09Schema';

/**
 * S09（而今天，当这套营销逻辑落地到高铁出行场景，户外传播的价值也开始被重新定义）
 * 独立中文调参 & 透明底分轨导出合成
 * 对应全片 38.88s..46.36s（187 帧 @ 25fps），音频从第 972 帧（38.88s）对齐！
 */
export const S09Studio: React.FC<S09Props> = (props) => {
  return (
    <>
      <S09TrainSweep {...props} />
      {props.开启配音 && (
        <Audio src={staticFile('assets/audio/vo_v2.mp3')} startFrom={972} volume={1.0} />
      )}
    </>
  );
};
