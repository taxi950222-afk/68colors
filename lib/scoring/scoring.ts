import { isChoice } from "@/lib/quiz/choices";
import { isReverse, QUESTIONS } from "@/lib/quiz/questions";
import type { Choice, Dimension, Question } from "@/types/quiz";

export const DIMENSION_QUESTION_COUNT = 5;
export const DIMENSION_MAX_RAW = DIMENSION_QUESTION_COUNT * 2;

export type Band = "low" | "mid" | "high";

/** Normalized 0–100 scores plus per-dimension raw totals (0–10). */
export type ChromaScores = {
  redRaw: number;
  greenRaw: number;
  blueRaw: number;
  redScore: number;
  greenScore: number;
  blueScore: number;
};

export type NormalizedScores = {
  redScore: number;
  greenScore: number;
  blueScore: number;
};

export class ScoringError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ScoringError";
  }
}

/**
 * Positive: A=2, B=1, C=0.
 * Reverse:  A=0, B=1, C=2.
 */
export function choicePoints(choice: Choice, reverse: boolean): 0 | 1 | 2 {
  const forward: 0 | 1 | 2 =
    choice === "A" ? 2 : choice === "B" ? 1 : 0;
  return reverse ? ((2 - forward) as 0 | 1 | 2) : forward;
}

export function normalizeScore(
  rawScore: number,
  maxRaw: number = DIMENSION_MAX_RAW,
): number {
  if (!Number.isFinite(rawScore) || !Number.isFinite(maxRaw) || maxRaw <= 0) {
    return 0;
  }
  const score = Math.round((rawScore / maxRaw) * 100);
  if (!Number.isFinite(score)) {
    return 0;
  }
  return Math.min(100, Math.max(0, score));
}

export function scoreBand(score: number): Band {
  const clamped = normalizeScore(score, 100);
  if (clamped <= 33) {
    return "low";
  }
  if (clamped <= 66) {
    return "mid";
  }
  return "high";
}

export function dimensionRawScore(
  answers: Record<string, Choice>,
  dimension: Dimension,
  questions: readonly Question[] = QUESTIONS,
): number {
  const items = questions.filter((question) => question.dimension === dimension);
  if (items.length !== DIMENSION_QUESTION_COUNT) {
    throw new ScoringError(`Expected ${DIMENSION_QUESTION_COUNT} ${dimension} questions.`);
  }

  let raw = 0;
  for (const question of items) {
    const choice = answers[question.id];
    if (!isChoice(choice)) {
      throw new ScoringError(`Missing answer for ${question.id}.`);
    }
    raw += choicePoints(choice, isReverse(question));
  }
  return raw;
}

export function scoreAnswers(
  answers: Record<string, Choice>,
  questions: readonly Question[] = QUESTIONS,
): ChromaScores {
  const redRaw = dimensionRawScore(answers, "red", questions);
  const greenRaw = dimensionRawScore(answers, "green", questions);
  const blueRaw = dimensionRawScore(answers, "blue", questions);
  return {
    redRaw,
    greenRaw,
    blueRaw,
    redScore: normalizeScore(redRaw),
    greenScore: normalizeScore(greenRaw),
    blueScore: normalizeScore(blueRaw),
  };
}

export function withOptionalRaw(
  scores: NormalizedScores & Partial<Pick<ChromaScores, "redRaw" | "greenRaw" | "blueRaw">>,
): ChromaScores {
  return {
    redScore: scores.redScore,
    greenScore: scores.greenScore,
    blueScore: scores.blueScore,
    redRaw: scores.redRaw ?? Number.NaN,
    greenRaw: scores.greenRaw ?? Number.NaN,
    blueRaw: scores.blueRaw ?? Number.NaN,
  };
}
