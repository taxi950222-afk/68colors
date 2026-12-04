import { nameExclusiveColor } from "@/lib/persona/exclusiveColorName";
import { colorMoodLine } from "@/lib/persona/materials/colorModifiers";
import {
  formatFullName,
  formatPersonaTitle,
  selectTitlePrefix,
} from "@/lib/persona/materials/titles";
import { extractDimensionBands } from "@/lib/persona/traits";
import type { ColorIdentity, PersonaProfile } from "@/lib/persona/types";
import type { Band, NormalizedScores } from "@/lib/scoring/scoring";

/**
 * Dynamic literary composer for all score triples.
 * Golden Samples are the quality bar — not a copy-paste catalog.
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
  const keywords = pickKeywords(identity, scores, bands);
  const mood = colorMoodLine(identity.lightnessTone, identity.saturationTone);
  const pattern = classifyPattern(scores, bands);

  const coreDescription = composeCoreFeature({
    exclusiveColorName,
    mood,
    keywords,
    pattern,
    bands,
    scores,
    familyLabel: identity.familyLabel,
    symbolism: identity.coreKeywords,
  });

  const charm = composeCharm(pattern, keywords, exclusiveColorName, scores);
  const closing = composeClosing(exclusiveColorName, pattern, scores);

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

type Pattern =
  | "full-high"
  | "elevated-balance"
  | "mid-balance"
  | "low-reserve"
  | "solo-agency"
  | "solo-relatedness"
  | "solo-inquiry"
  | "agency-inquiry"
  | "relatedness-inquiry"
  | "agency-relatedness"
  | "mixed";

function classifyPattern(scores: NormalizedScores, bands: ReturnType<typeof extractDimensionBands>): Pattern {
  const { redScore: r, greenScore: g, blueScore: b } = scores;
  const spread = Math.max(r, g, b) - Math.min(r, g, b);
  const mean = (r + g + b) / 3;

  if (r === 100 && g === 100 && b === 100) {
    return "full-high";
  }
  if (r <= 10 && g <= 10 && b <= 10) {
    return "low-reserve";
  }
  if (spread <= 10 && mean >= 40 && mean <= 60) {
    return "mid-balance";
  }
  if (spread <= 10 && mean > 60 && mean < 100) {
    return "elevated-balance";
  }
  if (bands.agency === "high" && bands.inquiry === "high" && bands.relatedness === "low") {
    return "agency-inquiry";
  }
  if (bands.relatedness === "high" && bands.inquiry === "high" && bands.agency === "low") {
    return "relatedness-inquiry";
  }
  if (bands.agency === "high" && bands.relatedness === "high" && bands.inquiry === "low") {
    return "agency-relatedness";
  }
  if (r >= 90 && r - g >= 40 && r - b >= 40) {
    return "solo-agency";
  }
  if (g >= 90 && g - r >= 40 && g - b >= 40) {
    return "solo-relatedness";
  }
  if (b >= 90 && b - r >= 40 && b - g >= 40) {
    return "solo-inquiry";
  }
  return "mixed";
}

function composeCoreFeature(input: {
  exclusiveColorName: string;
  mood: string;
  keywords: readonly string[];
  pattern: Pattern;
  bands: ReturnType<typeof extractDimensionBands>;
  scores: NormalizedScores;
  familyLabel: string;
  symbolism: readonly string[];
}): string {
  const { exclusiveColorName, mood, keywords, pattern, symbolism } = input;
  const keyPhrase = keywords.slice(0, 3).join("、");
  const symbol = symbolism.slice(0, 3).join("、");

  switch (pattern) {
    case "full-high":
      return `你的专属色是${exclusiveColorName}，气质${mood}。能动、联结与探究同时抵达高处，却并不互相争抢主位——它们像留白上的三种笔触，共同铺开完整而克制的光谱。${keyPhrase}在此不是口号，而是你同时拥有行动、共鸣与理解时，自然显影的温度。`;
    case "elevated-balance":
      return `你的专属色是${exclusiveColorName}，气质${mood}。三维都偏高且彼此接近，却未走到极致满格：你能推进、能靠近、也能深想，节奏仍留有调节的缝隙。这是一种澄明的均衡，而非顶格的宣告——${keyPhrase}让强度以不刺眼的方式成立。`;
    case "mid-balance":
      return `你的专属色是${exclusiveColorName}，气质${mood}。行动、联结与探究几乎同频，停在恰到好处的中间态：能出手也不躁进，能靠近也不失界，能思考也不沉溺。${keyPhrase}像一条中性底色，承托变化，却不急着压过任何人。`;
    case "low-reserve":
      return `你的专属色是${exclusiveColorName}，气质${mood}。三种倾向都收得很低，不是空洞，而是高度选择性的参与：行动、深交与深究都留给真正必要的时刻。${keyPhrase}在安静里保存能量，让边界成为力量，而不是退缩的别名。`;
    case "agency-inquiry":
      return `你的专属色是${exclusiveColorName}，气质${mood}。你习惯主动破局，也把问题追到见底，却不轻易把内心完全交给人群。行动与探究彼此点火，联结则保持克制——于是${keyPhrase}呈现出锋芒与细腻同在的轮廓，而不是单一的「行动派」标签。`;
    case "relatedness-inquiry":
      return `你的专属色是${exclusiveColorName}，气质${mood}。你更常先听懂人，再拆开机制；出手可以更晚，但抵达时往往带着温度与答案。联结与探究交织，能动让位于看清——${keyPhrase}因此显得清澈，而不是迟疑。`;
    case "agency-relatedness":
      return `你的专属色是${exclusiveColorName}，气质${mood}。你擅长把人聚在一起，然后把事情做成：探究点到为止，实践给出下一层答案。行动与共鸣互相放大，${keyPhrase}成为照亮现场的方式，而不是独自冲锋的独白。`;
    case "solo-agency":
      return `你的专属色是${exclusiveColorName}，气质${mood}。能动性把色谱点亮：你默认以行动为第一语言，关系与探究服务于「做成」。${symbol}的象征与这股推进力相遇，形成鲜明的引领感——不是否定其他维度，而是让它们跟在步伐之后。`;
    case "solo-relatedness":
      return `你的专属色是${exclusiveColorName}，气质${mood}。联结性成为中心色：你更关心人是否被看见、场域是否可停留。行动与探究会放慢，好让共鸣先发生。${keyPhrase}让和谐成为参与世界的方式，而不是迎合。`;
    case "solo-inquiry":
      return `你的专属色是${exclusiveColorName}，气质${mood}。探究把世界摊成地图：你先理解，再决定投入多少行动与靠近。沉静不是空缺，而是把热情用在「弄清楚」上。${keyPhrase}因此深邃，像只开必要灯光的书房。`;
    default:
      return `你的专属色是${exclusiveColorName}，气质${mood}。能动、联结与探究以你自己的比例彼此校准，没有单一维度能够概括你。${keyPhrase}从这组配合里长出来，连同${symbol}的色系象征，共同写成可辨认的个人色谱。`;
  }
}

function composeCharm(
  pattern: Pattern,
  keywords: readonly string[],
  exclusiveColorName: string,
  scores: NormalizedScores,
): string {
  const a = keywords[0] ?? "克制";
  const b = keywords[1] ?? keywords[0] ?? "清晰";
  const variants: Record<Pattern, readonly string[]> = {
    "full-high": [
      `你的魅力，在于什么都能抵达，却仍保持干净的余地。`,
      `完整并不喧哗——这正是${exclusiveColorName}最动人的地方。`,
    ],
    "elevated-balance": [
      `你的魅力，在于强而不显、全而不乱。`,
      `偏高的均衡让人安心：有力，却不压迫。`,
    ],
    "mid-balance": [
      `你的魅力，在于哪里都能站稳，却不急着压过任何人。`,
      `中间态不是模糊，而是稳定的可读。`,
    ],
    "low-reserve": [
      `你的魅力，在于安静里仍有完整的自我分量。`,
      `少，也可以是一种精确。`,
    ],
    "agency-inquiry": [
      `你的魅力，在于独自走向深处，却仍保留可被触碰的柔软。`,
      `${a}与${b}同在，使锋芒并不刺人。`,
    ],
    "relatedness-inquiry": [
      `你的魅力，在于把人心与事理放进同一片清澈。`,
      `慢半拍的抵达，常常更准。`,
    ],
    "agency-relatedness": [
      `你的魅力，在于让行动变得有人气，也让关系变得有成果。`,
      `光是会传染的——你把它分给同行者。`,
    ],
    "solo-agency": [
      `你的魅力，在于敢把尚未完美的想法，先变成看得见的改变。`,
      `${exclusiveColorName}像一声开始，而不是一句结论。`,
    ],
    "solo-relatedness": [
      `你的魅力，在于让别人在你身边，更容易成为更好的自己。`,
      `和谐不是迎合，是你带来的气候。`,
    ],
    "solo-inquiry": [
      `你的魅力，在于沉默之后，往往能给出别人没看到的结构。`,
      `深想是一种温柔的锋利。`,
    ],
    mixed: [
      `你的魅力，在于${a}与${b}被三维节奏轻轻托住的样子。`,
      `辨识度来自配合，而不是某一极的夸张。`,
    ],
  };

  const pool = variants[pattern];
  const index =
    (scores.redScore / 10 + scores.greenScore / 5 + scores.blueScore / 2) % pool.length;
  return pool[Math.floor(index)] ?? pool[0]!;
}

function composeClosing(
  exclusiveColorName: string,
  pattern: Pattern,
  scores: NormalizedScores,
): string {
  const byPattern: Record<Pattern, readonly string[]> = {
    "full-high": [
      `完整，不必喧哗；${exclusiveColorName}是留白里的全部可能。`,
      `把三种力量握在手里，也把余地留给明天。`,
    ],
    "elevated-balance": [
      `澄明不是满格；${exclusiveColorName}刚好显影你。`,
      `偏高的均衡，是你最持久的辨识度。`,
    ],
    "mid-balance": [
      `中间不是妥协；是你把三种力量调到同一条水平线。`,
      `${exclusiveColorName}安静，却承得住变化。`,
    ],
    "low-reserve": [
      `不必赶着成为鲜明；${exclusiveColorName}也会在恰当的一刻显影。`,
      `省下的能量，终会用在刀刃上。`,
    ],
    "agency-inquiry": [
      `独行不是隔绝；你把世界读懂了，再决定站在哪里。`,
      `${exclusiveColorName}允许锋芒，也允许温度。`,
    ],
    "relatedness-inquiry": [
      `慢半拍也无妨；你抵达时，往往带着答案与温度。`,
      `先对齐，再深入——这是你的路径。`,
    ],
    "agency-relatedness": [
      `先发光，再细看影子；你的路，是和人一起照亮的。`,
      `${exclusiveColorName}适合被分享，而不是独藏。`,
    ],
    "solo-agency": [
      `先走一步，世界才会回答你。`,
      `${exclusiveColorName}属于敢于开始的人。`,
    ],
    "solo-relatedness": [
      `和谐不是迎合；是你把生命感带进人与人之间。`,
      `愿被你照见的人，也更愿意留下。`,
    ],
    "solo-inquiry": [
      `沉静不是空缺；你在${exclusiveColorName}里，把世界读成了地图。`,
      `弄清楚，本身就是一种温柔。`,
    ],
    mixed: [
      `愿你沿${exclusiveColorName}而行，仍保留不被定义的余地。`,
      `把${exclusiveColorName}当作签名，而不是牢笼。`,
    ],
  };

  const pool = byPattern[pattern];
  const index =
    (scores.blueScore / 10 + scores.redScore / 5 + scores.greenScore / 2) % pool.length;
  return pool[Math.floor(index)] ?? pool[0]!;
}

function pickKeywords(
  identity: ColorIdentity,
  scores: NormalizedScores,
  bands: ReturnType<typeof extractDimensionBands>,
): string[] {
  const colorCore = [...identity.coreKeywords];
  const traitWords: string[] = [];
  pushTraitWords(traitWords, bands.agency, ["魄力", "果断", "审慎"]);
  pushTraitWords(traitWords, bands.relatedness, ["共鸣", "亲和", "独立"]);
  pushTraitWords(traitWords, bands.inquiry, ["洞察", "思辨", "直觉"]);

  const extraIndex =
    (scores.redScore / 10 + scores.greenScore / 10 + scores.blueScore / 10) %
    Math.max(1, identity.extendedKeywords.length);
  const extra = identity.extendedKeywords[Math.floor(extraIndex)];

  const merged = [...colorCore];
  for (const word of traitWords) {
    if (!merged.includes(word)) {
      merged.push(word);
    }
  }
  if (extra && !merged.includes(extra)) {
    merged.push(extra);
  }
  return merged.slice(0, 4);
}

function pushTraitWords(target: string[], band: Band, words: [string, string, string]): void {
  if (band === "high") {
    target.push(words[0]);
  } else if (band === "mid") {
    target.push(words[1]);
  } else {
    target.push(words[2]);
  }
}
