import { describe, expect, it } from "vitest";
import { QUESTIONS } from "@/lib/quiz/questions";
import {
  choicePoints,
  DIMENSION_MAX_RAW,
  dimensionRawScore,
  normalizeScore,
  scoreAnswers,
  scoreBand,
  ScoringError,
} from "@/lib/scoring/scoring";
import type { Choice, Dimension, Question } from "@/types/quiz";

function choiceFromPoints(reverse: boolean, points: 0 | 1 | 2): Choice {
  const displayed: 0 | 1 | 2 = reverse ? ((2 - points) as 0 | 1 | 2) : points;
  if (displayed === 2) {
    return "very";
  }
  if (displayed === 1) {
    return "somewhat";
  }
  return "not";
}

function answersForRaw(
  redRaw: number,
  greenRaw: number,
  blueRaw: number,
  questions: readonly Question[] = QUESTIONS,
): Record<string, Choice> {
  const answers: Record<string, Choice> = {};
  assignDimension(answers, questions, "red", redRaw);
  assignDimension(answers, questions, "green", greenRaw);
  assignDimension(answers, questions, "blue", blueRaw);
  return answers;
}

function assignDimension(
  answers: Record<string, Choice>,
  questions: readonly Question[],
  dimension: Dimension,
  raw: number,
): void {
  const items = questions.filter((question) => question.dimension === dimension);
  const points = items.map(() => 0);
  let remaining = raw;
  for (let index = 0; index < items.length && remaining > 0; index += 1) {
    const take = Math.min(2, remaining);
    points[index] = take;
    remaining -= take;
  }
  items.forEach((question, index) => {
    answers[question.id] = choiceFromPoints(
      question.reverse,
      points[index] as 0 | 1 | 2,
    );
  });
}

describe("choicePoints", () => {
  it("maps forward items 2 / 1 / 0", () => {
    expect(choicePoints("very", false)).toBe(2);
    expect(choicePoints("somewhat", false)).toBe(1);
    expect(choicePoints("not", false)).toBe(0);
  });

  it("maps reverse items 0 / 1 / 2", () => {
    expect(choicePoints("very", true)).toBe(0);
    expect(choicePoints("somewhat", true)).toBe(1);
    expect(choicePoints("not", true)).toBe(2);
  });
});

describe("normalizeScore", () => {
  it("maps raw 0 and 14 to 0 and 100", () => {
    expect(normalizeScore(0)).toBe(0);
    expect(normalizeScore(DIMENSION_MAX_RAW)).toBe(100);
  });

  it("maps the midpoint to 50", () => {
    expect(normalizeScore(7)).toBe(50);
  });

  it("clamps and rejects non-finite values", () => {
    expect(normalizeScore(-4)).toBe(0);
    expect(normalizeScore(99)).toBe(100);
    expect(normalizeScore(Number.NaN)).toBe(0);
    expect(normalizeScore(Number.POSITIVE_INFINITY)).toBe(0);
    expect(normalizeScore(7, 0)).toBe(0);
  });
});

describe("scoreBand", () => {
  it("uses inclusive low / mid / high boundaries", () => {
    expect(scoreBand(0)).toBe("low");
    expect(scoreBand(33)).toBe("low");
    expect(scoreBand(34)).toBe("mid");
    expect(scoreBand(66)).toBe("mid");
    expect(scoreBand(67)).toBe("high");
    expect(scoreBand(100)).toBe("high");
  });
});

describe("scoreAnswers", () => {
  it("scores all-minimum answers as 0 / 0 / 0", () => {
    const answers = answersForRaw(0, 0, 0);
    expect(dimensionRawScore(answers, "red")).toBe(0);
    expect(dimensionRawScore(answers, "green")).toBe(0);
    expect(dimensionRawScore(answers, "blue")).toBe(0);
    expect(scoreAnswers(answers)).toEqual({
      redScore: 0,
      greenScore: 0,
      blueScore: 0,
    });
  });

  it("scores all-maximum answers as 100 / 100 / 100", () => {
    const answers = answersForRaw(14, 14, 14);
    expect(dimensionRawScore(answers, "red")).toBe(14);
    expect(dimensionRawScore(answers, "green")).toBe(14);
    expect(dimensionRawScore(answers, "blue")).toBe(14);
    expect(scoreAnswers(answers)).toEqual({
      redScore: 100,
      greenScore: 100,
      blueScore: 100,
    });
  });

  it("scores all-mid answers as 50 / 50 / 50", () => {
    const answers = answersForRaw(7, 7, 7);
    expect(scoreAnswers(answers)).toEqual({
      redScore: 50,
      greenScore: 50,
      blueScore: 50,
    });
  });

  it("keeps dimensions independent", () => {
    const answers = answersForRaw(14, 0, 7);
    expect(scoreAnswers(answers)).toEqual({
      redScore: 100,
      greenScore: 0,
      blueScore: 50,
    });
  });

  it("throws when an answer is missing", () => {
    expect(() => scoreAnswers({})).toThrow(ScoringError);
  });
});
