import React from 'react';
import { Audio, staticFile } from 'remotion';
import { S07GlobalLandmarks } from './components/S07GlobalLandmarks';
import { S07Props } from './schemas/s07Schema';

/**
 * S07（纵观全球成功的品牌营销，地标媒体从来都是品牌偏爱的核心载体）
 * 独立中文调参 & 透明底分轨导出合成
 * 对应全片 26.84s..32.64s（145 帧 @ 25fps），音频从第 671 帧（26.84s）对齐！
 */
export const S07Studio: React.FC<S07Props> = (props) => {
  return (
    <>
      <S07GlobalLandmarks {...props} />
      {props.开启配音 && (
        <Audio src={staticFile('assets/audio/vo_v2.mp3')} startFrom={671} volume={1.0} />
      )}
    </>
  );
};
