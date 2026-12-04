import type { Band } from "@/lib/scoring/scoring";

type PairKey = `${Band}-${Band}`;

/** Agency × Relatedness — 行动与联结如何互相塑形 */
export const PAIR_AGENCY_RELATEDNESS: Record<PairKey, string> = {
  "high-high": "你推动事情时，也常把人一并带上，让改变发生在关系之中",
  "high-mid": "你先开路，再按需要把合适的人请进进程",
  "high-low": "你习惯独自破局，把能量留给行动本身，而非反复协调",
  "mid-high": "你在共鸣中寻找节奏，行动会跟着关系场一起成形",
  "mid-mid": "行动与联结彼此校准，既不躁进，也不疏离",
  "mid-low": "你推进时更依赖自己的判断，关系投入保持克制",
  "low-high": "你更常通过理解与对齐来参与，出手前先把人心安放好",
  "low-mid": "你观望时仍保持可沟通的温度，行动留给真正必要的时刻",
  "low-low": "你把行动与深交都收得很省，参与世界的方式高度选择性",
};

/** Agency × Inquiry — 行动与探究如何互相塑形 */
export const PAIR_AGENCY_INQUIRY: Record<PairKey, string> = {
  "high-high": "你边推进边拆解，用行动验证理解，也用理解校准下一步",
  "high-mid": "你先迈出去，分析跟在行动之后，够用就继续",
  "high-low": "你以实践为第一语言，答案往往在做成之后才显影",
  "mid-high": "你先把机制看清几分，再决定用力的方向",
  "mid-mid": "思考与行动交替出现，既不盲冲，也不困在分析里",
  "mid-low": "你按经验推进，探究点到为止，效率优先",
  "low-high": "你宁可先读懂结构，再选择是否介入现实",
  "low-mid": "你在观望中补充信息，出手门槛高于好奇本身",
  "low-low": "你既不急着行动，也不急着穷尽解释，节奏内收而稳定",
};

/** Relatedness × Inquiry — 联结与探究如何互相塑形 */
export const PAIR_RELATEDNESS_INQUIRY: Record<PairKey, string> = {
  "high-high": "你把人心与事理放在同一视野里，既听懂感受，也追问原因",
  "high-mid": "你先对齐关系，再按需要补上关键解释",
  "high-low": "你更信任现场的共鸣与回应，少把关系问题过度理论化",
  "mid-high": "你在理解机制的同时，保留与人商量的空间",
  "mid-mid": "交流与分析保持平衡，既能靠近，也能把问题说清楚",
  "mid-low": "你用清楚表达维持联系，不深挖每一个情绪与因果",
  "low-high": "你独自深入结构，理解完成后再决定要不要分享",
  "low-mid": "你选择性交流，探究也更偏向个人判断",
  "low-low": "你把深交与深究都留给少数时刻，日常保持简洁边界",
};

export function pairLine(
  table: Record<PairKey, string>,
  left: Band,
  right: Band,
): string {
  return table[`${left}-${right}`];
}
