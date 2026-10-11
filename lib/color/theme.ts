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
  const background = oklchToHex(0.1, Math.min(0.04, chroma * 0.22), hue);
  let surface = oklchToHex(0.16, Math.min(0.05, chroma * 0.28), hue);
  let text = oklchToHex(0.94, 0.012, hue);
  let muted = oklchToHex(0.7, 0.02, hue);
  const border = oklchToHex(0.28, 0.025, hue);
  const accent = color.hex;

  if (contrastRatio(text, background) < 7) {
    text = "#F4F4F5";
  }
  if (contrastRatio(muted, background) < 4.5) {
    muted = "#A1A1AA";
  }
  if (contrastRatio(text, surface) < 4.5) {
    surface = oklchToHex(0.14, Math.min(0.04, chroma * 0.2), hue);
  }

  return { background, surface, text, muted, border, accent };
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
