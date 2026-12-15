import React from 'react';
import { Audio, staticFile } from 'remotion';
import { S08PhoneShowcase } from './components/S08PhoneShowcase';
import { S08Props } from './schemas/s08Schema';

/**
 * S08（它们用几十年反复验证一个事实，最顶级的品牌总在最顶级的位置出现）
 * 独立中文调参 & 透明底分轨导出合成
 * 对应全片 32.64s..38.88s（156 帧 @ 25fps），音频从第 816 帧（32.64s）对齐！
 */
export const S08Studio: React.FC<S08Props> = (props) => {
  return (
    <>
      <S08PhoneShowcase {...props} />
      {props.开启配音 && (
        <Audio src={staticFile('assets/audio/vo_v2.mp3')} startFrom={816} volume={1.0} />
      )}
    </>
  );
};
