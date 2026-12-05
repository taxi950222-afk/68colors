import { describe, expect, it } from "vitest";
import { QUESTIONS } from "@/lib/quiz/questions";
import { buildResultFromAnswers } from "@/lib/result/buildResult";
import { isLegalHex } from "@/lib/color/colorEngine";
import type { Choice } from "@/types/quiz";

describe("buildResultFromAnswers", () => {
  it("returns null when answers are incomplete", () => {
    expect(buildResultFromAnswers({})).toBeNull();
  });

  it("returns scores and a legal color when complete", () => {
    const answers: Record<string, Choice> = {};
    for (const question of QUESTIONS) {
      answers[question.id] = "B";
    }
    const result = buildResultFromAnswers(answers);
    expect(result).not.toBeNull();
    if (!result) {
      return;
    }
    expect(result.scores).toEqual({
      redRaw: 5,
      greenRaw: 5,
      blueRaw: 5,
      redScore: 50,
      greenScore: 50,
      blueScore: 50,
    });
    expect(result.color.hex).toBe("#808080");
    expect(result.color.rgb).toEqual({ r: 128, g: 128, b: 128 });
    expect(isLegalHex(result.color.hex)).toBe(true);
    expect(result.name.length).toBeGreaterThan(0);
  });
});
