import { isChoice } from "@/lib/quiz/choices";
import { QUESTIONS } from "@/lib/quiz/questions";
import type { Choice, Dimension, Question } from "@/types/quiz";

export const DIMENSION_QUESTION_COUNT = 7;
export const DIMENSION_MAX_RAW = DIMENSION_QUESTION_COUNT * 2;

export type Band = "low" | "mid" | "high";

export type ChromaScores = {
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

export function choicePoints(choice: Choice, reverse: boolean): 0 | 1 | 2 {
  const forward: 0 | 1 | 2 =
    choice === "very" ? 2 : choice === "somewhat" ? 1 : 0;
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
    raw += choicePoints(choice, question.reverse);
  }
  return raw;
}

export function scoreAnswers(
  answers: Record<string, Choice>,
  questions: readonly Question[] = QUESTIONS,
): ChromaScores {
  return {
    redScore: normalizeScore(dimensionRawScore(answers, "red", questions)),
    greenScore: normalizeScore(dimensionRawScore(answers, "green", questions)),
    blueScore: normalizeScore(dimensionRawScore(answers, "blue", questions)),
  };
}
