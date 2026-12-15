import React from 'react';
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { useSceneDuration } from '../utils/sceneDuration';
import { useSharedPaperBackdrop } from '../v2/SharedPaperContext';
import { EASE_CINEMATIC, SPRING_EDITORIAL, SPRING_SNAPPY, easeReveal } from '../utils/motion';

/**
 * v2.5 Unified Editorial Color System (Hard Rule 5: accentRed <= 12% visual area per frame)
 */
export const COLORS = {
  paperIvory: '#F4F0E8',
  paperWarm: '#EAE4D8',
  ink: '#1C1B1A',
  slate: '#4A4744',
  muted: '#8A837A',
  darkPaper: '#151413',
  accentRed: '#C82825',
  accentRedSoft: 'rgba(200, 40, 37, 0.10)',
  white: '#FFFFFF',
  hairline: 'rgba(28, 27, 26, 0.10)',
  hairlineLight: 'rgba(244, 240, 232, 0.14)',
} as const;

export const FONTS = {
  display: '"YouSheBiaoTiHei", "SourceHanSansCN", sans-serif',
  sans: '"SourceHanSansCN", -apple-system, BlinkMacSystemFont, sans-serif',
} as const;

/** Bottom safe margin reserved for Jianying subtitles (y = 940..1080px). */
export const SUBTITLE_SAFE_BOTTOM_PX = 140;

/* ============================================================================
 * 1. Editorial Paper Background (Clean texture + continuous subtle push)
 * ============================================================================ */
export const EditorialPaper: React.FC<{
  variant?: 'light' | 'bright' | 'warm' | 'dark';
  showGrid?: boolean;
  gridOpacity?: number;
  textureOpacity?: number;
  pushScaleEnd?: number;
  children?: React.ReactNode;
}> = ({
  variant = 'light',
  showGrid = true,
  gridOpacity = 0.055,
  textureOpacity,
  pushScaleEnd = 1.04,
  children,
}) => {
  const frame = useCurrentFrame();
  const durationInFrames = useSceneDuration();
  const sharedPaper = useSharedPaperBackdrop();

  if (sharedPaper && variant !== 'dark') {
    return <AbsoluteFill style={{ backgroundColor: 'transparent', overflow: 'hidden' }}>{children}</AbsoluteFill>;
  }

  const scale = interpolate(frame, [0, Math.max(1, durationInFrames)], [1.0, pushScaleEnd], {
    extrapolateRight: 'clamp',
  });

  const isDark = variant === 'dark';
  const baseBg =
    variant === 'dark'
      ? COLORS.darkPaper
      : variant === 'warm'
      ? COLORS.paperWarm
      : COLORS.paperIvory;

  const textureFile =
    variant === 'dark'
      ? 'assets/v2/paper_dark_2.jpg'
      : variant === 'bright'
      ? 'assets/v2/paper_light_3.jpg'
      : 'assets/v2/paper_light_1.jpg';

  const texOpacity = textureOpacity ?? (isDark ? 0.24 : 0.30);

  return (
    <AbsoluteFill style={{ backgroundColor: baseBg, overflow: 'hidden' }}>
      {/* Clean fine paper grain with gentle continuous camera push */}
      <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: '50% 50%' }}>
        <Img
          src={staticFile(textureFile)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: texOpacity,
            mixBlendMode: isDark ? 'screen' : 'multiply',
          }}
        />
      </AbsoluteFill>

      {/* Subtle architectural coordinate hairline grid */}
      {showGrid && (
        <AbsoluteFill
          style={{
            backgroundImage: isDark
              ? `linear-gradient(to right, rgba(244,240,232,${gridOpacity}) 1px, transparent 1px),
                 linear-gradient(to bottom, rgba(244,240,232,${gridOpacity}) 1px, transparent 1px)`
              : `linear-gradient(to right, rgba(28,27,26,${gridOpacity}) 1px, transparent 1px),
                 linear-gradient(to bottom, rgba(28,27,26,${gridOpacity}) 1px, transparent 1px)`,
            backgroundSize: '96px 96px',
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Subtle warm editorial vignette for depth */}
      <AbsoluteFill
        style={{
          background: isDark
            ? 'radial-gradient(ellipse at 50% 45%, rgba(255,255,255,0.03) 0%, rgba(0,0,0,0.42) 100%)'
            : 'radial-gradient(ellipse at 50% 45%, rgba(255,255,255,0.18) 0%, rgba(28,27,26,0.04) 100%)',
          pointerEvents: 'none',
        }}
      />

      {children}
    </AbsoluteFill>
  );
};

/* ============================================================================
 * 2. Hero Outline Display Title (YouSheBiaoTiHei + SVG paintOrder="stroke")
 *    v2.6 ZERO-JITTER engine: finite asymmetric bezier ease-out + integer-px
 *    clip reveal (NO sub-pixel SVG scale jitter, locks to exact 0px on settle!)
 * ============================================================================ */
export const HeroOutlineTitle: React.FC<{
  text: string;
  fontSize?: number;
  fill?: string;
  strokeColor?: string;
  strokeWidth?: number;
  shadowOffsetX?: number;
  shadowOffsetY?: number;
  shadowColor?: string;
  letterSpacing?: number;
  delay?: number;
  width?: number;
  align?: 'center' | 'left' | 'right';
  style?: React.CSSProperties;
}> = ({
  text,
  fontSize = 104,
  fill = COLORS.white,
  strokeColor = COLORS.ink,
  strokeWidth = 10,
  shadowOffsetX = 6,
  shadowOffsetY = 8,
  shadowColor = COLORS.ink,
  letterSpacing = 6,
  delay = 0,
  width,
  align = 'center',
  style,
}) => {
  const frame = useCurrentFrame();

  // Finite 14-frame asymmetric ease-out — locks to exact 1.0 (0px offset) with ZERO tail jitter!
  const prog = easeReveal(frame, delay, 14, EASE_CINEMATIC);
  const y = Math.round(interpolate(prog, [0, 1], [38, 0]));
  const opacity = interpolate(frame, [delay, delay + 6], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const svgWidth = width ?? Math.max(520, text.length * (fontSize + letterSpacing) + 120);
  const svgHeight = Math.round(fontSize * 1.48);
  const textAnchor = align === 'center' ? 'middle' : align === 'left' ? 'start' : 'end';
  const textX =
    align === 'center' ? svgWidth / 2 : align === 'left' ? 24 : svgWidth - 24;
  const textY = Math.round(fontSize * 1.08);

  return (
    <div
      style={{
        display: 'inline-block',
        opacity,
        transform: y === 0 ? 'none' : `translate3d(0, ${y}px, 0)`,
        willChange: 'transform',
        lineHeight: 1,
        ...style,
      }}
    >
      <svg
        width={svgWidth}
        height={svgHeight}
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        style={{ overflow: 'visible', display: 'block', shapeRendering: 'geometricPrecision' }}
      >
        <text
          x={textX + shadowOffsetX}
          y={textY + shadowOffsetY}
          textAnchor={textAnchor}
          fill={shadowColor}
          stroke={shadowColor}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
          paintOrder="stroke fill"
          textRendering="geometricPrecision"
          style={{
            fontFamily: FONTS.display,
            fontSize,
            letterSpacing,
          }}
        >
          {text}
        </text>
        <text
          x={textX}
          y={textY}
          textAnchor={textAnchor}
          fill={fill}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
          paintOrder="stroke fill"
          textRendering="geometricPrecision"
          style={{
            fontFamily: FONTS.display,
            fontSize,
            letterSpacing,
          }}
        >
          {text}
        </text>
      </svg>
    </div>
  );
};

/* ============================================================================
 * 3. Editorial Heading (SourceHanSansCN Heavy 900 + optional red accent bar)
 *    v2.6 ZERO-JITTER: integer-px masked rise locking cleanly to transform: none
 * ============================================================================ */
export const EditorialHeading: React.FC<{
  children: React.ReactNode;
  size?: number;
  color?: string;
  delay?: number;
  accentBar?: 'left' | 'underline' | 'none';
  align?: 'left' | 'center' | 'right';
  style?: React.CSSProperties;
}> = ({
  children,
  size = 64,
  color = COLORS.ink,
  delay = 0,
  accentBar = 'none',
  align = 'left',
  style,
}) => {
  const frame = useCurrentFrame();
  const reveal = easeReveal(frame, delay, 14, EASE_CINEMATIC);
  const lineGrow = easeReveal(frame, delay + 4, 14, EASE_CINEMATIC);

  const y = Math.round(interpolate(reveal, [0, 1], [34, 0]));

  return (
    <div
      style={{
        position: 'relative',
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems:
          align === 'center' ? 'center' : align === 'right' ? 'flex-end' : 'flex-start',
        ...style,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: accentBar === 'left' ? 18 : 0 }}>
        {accentBar === 'left' && (
          <div
            style={{
              width: 5,
              height: Math.round(size * 0.88 * lineGrow),
              background: `linear-gradient(180deg, ${COLORS.accentRed} 0%, #E04844 100%)`,
              borderRadius: 3,
              boxShadow: '0 0 12px rgba(200, 40, 37, 0.28)',
              flexShrink: 0,
            }}
          />
        )}
        <div style={{ overflow: 'hidden', paddingBottom: 6 }}>
          <div
            style={{
              fontFamily: FONTS.sans,
              fontWeight: 900,
              fontSize: size,
              color,
              letterSpacing: '0.06em',
              lineHeight: 1.15,
              transform: y === 0 ? 'none' : `translate3d(0, ${y}px, 0)`,
              willChange: 'transform',
              opacity: reveal,
              textAlign: align,
            }}
          >
            {children}
          </div>
        </div>
      </div>

      {accentBar === 'underline' && (
        <div
          style={{
            marginTop: 10,
            height: 3.5,
            width: `${Math.round(lineGrow * 100)}%`,
            background: `linear-gradient(90deg, ${COLORS.accentRed} 0%, rgba(200,40,37,0.35) 100%)`,
            borderRadius: 2,
          }}
        />
      )}
    </div>
  );
};

/* ============================================================================
 * 4. Apple Liquid Glass Components (v2.5 Upgrade)
 *    - Multi-layer frosted glass (backdrop-filter: blur + saturate)
 *    - 135deg silky gradient surface + 1px specular top rim + refractive edge
 *    - Animated diagonal specular sheen (smooth 25fps sweep, zero jitter)
 * ============================================================================ */
export type LiquidGlassTheme = 'light' | 'dark' | 'crimson' | 'warm';

const getLiquidGlassSurface = (theme: LiquidGlassTheme) => {
  if (theme === 'dark') {
    return {
      background:
        'linear-gradient(135deg, rgba(32, 31, 30, 0.80) 0%, rgba(22, 21, 20, 0.72) 52%, rgba(38, 35, 33, 0.78) 100%)',
      border: '1px solid rgba(255, 255, 255, 0.16)',
      boxShadow:
        'inset 0 1px 0 rgba(255, 255, 255, 0.32), inset 0 -1px 0 rgba(0, 0, 0, 0.35), 0 20px 44px rgba(18, 17, 16, 0.28), 0 4px 12px rgba(18, 17, 16, 0.14)',
      color: COLORS.paperIvory,
      sheenColor: 'rgba(255, 255, 255, 0.22)',
      dotColor: COLORS.accentRed,
    };
  }
  if (theme === 'crimson') {
    return {
      background:
        'linear-gradient(135deg, rgba(206, 46, 42, 0.86) 0%, rgba(178, 30, 28, 0.78) 55%, rgba(218, 62, 56, 0.84) 100%)',
      border: '1px solid rgba(255, 224, 220, 0.42)',
      boxShadow:
        'inset 0 1px 0 rgba(255, 255, 255, 0.58), inset 0 -1px 0 rgba(120, 14, 12, 0.32), 0 16px 36px rgba(200, 40, 37, 0.26), 0 4px 12px rgba(28, 27, 26, 0.12)',
      color: COLORS.white,
      sheenColor: 'rgba(255, 255, 255, 0.34)',
      dotColor: COLORS.white,
    };
  }
  if (theme === 'warm') {
    return {
      background:
        'linear-gradient(135deg, rgba(252, 249, 243, 0.78) 0%, rgba(242, 236, 225, 0.62) 55%, rgba(255, 253, 249, 0.74) 100%)',
      border: '1px solid rgba(255, 255, 255, 0.76)',
      boxShadow:
        'inset 0 1.5px 0 rgba(255, 255, 255, 0.92), inset 0 -1px 0 rgba(28, 27, 26, 0.08), 0 18px 42px rgba(28, 27, 26, 0.11), 0 4px 12px rgba(28, 27, 26, 0.06)',
      color: COLORS.ink,
      sheenColor: 'rgba(255, 255, 255, 0.68)',
      dotColor: COLORS.accentRed,
    };
  }
  // default 'light'
  return {
    background:
      'linear-gradient(135deg, rgba(255, 255, 255, 0.74) 0%, rgba(248, 245, 239, 0.56) 52%, rgba(255, 255, 255, 0.68) 100%)',
    border: '1px solid rgba(255, 255, 255, 0.82)',
    boxShadow:
      'inset 0 1.5px 0 rgba(255, 255, 255, 0.95), inset 0 -1px 0 rgba(28, 27, 26, 0.07), 0 18px 42px rgba(28, 27, 26, 0.12), 0 3px 10px rgba(28, 27, 26, 0.06)',
    color: COLORS.ink,
    sheenColor: 'rgba(255, 255, 255, 0.72)',
    dotColor: COLORS.accentRed,
  };
};

/** Diagonal animated specular sheen overlay (continuous 25fps sweep) */
const LiquidSheenOverlay: React.FC<{
  delay?: number;
  color?: string;
  periodFrames?: number;
}> = ({ delay = 0, color = 'rgba(255,255,255,0.55)', periodFrames = 90 }) => {
  const frame = useCurrentFrame();
  const local = Math.max(0, frame - delay);
  const cycle = (local % periodFrames) / periodFrames;
  // Sweep cleanly during first 45% of cycle, rest quietly
  const sweepX = interpolate(cycle, [0, 0.45, 1], [-140, 220, 220], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_CINEMATIC,
  });
  const sheenOpacity = interpolate(cycle, [0, 0.12, 0.35, 0.45, 1], [0, 0.9, 0.75, 0, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        borderRadius: 'inherit',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: '-40%',
          bottom: '-40%',
          width: '48%',
          left: `${sweepX}%`,
          transform: 'skewX(-24deg)',
          background: `linear-gradient(90deg, transparent 0%, ${color} 50%, transparent 100%)`,
          opacity: sheenOpacity,
        }}
      />
    </div>
  );
};

export const LiquidGlassPill: React.FC<{
  text: string;
  subText?: string;
  theme?: LiquidGlassTheme;
  size?: number;
  delay?: number;
  showDot?: boolean;
  pulseDot?: boolean;
  style?: React.CSSProperties;
}> = ({
  text,
  subText,
  theme = 'light',
  size = 30,
  delay = 0,
  showDot = true,
  pulseDot = true,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const prog = easeReveal(frame, delay, 12, EASE_CINEMATIC);
  const y = Math.round(interpolate(prog, [0, 1], [18, 0]));
  const opacity = interpolate(frame, [delay, delay + 6], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const surface = getLiquidGlassSurface(theme);
  const dotPulse = pulseDot ? 0.72 + Math.sin((frame - delay) * 0.18) * 0.28 : 1;
  const dotSize = Math.max(8, Math.round(size * 0.27));

  return (
    <div
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        gap: Math.max(10, Math.round(size * 0.34)),
        background: surface.background,
        backdropFilter: 'blur(22px) saturate(180%)',
        WebkitBackdropFilter: 'blur(22px) saturate(180%)',
        color: surface.color,
        border: surface.border,
        boxShadow: surface.boxShadow,
        padding: `${Math.round(size * 0.34)}px ${Math.round(size * 0.84)}px`,
        borderRadius: 999,
        fontFamily: FONTS.sans,
        fontWeight: 700,
        fontSize: size,
        letterSpacing: '0.08em',
        opacity,
        transform: y === 0 ? 'none' : `translate3d(0, ${y}px, 0)`,
        willChange: 'transform',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        ...style,
      }}
    >
      {/* Top specular highlight rim */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: '10%',
          right: '10%',
          height: 1,
          background:
            'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.92) 50%, transparent 100%)',
          pointerEvents: 'none',
        }}
      />

      <LiquidSheenOverlay delay={delay + 8} color={surface.sheenColor} periodFrames={85} />

      {showDot && (
        <span
          style={{
            position: 'relative',
            width: dotSize,
            height: dotSize,
            borderRadius: '50%',
            backgroundColor: surface.dotColor,
            boxShadow:
              surface.dotColor === COLORS.accentRed
                ? `0 0 ${Math.round(dotSize * 1.4)}px rgba(200, 40, 37, ${0.75 * dotPulse})`
                : `0 0 ${Math.round(dotSize * 1.2)}px rgba(255, 255, 255, ${0.7 * dotPulse})`,
            opacity: dotPulse,
            display: 'inline-block',
            flexShrink: 0,
          }}
        />
      )}

      <span style={{ position: 'relative', zIndex: 1 }}>{text}</span>

      {subText && (
        <span
          style={{
            position: 'relative',
            zIndex: 1,
            fontSize: Math.max(12, Math.round(size * 0.42)),
            fontWeight: 500,
            letterSpacing: '0.16em',
            opacity: theme === 'dark' || theme === 'crimson' ? 0.62 : 0.52,
            borderLeft:
              theme === 'dark' || theme === 'crimson'
                ? '1px solid rgba(255,255,255,0.22)'
                : '1px solid rgba(28,27,26,0.16)',
            paddingLeft: Math.max(10, Math.round(size * 0.3)),
            textTransform: 'uppercase',
          }}
        >
          {subText}
        </span>
      )}
    </div>
  );
};

export const LiquidGlassCard: React.FC<{
  width?: number | string;
  height?: number | string;
  theme?: LiquidGlassTheme;
  radius?: number;
  padding?: number | string;
  delay?: number;
  sheenPeriod?: number;
  accentRim?: boolean;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({
  width,
  height,
  theme = 'light',
  radius = 22,
  padding = 24,
  delay = 0,
  sheenPeriod = 110,
  accentRim = false,
  children,
  style,
}) => {
  const surface = getLiquidGlassSurface(theme);

  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        borderRadius: radius,
        padding,
        background: surface.background,
        backdropFilter: 'blur(24px) saturate(185%)',
        WebkitBackdropFilter: 'blur(24px) saturate(185%)',
        border: accentRim ? '1px solid rgba(200, 40, 37, 0.52)' : surface.border,
        boxShadow: accentRim
          ? `${surface.boxShadow}, 0 0 28px rgba(200, 40, 37, 0.14)`
          : surface.boxShadow,
        color: surface.color,
        overflow: 'hidden',
        boxSizing: 'border-box',
        ...style,
      }}
    >
      {/* Top 1px liquid specular catchlight */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: '6%',
          right: '6%',
          height: 1.5,
          background:
            theme === 'dark'
              ? 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.45) 50%, transparent 100%)'
              : 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.96) 50%, transparent 100%)',
          pointerEvents: 'none',
          zIndex: 3,
        }}
      />

      {/* Subtle corner refractive halo */}
      <div
        style={{
          position: 'absolute',
          top: -60,
          left: -40,
          width: 220,
          height: 160,
          borderRadius: '50%',
          background:
            theme === 'dark'
              ? 'radial-gradient(circle, rgba(255,255,255,0.08) 0%, transparent 70%)'
              : 'radial-gradient(circle, rgba(255,255,255,0.65) 0%, transparent 70%)',
          pointerEvents: 'none',
          zIndex: 1,
        }}
      />

      <LiquidSheenOverlay delay={delay + 12} color={surface.sheenColor} periodFrames={sheenPeriod} />

      <div style={{ position: 'relative', zIndex: 2, width: '100%', height: '100%' }}>
        {children}
      </div>
    </div>
  );
};

/* Backward-compatible EditorialPill now delegates to LiquidGlassPill */
export const EditorialPill: React.FC<{
  text: string;
  variant?: 'dark' | 'ivory' | 'redAccent';
  size?: number;
  delay?: number;
  showDot?: boolean;
  style?: React.CSSProperties;
}> = ({ text, variant = 'dark', size = 30, delay = 0, showDot = true, style }) => {
  const theme: LiquidGlassTheme =
    variant === 'dark' ? 'dark' : variant === 'redAccent' ? 'crimson' : 'warm';
  return (
    <LiquidGlassPill
      text={text}
      theme={theme}
      size={size}
      delay={delay}
      showDot={showDot}
      style={style}
    />
  );
};

/* ============================================================================
 * 5. Magazine Meta Caption & Airy De-templated Top Chrome
 * ============================================================================ */
export const MetaCaption: React.FC<{
  text: string;
  dark?: boolean;
  delay?: number;
  style?: React.CSSProperties;
}> = ({ text, dark = false, delay = 0, style }) => {
  const frame = useCurrentFrame();
  const opacity = easeReveal(frame, delay, 12);
  return (
    <div
      style={{
        fontFamily: FONTS.sans,
        fontWeight: 500,
        fontSize: 15,
        letterSpacing: '0.24em',
        textTransform: 'uppercase',
        color: dark ? 'rgba(244, 240, 232, 0.54)' : 'rgba(74, 71, 68, 0.62)',
        opacity,
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {text}
    </div>
  );
};

/**
 * v2.5 De-templated EditorialTopBar:
 * Removes stiff full-width horizontal border; uses airy floating editorial folio marks.
 */
export const EditorialTopBar: React.FC<{
  indexLabel: string;
  sectionTitle: string;
  dark?: boolean;
}> = ({ indexLabel, sectionTitle, dark = false }) => {
  const frame = useCurrentFrame();
  const opacity = easeReveal(frame, 0, 14);

  return (
    <div
      style={{
        position: 'absolute',
        top: 34,
        left: 64,
        right: 64,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        opacity: opacity * 0.78,
        pointerEvents: 'none',
        zIndex: 40,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span
          style={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            backgroundColor: COLORS.accentRed,
            boxShadow: '0 0 8px rgba(200, 40, 37, 0.45)',
            display: 'inline-block',
          }}
        />
        <span
          style={{
            fontFamily: FONTS.sans,
            fontWeight: 700,
            fontSize: 14,
            letterSpacing: '0.2em',
            color: dark ? 'rgba(244,240,232,0.72)' : 'rgba(28,27,26,0.68)',
          }}
        >
          {indexLabel}
        </span>
        <span
          style={{
            width: 20,
            height: 1,
            backgroundColor: dark ? 'rgba(244,240,232,0.22)' : 'rgba(28,27,26,0.18)',
          }}
        />
        <MetaCaption text="GAOTIE LANDMARK ERA" dark={dark} />
      </div>
      <MetaCaption text={sectionTitle} dark={dark} />
    </div>
  );
};

/* ============================================================================
 * 6. Edge-Anchored Asset Container (Hard Rule 4: flush to cut edge)
 * ============================================================================ */
export type AnchorEdge = 'bottom' | 'bottom-left' | 'bottom-right' | 'left' | 'right';

export const EdgeAnchoredAsset: React.FC<{
  edge: AnchorEdge;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ edge, children, style }) => {
  const basePos: React.CSSProperties = {
    position: 'absolute',
  };

  if (edge === 'bottom') {
    basePos.bottom = 0;
    basePos.left = 0;
    basePos.right = 0;
  } else if (edge === 'bottom-left') {
    basePos.bottom = 0;
    basePos.left = 0;
  } else if (edge === 'bottom-right') {
    basePos.bottom = 0;
    basePos.right = 0;
  } else if (edge === 'left') {
    basePos.left = 0;
  } else if (edge === 'right') {
    basePos.right = 0;
  }

  return <div style={{ ...basePos, ...style }}>{children}</div>;
};

/* ============================================================================
 * 7. Apple Liquid Glass Floating Window (replaces flat MacFrame)
 * ============================================================================ */
export const MacFrame: React.FC<{
  width: number;
  height: number;
  title?: string;
  theme?: LiquidGlassTheme;
  delay?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ width, height, title, theme = 'light', delay = 0, children, style }) => {
  const headerH = 42;
  const isDark = theme === 'dark';

  return (
    <LiquidGlassCard
      width={width}
      height={height}
      theme={theme}
      radius={22}
      padding={0}
      delay={delay}
      style={style}
    >
      <div style={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%' }}>
        <div
          style={{
            height: headerH,
            background: isDark
              ? 'linear-gradient(180deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 100%)'
              : 'linear-gradient(180deg, rgba(255,255,255,0.68) 0%, rgba(255,255,255,0.28) 100%)',
            borderBottom: isDark
              ? '1px solid rgba(255,255,255,0.10)'
              : '1px solid rgba(28, 27, 26, 0.07)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 18px',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                backgroundColor: COLORS.accentRed,
                boxShadow: '0 0 8px rgba(200,40,37,0.45)',
              }}
            />
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                backgroundColor: isDark ? 'rgba(255,255,255,0.22)' : 'rgba(28,27,26,0.16)',
              }}
            />
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                backgroundColor: isDark ? 'rgba(255,255,255,0.14)' : 'rgba(28,27,26,0.10)',
              }}
            />
          </div>
          {title && (
            <span
              style={{
                fontFamily: FONTS.sans,
                fontWeight: 600,
                fontSize: 13,
                color: isDark ? 'rgba(244,240,232,0.72)' : 'rgba(74,71,68,0.78)',
                letterSpacing: '0.14em',
              }}
            >
              {title}
            </span>
          )}
          <div style={{ width: 42 }} />
        </div>
        <div style={{ position: 'relative', flex: 1, overflow: 'hidden' }}>{children}</div>
      </div>
    </LiquidGlassCard>
  );
};
