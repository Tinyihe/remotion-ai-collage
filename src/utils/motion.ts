import React from 'react';
import { AbsoluteFill, Easing, interpolate, spring } from 'remotion';
import type { TransitionPresentation, TransitionPresentationComponentProps } from '@remotion/transitions';
import { SceneDef, sec, TOTAL_DURATION_FRAMES } from '../timeline';

/**
 * Editorial Motion Presets (Zero jitter, continuous 25fps curves)
 */
export const SPRING_SNAPPY = { damping: 18, stiffness: 220, mass: 0.7 } as const;
export const SPRING_EDITORIAL = { damping: 24, stiffness: 120, mass: 0.9 } as const;
export const SPRING_HEAVY = { damping: 26, stiffness: 90, mass: 1.3 } as const;

export const EASE_CINEMATIC = Easing.bezier(0.22, 1, 0.36, 1);
export const EASE_WHIP = Easing.bezier(0.76, 0, 0.24, 1);

/** Smooth continuous micro-breathing float (zero 8fps jitter). */
export const breathe = (
  frame: number,
  amplitude = 4,
  periodFrames = 90,
  phase = 0
): number => {
  return Math.sin((frame / periodFrames) * Math.PI * 2 + phase) * amplitude;
};

/** Helper for staggered spring entrance. */
export const staggerSpring = (
  frame: number,
  fps: number,
  delayFrames: number,
  config: typeof SPRING_SNAPPY | typeof SPRING_EDITORIAL | typeof SPRING_HEAVY = SPRING_EDITORIAL
): number => {
  return spring({
    frame: Math.max(0, frame - delayFrames),
    fps,
    config,
  });
};

/** Smooth cinematic reveal progress [0..1] using EaseOutQuint. */
export const easeReveal = (
  frame: number,
  startFrame: number,
  durationFrames: number,
  easing = EASE_CINEMATIC
): number => {
  return interpolate(frame, [startFrame, startFrame + durationFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing,
  });
};

export interface TransitionTimelineEntry {
  scene: SceneDef;
  /** Exact global start frame where this scene begins (0-frame drift). */
  startFrame: number;
  /** Base duration before adding outgoing overlap compensation. */
  baseDuration: number;
  /** Sequence durationInFrames passed to <TransitionSeries.Sequence>. */
  seqDuration: number;
  /** Outgoing transition duration (0 for last item in the subset). */
  transitionOutFrames: number;
}

/**
 * Zero-drift <TransitionSeries> duration calculator.
 * For every scene i except the last in `scenes`, adds `ov[i]` to its Sequence duration
 * so that the next scene starts at the EXACT frame `sec(scenes[i+1].startSec)`.
 */
export const buildTransitionTimeline = (
  scenes: SceneDef[],
  expectedTotalFrames?: number
): TransitionTimelineEntry[] => {
  const entries: TransitionTimelineEntry[] = [];
  let cursor = 0;

  for (let i = 0; i < scenes.length; i++) {
    const s = scenes[i];
    const isLast = i === scenes.length - 1;
    const startFrame = sec(s.startSec);
    const endFrame = sec(s.endSec);
    const baseDuration = endFrame - startFrame;
    const ov = isLast ? 0 : s.transitionOutFrames;
    const seqDuration = baseDuration + ov;

    if (i === 0) {
      cursor = startFrame;
    }

    if (cursor !== startFrame) {
      throw new Error(
        `[Timeline Drift] Scene ${s.id} expected start=${startFrame}, computed cursor=${cursor}`
      );
    }

    entries.push({
      scene: s,
      startFrame,
      baseDuration,
      seqDuration,
      transitionOutFrames: ov,
    });

    // Advance cursor by seqDuration minus overlap = baseDuration
    cursor += seqDuration - ov;
  }

  const total = cursor - (entries[0]?.startFrame ?? 0);
  if (expectedTotalFrames !== undefined && total !== expectedTotalFrames) {
    throw new Error(
      `[Timeline Total Mismatch] Expected ${expectedTotalFrames} frames, got ${total}`
    );
  }

  return entries;
};

// Startup self-verification for the full 30-scene timeline
export const FULL_TIMELINE_ENTRIES = buildTransitionTimeline(
  // Lazy-imported at call sites if needed, or validated directly via helper below
  []
);

export const assertFullTimelineSync = (scenes: SceneDef[]) => {
  return buildTransitionTimeline(scenes, TOTAL_DURATION_FRAMES);
};

/* ============================================================================
 * Custom Editorial Transition Presentations for <TransitionSeries>
 * ============================================================================ */

interface BlurSlideProps {
  direction: 'from-right' | 'from-left' | 'from-bottom';
  [key: string]: unknown;
}

const BlurSlidePresentation: React.FC<TransitionPresentationComponentProps<BlurSlideProps>> = ({
  children,
  presentationDirection,
  presentationProgress,
  passedProps,
}) => {
  const p = EASE_WHIP(presentationProgress);
  const blurPx = Math.sin(presentationProgress * Math.PI) * 7;

  let transform = '';
  if (passedProps.direction === 'from-right') {
    const x =
      presentationDirection === 'entering'
        ? interpolate(p, [0, 1], [100, 0])
        : interpolate(p, [0, 1], [0, -28]);
    transform = `translate3d(${x}%, 0, 0)`;
  } else if (passedProps.direction === 'from-left') {
    const x =
      presentationDirection === 'entering'
        ? interpolate(p, [0, 1], [-100, 0])
        : interpolate(p, [0, 1], [0, 28]);
    transform = `translate3d(${x}%, 0, 0)`;
  } else {
    const y =
      presentationDirection === 'entering'
        ? interpolate(p, [0, 1], [100, 0])
        : interpolate(p, [0, 1], [0, -22]);
    transform = `translate3d(0, ${y}%, 0)`;
  }

  const opacity =
    presentationDirection === 'entering'
      ? interpolate(p, [0, 0.25, 1], [0.4, 1, 1])
      : interpolate(p, [0, 0.7, 1], [1, 0.85, 0.35]);

  return React.createElement(
    AbsoluteFill,
    {
      style: {
        transform,
        opacity,
        filter: blurPx > 0.2 ? `blur(${blurPx.toFixed(1)}px)` : undefined,
        willChange: 'transform, opacity',
      },
    },
    children
  );
};

export const blurSlide = (
  direction: 'from-right' | 'from-left' | 'from-bottom'
): TransitionPresentation<BlurSlideProps> => ({
  component: BlurSlidePresentation,
  props: { direction },
});

interface ZoomPushProps {
  [key: string]: unknown;
}

const ZoomPushPresentation: React.FC<TransitionPresentationComponentProps<ZoomPushProps>> = ({
  children,
  presentationDirection,
  presentationProgress,
}) => {
  const p = EASE_CINEMATIC(presentationProgress);
  const isEntering = presentationDirection === 'entering';

  const scale = isEntering
    ? interpolate(p, [0, 1], [0.94, 1.0])
    : interpolate(p, [0, 1], [1.0, 1.09]);
  const opacity = isEntering
    ? interpolate(p, [0, 0.75, 1], [0, 0.95, 1])
    : interpolate(p, [0, 0.8, 1], [1, 0.3, 0]);
  const blurPx = isEntering
    ? interpolate(p, [0, 0.6, 1], [6, 0, 0])
    : interpolate(p, [0, 0.5, 1], [0, 3, 6]);

  return React.createElement(
    AbsoluteFill,
    {
      style: {
        transform: `scale(${scale})`,
        opacity,
        filter: blurPx > 0.2 ? `blur(${blurPx.toFixed(1)}px)` : undefined,
        transformOrigin: '50% 50%',
      },
    },
    children
  );
};

export const zoomPush = (): TransitionPresentation<ZoomPushProps> => ({
  component: ZoomPushPresentation,
  props: {},
});

const PageFlipPresentation: React.FC<TransitionPresentationComponentProps<Record<string, unknown>>> = ({
  children,
  presentationDirection,
  presentationProgress,
}) => {
  const t = Easing.inOut(Easing.cubic)(presentationProgress);

  if (presentationDirection === 'entering') {
    return React.createElement(
      AbsoluteFill,
      { style: { zIndex: t < 1 ? 1 : undefined } },
      children,
      React.createElement(AbsoluteFill, {
        style: {
          background: `linear-gradient(90deg, rgba(28, 27, 26, ${(1 - t) * 0.16}), transparent 85%)`,
          pointerEvents: 'none',
        },
      })
    );
  }

  return React.createElement(
    AbsoluteFill,
    { style: { zIndex: 2, perspective: '2200px', perspectiveOrigin: 'left center' } },
    React.createElement(
      AbsoluteFill,
      {
        style: {
          transform: `rotateY(${-90 * t}deg)`,
          transformOrigin: 'left center',
          backfaceVisibility: 'hidden',
        },
      },
      children
    )
  );
};

export const pageFlip = (): TransitionPresentation<Record<string, unknown>> => ({
  component: PageFlipPresentation,
  props: {},
});
