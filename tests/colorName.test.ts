import { describe, expect, it } from "vitest";
import { nameFromOklch } from "@/lib/color/colorName";
import { buildResultFromScores } from "@/lib/result/buildResult";

const INDIGO_NAMES = ["靛蓝", "深紫"];
const GREEN_TEAL_NAMES = ["青绿", "青瓷", "青苔", "森林", "苔原", "雾绿", "青柠", "暮林", "苍青"];

describe("color names follow appearance", () => {
  it("does not call a teal green 靛蓝", () => {
    // #4A8C76 — sRGB green-teal, OKLCH hue ~170°
    const name = nameFromOklch(0.5896, 0.0764, 169.83);
    expect(INDIGO_NAMES).not.toContain(name);
    expect(GREEN_TEAL_NAMES).toContain(name);
  });

  it("keeps green-dominant scores in a green-family exclusive color name", () => {
    const result = buildResultFromScores({
      redScore: 20,
      greenScore: 100,
      blueScore: 30,
    });
    expect(result.color.rgb.g).toBeGreaterThan(result.color.rgb.r);
    expect(result.color.rgb.g).toBeGreaterThan(result.color.rgb.b);
    expect(result.persona.colorIdentity.family).toBe("green");
    expect(result.persona.fullName).toBe(
      `${result.persona.personaTitle}${result.persona.exclusiveColorName}`,
    );
    expect(result.name).toBe(result.persona.fullName);
    expect(INDIGO_NAMES).not.toContain(result.persona.exclusiveColorName);
  });

  it("reserves 靛蓝 for blue-indigo hues", () => {
    const name = nameFromOklch(0.5, 0.1, 255);
    expect(["靛蓝", "深紫", "深海", "暮色", "雾青"]).toContain(name);
  });
});
