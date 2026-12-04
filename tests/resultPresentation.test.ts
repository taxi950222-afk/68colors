import { describe, expect, it } from "vitest";
import { isLegalHex } from "@/lib/color/colorEngine";
import { contrastRatio } from "@/lib/color/theme";
import { buildResultFromScores } from "@/lib/result/buildResult";

const CASES = [
  { redScore: 0, greenScore: 0, blueScore: 0 },
  { redScore: 100, greenScore: 0, blueScore: 0 },
  { redScore: 0, greenScore: 100, blueScore: 0 },
  { redScore: 0, greenScore: 0, blueScore: 100 },
  { redScore: 100, greenScore: 100, blueScore: 100 },
  { redScore: 50, greenScore: 50, blueScore: 50 },
  { redScore: 82, greenScore: 64, blueScore: 37 },
] as const;

const FORBIDDEN = [
  "人格缺陷",
  "人格障碍",
  "心理疾病",
  "诊断",
  "红色人格",
  "绿色人格",
  "蓝色人格",
  "红色型",
  "绿色型",
  "蓝色型",
];

describe("result presentation", () => {
  it.each(CASES)(
    "builds a named, readable theme for $redScore/$greenScore/$blueScore",
    (scores) => {
      const result = buildResultFromScores(scores);
      expect(result.name.length).toBeGreaterThan(0);
      expect(isLegalHex(result.color.hex)).toBe(true);
      expect(isLegalHex(result.theme.background)).toBe(true);
      expect(isLegalHex(result.theme.surface)).toBe(true);
      expect(isLegalHex(result.theme.text)).toBe(true);
      expect(isLegalHex(result.theme.accent)).toBe(true);
      expect(result.theme.background).not.toBe(result.color.hex);
      expect(contrastRatio(result.theme.text, result.theme.background)).toBeGreaterThanOrEqual(
        4.5,
      );
      expect(result.copy.disclaimer).toContain("不构成专业心理测评或诊断");
      const blob = `${result.name}${result.copy.red}${result.copy.green}${result.copy.blue}${result.copy.combo}`;
      for (const word of FORBIDDEN) {
        if (word === "诊断") {
          continue;
        }
        expect(blob).not.toContain(word);
      }
    },
  );

  it("is deterministic for the same scores", () => {
    const a = buildResultFromScores({ redScore: 82, greenScore: 64, blueScore: 37 });
    const b = buildResultFromScores({ redScore: 82, greenScore: 64, blueScore: 37 });
    expect(a.name).toBe(b.name);
    expect(a.color.hex).toBe(b.color.hex);
    expect(a.theme.background).toBe(b.theme.background);
  });
});
