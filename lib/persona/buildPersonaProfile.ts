import { scoresToPersonalColor } from "@/lib/color/colorEngine";
import { GOLDEN_SAMPLES } from "@/lib/persona/cases/goldenSamples";
import { identifyColorFromRgb } from "@/lib/persona/colorIdentity";
import { composePersonaProfile } from "@/lib/persona/composePersona";
import { FAMILY_LEXICON } from "@/lib/persona/lexicon";
import type { PersonaProfile } from "@/lib/persona/types";
import type { NormalizedScores } from "@/lib/scoring/scoring";

export function scoreCaseId(scores: NormalizedScores): string {
  return `${scores.redScore}-${scores.greenScore}-${scores.blueScore}`;
}

/**
 * Build a persona dossier from scores via the modular engine.
 * Scoring / RGB math stay outside this module.
 * Dynamically covers all 11×11×11 score triples.
 */
export function buildPersonaProfile(scores: NormalizedScores): PersonaProfile {
  const color = scoresToPersonalColor(
    scores.redScore,
    scores.greenScore,
    scores.blueScore,
  );
  const identity = identifyColorFromRgb(color.rgb);
  const showcase = GOLDEN_SAMPLES.some(
    (seed) =>
      seed.redScore === scores.redScore &&
      seed.greenScore === scores.greenScore &&
      seed.blueScore === scores.blueScore,
  );

  return composePersonaProfile(scores, color.rgb, color.hex, identity, {
    showcase,
  });
}

/** Golden-sample helper for regression / review. */
export function listGoldenSamples(): PersonaProfile[] {
  return GOLDEN_SAMPLES.map((seed) =>
    buildPersonaProfile({
      redScore: seed.redScore,
      greenScore: seed.greenScore,
      blueScore: seed.blueScore,
    }),
  );
}

/** @deprecated Use listGoldenSamples */
export function listPhase1Cases(): PersonaProfile[] {
  return listGoldenSamples();
}

export function familyColorName(family: keyof typeof FAMILY_LEXICON): string {
  return FAMILY_LEXICON[family].colorName;
}
