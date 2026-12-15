import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import type { StudioSceneId } from '../schemas/mainVideoSchema';
import { EASE_CINEMATIC } from '../utils/motion';
import { V2_CAMERA_MAP } from './v2Choreography';

interface V2CameraRigProps {
  sceneId: StudioSceneId;
  durationInFrames: number;
  intensity: number;
  enabled: boolean;
  children: React.ReactNode;
}

const clampUnit = (x: number) => Math.max(0, Math.min(1, x));
const lerp = (from: number, to: number, progress: number) => from + (to - from) * progress;

const MovingCamera: React.FC<Omit<V2CameraRigProps, 'enabled'>> = ({
  sceneId, durationInFrames, intensity, children,
}) => {
  const currentFrame = useCurrentFrame();
  const camera = V2_CAMERA_MAP[sceneId];
  const frame = Math.min(currentFrame, camera.holdAfterFrame ?? currentFrame);
  const lastFrame = Math.max(1, durationInFrames - 1);
  const progress = clampUnit(frame / lastFrame);
  const drift = progress * progress * (3 - 2 * progress);
  const entryTime = clampUnit(frame / 12);
  const entry = 1 - EASE_CINEMATIC(entryTime) - 0.07 * Math.sin(Math.PI * entryTime) ** 2;
  const exit = clampUnit((frame - (lastFrame - 10)) / 10) ** 2;

  const x = intensity * (lerp(...camera.panX, drift) + camera.entryShift[0] * entry + camera.exitShift[0] * exit);
  const y = intensity * (lerp(...camera.panY, drift) + camera.entryShift[1] * entry + camera.exitShift[1] * exit);
  const scale = 1 + intensity * (lerp(camera.driftFromScale, camera.driftToScale, drift) - 1);
  const safeScale = Math.max(scale, 1 + Math.abs(x) / 960 + Math.abs(y) / 540);

  return (
    <AbsoluteFill style={{ transform: `translate3d(${x}px, ${y}px, 0) scale(${safeScale})` }}>
      {children}
    </AbsoluteFill>
  );
};

export const V2CameraRig: React.FC<V2CameraRigProps> = ({ enabled, ...props }) => {
  if (!enabled || props.intensity <= 0 || !V2_CAMERA_MAP[props.sceneId].enabled) {
    return <>{props.children}</>;
  }
  return <MovingCamera {...props} />;
};
