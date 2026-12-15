import React from 'react';
import { Audio, Sequence, staticFile } from 'remotion';
import { S15InvertedCityCat } from './components/S15InvertedCityCat';
import { S15Props } from './schemas/s15Schema';
import { S15_VO_START_FRAME } from './studioTimeline';

/**
 * S15（城市高楼倒置下拉 → 南京南地标屏猫咪跳出）
 * 独立中文调参 & 透明底分轨导出合成
 * 城市先进入，配音按总时间线设置延后。
 */
export const S15Studio: React.FC<S15Props> = (props) => {
  return (
    <>
      <S15InvertedCityCat {...props} />
      {props.开启配音 && (
        <Sequence name="S15 旁白" from={props.配音延后帧} layout="none">
          <Audio src={staticFile('assets/audio/vo_v2.mp3')} trimBefore={S15_VO_START_FRAME} />
        </Sequence>
      )}
    </>
  );
};
