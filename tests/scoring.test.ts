import { describe, expect, it } from "vitest";
import { isReverse, QUESTIONS } from "@/lib/quiz/questions";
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
    return "A";
  }
  if (displayed === 1) {
    return "B";
  }
  return "C";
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
      isReverse(question),
      points[index] as 0 | 1 | 2,
    );
  });
}

describe("question bank shape", () => {
  it("has 15 formal items with correct dimension/direction map", () => {
    expect(QUESTIONS).toHaveLength(15);
    for (const dimension of ["red", "green", "blue"] as const) {
      const items = QUESTIONS.filter((question) => question.dimension === dimension);
      expect(items).toHaveLength(5);
      expect(items.filter((question) => question.direction === "reverse")).toHaveLength(2);
      expect(items.filter((question) => question.direction === "positive")).toHaveLength(3);
    }
    expect(QUESTIONS[0]?.question).toContain("改进空间");
    expect(QUESTIONS[3]?.direction).toBe("reverse");
    expect(QUESTIONS[3]?.options[0]?.text).toContain("暂时维持原样");
    expect(QUESTIONS.every((question) => !question.question.includes("待提供"))).toBe(true);
  });
});

describe("choicePoints", () => {
  it("maps positive items A/B/C to 2 / 1 / 0", () => {
    expect(choicePoints("A", false)).toBe(2);
    expect(choicePoints("B", false)).toBe(1);
    expect(choicePoints("C", false)).toBe(0);
  });

  it("maps reverse items A/B/C to 0 / 1 / 2", () => {
    expect(choicePoints("A", true)).toBe(0);
    expect(choicePoints("B", true)).toBe(1);
    expect(choicePoints("C", true)).toBe(2);
  });
});

describe("normalizeScore", () => {
  it("maps raw 0 and 10 to 0 and 100", () => {
    expect(normalizeScore(0)).toBe(0);
    expect(normalizeScore(DIMENSION_MAX_RAW)).toBe(100);
  });

  it("maps the midpoint to 50", () => {
    expect(normalizeScore(5)).toBe(50);
  });

  it("clamps and rejects non-finite values", () => {
    expect(normalizeScore(-4)).toBe(0);
    expect(normalizeScore(99)).toBe(100);
    expect(normalizeScore(Number.NaN)).toBe(0);
    expect(normalizeScore(Number.POSITIVE_INFINITY)).toBe(0);
    expect(normalizeScore(5, 0)).toBe(0);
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
      redRaw: 0,
      greenRaw: 0,
      blueRaw: 0,
      redScore: 0,
      greenScore: 0,
      blueScore: 0,
    });
  });

  it("scores all-maximum answers as 100 / 100 / 100", () => {
    const answers = answersForRaw(10, 10, 10);
    expect(dimensionRawScore(answers, "red")).toBe(10);
    expect(dimensionRawScore(answers, "green")).toBe(10);
    expect(dimensionRawScore(answers, "blue")).toBe(10);
    expect(scoreAnswers(answers)).toEqual({
      redRaw: 10,
      greenRaw: 10,
      blueRaw: 10,
      redScore: 100,
      greenScore: 100,
      blueScore: 100,
    });
  });

  it("scores all-mid answers as 50 / 50 / 50", () => {
    const answers = answersForRaw(5, 5, 5);
    expect(scoreAnswers(answers)).toEqual({
      redRaw: 5,
      greenRaw: 5,
      blueRaw: 5,
      redScore: 50,
      greenScore: 50,
      blueScore: 50,
    });
  });

  it("keeps dimensions independent", () => {
    const answers = answersForRaw(10, 0, 5);
    expect(scoreAnswers(answers)).toEqual({
      redRaw: 10,
      greenRaw: 0,
      blueRaw: 5,
      redScore: 100,
      greenScore: 0,
      blueScore: 50,
    });
  });

  it("scores a reverse item choosing A as 0 points", () => {
    const reverseRed = QUESTIONS.find(
      (question) => question.dimension === "red" && question.direction === "reverse",
    );
    expect(reverseRed).toBeDefined();
    if (!reverseRed) {
      return;
    }
    const answers = answersForRaw(10, 10, 10);
    answers[reverseRed.id] = "A";
    expect(dimensionRawScore(answers, "red")).toBe(8);
  });

  it("throws when an answer is missing", () => {
    expect(() => scoreAnswers({})).toThrow(ScoringError);
  });
});
