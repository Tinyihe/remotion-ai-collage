import React, { createContext, useContext } from 'react';
import { useVideoConfig } from 'remotion';

const SceneDurationContext = createContext<number | null>(null);

/**
 * 在 MainVideo 总时间线中为每个单镜注入该镜自身的真实帧数，
 * 避免镜头内读取 useVideoConfig().durationInFrames 时拿到整条成片的总帧数。
 */
export const SceneDurationProvider: React.FC<{
  durationInFrames: number;
  children: React.ReactNode;
}> = ({ durationInFrames, children }) => (
  <SceneDurationContext.Provider value={durationInFrames}>
    {children}
  </SceneDurationContext.Provider>
);

/**
 * 获取当前镜头的帧数：
 * - 在 MainVideo 总片中返回该镜自身的 baseDuration
 * - 在单镜 Composition 中自动回退到 useVideoConfig().durationInFrames
 */
export const useSceneDuration = (): number => {
  const ctxDuration = useContext(SceneDurationContext);
  const { durationInFrames } = useVideoConfig();
  return ctxDuration ?? durationInFrames;
};
