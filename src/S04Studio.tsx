import React from 'react';
import { Audio, staticFile } from 'remotion';
import { S04OnlinePeakModern } from './components/S04OnlinePeakModern';
import { useLoadFonts } from './hooks/useLoadFonts';
import { S04Props } from './schemas/s04Schema';

/**
 * S04（当线上红利见顶，品牌发现，线上场域能解决卖货问题，却无法解决品牌问题）
 * 独立中文调参 & 透明底分轨导出合成
 * 对应全片 12.24s..19.04s（170 帧 @ 25fps），音频从第 306 帧（12.24s）对齐！
 */
export const S04Studio: React.FC<S04Props> = (props) => {
  useLoadFonts();
  return (
    <>
      <S04OnlinePeakModern {...props} />
      {props.开启配音 && (
        <Audio src={staticFile('assets/audio/vo_v2.mp3')} startFrom={306} volume={1.0} />
      )}
    </>
  );
};
