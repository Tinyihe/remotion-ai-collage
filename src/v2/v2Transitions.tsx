import React from 'react';
import { AbsoluteFill, Easing } from 'remotion';
import type { TransitionPresentation, TransitionPresentationComponentProps } from '@remotion/transitions';
import { HEIGHT, WIDTH } from '../timeline';
import { EASE_CINEMATIC, EASE_WHIP } from '../utils/motion';

const PAPER = '#F4F0E8';
const EDGE = '#FAF6EE';
const RED = '#C82825';
const paperShadow = 'drop-shadow(0 3px 6px rgba(28, 27, 26, 0.22))';
const pulse = (progress: number) => Math.sin(Math.PI * progress);
const foldProgress = Easing.inOut(Easing.cubic);
const lensProgress = Easing.out(Easing.back(0.9));
const circleUnit = Math.hypot(WIDTH, HEIGHT) / Math.SQRT2 / 100;

type WhipDirection = 'from-right' | 'from-left' | 'from-bottom' | 'from-top';
type PresentationProps = TransitionPresentationComponentProps<Record<string, unknown>>;
type DrawTransition = (children: React.ReactNode, entering: boolean, progress: number) => React.ReactNode;

function presentation(draw: DrawTransition): TransitionPresentation<Record<string, unknown>> {
  const Component = ({ children, presentationDirection, presentationProgress }: PresentationProps) => {
    // Keep the same child tree at the endpoints so entering videos retain their decoder.
    return draw(children, presentationDirection === 'entering', presentationProgress);
  };
  return { component: Component, props: {} };
}

function circleReveal(
  children: React.ReactNode,
  originX: number,
  originY: number,
  radius: number,
  scale: number,
  opacity: number,
  glow: number,
) {
  const origin = `${originX}% ${originY}%`;
  const radiusPx = radius * circleUnit;
  return (
    <AbsoluteFill style={{ clipPath: `circle(${radius}% at ${origin})`, opacity }}>
      <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: origin }}>
        {children}
      </AbsoluteFill>
      <AbsoluteFill style={{
        background: `radial-gradient(circle at ${origin}, transparent ${Math.max(0, radiusPx - 13)}px, rgba(250,246,238,${glow}) ${radiusPx}px)`,
        pointerEvents: 'none',
      }} />
    </AbsoluteFill>
  );
}

export const irisPortal = ({ originX = 50, originY = 50 } = {}) => {
  const fullRadius = Math.hypot(
    Math.max(originX, 100 - originX) * WIDTH / 100,
    Math.max(originY, 100 - originY) * HEIGHT / 100,
  ) / circleUnit + 2;
  return presentation((children, entering, t) => {
    const p = EASE_WHIP(t);
    return entering
      ? circleReveal(children, originX, originY, fullRadius * p, 1.06 - 0.06 * p, 1, 0.52 * pulse(t))
      : <AbsoluteFill style={{ transform: `scale(${1 + 0.12 * p})`, filter: `brightness(${1 - 0.12 * p})` }}>{children}</AbsoluteFill>;
  });
};

export const lensDive = () => presentation((children, entering, t) => {
  const p = lensProgress(t);
  return entering
    ? circleReveal(children, 50, 50, 12 + 103 * p, 1 + 0.16 * (1 - p), Math.min(1, t * 8), 0.55 * pulse(t))
    : <AbsoluteFill style={{ transform: `scale(${1 + 0.28 * t * t})`, filter: `blur(${3 * pulse(t)}px)` }}>{children}</AbsoluteFill>;
});

const whipEdges = {
  'from-right': 'left',
  'from-left': 'right',
  'from-bottom': 'top',
  'from-top': 'bottom',
} as const;

export const paperWhip = ({ direction }: { direction: WhipDirection }) => {
  const edge = whipEdges[direction];
  const horizontal = edge === 'left' || edge === 'right';
  const sign = edge === 'left' || edge === 'top' ? 1 : -1;
  return presentation((children, entering, t) => {
    const p = EASE_WHIP(t);
    const shift = sign * (entering ? 100 * (1 - p) : -35 * p);
    const offset = `${shift}%`;
    return (
      <AbsoluteFill style={{
        transform: horizontal ? `translateX(${offset})` : `translateY(${offset})`,
        filter: `blur(${6 * pulse(t) ** 4}px)`,
      }}>
        {children}
        {entering && (
          <div style={{
            position: 'absolute',
            [edge]: -9,
            ...(horizontal ? { top: 0, bottom: 0, width: 22 } : { left: 0, right: 0, height: 22 }),
            opacity: pulse(t) ** 0.6,
            filter: paperShadow,
            pointerEvents: 'none',
          }}>
            <AbsoluteFill style={{
              backgroundColor: EDGE,
              clipPath: horizontal
                ? 'polygon(9% 0, 91% 0, 80% 18%, 94% 34%, 83% 47%, 100% 67%, 84% 82%, 96% 100%, 8% 100%, 18% 76%, 0 55%, 15% 30%)'
                : 'polygon(0 9%, 16% 17%, 31% 0, 46% 13%, 61% 6%, 83% 19%, 100% 7%, 100% 91%, 78% 81%, 61% 100%, 45% 86%, 29% 96%, 11% 82%, 0 94%)',
            }} />
          </div>
        )}
      </AbsoluteFill>
    );
  });
};

export const trainSweep = () => presentation((children, entering, t) => {
  if (!entering) return children;
  const pct = 100 * EASE_WHIP(t);
  const speed = pulse(t) ** 3;
  return (
    <>
      <AbsoluteFill style={{ clipPath: `inset(0 ${100 - pct}% 0 0)` }}>{children}</AbsoluteFill>
      <div style={{
        position: 'absolute',
        left: `${pct}%`,
        top: -120,
        bottom: -120,
        width: 22 + 120 * speed,
        transform: 'translateX(-50%) skewX(-12deg)',
        background: `linear-gradient(90deg, transparent, ${RED} 48%, ${EDGE} 51%, ${EDGE} 55%, ${RED} 57%, transparent)`,
        opacity: speed * 0.82,
        filter: `blur(${1 + 4 * speed}px)`,
        pointerEvents: 'none',
      }} />
    </>
  );
});

const tornEdgePath = `M0 0H${WIDTH}V14${Array.from({ length: 96 }, (_, i) => {
  const n = 95 - i;
  return `L${n * 20} ${11 + (n * 37 % 17)}`;
}).join('')}Z`;

export const tornCurtain = () => presentation((children, entering, t) => {
  if (!entering) return children;
  const pct = 100 * EASE_WHIP(t);
  return (
    <>
      <AbsoluteFill style={{ clipPath: `inset(0 0 ${100 - pct}% 0)` }}>{children}</AbsoluteFill>
      <svg width={WIDTH} height={28} viewBox={`0 0 ${WIDTH} 28`} style={{
        position: 'absolute',
        left: 0,
        top: `${pct}%`,
        transform: 'translateY(-8px)',
        opacity: Math.min(1, 5 * pulse(t)),
        filter: paperShadow,
        pointerEvents: 'none',
      }}>
        <path d={tornEdgePath} fill={EDGE} />
      </svg>
    </>
  );
});

export const zoomLock = () => presentation((children, entering, t) => {
  const p = EASE_CINEMATIC(t);
  const scale = entering ? 0.95 + 0.05 * p : 1 + 0.08 * p;
  return (
    <AbsoluteFill style={{
      transform: `scale(${scale})`,
      opacity: entering ? p : 1 - p ** 4,
      filter: entering ? `blur(${4 * (1 - p)}px)` : undefined,
    }}>{children}</AbsoluteFill>
  );
});

export const cardFoldWhip = () => presentation((children, entering, t) => {
  const p = EASE_WHIP(t);
  return (
    <AbsoluteFill style={{ perspective: '2000px' }}>
      <AbsoluteFill style={{
        transform: entering
          ? `translateX(${104 * (1 - p)}%) rotateY(${55 * (1 - p)}deg)`
          : `translateX(${-24 * p}%) rotateY(${-75 * p}deg)`,
        transformOrigin: 'left center',
        backfaceVisibility: 'hidden',
        boxShadow: `0 4px 18px rgba(28,27,26,${0.22 * pulse(t)})`,
      }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
});

export const paperVeilSettle = () => presentation((children, entering, t) => {
  if (!entering) return children;
  return (
    <>
      <AbsoluteFill style={{ opacity: foldProgress(t) }}>{children}</AbsoluteFill>
      <AbsoluteFill style={{
        backgroundColor: `rgba(244,240,232,${0.28 * pulse(t)})`,
        pointerEvents: 'none',
      }} />
    </>
  );
});

export const pageFlipV2 = () => presentation((children, entering, t) => {
  const p = foldProgress(t);
  if (entering) {
    return (
      <AbsoluteFill>
        {children}
        <AbsoluteFill style={{
          background: `linear-gradient(90deg, rgba(28,27,26,${0.08 * pulse(t)}) 0%, transparent ${8 + 19 * (1 - p)}%)`,
          pointerEvents: 'none',
        }} />
      </AbsoluteFill>
    );
  }

  const angle = -95 * p;
  const foldShadow = pulse(t);
  return (
    <AbsoluteFill style={{
      inset: t > 0 ? '-2px' : 0,
      width: 'auto',
      height: 'auto',
      perspective: '3200px',
      perspectiveOrigin: 'left center',
      zIndex: 2,
    }}>
      <AbsoluteFill style={{
        transform: `rotateY(${angle}deg)`,
        transformOrigin: 'left center',
        transformStyle: 'preserve-3d',
      }}>
        <AbsoluteFill style={{ backfaceVisibility: 'hidden' }}>
          {children}
          <AbsoluteFill style={{
            background: `linear-gradient(90deg, transparent 87%, rgba(250,246,238,${0.56 * foldShadow}) 100%)`,
            pointerEvents: 'none',
          }} />
        </AbsoluteFill>
        <AbsoluteFill style={{
          transform: 'rotateY(180deg)',
          backfaceVisibility: 'hidden',
          background: `linear-gradient(90deg, ${EDGE}, ${PAPER} 68%, #EAE4D8)`,
        }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
});

export const coupledPushLeft = () => presentation((children, entering, t) => {
  const p = EASE_WHIP(t);
  const x = entering ? 100 * (1 - p) : -100 * p;
  return (
    <AbsoluteFill style={{
      transform: x === 0 ? undefined : `translate3d(${x}%, 0, 0)`,
      backgroundColor: entering && t < 1 ? PAPER : undefined,
      overflow: 'hidden',
    }}>
      {children}
    </AbsoluteFill>
  );
});

export const elementWhip = ({ direction }: { direction: WhipDirection }) => {
  const edge = whipEdges[direction];
  const horizontal = edge === 'left' || edge === 'right';
  const sign = edge === 'left' || edge === 'top' ? 1 : -1;
  return presentation((children, entering, t) => {
    const p = EASE_WHIP(t);
    const shift = sign * (entering ? 52 * (1 - p) : -46 * p);
    const scale = entering ? 0.96 + 0.04 * p : 1 - 0.04 * p;
    const opacity = entering ? Math.min(1, p * 1.45) : Math.max(0, 1 - p * 1.35);
    const blur = 3.5 * pulse(t) ** 3;
    return (
      <AbsoluteFill style={{
        transform: `${horizontal ? `translateX(${shift}%)` : `translateY(${shift}%)`} scale(${scale})`,
        opacity,
        filter: blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : undefined,
      }}>
        {children}
      </AbsoluteFill>
    );
  });
};

export const elementBloom = ({ originX = 50, originY = 50 } = {}) => {
  const origin = `${originX}% ${originY}%`;
  return presentation((children, entering, t) => {
    const p = EASE_CINEMATIC(t);
    const scale = entering ? 0.88 + 0.12 * p : 1 + 0.10 * p;
    const opacity = entering ? Math.min(1, p * 1.3) : Math.max(0, 1 - p * 1.35);
    return (
      <AbsoluteFill style={{
        transform: `scale(${scale})`,
        transformOrigin: origin,
        opacity,
      }}>
        {children}
      </AbsoluteFill>
    );
  });
};

export const trainSweepClean = () => presentation((children, entering, t) => {
  const pct = 100 * EASE_WHIP(t);
  if (!entering) {
    return (
      <AbsoluteFill style={{ clipPath: `inset(0 0 0 ${pct}%)` }}>
        {children}
      </AbsoluteFill>
    );
  }
  const speed = pulse(t) ** 3;
  return (
    <>
      <AbsoluteFill style={{ clipPath: `inset(0 ${100 - pct}% 0 0)` }}>{children}</AbsoluteFill>
      <div style={{
        position: 'absolute',
        left: `${pct}%`,
        top: -120,
        bottom: -120,
        width: 22 + 120 * speed,
        transform: 'translateX(-50%) skewX(-12deg)',
        background: `linear-gradient(90deg, transparent, ${RED} 48%, ${EDGE} 51%, ${EDGE} 55%, ${RED} 57%, transparent)`,
        opacity: speed * 0.82,
        filter: `blur(${1 + 4 * speed}px)`,
        pointerEvents: 'none',
      }} />
    </>
  );
});

export const elementSettle = () => presentation((children, entering, t) => {
  const p = foldProgress(t);
  const y = entering ? 16 * (1 - p) : 18 * p;
  const opacity = entering ? p : 1 - p;
  return (
    <AbsoluteFill style={{
      transform: `translateY(${y}px)`,
      opacity,
    }}>
      {children}
    </AbsoluteFill>
  );
});

const presentations = {
  irisPortal: irisPortal(),
  irisPortalRight: irisPortal({ originX: 72, originY: 50 }),
  lensDive: lensDive(),
  paperWhipRight: paperWhip({ direction: 'from-right' }),
  paperWhipLeft: paperWhip({ direction: 'from-left' }),
  paperWhipBottom: paperWhip({ direction: 'from-bottom' }),
  paperWhipTop: paperWhip({ direction: 'from-top' }),
  elementWhipRight: elementWhip({ direction: 'from-right' }),
  elementWhipLeft: elementWhip({ direction: 'from-left' }),
  elementWhipBottom: elementWhip({ direction: 'from-bottom' }),
  elementWhipTop: elementWhip({ direction: 'from-top' }),
  elementBloom: elementBloom(),
  trainSweep: trainSweep(),
  trainSweepClean: trainSweepClean(),
  tornCurtain: tornCurtain(),
  zoomLock: zoomLock(),
  cardFoldWhip: cardFoldWhip(),
  paperVeilSettle: paperVeilSettle(),
  elementSettle: elementSettle(),
  pageFlipV2: pageFlipV2(),
  coupledPushLeft: coupledPushLeft(),
};

export type V2TransitionKind = keyof typeof presentations | 'none';

const hardCut = presentation((children, entering, t) => entering || t === 0 ? children : null);

export const renderV2Transition = (kind: V2TransitionKind) =>
  kind === 'none' ? hardCut : presentations[kind];
