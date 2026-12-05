import { nameExclusiveColor } from "@/lib/persona/exclusiveColorName";
import { colorDescription } from "@/lib/persona/materials/colorDescriptions";
import { storedClosing, storedCore } from "@/lib/persona/narrative/storedCores";
import {
  formatFullName,
  formatPersonaTitle,
  selectTitlePrefix,
} from "@/lib/persona/materials/titles";
import { extractDimensionBands } from "@/lib/persona/traits";
import type { ColorIdentity, PersonaProfile } from "@/lib/persona/types";
import type { Band, NormalizedScores } from "@/lib/scoring/scoring";

/**
 * Titles/keywords are scored live. Core + closing come from the 125 stored tables.
 * Color poetic lines are keyed by exclusiveColorName.
 */
export function composePersonaProfile(
  scores: NormalizedScores,
  rgb: { r: number; g: number; b: number },
  hex: string,
  identity: ColorIdentity,
  options?: { showcase?: boolean },
): PersonaProfile {
  const bands = extractDimensionBands(scores);
  const personaTitle = formatPersonaTitle(selectTitlePrefix(scores));
  const exclusiveColorName = nameExclusiveColor(identity);
  const fullName = formatFullName(personaTitle, exclusiveColorName);
  const personalityWords = personalityKeywords(scores, bands);
  const colorWords = colorTemperamentWords(identity, new Set(personalityWords));
  const keywords = [...personalityWords, ...colorWords.slice(0, 1)];
  const coreDescription = storedCore(scores);
  const charm = composeCharm(personalityWords);
  const closing = storedClosing(scores);

  return {
    id: `${scores.redScore}-${scores.greenScore}-${scores.blueScore}`,
    redScore: scores.redScore,
    greenScore: scores.greenScore,
    blueScore: scores.blueScore,
    rgb,
    hex,
    colorIdentity: identity,
    personaTitle,
    exclusiveColorName,
    fullName,
    title: fullName,
    keywords,
    coreDescription,
    detailDescription: colorDescription(exclusiveColorName),
    charm,
    closing,
    curated: Boolean(options?.showcase),
  };
}

type DimKey = "agency" | "relatedness" | "inquiry";

const DIM_ORDER: readonly DimKey[] = ["agency", "relatedness", "inquiry"];

const TRAIT_WORDS: Record<DimKey, Record<Band, readonly string[]>> = {
  agency: {
    high: ["勇敢", "主动", "力量", "开拓"],
    mid: ["果断", "行动", "主见", "改变"],
    low: ["审慎", "从容"],
  },
  relatedness: {
    high: ["共鸣", "理解", "合作", "包容"],
    mid: ["沟通", "协调", "亲和", "关系"],
    low: ["独立", "自持"],
  },
  inquiry: {
    high: ["探索", "洞察", "思辨", "理性"],
    mid: ["好奇", "分析", "求知", "智慧"],
    low: ["务实", "简明"],
  },
};

const PERSONALITY_VOCAB = new Set(
  DIM_ORDER.flatMap((key) =>
    (["high", "mid", "low"] as const).flatMap((band) => [...TRAIT_WORDS[key][band]]),
  ),
);

type RankedDim = { key: DimKey; score: number; band: Band };

function rankDimensions(scores: NormalizedScores, bands: ReturnType<typeof extractDimensionBands>): RankedDim[] {
  const items: RankedDim[] = [
    { key: "agency", score: scores.redScore, band: bands.agency },
    { key: "relatedness", score: scores.greenScore, band: bands.relatedness },
    { key: "inquiry", score: scores.blueScore, band: bands.inquiry },
  ];
  return items.sort((a, b) => b.score - a.score || DIM_ORDER.indexOf(a.key) - DIM_ORDER.indexOf(b.key));
}

function personalityKeywords(
  scores: NormalizedScores,
  bands: ReturnType<typeof extractDimensionBands>,
): string[] {
  const ranked = rankDimensions(scores, bands);
  const top = ranked[0]?.score ?? 0;
  const words: string[] = [];
  for (const dim of ranked) {
    if (dim.score !== top) {
      break;
    }
    pushUnique(words, TRAIT_WORDS[dim.key][dim.band][0] ?? "");
  }
  for (const dim of ranked) {
    if (words.length >= 3) {
      break;
    }
    pushUnique(words, TRAIT_WORDS[dim.key][dim.band][0] ?? "");
  }
  return words.slice(0, 3);
}

function colorTemperamentWords(identity: ColorIdentity, used: ReadonlySet<string>): string[] {
  const bank = [...identity.coreKeywords, ...identity.extendedKeywords];
  const visual = bank.filter((word) => !PERSONALITY_VOCAB.has(word) && !used.has(word));
  const pool = visual.length > 0 ? visual : bank.filter((word) => !used.has(word));
  const picked: string[] = [];
  for (const word of pool) {
    pushUnique(picked, word);
    if (picked.length === 2) {
      break;
    }
  }
  return picked;
}

function composeCharm(personalityWords: readonly string[]): string {
  const first = personalityWords[0] ?? "清楚";
  const second = personalityWords[1] ?? first;
  return `别人感受到的你，是${first}，也是${second}。`;
}

function pushUnique(target: string[], word: string): void {
  if (word && !target.includes(word)) {
    target.push(word);
  }
}
