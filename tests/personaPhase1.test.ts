import { describe, expect, it } from "vitest";
import { scoresToPersonalColor } from "@/lib/color/colorEngine";
import { buildPersonaProfile } from "@/lib/persona/buildPersonaProfile";
import { identifyColorFromRgb } from "@/lib/persona/colorIdentity";
import { nameExclusiveColor } from "@/lib/persona/exclusiveColorName";
import {
  AGENCY_LEVELS,
  INQUIRY_LEVELS,
  RELATEDNESS_LEVELS,
  SCORE_LEVELS,
} from "@/lib/persona/materials/dimensionLevels";
import { EXCLUSIVE_COLOR_NAMES } from "@/lib/persona/materials/exclusiveColorNames";
import {
  PAIR_AGENCY_INQUIRY,
  PAIR_AGENCY_RELATEDNESS,
  PAIR_RELATEDNESS_INQUIRY,
} from "@/lib/persona/materials/pairRules";
import { TITLE_PREFIXES } from "@/lib/persona/materials/titles";

describe("modular persona materials", () => {
  it("has 11×3 = 33 dimension level phrases", () => {
    expect(SCORE_LEVELS).toHaveLength(11);
    expect(Object.keys(AGENCY_LEVELS)).toHaveLength(11);
    expect(Object.keys(RELATEDNESS_LEVELS)).toHaveLength(11);
    expect(Object.keys(INQUIRY_LEVELS)).toHaveLength(11);
  });

  it("has complete low/mid/high pair matrices for RG/RB/GB", () => {
    expect(Object.keys(PAIR_AGENCY_RELATEDNESS)).toHaveLength(9);
    expect(Object.keys(PAIR_AGENCY_INQUIRY)).toHaveLength(9);
    expect(Object.keys(PAIR_RELATEDNESS_INQUIRY)).toHaveLength(9);
  });

  it("exposes title and exclusive color-name lexicons", () => {
    expect(TITLE_PREFIXES.length).toBeGreaterThanOrEqual(8);
    expect(EXCLUSIVE_COLOR_NAMES.purple).toContain("星辉紫");
    expect(EXCLUSIVE_COLOR_NAMES.red).toContain("赤焰红");
  });
});

describe("exclusive color naming", () => {
  it("is stable for the same RGB identity and independent of max dimension", () => {
    const color = scoresToPersonalColor(20, 30, 100);
    const identity = identifyColorFromRgb(color.rgb);
    const a = nameExclusiveColor(identity);
    const b = nameExclusiveColor(identity);
    expect(a).toBe(b);
    expect(identity.family).toBe("blue");
  });
});

describe("result wiring", () => {
  it("keeps persona title and exclusive color name independent", () => {
    const profile = buildPersonaProfile({
      redScore: 100,
      greenScore: 30,
      blueScore: 20,
    });
    expect(profile.personaTitle).toBe("引领者型");
    expect(profile.exclusiveColorName).toBe("榴火红");
    expect(profile.fullName).toBe("引领者型榴火红");
  });
});
