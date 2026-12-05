import type { DimKey, LevelMaterial } from "@/lib/persona/narrative/materials";
import { toScoreLevel } from "@/lib/persona/narrative/materials";

/**
 * Copy grain: 5 steps per dimension. Scores, colors, and titles stay on the 11-point grid.
 * Anchors sit inside the existing high/mid/low cuts so 70 and 100 do not share a paragraph.
 */

export const COPY_BAND_COUNT = 5;

const ANCHORS = [10, 40, 60, 80, 100] as const;

export type CopyAnchor = (typeof ANCHORS)[number];

export function copyAnchor(score: number): CopyAnchor {
  const level = toScoreLevel(score);
  if (level <= 20) {
    return 10;
  }
  if (level <= 40) {
    return 40;
  }
  if (level <= 60) {
    return 60;
  }
  if (level <= 80) {
    return 80;
  }
  return 100;
}

const BANDS: Record<DimKey, Record<CopyAnchor, LevelMaterial>> = {
  agency: {
    10: band(
      "先看，很少主动出手",
      "先确认这件事值得你动手",
      "你不会被一时的冲动带走",
      "你看太久的时候，事情会停在原地",
    ),
    40: band(
      "能做，但会挑时机",
      "平时把节奏留在你手里",
      "你出手时通常踩在点上",
      "动手之前的那段铺垫，你参与得少",
    ),
    60: band(
      "在做和等之间按情况换",
      "你既不想冒进，也不想干等",
      "你能跟着场面调整速度",
      "旁边的人有时看不清你下一回会快还是会停",
    ),
    80: band(
      "习惯先做",
      "你靠先做看清后面的路",
      "停着的事容易被你启动",
      "你先做的代价，常常要事后才看清",
    ),
    100: band(
      "默认自己先动",
      "你要看见局面因自己而动",
      "别人还在犹豫时，事情已经被你推开",
      "你走在前面的时候，商量往往还没发生",
    ),
  },
  relatedness: {
    10: band(
      "很少深交，联系收着",
      "你不想被来往占满",
      "你能独自把一件事做完",
      "不少消息只在来往里出现，你会听不到",
    ),
    40: band(
      "会回应，但深度自己挑",
      "关系要由你选过",
      "你投入的地方比较稳",
      "没被你选中的人，很难进入你的决定",
    ),
    60: band(
      "能靠近，也能抽身",
      "你要进退都留有余地",
      "你既不会粘住，也不会突然消失",
      "对方若想要一个确定的位置，会感到你忽远忽近",
    ),
    80: band(
      "会把人带进决定，也在意自己有没有被听见",
      "你要在关系里不是可有可无的",
      "别人比较愿意把真实想法交给你",
      "一旦你感觉被排除，参与会明显冷下来",
    ),
    100: band(
      "默认要把人和人对齐",
      "你要彼此是真的连着的",
      "散掉的合作能被你接回来",
      "别人只想把事做完时，你仍会停下来处理关系",
    ),
  },
  inquiry: {
    10: band(
      "信眼前的结果，够用就不再问",
      "你不必把每件事都解释通",
      "你判断得快，不困在道理里",
      "结果背后的原因，你很少再看一眼",
    ),
    40: band(
      "会看，但只补到问题解决",
      "你弄明白是为了把眼前的事做完",
      "该查的时候你查得动",
      "问题一旦解开，更深的原因你就放下了",
    ),
    60: band(
      "想到够清楚就停",
      "你要清楚，但不要过清楚",
      "你既不靠感觉硬上，也不钻进分析里",
      "你停下的那条线，有时划得偏早",
    ),
    80: band(
      "先问原因，把结构看清",
      "你要知道它是怎么连起来的",
      "别人含混带过的地方，你看得更细",
      "结构没看完时，你会不愿意给出结论",
    ),
    100: band(
      "默认要把前因后果问完",
      "你要把来龙去脉问闭合",
      "你能把一件事的前后说圆",
      "没问完之前，你很难接受一个不完整的决定",
    ),
  },
};

function band(behavior: string, need: string, strength: string, limit: string): LevelMaterial {
  return {
    tendency: behavior,
    behavior,
    need,
    strength,
    limit,
  };
}

export function bandMaterial(dimension: DimKey, score: number): LevelMaterial {
  return BANDS[dimension][copyAnchor(score)];
}
