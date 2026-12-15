import React from 'react';
import { Audio, staticFile } from 'remotion';
import { S10StationHub } from './components/S10StationHub';
import { S10Props } from './schemas/s10Schema';

/**
 * S10（枢纽是门户，站点是城市的第一眼，当亿万人次在同一空间里高频汇聚）
 * 独立中文调参 & 透明底分轨导出合成
 * 对应全片 46.36s..52.76s（160 帧 @ 25fps），音频从第 1159 帧（46.36s）对齐！
 */
export const S10Studio: React.FC<S10Props> = (props) => {
  return (
    <>
      <S10StationHub {...props} />
      {props.开启配音 && (
        <Audio src={staticFile('assets/audio/vo_v2.mp3')} startFrom={1159} volume={1.0} />
      )}
    </>
  );
};
