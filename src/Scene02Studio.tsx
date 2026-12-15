import React from 'react';
import { Audio, staticFile } from 'remotion';
import { Scene02EcommerceTunnel } from './components/Scene02EcommerceTunnel';
import { Scene02Props } from './schemas/scene02Schema';

/**
 * Scene 02（电商狂奔，直播爆发）+ Scene 03（电视机人）独立可视化调参 & 透明分轨导出合成
 * 对应全片 6.00s..12.24s（156 帧 @ 25fps），音频自动从第 150 帧（6.00s）开始对齐！
 */
export const Scene02Studio: React.FC<Scene02Props> = (props) => {
  return (
    <>
      <Scene02EcommerceTunnel {...props} />
      {props.开启配音 && (
        <Audio src={staticFile('assets/audio/vo_v2.mp3')} startFrom={150} volume={1.0} />
      )}
    </>
  );
};
