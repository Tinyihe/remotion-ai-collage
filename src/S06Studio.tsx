import React from 'react';
import { Audio, staticFile } from 'remotion';
import { S06CloudMigration } from './components/S06CloudMigration';
import { S06Props } from './schemas/s06Schema';

/**
 * S06（一场向线下超级地标迁徙的浪潮也悄然开启）
 * 独立中文调参 & 透明底分轨导出合成
 * 对应全片 22.68s..26.84s（104 帧 @ 25fps），音频从第 567 帧（22.68s）对齐！
 */
export const S06Studio: React.FC<S06Props> = (props) => {
  return (
    <>
      <S06CloudMigration {...props} />
      {props.开启配音 && (
        <Audio src={staticFile('assets/audio/vo_v2.mp3')} startFrom={567} volume={1.0} />
      )}
    </>
  );
};
