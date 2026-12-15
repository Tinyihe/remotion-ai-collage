import React from 'react';
import { Audio, staticFile } from 'remotion';
import { S05FieldCircleCollage } from './components/S05FieldCircleCollage';
import { S05Props } from './schemas/s05Schema';

/**
 * S05（于是，品牌开始重新审视“场”的价值）
 * 独立中文调参 & 透明底分轨导出合成
 * 对应全片 19.04s..22.68s（91 帧 @ 25fps），音频从第 476 帧（19.04s）对齐！
 */
export const S05Studio: React.FC<S05Props> = (props) => {
  return (
    <>
      <S05FieldCircleCollage {...props} />
      {props.开启配音 && (
        <Audio src={staticFile('assets/audio/vo_v2.mp3')} startFrom={476} volume={1.0} />
      )}
    </>
  );
};
