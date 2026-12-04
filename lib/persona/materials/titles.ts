import { extractDimensionBands } from "@/lib/persona/traits";
import type { NormalizedScores } from "@/lib/scoring/scoring";

/**
 * Title prefixes — selected from the whole R/G/B combination.
 * Never from a single max dimension alone.
 */
export const TITLE_PREFIXES = [
  "开拓者",
  "探索者",
  "思辨者",
  "共鸣者",
  "创造者",
  "守望者",
  "引领者",
  "独行者",
  "均衡者",
  "破局者",
  "澄明者",
  "行路者",
  "召集者",
  "追问者",
  "倾听者",
] as const;

/**
 * Persona title from the full score triple.
 * 70/70/70 must NOT become 开拓者 / 三高 — that is reserved for 100/100/100.
 */
export function selectTitlePrefix(scores: NormalizedScores): string {
  const r = scores.redScore;
  const g = scores.greenScore;
  const b = scores.blueScore;
  const mean = (r + g + b) / 3;
  const spread = Math.max(r, g, b) - Math.min(r, g, b);
  const bands = extractDimensionBands(scores);

  // True 三高满格 only
  if (r === 100 && g === 100 && b === 100) {
    return "开拓者";
  }

  // 三低（含近零）
  if (r <= 10 && g <= 10 && b <= 10) {
    return "守望者";
  }

  // Balanced bands — distinguish mid vs elevated vs near-full
  if (spread <= 10) {
    if (mean >= 40 && mean <= 60) {
      return "均衡者";
    }
    if (mean > 60 && mean < 100) {
      return "澄明者";
    }
  }

  // Dual-high / dual-low signatures (combination, not max-only)
  if (bands.agency === "high" && bands.inquiry === "high" && bands.relatedness === "low") {
    return "独行者";
  }
  if (bands.relatedness === "high" && bands.inquiry === "high" && bands.agency === "low") {
    return "思辨者";
  }
  if (bands.agency === "high" && bands.relatedness === "high" && bands.inquiry === "low") {
    return "创造者";
  }
  if (bands.agency === "high" && bands.relatedness === "high" && bands.inquiry === "mid") {
    return "召集者";
  }
  if (bands.relatedness === "high" && bands.inquiry === "high" && bands.agency === "mid") {
    return "澄明者";
  }
  if (bands.agency === "high" && bands.inquiry === "high" && bands.relatedness === "mid") {
    return "破局者";
  }

  // Single-dimension prominence (clear lead, not merely "highest")
  if (r >= 90 && r - g >= 40 && r - b >= 40) {
    return "引领者";
  }
  if (g >= 90 && g - r >= 40 && g - b >= 40) {
    return "共鸣者";
  }
  if (b >= 90 && b - r >= 40 && b - g >= 40) {
    return "探索者";
  }

  if (bands.agency === "high" && bands.relatedness === "mid" && bands.inquiry === "mid") {
    return "引领者";
  }
  if (bands.relatedness === "high" && bands.agency === "mid" && bands.inquiry === "mid") {
    return "共鸣者";
  }
  if (bands.inquiry === "high" && bands.agency === "mid" && bands.relatedness === "mid") {
    return "探索者";
  }
  if (bands.relatedness === "high" && bands.agency === "low") {
    return "倾听者";
  }
  if (bands.inquiry === "high" && bands.agency !== "high") {
    return "追问者";
  }
  if (bands.agency === "high") {
    return "破局者";
  }
  if (bands.relatedness === "high") {
    return "共鸣者";
  }
  if (bands.inquiry === "high") {
    return "探索者";
  }

  return "行路者";
}

/** Persona title field only — never embeds the exclusive color name. */
export function formatPersonaTitle(prefix: string): string {
  return `${prefix}型`;
}

export function formatFullName(personaTitle: string, exclusiveColorName: string): string {
  return `${personaTitle}${exclusiveColorName}`;
}
