import { nameExclusiveColor } from "@/lib/persona/exclusiveColorName";
import { storedClosing, storedCore } from "@/lib/persona/narrative/storedCores";
import {
  agencyLine,
  inquiryLine,
  relatednessLine,
} from "@/lib/persona/materials/dimensionLevels";
import {
  formatFullName,
  formatPersonaTitle,
  selectTitlePrefix,
} from "@/lib/persona/materials/titles";
import { extractDimensionBands } from "@/lib/persona/traits";
import type { ColorIdentity, PersonaProfile } from "@/lib/persona/types";
import type { Band, NormalizedScores } from "@/lib/scoring/scoring";

/**
 * Personality copy is scored first. Color symbolism only tints the portrait.
 * Golden Samples are the quality bar — not a hand-written catalog.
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
    detailDescription: "",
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

const LEVEL_LINE: Record<DimKey, (score: number) => string> = {
  agency: agencyLine,
  relatedness: relatednessLine,
  inquiry: inquiryLine,
};

const DIM_NAME: Record<DimKey, string> = {
  agency: "能动力",
  relatedness: "联结力",
  inquiry: "探究力",
};

function composeCore(
  ranked: readonly RankedDim[],
  exclusiveColorName: string,
  colorWords: readonly string[],
): string {
  return `${openingSentence(ranked)}${levelPortrait(ranked)}${colorSentence(exclusiveColorName, colorWords)}`;
}

function colorSentence(exclusiveColorName: string, colorWords: readonly string[]): string {
  const [first, second] = colorWords;
  if (first && second) {
    return `这抹${exclusiveColorName}看着${first}，也看着${second}。`;
  }
  if (first) {
    return `这抹${exclusiveColorName}看着${first}。`;
  }
  return `这抹${exclusiveColorName}，是你的颜色。`;
}

function openingSentence(ranked: readonly RankedDim[]): string {
  const top = ranked[0]?.score ?? 0;
  const leaders = ranked.filter((dim) => dim.score === top);
  if (leaders.length === 3) {
    if (top === 100) {
      return "你的能动力、联结力与探究力同时到了高处。";
    }
    if (top >= 67) {
      return "你的能动力、联结力与探究力一起偏高，却未走到极致满格。";
    }
    if (top <= 33) {
      return "你把三种倾向都收着，这是你的选择，不是缺席。";
    }
    return "你的能动力、联结力与探究力几乎同频。";
  }
  const keys = new Set(leaders.map((dim) => dim.key));
  if (keys.has("agency") && keys.has("inquiry")) {
    return "你的人格核心是勇敢与探索。";
  }
  if (keys.has("agency") && keys.has("relatedness")) {
    return "你的人格核心是勇敢与共鸣。";
  }
  if (keys.has("relatedness") && keys.has("inquiry")) {
    return "你的人格核心是共鸣与探索。";
  }
  const only = leaders[0];
  if (!only) {
    return "";
  }
  return `在这三项里，你的${DIM_NAME[only.key]}更靠前。`;
}

function levelPortrait(ranked: readonly RankedDim[]): string {
  return ranked.map((dim) => `${LEVEL_LINE[dim.key](dim.score)}。`).join("");
}

function composeCharm(personalityWords: readonly string[]): string {
  const first = personalityWords[0] ?? "清楚";
  const second = personalityWords[1] ?? first;
  return `别人感受到的你，是${first}，也是${second}。`;
}

function composeClosing(personalityWords: readonly string[], exclusiveColorName: string): string {
  const lead = personalityWords[0] ?? "自己的节奏";
  return `你沿着${lead}走下去，${exclusiveColorName}只是你的签名色。`;
}

function pushUnique(target: string[], word: string): void {
  if (word && !target.includes(word)) {
    target.push(word);
  }
}
