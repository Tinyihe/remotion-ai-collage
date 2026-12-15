import { useEffect, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';

interface FontSpec {
  family: string;
  src: string;
  weight: string;
  style?: string;
}

const FONT_SPECS: FontSpec[] = [
  {
    family: 'YouSheBiaoTiHei',
    src: 'fonts/YouSheBiaoTiHei.ttf',
    weight: '400',
  },
  {
    family: 'SourceHanSansCN',
    src: 'fonts/SourceHanSansCN-Normal.otf',
    weight: '400',
  },
  {
    family: 'SourceHanSansCN',
    src: 'fonts/SourceHanSansCN-Medium.otf',
    weight: '500',
  },
  {
    family: 'SourceHanSansCN',
    src: 'fonts/SourceHanSansCN-Bold.otf',
    weight: '700',
  },
  {
    family: 'SourceHanSansCN',
    src: 'fonts/SourceHanSansCN-Heavy.otf',
    weight: '900',
  },
];

let fontsLoadedPromise: Promise<void> | null = null;

function loadAllFontsOnce(): Promise<void> {
  if (fontsLoadedPromise) {
    return fontsLoadedPromise;
  }
  fontsLoadedPromise = Promise.all(
    FONT_SPECS.map(async (spec) => {
      const url = staticFile(spec.src);
      const face = new FontFace(spec.family, `url(${url})`, {
        weight: spec.weight,
        style: spec.style ?? 'normal',
      });
      const loaded = await face.load();
      document.fonts.add(loaded);
    })
  )
    .then(() => document.fonts.ready)
    .then(() => undefined);
  return fontsLoadedPromise;
}

/**
 * Blocks Remotion frame rendering until YouSheBiaoTiHei & all 4 SourceHanSansCN
 * weights are 100% loaded in document.fonts, preventing first-frame fallback flash.
 */
export const useLoadFonts = (): boolean => {
  const [loaded, setLoaded] = useState(false);
  const [handle] = useState(() => delayRender('Loading v2 editorial fonts'));

  useEffect(() => {
    let cancelled = false;
    loadAllFontsOnce()
      .then(() => {
        if (!cancelled) {
          setLoaded(true);
          continueRender(handle);
        }
      })
      .catch((err) => {
        console.error('Failed to load editorial fonts:', err);
        if (!cancelled) {
          setLoaded(true);
          continueRender(handle);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [handle]);

  return loaded;
};
