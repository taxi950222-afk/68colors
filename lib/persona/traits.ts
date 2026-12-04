import { scoreBand, type NormalizedScores } from "@/lib/scoring/scoring";
import type { DimensionBands } from "@/lib/persona/types";

export function extractDimensionBands(scores: NormalizedScores): DimensionBands {
  return {
    agency: scoreBand(scores.redScore),
    relatedness: scoreBand(scores.greenScore),
    inquiry: scoreBand(scores.blueScore),
  };
}

export function bandKey(bands: DimensionBands): string {
  return `${bands.agency}-${bands.relatedness}-${bands.inquiry}`;
}
