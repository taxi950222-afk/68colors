/**
 * Dimension meaning (independent axes; high ≠ good, low ≠ defect):
 * - red: Agency — 主动介入、改变和推动现实
 * - green: Relatedness — 通过关系、互动和共鸣参与世界
 * - blue: Inquiry — 通过观察、分析和理解规律认识世界
 */
export const DIMENSION_LABELS = {
  red: "能动",
  green: "平衡",
  blue: "审视",
} as const;

export const DIMENSION_EN = {
  red: "Agency",
  green: "Relatedness",
  blue: "Inquiry",
} as const;

export const DIMENSION_FULL = {
  red: "能动性",
  green: "平衡性",
  blue: "审视性",
} as const;
