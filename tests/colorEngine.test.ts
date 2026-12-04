import { describe, expect, it } from "vitest";
import {
  isLegalHex,
  scoreToChannel,
  scoresToPersonalColor,
} from "@/lib/color/colorEngine";

const CASES = [
  { label: "0/0/0", red: 0, green: 0, blue: 0 },
  { label: "100/0/0", red: 100, green: 0, blue: 0 },
  { label: "0/100/0", red: 0, green: 100, blue: 0 },
  { label: "0/0/100", red: 0, green: 0, blue: 100 },
  { label: "100/100/100", red: 100, green: 100, blue: 100 },
  { label: "50/50/50", red: 50, green: 50, blue: 50 },
  { label: "82/64/37", red: 82, green: 64, blue: 37 },
] as const;

describe("scoreToChannel", () => {
  it("maps boundary scores to 0 and 255", () => {
    expect(scoreToChannel(0)).toBe(0);
    expect(scoreToChannel(100)).toBe(255);
  });

  it("maps mid score with round(score * 255 / 100)", () => {
    expect(scoreToChannel(50)).toBe(Math.round((50 * 255) / 100));
    expect(scoreToChannel(82)).toBe(Math.round((82 * 255) / 100));
  });
});

describe("scoresToPersonalColor", () => {
  it.each(CASES)("maps $label with RGB = round(score * 255 / 100)", ({ red, green, blue }) => {
    const color = scoresToPersonalColor(red, green, blue);
    expect(color.rgb).toEqual({
      r: Math.round((red * 255) / 100),
      g: Math.round((green * 255) / 100),
      b: Math.round((blue * 255) / 100),
    });
    expect(isLegalHex(color.hex)).toBe(true);
    expect(color.hex).toBe(
      `#${[color.rgb.r, color.rgb.g, color.rgb.b]
        .map((channel) => channel.toString(16).toUpperCase().padStart(2, "0"))
        .join("")}`,
    );
    expect(Number.isFinite(color.oklch.l)).toBe(true);
    expect(Number.isFinite(color.oklch.c)).toBe(true);
    expect(Number.isFinite(color.oklch.h)).toBe(true);
  });

  it("keeps 100/0/0 as pure red #FF0000", () => {
    const color = scoresToPersonalColor(100, 0, 0);
    expect(color.hex).toBe("#FF0000");
    expect(color.rgb).toEqual({ r: 255, g: 0, b: 0 });
  });

  it("keeps 0/100/0 as pure green #00FF00", () => {
    const color = scoresToPersonalColor(0, 100, 0);
    expect(color.hex).toBe("#00FF00");
    expect(color.rgb).toEqual({ r: 0, g: 255, b: 0 });
  });

  it("keeps 0/0/100 as pure blue #0000FF", () => {
    const color = scoresToPersonalColor(0, 0, 100);
    expect(color.hex).toBe("#0000FF");
    expect(color.rgb).toEqual({ r: 0, g: 0, b: 255 });
  });

  it("maps 0/0/0 to #000000 and 100/100/100 to #FFFFFF", () => {
    expect(scoresToPersonalColor(0, 0, 0).hex).toBe("#000000");
    expect(scoresToPersonalColor(100, 100, 100).hex).toBe("#FFFFFF");
  });

  it("maps 80/40/90 to #CC66E6", () => {
    const color = scoresToPersonalColor(80, 40, 90);
    expect(color.rgb).toEqual({ r: 204, g: 102, b: 230 });
    expect(color.hex).toBe("#CC66E6");
  });

  it("does not collapse distinct score triples onto one hex", () => {
    const hexes = CASES.map(({ red, green, blue }) =>
      scoresToPersonalColor(red, green, blue).hex,
    );
    expect(new Set(hexes).size).toBe(CASES.length);
  });

  it("absorbs non-finite and out-of-range scores as zero channels", () => {
    const color = scoresToPersonalColor(Number.NaN, Number.POSITIVE_INFINITY, -40);
    expect(color.hex).toBe("#000000");
    expect(color.rgb).toEqual({ r: 0, g: 0, b: 0 });
  });
});
