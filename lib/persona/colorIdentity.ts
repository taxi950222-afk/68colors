import { FAMILY_LEXICON } from "@/lib/persona/lexicon";
import type {
  ColorFamily,
  ColorIdentity,
  LightnessTone,
  SaturationTone,
} from "@/lib/persona/types";

/**
 * Identify color symbolism from the user's final RGB only.
 * Never infer family from the highest personality dimension.
 */
export function identifyColorFromRgb(rgb: {
  r: number;
  g: number;
  b: number;
}): ColorIdentity {
  const { h, s, l } = rgbToHsl(rgb.r, rgb.g, rgb.b);
  const family = classifyFamily(h, s, l);
  const lexicon = FAMILY_LEXICON[family];
  const saturationTone = classifySaturation(s);
  const lightnessTone = classifyLightness(l);

  return {
    family,
    familyLabel: resolveFamilyLabel(family, l, s),
    hue: roundTo(h, 1),
    saturation: roundTo(s, 3),
    lightness: roundTo(l, 3),
    saturationTone,
    lightnessTone,
    coreKeywords: lexicon.core,
    extendedKeywords: lexicon.extended,
  };
}

export function classifyFamily(hue: number, saturation: number, lightness: number): ColorFamily {
  const h = wrapHue(hue);
  // #75766C-class pine soot: muted olive-grey still reads as 松烟绿, not 银灰.
  const mutedOlive =
    saturation < 0.22 && h >= 58 && h < 78 && lightness > 0.18 && lightness < 0.72;

  // Near black / near white only collapse when nearly achromatic.
  // Pale mint (#E6FFE6) and deep tinted hues keep their family.
  if ((lightness < 0.06 || lightness > 0.94) && saturation < 0.12) {
    return "neutral";
  }
  // Only true near-greys. Soft tinted hues (e.g. muted greens around s≈0.10–0.15)
  // must keep their hue family — otherwise exclusive names collapse to 银灰/霜色.
  if (saturation < 0.08 && !mutedOlive) {
    return "neutral";
  }

  // #FF8B9A-class sunset rose: bright wrapped hues stay pink, not red.
  const sunsetPink =
    saturation >= 0.35 && lightness >= 0.68 && (h >= 345 || h < 8);

  // Continuous hue bands with soft transitions (not dimension-based).
  if (sunsetPink) {
    return "pink";
  }
  if (h < 18 || h >= 345) {
    return "red";
  }
  if (h < 42) {
    return "orange";
  }
  // Chromatic chartreuse / olive stay yellow; muted olive-grey is green (松烟绿).
  if (h < 78) {
    if (mutedOlive) {
      return "green";
    }
    return "yellow";
  }
  if (h < 155) {
    return "green";
  }
  if (h < 185) {
    return "teal";
  }
  if (h < 250) {
    return "blue";
  }
  if (h < 295) {
    return "purple";
  }
  if (h < 345) {
    return "pink";
  }
  return "red";
}

export function classifySaturation(saturation: number): SaturationTone {
  if (saturation < 0.22) {
    return "muted";
  }
  if (saturation < 0.48) {
    return "soft";
  }
  return "vivid";
}

export function classifyLightness(lightness: number): LightnessTone {
  if (lightness < 0.32) {
    return "deep";
  }
  if (lightness < 0.62) {
    return "mid";
  }
  return "bright";
}

export function rgbToHsl(
  r: number,
  g: number,
  b: number,
): { h: number; s: number; l: number } {
  const rr = clampChannel(r) / 255;
  const gg = clampChannel(g) / 255;
  const bb = clampChannel(b) / 255;
  const max = Math.max(rr, gg, bb);
  const min = Math.min(rr, gg, bb);
  const l = (max + min) / 2;
  const delta = max - min;

  if (delta < 1e-8) {
    return { h: 0, s: 0, l };
  }

  const s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);
  let h = 0;
  if (max === rr) {
    h = ((gg - bb) / delta + (gg < bb ? 6 : 0)) * 60;
  } else if (max === gg) {
    h = ((bb - rr) / delta + 2) * 60;
  } else {
    h = ((rr - gg) / delta + 4) * 60;
  }

  return { h: wrapHue(h), s, l };
}

/** Broad family label only — exclusive poetic names live in exclusiveColorName.ts */
function resolveFamilyLabel(family: ColorFamily, lightness: number, saturation: number): string {
  if (family === "neutral") {
    if (lightness < 0.12) {
      return "墨色";
    }
    if (lightness > 0.9) {
      return "素白";
    }
    if (saturation < 0.08) {
      return "灰调";
    }
    return "雾色";
  }
  return FAMILY_LEXICON[family].colorName;
}

function clampChannel(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.min(255, Math.max(0, Math.round(value)));
}

function wrapHue(hue: number): number {
  const value = hue % 360;
  return value < 0 ? value + 360 : value;
}

function roundTo(value: number, digits: number): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}
