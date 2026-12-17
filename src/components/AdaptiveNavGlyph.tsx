import { findVar } from '@decky/ui';

type AdaptiveNavGlyphProps = {
  button: number;
  bAllowKeyboard?: boolean;
  bKnockout?: boolean;
  className?: string;
};

const HomeButtonGlyph = findVar((v) => {
  if (typeof v !== 'function') return false;

  const src = v.toString();

  return ['.HomeMenu', 'button:', 'className:', '.className'].every((str) => src.includes(str));
});

const getGlyph = (): React.ComponentType<AdaptiveNavGlyphProps> => {
  // The home button renderer is an internal Steam component and may use hooks.
  if (typeof HomeButtonGlyph === 'function') {
    try {
      const glyph = HomeButtonGlyph({})?.type;
      if (glyph) return glyph;
    } catch (error) {
      console.warn('[SteamGridDB] Controller glyph unavailable', error);
    }
  }
  return () => null;
};

export default getGlyph();
