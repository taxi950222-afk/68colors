/**
 * Dimension meaning (independent axes; high ≠ good, low ≠ defect):
 * - red: Agency — 主动介入、改变和推动现实
 * - green: Relatedness — 通过关系、互动和共鸣参与世界
 * - blue: Inquiry — 通过观察、分析和理解规律认识世界
 */
export const DIMENSION_LABELS = {
  red: "能动",
  green: "联结",
  blue: "探究",
} as const;

export const DIMENSION_EN = {
  red: "Agency",
  green: "Relatedness",
  blue: "Inquiry",
} as const;

export const DIMENSION_FULL = {
  red: "能动性",
  green: "联结性",
  blue: "探究性",
} as const;
