import { scoresToPersonalColor, type PersonalColor } from "@/lib/color/colorEngine";
import { themeFromPersonalColor, type ResultTheme } from "@/lib/color/theme";
import { buildResultCopy, type ResultCopy } from "@/lib/copy/resultCopy";
import { buildPersonaProfile } from "@/lib/persona/buildPersonaProfile";
import type { PersonaProfile } from "@/lib/persona/types";
import { isQuizComplete } from "@/lib/quiz/draft";
import {
  scoreAnswers,
  withOptionalRaw,
  type ChromaScores,
  type NormalizedScores,
} from "@/lib/scoring/scoring";
import type { Choice } from "@/types/quiz";

export type ChromaResult = {
  scores: ChromaScores;
  /** Personality color from score→RGB (product truth). */
  color: PersonalColor;
  /** Full display name, e.g. 开拓者型星辉紫 (personaTitle + exclusiveColorName). */
  name: string;
  /** Visually optimized page chrome derived from the personality color. */
  theme: ResultTheme;
  /** Legacy dimension blurbs (kept for compatibility). */
  copy: ResultCopy;
  /** Color-persona dossier (Phase-1 curated or interim fallback). */
  persona: PersonaProfile;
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

export function buildResultFromScores(
  scores: NormalizedScores | ChromaScores,
): ChromaResult {
  const full = withOptionalRaw(scores);
  const color = scoresToPersonalColor(
    full.redScore,
    full.greenScore,
    full.blueScore,
  );
  const persona = buildPersonaProfile(full);
  const copy = buildResultCopy(full);
  return {
    scores: full,
    color,
    name: persona.fullName,
    theme: themeFromPersonalColor(color),
    copy: {
      ...copy,
      combo: persona.coreDescription,
    },
    persona,
  };
}
