import { scoreBand, type Band, type ChromaScores } from "@/lib/scoring/scoring";

export type ResultCopy = {
  red: string;
  green: string;
  blue: string;
  combo: string;
  disclaimer: string;
};

export const RESULT_DISCLAIMER =
  "本测试用于娱乐与自我探索，不构成专业心理测评或诊断。";

export function buildResultCopy(scores: ChromaScores): ResultCopy {
  const red = scoreBand(scores.redScore);
  const green = scoreBand(scores.greenScore);
  const blue = scoreBand(scores.blueScore);

  return {
    red: RED_COPY[red],
    green: GREEN_COPY[green],
    blue: BLUE_COPY[blue],
    combo: comboCopy(red, green, blue),
    disclaimer: RESULT_DISCLAIMER,
  };
}

const RED_COPY: Record<Band, string> = {
  low: "相比主动推动，你可能更愿意先观察局势，再决定是否介入。",
  mid: "面对需要行动的时刻，你会在合适的时机推进，而不是一味等待。",
  high: "你更倾向于主动推动事情发生。面对需要决定和行动的情况，你通常更容易从想法进入实践。",
};

const GREEN_COPY: Record<Band, string> = {
  low: "你更习惯把注意力放在事情本身，关系中的感受不一定会成为第一考虑。",
  mid: "你会留意人与人之间的连接，也会在需要时维护关系的稳定。",
  high: "你比较重视人与人之间的连接，也更容易关注关系中的感受与稳定。",
};

const BLUE_COPY: Record<Band, string> = {
  low: "相比长时间分析，你可能更倾向于直接进入行动。",
  mid: "你会在理解与行动之间切换，既收集信息，也不让分析无限延长。",
  high: "面对不确定时，你更愿意先把问题看清楚，再决定怎么走。",
};

function comboCopy(red: Band, green: Band, blue: Band): string {
  const highs = [
    red === "high" ? "red" : null,
    green === "high" ? "green" : null,
    blue === "high" ? "blue" : null,
  ].filter((item): item is "red" | "green" | "blue" => item !== null);

  if (highs.length === 3) {
    return "你的三种倾向都较为活跃，通常能够在行动、关系与思考之间切换。";
  }
  if (highs.includes("red") && highs.includes("blue")) {
    return "你可能同时具有较强的行动与分析倾向，容易在理解问题后迅速进入执行。";
  }
  if (highs.includes("red") && highs.includes("green")) {
    return "你更容易把主动性用于人与人的协作、组织和推动。";
  }
  if (highs.includes("green") && highs.includes("blue")) {
    return "你可能同时重视关系稳定与理性判断。";
  }
  if (red === "low" && green === "low" && blue === "low") {
    return "你的三种倾向都比较克制，节奏往往更慢、更内收。";
  }
  return "你的色谱由行动、连接与理解共同构成，没有单一标签可以概括。";
}
