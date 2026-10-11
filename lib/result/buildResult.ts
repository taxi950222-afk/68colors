import { scoresToPersonalColor, type PersonalColor } from "@/lib/color/colorEngine";
import { nameFromOklch } from "@/lib/color/colorName";
import { themeFromPersonalColor, type ResultTheme } from "@/lib/color/theme";
import { buildResultCopy, type ResultCopy } from "@/lib/copy/resultCopy";
import { isQuizComplete } from "@/lib/quiz/draft";
import { scoreAnswers, type ChromaScores } from "@/lib/scoring/scoring";
import type { Choice } from "@/types/quiz";

export type ChromaResult = {
  scores: ChromaScores;
  color: PersonalColor;
  name: string;
  theme: ResultTheme;
  copy: ResultCopy;
};

export function buildResultFromAnswers(
  answers: Record<string, Choice>,
): ChromaResult | null {
  if (!isQuizComplete(answers)) {
    return null;
  }
  const scores = scoreAnswers(answers);
  return buildResultFromScores(scores);
}

export function buildResultFromScores(scores: ChromaScores): ChromaResult {
  const color = scoresToPersonalColor(
    scores.redScore,
    scores.greenScore,
    scores.blueScore,
  );
  return {
    scores,
    color,
    name: nameFromOklch(color.oklch.l, color.oklch.c, color.oklch.h),
    theme: themeFromPersonalColor(color),
    copy: buildResultCopy(scores),
  };
}
