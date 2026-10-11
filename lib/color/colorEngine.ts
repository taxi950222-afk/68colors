export type PersonalColor = {
  hex: string;
  rgb: { r: number; g: number; b: number };
  oklch: { l: number; c: number; h: number };
  oklchString: string;
};

const RED_HUE = 25;
const GREEN_HUE = 145;
const BLUE_HUE = 255;
const ZERO_HUE = 280;
const WEIGHT_EPSILON = 1e-6;
const MAG_EPSILON = 1e-6;
const HEX_PATTERN = /^#[0-9A-F]{6}$/;

export function clampScore(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.min(100, Math.max(0, value));
}

export function scoresToPersonalColor(
  redScore: number,
  greenScore: number,
  blueScore: number,
): PersonalColor {
  const red = clampScore(redScore) / 100;
  const green = clampScore(greenScore) / 100;
  const blue = clampScore(blueScore) / 100;
  const oklch = scoresToOklch(red, green, blue);
  const mapped = mapOklchToSrgb(oklch.l, oklch.c, oklch.h);
  const rgb = {
    r: toChannel(mapped.r),
    g: toChannel(mapped.g),
    b: toChannel(mapped.b),
  };
  const hex = `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`;
  const result: PersonalColor = {
    hex,
    rgb,
    oklch: {
      l: roundTo(mapped.l, 4),
      c: roundTo(mapped.c, 4),
      h: roundTo(mapped.h, 2),
    },
    oklchString: `oklch(${roundTo(mapped.l, 4)} ${roundTo(mapped.c, 4)} ${roundTo(mapped.h, 2)})`,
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

function scoresToOklch(
  red: number,
  green: number,
  blue: number,
): { l: number; c: number; h: number } {
  const sum = red + green + blue;
  if (sum < WEIGHT_EPSILON) {
    return { l: 0.32, c: 0.035, h: ZERO_HUE };
  }

  const x =
    red * Math.cos(degToRad(RED_HUE)) +
    green * Math.cos(degToRad(GREEN_HUE)) +
    blue * Math.cos(degToRad(BLUE_HUE));
  const y =
    red * Math.sin(degToRad(RED_HUE)) +
    green * Math.sin(degToRad(GREEN_HUE)) +
    blue * Math.sin(degToRad(BLUE_HUE));
  const magnitude = Math.hypot(x, y);
  const mean = sum / 3;
  const spread = Math.max(red, green, blue) - Math.min(red, green, blue);
  const lightness = clamp(0.32 + 0.38 * mean - 0.06 * spread, 0.28, 0.72);
  const chroma = clamp(0.04 + 0.14 * (magnitude / sum) + 0.04 * mean, 0.02, 0.22);
  const hue =
    magnitude < MAG_EPSILON ? ZERO_HUE : normalizeHue(radToDeg(Math.atan2(y, x)));

  return {
    l: Number.isFinite(lightness) ? lightness : 0.32,
    c: Number.isFinite(chroma) ? chroma : 0.02,
    h: Number.isFinite(hue) ? hue : ZERO_HUE,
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
  const hue = degToRad(h);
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

function degToRad(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

function radToDeg(radians: number): number {
  return (radians * 180) / Math.PI;
}

function normalizeHue(degrees: number): number {
  const hue = degrees % 360;
  return hue < 0 ? hue + 360 : hue;
}

function roundTo(value: number, digits: number): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}
