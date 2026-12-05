/**
 * Personality color (product truth):
 *   R = round(redScore * 2.55), G/B likewise → HEX
 *
 * Visual layer (`oklch` / `oklchString`): derived from that same RGB for
 * theme and color-name only. Do not treat OKLCH as the scoring mapping.
 */

export type PersonalColor = {
  hex: string;
  rgb: { r: number; g: number; b: number };
  /** Display/theme derivation from the personality RGB — not the score mapping. */
  oklch: { l: number; c: number; h: number };
  oklchString: string;
};

const HEX_PATTERN = /^#[0-9A-F]{6}$/;

export function clampScore(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.min(100, Math.max(0, value));
}

export function scoreToChannel(score: number): number {
  // Equivalent to round(score * 2.55); use 255/100 to avoid float error at 50 → 127.5.
  return Math.round((clampScore(score) * 255) / 100);
}

export function scoresToPersonalColor(
  redScore: number,
  greenScore: number,
  blueScore: number,
): PersonalColor {
  const rgb = {
    r: scoreToChannel(redScore),
    g: scoreToChannel(greenScore),
    b: scoreToChannel(blueScore),
  };
  const hex = `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`;
  const oklch = srgbToOklch(rgb.r / 255, rgb.g / 255, rgb.b / 255);
  const result: PersonalColor = {
    hex,
    rgb,
    oklch: {
      l: roundTo(oklch.l, 4),
      c: roundTo(oklch.c, 4),
      h: roundTo(oklch.h, 2),
    },
    oklchString: `oklch(${roundTo(oklch.l, 4)} ${roundTo(oklch.c, 4)} ${roundTo(oklch.h, 2)})`,
  };
  assertLegalColor(result);
  return result;
}

export function isLegalHex(hex: string): boolean {
  return HEX_PATTERN.test(hex);
}

export function oklchToHex(l: number, c: number, h: number): string {
  const mapped = mapOklchToSrgb(l, c, h);
  const hex = `#${toHex(toChannel(mapped.r))}${toHex(toChannel(mapped.g))}${toHex(toChannel(mapped.b))}`;
  if (!isLegalHex(hex)) {
    return "#111113";
  }
  return hex;
}

/** Relative luminance 0–1 for contrast / label color decisions. */
export function relativeLuminanceFromRgb(rgb: {
  r: number;
  g: number;
  b: number;
}): number {
  return (
    0.2126 * toLinear(rgb.r / 255) +
    0.7152 * toLinear(rgb.g / 255) +
    0.0722 * toLinear(rgb.b / 255)
  );
}

function srgbToOklch(
  r: number,
  g: number,
  b: number,
): { l: number; c: number; h: number } {
  const lr = toLinear(r);
  const lg = toLinear(g);
  const lb = toLinear(b);
  const l =
    0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb;
  const m =
    0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb;
  const s =
    0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb;
  const l_ = Math.cbrt(l);
  const m_ = Math.cbrt(m);
  const s_ = Math.cbrt(s);
  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
  const a = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
  const bOk = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;
  const C = Math.hypot(a, bOk);
  const H =
    C < 1e-8 ? 0 : normalizeHue((Math.atan2(bOk, a) * 180) / Math.PI);
  return {
    l: clamp(L, 0, 1),
    c: Math.max(0, C),
    h: H,
  };
}

function mapOklchToSrgb(
  l: number,
  c: number,
  h: number,
): { r: number; g: number; b: number; l: number; c: number; h: number } {
  let low = 0;
  let high = Math.max(0, c);
  let bestC = 0;
  let best = { r: 0, g: 0, b: 0 };

  for (let i = 0; i < 18; i += 1) {
    const mid = (low + high) / 2;
    const linear = oklchToLinearSrgb(l, mid, h);
    if (inUnitGamut(linear)) {
      bestC = mid;
      best = linear;
      low = mid;
    } else {
      high = mid;
    }
  }

  if (!inUnitGamut(best)) {
    const fallback = oklchToLinearSrgb(l, 0, h);
    best = {
      r: clamp(fallback.r, 0, 1),
      g: clamp(fallback.g, 0, 1),
      b: clamp(fallback.b, 0, 1),
    };
    bestC = 0;
  }

  return {
    r: linearToSrgb(best.r),
    g: linearToSrgb(best.g),
    b: linearToSrgb(best.b),
    l,
    c: bestC,
    h,
  };
}

function oklchToLinearSrgb(
  l: number,
  c: number,
  h: number,
): { r: number; g: number; b: number } {
  const hue = (h * Math.PI) / 180;
  const a = c * Math.cos(hue);
  const b = c * Math.sin(hue);
  const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = l - 0.0894841775 * a - 1.291485548 * b;
  const l3 = l_ * l_ * l_;
  const m3 = m_ * m_ * m_;
  const s3 = s_ * s_ * s_;
  return {
    r: 4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3,
    g: -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3,
    b: -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3,
  };
}

function linearToSrgb(channel: number): number {
  const abs = Math.abs(channel);
  const encoded =
    abs <= 0.0031308 ? 12.92 * abs : 1.055 * abs ** (1 / 2.4) - 0.055;
  return clamp(Math.sign(channel) * encoded, 0, 1);
}

function toLinear(channel: number): number {
  const value = channel;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function inUnitGamut(rgb: { r: number; g: number; b: number }): boolean {
  return (
    Number.isFinite(rgb.r) &&
    Number.isFinite(rgb.g) &&
    Number.isFinite(rgb.b) &&
    rgb.r >= -1e-6 &&
    rgb.r <= 1 + 1e-6 &&
    rgb.g >= -1e-6 &&
    rgb.g <= 1 + 1e-6 &&
    rgb.b >= -1e-6 &&
    rgb.b <= 1 + 1e-6
  );
}

function toChannel(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.min(255, Math.max(0, Math.round(value * 255)));
}

function toHex(channel: number): string {
  return channel.toString(16).toUpperCase().padStart(2, "0");
}

function assertLegalColor(color: PersonalColor): void {
  if (!isLegalHex(color.hex)) {
    throw new Error(`Illegal HEX: ${color.hex}`);
  }
  const channels = [color.rgb.r, color.rgb.g, color.rgb.b, color.oklch.l, color.oklch.c, color.oklch.h];
  for (const channel of channels) {
    if (!Number.isFinite(channel)) {
      throw new Error("Color channel is not finite.");
    }
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function normalizeHue(degrees: number): number {
  const hue = degrees % 360;
  return hue < 0 ? hue + 360 : hue;
}

function roundTo(value: number, digits: number): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}
