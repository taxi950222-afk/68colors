import { describe, expect, it } from "vitest";
import { isChoice } from "@/lib/quiz/choices";
import { QUESTIONS } from "@/lib/quiz/questions";
import { buildResultFromAnswers } from "@/lib/result/buildResult";
import { scoreAnswers, ScoringError } from "@/lib/scoring/scoring";
import type { Choice } from "@/types/quiz";

describe("legacy and invalid answers", () => {
  it("rejects legacy very/somewhat/not choice values", () => {
    expect(isChoice("very")).toBe(false);
    expect(isChoice("somewhat")).toBe(false);
    expect(isChoice("not")).toBe(false);
  });

  it("does not build a result from incomplete or illegal answers", () => {
    expect(buildResultFromAnswers({})).toBeNull();

    const partial: Record<string, Choice> = { "1": "A", "2": "B" };
    expect(buildResultFromAnswers(partial)).toBeNull();

    const withLegacy = Object.fromEntries(
      QUESTIONS.map((question) => [question.id, "very"]),
    ) as unknown as Record<string, Choice>;
    expect(buildResultFromAnswers(withLegacy)).toBeNull();
  });

  it("throws when scoring missing answers instead of inventing scores", () => {
    expect(() => scoreAnswers({ "1": "A" })).toThrow(ScoringError);
  });
});
