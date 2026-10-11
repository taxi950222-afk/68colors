import { describe, expect, it } from "vitest";
import {
  isLegalHex,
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

function expectLegalColor(red: number, green: number, blue: number) {
  const color = scoresToPersonalColor(red, green, blue);
  expect(isLegalHex(color.hex)).toBe(true);
  expect(Number.isFinite(color.rgb.r)).toBe(true);
  expect(Number.isFinite(color.rgb.g)).toBe(true);
  expect(Number.isFinite(color.rgb.b)).toBe(true);
  expect(Number.isFinite(color.oklch.l)).toBe(true);
  expect(Number.isFinite(color.oklch.c)).toBe(true);
  expect(Number.isFinite(color.oklch.h)).toBe(true);
  expect(color.hex).not.toContain("NaN");
  expect(color.oklchString).not.toContain("NaN");
  expect(color.oklchString).not.toContain("Infinity");
  for (const channel of [color.rgb.r, color.rgb.g, color.rgb.b]) {
    expect(channel).toBeGreaterThanOrEqual(0);
    expect(channel).toBeLessThanOrEqual(255);
    expect(Number.isInteger(channel)).toBe(true);
  }
  expect(color.oklch.l).toBeGreaterThan(0);
  expect(color.oklch.l).toBeLessThan(1);
  expect(color.oklch.c).toBeGreaterThanOrEqual(0);
  expect(color.oklch.h).toBeGreaterThanOrEqual(0);
  expect(color.oklch.h).toBeLessThan(360);
  return color;
}

describe("scoresToPersonalColor", () => {
  it.each(CASES)("produces a legal color for $label", ({ red, green, blue }) => {
    expectLegalColor(red, green, blue);
  });

  it("keeps 100/0/0 in the warm red region", () => {
    const color = scoresToPersonalColor(100, 0, 0);
    expect(color.rgb.r).toBeGreaterThan(color.rgb.g);
    expect(color.rgb.r).toBeGreaterThan(color.rgb.b);
    expect(color.oklch.h).toBeGreaterThan(0);
    expect(color.oklch.h).toBeLessThan(60);
  });

  it("keeps 0/100/0 in the green region", () => {
    const color = scoresToPersonalColor(0, 100, 0);
    expect(color.rgb.g).toBeGreaterThan(color.rgb.r);
    expect(color.rgb.g).toBeGreaterThan(color.rgb.b);
    expect(color.oklch.h).toBeGreaterThan(100);
    expect(color.oklch.h).toBeLessThan(180);
  });

  it("keeps 0/0/100 in the blue region", () => {
    const color = scoresToPersonalColor(0, 0, 100);
    expect(color.rgb.b).toBeGreaterThan(color.rgb.r);
    expect(color.rgb.b).toBeGreaterThan(color.rgb.g);
    expect(color.oklch.h).toBeGreaterThan(210);
    expect(color.oklch.h).toBeLessThan(300);
  });

  it("does not collapse distinct score triples onto one hex", () => {
    const hexes = CASES.map(({ red, green, blue }) =>
      scoresToPersonalColor(red, green, blue).hex,
    );
    expect(new Set(hexes).size).toBe(CASES.length);
  });

  it("absorbs non-finite and out-of-range scores", () => {
    const color = expectLegalColor(Number.NaN, Number.POSITIVE_INFINITY, -40);
    const zero = scoresToPersonalColor(0, 0, 0);
    expect(color.hex).toBe(zero.hex);
  });
});
