import { DIMENSION_FULL } from "@/lib/copy/dimensions";
import { scoreBand, type Band, type NormalizedScores } from "@/lib/scoring/scoring";

export type ResultCopy = {
  red: string;
  green: string;
  blue: string;
  combo: string;
  disclaimer: string;
};

export const RESULT_DISCLAIMER =
  "本测试用于娱乐与自我探索，不构成专业心理测评或诊断。三个维度相互独立，高分与低分只表示倾向强弱，不表示优劣。";

/**
 * Dimension explanations describe tendency strength only —
 * never type labels (红色型等) or value judgments.
 */
export function buildResultCopy(scores: NormalizedScores): ResultCopy {
  const red = scoreBand(scores.redScore);
  const green = scoreBand(scores.greenScore);
  const blue = scoreBand(scores.blueScore);

  return {
    red: RED_COPY[red],
    green: GREEN_COPY[green],
    blue: BLUE_COPY[blue],
    combo: comboCopy(red, green, blue, scores),
    disclaimer: RESULT_DISCLAIMER,
  };
}

const RED_COPY: Record<Band, string> = {
  low: `${DIMENSION_FULL.red}（Agency）：你较少主动介入或推动改变，更常先观察或等待时机。这只是行动节奏上的倾向，不是缺陷。`,
  mid: `${DIMENSION_FULL.red}（Agency）：你会在合适的时候介入现实、推动事情，也会在需要时先观望。主动性会随情境起伏。`,
  high: `${DIMENSION_FULL.red}（Agency）：你更常主动介入现实、发起行动并推动改变。面对阻碍时也更容易寻找办法继续推进。`,
};

const GREEN_COPY: Record<Band, string> = {
  low: `${DIMENSION_FULL.green}（Relatedness）：你更关注事情本身与明确信息，不一定会深入揣测他人未说出口的感受。这是联结方式上的倾向。`,
  mid: `${DIMENSION_FULL.green}（Relatedness）：你会理解他人并回应，也会在关系与事务之间切换。联结深度会随情境调整。`,
  high: `${DIMENSION_FULL.green}（Relatedness）：你更常通过理解、交流与共同参与来建立联系，也更容易留意对方真正在意的地方。`,
};

const BLUE_COPY: Record<Band, string> = {
  low: `${DIMENSION_FULL.blue}（Inquiry）：你更常先把握可用信息并行动，不一定持续深挖机制。这是认识方式上的倾向，不是不足。`,
  mid: `${DIMENSION_FULL.blue}（Inquiry）：你会在需要时查找解释与比较信息，也会在够用时停下。探究深度随问题而定。`,
  high: `${DIMENSION_FULL.blue}（Inquiry）：你更常通过观察、分析与寻找原因来理解事物机制，也更容易把解释补全。`,
};

function comboCopy(
  red: Band,
  green: Band,
  blue: Band,
  scores: NormalizedScores,
): string {
  const highs = [
    red === "high" ? DIMENSION_FULL.red : null,
    green === "high" ? DIMENSION_FULL.green : null,
    blue === "high" ? DIMENSION_FULL.blue : null,
  ].filter((item): item is (typeof DIMENSION_FULL)[keyof typeof DIMENSION_FULL] => item !== null);

  const scoreLine = `当前组合：能动性 ${scores.redScore} · 平衡性 ${scores.greenScore} · 审视性 ${scores.blueScore}。专属颜色由这三个分数共同决定，不是单一类型标签。`;

  if (highs.length === 3) {
    return `${scoreLine} 三种倾向都较活跃，你会在行动、平衡与审视之间切换。`;
  }
  if (highs.length === 2) {
    return `${scoreLine} 相对突出的是${highs[0]}与${highs[1]}的组合，共同塑造你的色谱。`;
  }
  if (highs.length === 1) {
    return `${scoreLine} 相对更明显的是${highs[0]}，同时另两个维度仍参与你的颜色构成。`;
  }
  if (red === "low" && green === "low" && blue === "low") {
    return `${scoreLine} 三种倾向都较克制，节奏更内收；这同样是一种有效的组合，不是缺陷。`;
  }
  return `${scoreLine} 三个维度处于相对均衡或中等区间，颜色由整体组合呈现。`;
}
