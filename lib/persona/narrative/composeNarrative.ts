import { scoresToPersonalColor } from "@/lib/color/colorEngine";
import { identifyColorFromRgb } from "@/lib/persona/colorIdentity";
import { nameExclusiveColor } from "@/lib/persona/exclusiveColorName";
import { analyzeRelation, type RelationAnalysis } from "@/lib/persona/narrative/analyzeRelation";
import { bandMaterial, copyAnchor } from "@/lib/persona/narrative/bands";
import { toScoreLevel, type DimKey, type LevelMaterial } from "@/lib/persona/narrative/materials";
import type { NormalizedScores } from "@/lib/scoring/scoring";

/**
 * Narrative drafts for the result page.
 * Personality copy collapses to 5×5×5 bands. Scores, colors, and titles stay on the 11-point grid.
 */

export type NarrativePortrait = {
  kernel: string;
  behavior: string;
  dynamic: string;
  strength: string;
  limit: string | null;
};

export type NarrativeDraft = {
  id: string;
  redScore: number;
  greenScore: number;
  blueScore: number;
  levels: Record<DimKey, number>;
  exclusiveColorName: string;
  relationLabel: string;
  relationNote: string;
  portrait: NarrativePortrait;
  /** Personality paragraph shared by every score inside the same 5×5×5 band. */
  personality: string;
  prose: string;
};

export function personalityBody(scores: NormalizedScores): string {
  return draftNarrative(scores).personality;
}

export function draftNarrative(scores: NormalizedScores): NarrativeDraft {
  const anchored: NormalizedScores = {
    redScore: copyAnchor(scores.redScore),
    greenScore: copyAnchor(scores.greenScore),
    blueScore: copyAnchor(scores.blueScore),
  };
  const analysis = analyzeRelation(anchored);
  analysis.materials = {
    agency: bandMaterial("agency", anchored.redScore),
    relatedness: bandMaterial("relatedness", anchored.greenScore),
    inquiry: bandMaterial("inquiry", anchored.blueScore),
  };
  const color = scoresToPersonalColor(scores.redScore, scores.greenScore, scores.blueScore);
  const identity = identifyColorFromRgb(color.rgb);
  const exclusiveColorName = nameExclusiveColor(identity);
  const written = writeDraft(analysis);
  return {
    id: `${scores.redScore}-${scores.greenScore}-${scores.blueScore}`,
    redScore: scores.redScore,
    greenScore: scores.greenScore,
    blueScore: scores.blueScore,
    levels: {
      agency: toScoreLevel(scores.redScore),
      relatedness: toScoreLevel(scores.greenScore),
      inquiry: toScoreLevel(scores.blueScore),
    },
    exclusiveColorName,
    relationLabel: analysis.label,
    relationNote: analysis.note,
    portrait: written.portrait,
    personality: written.personality,
    prose: written.prose,
  };
}

function writeDraft(analysis: RelationAnalysis): { portrait: NarrativePortrait; personality: string; prose: string } {
  const body = analysis.ranked.every((dim) => dim.score === 100)
    ? writeCeiling(analysis)
    : analysis.kind === "balance"
      ? writeBalance(analysis)
      : analysis.kind === "tension"
        ? writeTension(analysis)
        : analysis.kind === "primacy"
          ? writePrimacy(analysis)
          : analysis.kind === "complement"
            ? writeComplement(analysis)
            : analysis.restraint && analysis.pair
              ? writeAlliance(analysis)
              : writeReinforce(analysis);
  return { portrait: body.portrait, personality: body.prose, prose: body.prose };
}

type Written = {
  portrait: NarrativePortrait;
  prose: string;
};

function writeBalance(analysis: RelationAnalysis): Written {
  const mats = analysis.materials;
  const highEven = analysis.ranked.every((dim) => dim.score >= 67);
  const kernel = highEven
    ? "你在行动、相处和追问上都偏强，但哪一边你都还留着余地。"
    : "你没有一条总是压过另外两条的路。";
  const behavior = highEven
    ? `你${mats.agency.behavior}；跟人时，你${mats.relatedness.behavior}；要弄明白时，你${mats.inquiry.behavior}。`
    : `做事时你${mats.agency.behavior}，跟人时你${mats.relatedness.behavior}，要弄明白时你${mats.inquiry.behavior}。`;
  const dynamic = highEven
    ? "三条差不多高，所以你经常在先做、先听人、先问原因之间换，而不是认定其中一件才是你。"
    : "你该快就快，该停就停，关系上的距离你也可以拉开。别人很难用一个词把你说死。";
  const strength = highEven ? "你换得动，而且每一边都有实打实的力气。" : mats.agency.strength;
  const limit = highEven ? "因为都还没到顶，你有时会在三条路之间多停一下，决定因此慢半拍。" : null;
  const prose = highEven
    ? `${kernel}${behavior}${dynamic}`
    : `${kernel}${behavior}${dynamic}`;
  return {
    portrait: { kernel, behavior, dynamic, strength, limit },
    prose,
  };
}

function writeAlliance(analysis: RelationAnalysis): Written {
  const pair = analysis.pair!;
  const restraint = analysis.restraint!;
  const mats = analysis.materials;
  const [left, right] = pair;
  const fused = fuse(left, right, mats);
  const held = holdBack(restraint, mats[restraint]);
  const kernel = fused.kernel;
  const behavior = `你${mats[left].behavior}，并且你${mats[right].behavior}。`;
  const dynamic =
    restraint === "relatedness"
      ? "你的判断多半在自己这里完成，你也很少先拿去跟谁对齐。"
      : restraint === "agency"
        ? "你常常已经听懂，也想通了，步子却还停着。"
        : "你推得动事情，也拢得住人，可你的原因常常停在刚够用的地方。";
  const strength = `${mats[left].strength}，同时${mats[right].strength}。`;
  const limit = mats[restraint].limit;
  const prose = `${kernel}${behavior}${held}${dynamic}你的难处是，${limit}。`;
  return {
    portrait: { kernel, behavior, dynamic, strength, limit },
    prose,
  };
}

function writeCeiling(analysis: RelationAnalysis): Written {
  const mats = analysis.materials;
  const kernel = "你的行动、相处和追问一起到了顶。";
  const behavior = `你${mats.agency.behavior}，也${mats.relatedness.behavior}，并且${mats.inquiry.behavior}。`;
  const dynamic = "这三件事会互相催你：你做得动，是因为人还在；人愿意留下，是因为事情在你手里往前；你每走一步，又要知道为什么。";
  const strength = "每一边都到顶时，你不必先挑一条路靠着。";
  const limit = "你很少留白。你走在前面的时候，人要跟着齐，原因也要你能说圆。";
  return {
    portrait: { kernel, behavior, dynamic, strength, limit },
    prose: `${kernel}${behavior}${dynamic}${limit}`,
  };
}

function writeReinforce(analysis: RelationAnalysis): Written {
  const pair = analysis.pair ?? [analysis.ranked[0].key, analysis.ranked[1].key];
  const mats = analysis.materials;
  const [left, right] = pair;
  const fused = fuse(left, right, mats);
  const third = analysis.ranked.find((dim) => dim.key !== left && dim.key !== right);
  const thirdClause =
    third && third.score < 67
      ? third.key === "inquiry"
        ? `你把原因只走到能解开眼前的事：你${mats.inquiry.behavior}。`
        : third.key === "relatedness"
          ? `你把人只留在自己选过的范围里：你${mats.relatedness.behavior}。`
          : `你的动作不跟前两件事抢：你${mats.agency.behavior}。`
      : "";
  const extreme = analysis.levels[left] >= 90 && analysis.levels[right] >= 90;
  const limit = extreme ? mats[left].limit : null;
  const kernel = fused.kernel;
  const pairKey = [left, right].sort().join("+");
  const behavior =
    pairKey === "agency+relatedness"
      ? `你${mats.agency.behavior}。人若还没进入这件事，你${mats.relatedness.behavior}。`
      : `你${mats[left].behavior}，并且${mats[right].behavior}。`;
  const dynamic = thirdClause || "这两边会互相给你理由，不是轮流值一天班。";
  const strength = fused.strength;
  const prose = extreme
    ? `${kernel}${behavior}${dynamic}你的难处也跟着变大：${limit}。`
    : `${kernel}${behavior}${dynamic}`;
  return {
    portrait: { kernel, behavior, dynamic, strength, limit },
    prose,
  };
}

function writeTension(analysis: RelationAnalysis): Written {
  const lead = analysis.lead!;
  const restraint = analysis.restraint!;
  const context = analysis.focus.find((key) => key !== lead && key !== restraint)!;
  const mats = analysis.materials;
  const framed = tensionFrame(lead, restraint, context, mats);
  return {
    portrait: {
      kernel: framed.kernel,
      behavior: `你${mats[lead].behavior}。另一边，你${mats[restraint].behavior}。`,
      dynamic: framed.dynamic,
      strength: mats[lead].strength,
      limit: framed.limit,
    },
    prose: framed.prose,
  };
}

function writePrimacy(analysis: RelationAnalysis): Written {
  const lead = analysis.lead!;
  const mats = analysis.materials;
  const others = analysis.focus.filter((key) => key !== lead);
  const framed = primacyFrame(lead, others, mats);
  const showLimit = analysis.levels[lead] >= 80;
  const prose = showLimit ? `${framed.prose}你走到这里会付出的是，${mats[lead].limit}。` : framed.prose;
  return {
    portrait: {
      kernel: framed.kernel,
      behavior: `你${mats[lead].behavior}。`,
      dynamic: framed.dynamic,
      strength: mats[lead].strength,
      limit: showLimit ? mats[lead].limit : null,
    },
    prose,
  };
}

function writeComplement(analysis: RelationAnalysis): Written {
  const [first, second, third] = analysis.ranked;
  const mats = analysis.materials;
  const kernel = "你做一件事，通常有个自己的先后。";
  const behavior = `先是${stepName(first.key)}：你${mats[first.key].behavior}。然后是${stepName(second.key)}：你${mats[second.key].behavior}。`;
  const dynamic = third ? `最后才轮到${stepName(third.key)}：你${mats[third.key].behavior}。` : "";
  const strength = "这几步你都有，只是你自己清楚谁先谁后。";
  const prose = `${kernel}${behavior}${dynamic}`;
  return {
    portrait: { kernel, behavior, dynamic, strength, limit: null },
    prose,
  };
}

function stepName(key: DimKey): string {
  if (key === "agency") {
    return "动手";
  }
  if (key === "relatedness") {
    return "跟人";
  }
  return "补原因";
}

function fuse(
  left: DimKey,
  right: DimKey,
  mats: Record<DimKey, LevelMaterial>,
): { kernel: string; strength: string; hook: string } {
  const key = [left, right].sort().join("+");
  if (key === "agency+relatedness") {
    return {
      kernel: "你改一件事的时候，通常不会把人留在外面。",
      strength: `${mats.agency.strength}，而且${mats.relatedness.strength}。`,
      hook: "你改事情时把人一起算进去",
    };
  }
  if (key === "agency+inquiry") {
    return {
      kernel: "你推进一件事时，会把原因一起追着走。",
      strength: `${mats.agency.strength}，而且${mats.inquiry.strength}。`,
      hook: "你一边做，一边把原因问完",
    };
  }
  return {
    kernel: "你更想先把人和道理对齐，而不是先把事情做掉。",
    strength: `${mats.relatedness.strength}，而且${mats.inquiry.strength}。`,
    hook: "你先把人和道理对齐",
  };
}

function holdBack(restraint: DimKey, material: LevelMaterial): string {
  if (restraint === "relatedness") {
    return `人的部分你收着：你${material.behavior}。`;
  }
  if (restraint === "agency") {
    return `真要动手时你退得很后：你${material.behavior}。`;
  }
  return `对原因你并不深挖：你${material.behavior}。`;
}

function tensionFrame(
  lead: DimKey,
  restraint: DimKey,
  context: DimKey,
  mats: Record<DimKey, LevelMaterial>,
): { kernel: string; dynamic: string; limit: string; prose: string; hook: string } {
  const pair = `${lead}>${restraint}`;
  const contextLine =
    context === "relatedness"
      ? `跟人时，你${mats.relatedness.behavior}。这抹不平你前面的拉扯。`
      : context === "agency"
        ? `至于动手，你${mats.agency.behavior}。`
        : `至于原因，你${mats.inquiry.behavior}。`;
  if (pair === "agency>inquiry") {
    const kernel = "你的手比你的解释先到。";
    const dynamic = "这两边在你这里是拧着的，你通常让行动赢，原因只留到够用。";
    const limit = mats.inquiry.limit;
    return {
      kernel,
      dynamic,
      limit,
      hook: "你先做，原因常常还空着",
      prose: `${kernel}你${mats.agency.behavior}。可你${mats.inquiry.behavior}。${dynamic}${contextLine}所以你改得了眼前的局面，对“为什么会这样”却常常只有一个刚够用的答案。`,
    };
  }
  if (pair === "inquiry>agency") {
    const kernel = "你想先看懂，再决定动不动。";
    const dynamic = "看懂和出手在抢你的时间，你通常把出手押后。";
    return {
      kernel,
      dynamic,
      limit: mats.agency.limit,
      hook: "你先看懂，手却靠后",
      prose: `${kernel}你${mats.inquiry.behavior}。行动则是另一回事：你${mats.agency.behavior}。${dynamic}${contextLine}`,
    };
  }
  if (pair === "agency>relatedness") {
    const kernel = "你想先把事做成，人不在这一步的中心。";
    const dynamic = "推进和靠近在抢你的同一段时间，靠近常常在你这里输掉。";
    return {
      kernel,
      dynamic,
      limit: mats.relatedness.limit,
      hook: "你先做成事，人被留在后面",
      prose: `${kernel}你${mats.agency.behavior}。关系上你${mats.relatedness.behavior}。${dynamic}${contextLine}`,
    };
  }
  if (pair === "relatedness>agency") {
    const kernel = "你先安顿人，动作因此慢下来。";
    const dynamic = "你经常只能先做一件：要么把人对齐，要么把事推开。";
    return {
      kernel,
      dynamic,
      limit: mats.agency.limit,
      hook: "你先安顿人，动作靠后",
      prose: `${kernel}你${mats.relatedness.behavior}。至于动手，你${mats.agency.behavior}。${dynamic}${contextLine}`,
    };
  }
  if (pair === "relatedness>inquiry") {
    const kernel = "你更相信相处里的感觉，不太把关系拆成原因。";
    const dynamic = "你要贴近，还是要把原因问穿，这两件事会互相耽误你。";
    return {
      kernel,
      dynamic,
      limit: mats.inquiry.limit,
      hook: "你靠相处做判断，很少把关系拆开",
      prose: `${kernel}你${mats.relatedness.behavior}。追问这边你${mats.inquiry.behavior}。${dynamic}${contextLine}`,
    };
  }
  const kernel = "你把事情想清楚的时候，往往是一个人想。";
  const dynamic = "想透和找人商量，对你来说常常是两条路。";
  return {
    kernel,
    dynamic,
    limit: mats.relatedness.limit,
    hook: "你一个人把事情想清楚",
    prose: `${kernel}你${mats.inquiry.behavior}。人的部分你${mats.relatedness.behavior}。${dynamic}${contextLine}`,
  };
}

function primacyFrame(
  lead: DimKey,
  others: readonly DimKey[],
  mats: Record<DimKey, LevelMaterial>,
): { kernel: string; dynamic: string; hook: string; prose: string } {
  const support = others
    .map((key) => {
      if (key === "agency") {
        return `动作上你${mats.agency.behavior}`;
      }
      if (key === "relatedness") {
        return `对人，你${mats.relatedness.behavior}`;
      }
      return `对原因，你${mats.inquiry.behavior}`;
    })
    .join("。");
  if (lead === "agency") {
    const kernel = "别人还在估要不要做的时候，你已经在动了。";
    const dynamic = "关系和原因都跟着你的速度，而不是反过来把你按住。";
    return {
      kernel,
      dynamic,
      hook: "你总比周围的人先动",
      prose: `${kernel}你${mats.agency.behavior}。${support}。${dynamic}`,
    };
  }
  if (lead === "relatedness") {
    const kernel = "你进入一件事，通常从人开始，不是从动作或分析开始。";
    const dynamic = "在你这里，事情能不能往前、原因够不够完整，都排在人有没有对齐后面。";
    return {
      kernel,
      dynamic,
      hook: "你从人开始进入一件事",
      prose: `${kernel}你${mats.relatedness.behavior}。${support}。${dynamic}`,
    };
  }
  const kernel = "你要先把一件事想通，才觉得自己真的进入了它。";
  const dynamic = "对你来说，动手和找人都排在这个理解后面。";
  return {
    kernel,
    dynamic,
    hook: "你要先想通才算进入一件事",
    prose: `${kernel}你${mats.inquiry.behavior}。${support}。${dynamic}`,
  };
}
