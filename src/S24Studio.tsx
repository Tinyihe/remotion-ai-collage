import React from 'react';
import { Audio, staticFile } from 'remotion';
import { S24BrandMontage } from './components/S24BrandMontage';
import { S24Props } from './schemas/s24Schema';

/**
 * S24（各大赛道的中国品牌们借助高铁地标媒体从品类玩家走向头部阵营）
 * 对应全片 109.28s..118.48s（230 帧 @ 25fps），音频从第 2732 帧对齐！
 */
export const S24Studio: React.FC<S24Props> = (props) => {
  return (
    <>
      <S24BrandMontage {...props} />
      {props.开启配音 && (
        <Audio src={staticFile('assets/audio/vo_v2.mp3')} startFrom={2732} volume={1.0} />
      )}
    </>
  );
};
