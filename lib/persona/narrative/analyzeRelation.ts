import { materialFor, toScoreLevel, type DimKey, type LevelMaterial, type ScoreLevel } from "@/lib/persona/narrative/materials";
import type { NormalizedScores } from "@/lib/scoring/scoring";

/**
 * Relationship rules follow the existing three dimensions:
 * agency = whether you move first, relatedness = whether you go through people,
 * inquiry = whether you keep asking how something works.
 * Bands stay the product bands: <=33 low, <=66 mid, >=67 high.
 */

export type RelationKind = "reinforce" | "tension" | "complement" | "primacy" | "balance";

const DIM_ORDER: readonly DimKey[] = ["agency", "relatedness", "inquiry"];

const HIGH = 67;
const LOW = 33;
const CLOSE_SPREAD = 20;
const LEAD_GAP = 30;

export type RankedDim = {
  key: DimKey;
  score: number;
  level: ScoreLevel;
};

export type RelationAnalysis = {
  kind: RelationKind;
  /** 相互强化 / 相互制衡 / 互补协作 / 主次关系 / 相对均衡 */
  label: string;
  note: string;
  ranked: readonly RankedDim[];
  /** Dimensions that earn a place in the prose, highest explanatory value first. */
  focus: readonly DimKey[];
  pair?: readonly [DimKey, DimKey];
  restraint?: DimKey;
  lead?: DimKey;
  levels: Record<DimKey, ScoreLevel>;
  materials: Record<DimKey, LevelMaterial>;
};

const LABEL: Record<RelationKind, string> = {
  reinforce: "相互强化",
  tension: "相互制衡",
  complement: "互补协作",
  primacy: "主次关系",
  balance: "相对均衡",
};

export function analyzeRelation(scores: NormalizedScores): RelationAnalysis {
  const levels: Record<DimKey, ScoreLevel> = {
    agency: toScoreLevel(scores.redScore),
    relatedness: toScoreLevel(scores.greenScore),
    inquiry: toScoreLevel(scores.blueScore),
  };
  const materials: Record<DimKey, LevelMaterial> = {
    agency: materialFor("agency", levels.agency),
    relatedness: materialFor("relatedness", levels.relatedness),
    inquiry: materialFor("inquiry", levels.inquiry),
  };
  const ranked = rank(scores, levels);
  const spread = ranked[0].score - ranked[2].score;
  const gap = ranked[0].score - ranked[1].score;
  const high = ranked.filter((dim) => dim.score >= HIGH);
  const low = ranked.filter((dim) => dim.score <= LOW);
  const mid = ranked.filter((dim) => dim.score > LOW && dim.score < HIGH);
  const base = { ranked, levels, materials };

  if (spread <= CLOSE_SPREAD && ranked.every((dim) => dim.score === 100)) {
    return {
      ...base,
      kind: "reinforce",
      label: LABEL.reinforce,
      note: "三个分数都到顶。行动、把人连上、把原因问完会互相催着走，没有一条被留下。",
      focus: DIM_ORDER,
      pair: ["agency", "inquiry"],
    };
  }

  if (spread <= CLOSE_SPREAD) {
    const highEven = ranked.every((dim) => dim.score >= HIGH);
    return {
      ...base,
      kind: "balance",
      label: LABEL.balance,
      note: highEven
        ? "三条都偏高，彼此差距很小，但都还没到不留余地的满格，所以没有单一主导。"
        : "三条分数接近，没有一条明显压过另外两条。",
      focus: [...ranked.map((dim) => dim.key)],
    };
  }

  if (high.length >= 2 && low.length === 1) {
    const highs = [...high].sort((a, b) => DIM_ORDER.indexOf(a.key) - DIM_ORDER.indexOf(b.key));
    const pair: [DimKey, DimKey] = [highs[0]!.key, highs[1]!.key];
    const restraint = low[0]!.key;
    return {
      ...base,
      kind: "reinforce",
      label: LABEL.reinforce,
      note: `${pairLabel(pair)}彼此加码，${dimPlain(restraint)}明显弱。两边同时成立，不能收成一句和谐。`,
      focus: [pair[0], pair[1], restraint],
      pair,
      restraint,
    };
  }

  if (high.length === 1 && low.length === 1 && mid.length === 1) {
    const lead = high[0]!.key;
    const restraint = low[0]!.key;
    const context = mid[0]!.key;
    return {
      ...base,
      kind: "tension",
      label: LABEL.tension,
      note: `${dimPlain(lead)}和${dimPlain(restraint)}要的第一步不一样。中间的${dimPlain(context)}只是这道拉扯发生的场合。`,
      focus: [lead, restraint, context],
      pair: [lead, restraint],
      restraint,
      lead,
    };
  }

  if (gap >= LEAD_GAP) {
    const lead = ranked[0].key;
    const support = ranked.filter((dim) => dim.key !== lead).map((dim) => dim.key);
    return {
      ...base,
      kind: "primacy",
      label: LABEL.primacy,
      note: `${dimPlain(lead)}明显靠前。另外两条只在改变这个主导方式时才进入文案，不单独再写一遍性格。`,
      focus: [lead, ...support],
      lead,
    };
  }

  if (high.length >= 2 && gap <= CLOSE_SPREAD) {
    const pair: [DimKey, DimKey] = [ranked[0].key, ranked[1].key];
    const rest = ranked[2].key;
    return {
      ...base,
      kind: "reinforce",
      label: LABEL.reinforce,
      note: `${pairLabel(pair)}都高，而且接近，会合成同一种做法。${dimPlain(rest)}没有高到能改写这件事。`,
      focus: [pair[0], pair[1]],
      pair,
    };
  }

  return {
    ...base,
    kind: "complement",
    label: LABEL.complement,
    note: "没有一条独占，也没有一对彼此顶牛。几条倾向先后接手，拼出一种完整的做法。",
    focus: ranked.map((dim) => dim.key),
  };
}

export function dimPlain(key: DimKey): string {
  if (key === "agency") {
    return "行动";
  }
  if (key === "relatedness") {
    return "关系";
  }
  return "追问";
}

function pairLabel(pair: readonly [DimKey, DimKey]): string {
  return `${dimPlain(pair[0])}和${dimPlain(pair[1])}`;
}

function rank(scores: NormalizedScores, levels: Record<DimKey, ScoreLevel>): RankedDim[] {
  const items: RankedDim[] = [
    { key: "agency", score: scores.redScore, level: levels.agency },
    { key: "relatedness", score: scores.greenScore, level: levels.relatedness },
    { key: "inquiry", score: scores.blueScore, level: levels.inquiry },
  ];
  return items.sort((a, b) => b.score - a.score || DIM_ORDER.indexOf(a.key) - DIM_ORDER.indexOf(b.key));
}
