import { describe, expect, it } from "vitest";
import { buildPersonaProfile, listGoldenSamples } from "@/lib/persona/buildPersonaProfile";
import {
  GOLDEN_SAMPLE_COUNT,
  GOLDEN_SAMPLES,
} from "@/lib/persona/cases/goldenSamples";

const GLOBAL_FORBIDDEN = [
  "愚钝",
  "懒惰",
  "缺陷",
  "人格障碍",
  "无能",
  "红色型",
  "绿色型",
  "蓝色型",
  "具体而言，联结性上你",
  "探究性上你",
];

describe("golden samples as quality baseline", () => {
  it("locks exactly 10 regression fixtures", () => {
    expect(GOLDEN_SAMPLES).toHaveLength(GOLDEN_SAMPLE_COUNT);
    expect(listGoldenSamples()).toHaveLength(10);
  });

  it("matches expected persona title, color name, and full name", () => {
    for (const sample of GOLDEN_SAMPLES) {
      const profile = buildPersonaProfile(sample);
      expect(profile.personaTitle).toBe(sample.expectedPersonaTitle);
      expect(profile.exclusiveColorName).toBe(sample.expectedExclusiveColorName);
      expect(profile.fullName).toBe(
        `${sample.expectedPersonaTitle}${sample.expectedExclusiveColorName}`,
      );
      expect(profile.personaTitle.includes(profile.exclusiveColorName)).toBe(false);
      expect(profile.keywords.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("does not describe 70/70/70 as 三高 or 开拓者", () => {
    const profile = buildPersonaProfile({
      redScore: 70,
      greenScore: 70,
      blueScore: 70,
    });
    expect(profile.personaTitle).toBe("澄明者型");
    const blob = `${profile.personaTitle}${profile.fullName}${profile.coreDescription}${profile.charm}${profile.closing}`;
    expect(blob).not.toContain("三高");
    expect(blob).not.toContain("开拓者");
  });

  it("frames 0/0/0 without deficit language", () => {
    const profile = buildPersonaProfile({ redScore: 0, greenScore: 0, blueScore: 0 });
    expect(profile.personaTitle).toBe("守望者型");
    const blob = `${profile.coreDescription}${profile.charm}${profile.closing}`;
    for (const word of ["缺陷", "无能", "消极", "懒惰", "冷漠", "愚钝"]) {
      expect(blob).not.toContain(word);
    }
  });

  it("avoids mechanical dimension splicing and global forbidden phrases", () => {
    for (const profile of listGoldenSamples()) {
      const blob = `${profile.fullName}${profile.keywords.join("")}${profile.coreDescription}${profile.charm}${profile.closing}`;
      for (const word of GLOBAL_FORBIDDEN) {
        expect(blob).not.toContain(word);
      }
      for (const phrase of GOLDEN_SAMPLES.find((item) => item.id === profile.id)
        ?.forbiddenPhrases ?? []) {
        expect(blob).not.toContain(phrase);
      }
    }
  });

  it("keeps 100/10/100 personality ahead of the pink color mood", () => {
    const profile = buildPersonaProfile({
      redScore: 100,
      greenScore: 10,
      blueScore: 100,
    });
    expect(profile.hex).toBe("#FF1AFF");
    expect(profile.personaTitle).toBe("独行者型");
    expect(profile.keywords.slice(0, 3)).toEqual(["勇敢", "探索", "独立"]);
    expect(["温柔", "浪漫", "感性"]).toContain(profile.keywords[3]);
    expect(profile.keywords[0]).not.toMatch(/温柔|浪漫|感性/);
    expect(profile.coreDescription).not.toMatch(/温柔|浪漫|感性/);
  });

  it("keeps golden full names unique", () => {
    const names = listGoldenSamples().map((item) => item.fullName);
    expect(new Set(names).size).toBe(10);
  });
});
