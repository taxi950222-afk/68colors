import { oklchToHex, type PersonalColor } from "@/lib/color/colorEngine";

export type ResultTheme = {
  background: string;
  surface: string;
  text: string;
  muted: string;
  border: string;
  accent: string;
};

export function themeFromPersonalColor(color: PersonalColor): ResultTheme {
  const hue = color.oklch.h;
  const chroma = color.oklch.c;
  const paperChroma = Math.min(0.028, Math.max(0.012, chroma * 0.14));
  const background = oklchToHex(0.96, paperChroma, hue);
  let surface = oklchToHex(0.985, Math.min(0.02, paperChroma), hue);
  let text = oklchToHex(0.32, 0.028, hue);
  let muted = oklchToHex(0.5, 0.02, hue);
  const border = oklchToHex(0.88, 0.018, hue);
  const accent = color.hex;

  if (contrastRatio(text, background) < 7) {
    text = "#3A2E28";
  }
  if (contrastRatio(muted, background) < 4.5) {
    muted = "#6B5E56";
  }
  if (contrastRatio(text, surface) < 4.5) {
    surface = "#FFFBF7";
  }

  return { background, surface, text, muted, border, accent };
}

/** Color-name ink. Keeps the personal hue, and darkens only when the hex would vanish on paper. */
export function prominentInk(color: PersonalColor, background: string): string {
  if (contrastRatio(color.hex, background) >= 3) {
    return color.hex;
  }
  const darkened = oklchToHex(
    Math.min(0.42, color.oklch.l * 0.72),
    Math.max(0.06, color.oklch.c),
    color.oklch.h,
  );
  if (contrastRatio(darkened, background) >= 3) {
    return darkened;
  }
  return "#3A2E28";
}

export function contrastRatio(hexA: string, hexB: string): number {
  const a = relativeLuminance(hexA);
  const b = relativeLuminance(hexB);
  const lighter = Math.max(a, b);
  const darker = Math.min(a, b);
  return (lighter + 0.05) / (darker + 0.05);
}

function relativeLuminance(hex: string): number {
  const rgb = parseHex(hex);
  return (
    0.2126 * toLinear(rgb.r) + 0.7152 * toLinear(rgb.g) + 0.0722 * toLinear(rgb.b)
  );
}

function toLinear(channel: number): number {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function parseHex(hex: string): { r: number; g: number; b: number } {
  const value = hex.replace("#", "");
  return {
    r: Number.parseInt(value.slice(0, 2), 16) || 0,
    g: Number.parseInt(value.slice(2, 4), 16) || 0,
    b: Number.parseInt(value.slice(4, 6), 16) || 0,
  };
}
