/**
 * 11 discrete score levels (0,10,…,100) × 3 dimensions = 33 base phrases.
 * Positive framing only — low ≠ defect.
 */

export const SCORE_LEVELS = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100] as const;

export type ScoreLevel = (typeof SCORE_LEVELS)[number];

export function toScoreLevel(score: number): ScoreLevel {
  const clamped = Math.min(100, Math.max(0, Math.round(score / 10) * 10));
  return clamped as ScoreLevel;
}

export function levelIndex(score: number): number {
  return SCORE_LEVELS.indexOf(toScoreLevel(score));
}

/** Agency (red) — 主动介入现实的倾向 */
export const AGENCY_LEVELS: Record<ScoreLevel, string> = {
  0: "极少主动介入，更愿把行动留到时机足够清晰之时",
  10: "行动欲很低，习惯先观望，再决定是否出手",
  20: "偏审慎，只有必要时才会推动改变",
  30: "能行动，但更常把推进交给环境或他人先启动",
  40: "会在关键节点介入，整体节奏仍偏稳妥",
  50: "行动与等待大致平衡，能按情境切换",
  60: "较常主动推进，也会在阻力前稍作调整",
  70: "习惯先迈一步，再用行动打开局面",
  80: "果断介入现实，敢于把未完成的想法付诸实践",
  90: "强烈的破局欲，遇阻也倾向立刻寻找替代路径",
  100: "以推动改变为默认姿态，几乎总是最先行动的人",
};

/** Relatedness (green) — 通过关系参与世界的倾向 */
export const RELATEDNESS_LEVELS: Record<ScoreLevel, string> = {
  0: "极少主动深交，把大部分能量留给个人空间",
  10: "联结很克制，只与少数必要关系保持联络",
  20: "偏独立，交流以清楚表达为主，不深究情绪暗流",
  30: "能回应他人，但更珍惜边界与独处",
  40: "会建立联系，深度与频率仍有所选择",
  50: "既能靠近也能抽离，关系投入保持弹性",
  60: "较关注他人状态，愿意在分歧中寻找沟通空间",
  70: "善于理解与回应，常把人带进共同决策",
  80: "以共鸣为重要参与方式，重视被包括与被听见",
  90: "高度敏感于关系场，主动维系和谐与共同感",
  100: "以深度联结为默认路径，几乎总在把人与人重新对齐",
};

/** Inquiry (blue) — 通过理解机制认识世界的倾向 */
export const INQUIRY_LEVELS: Record<ScoreLevel, string> = {
  0: "很少追问机制，更信任直观经验与结果本身",
  10: "探究欲很低，够用就不继续拆解",
  20: "偏重实用判断，只在必要时查找说明",
  30: "能分析，但不愿在细节里停留太久",
  40: "会补信息，深度以解决问题为限",
  50: "分析与经验并用，探究停在够清楚之处",
  60: "较常比较不同解释，想弄清关键因素",
  70: "习惯追问原因与前提，把问题摊开再判断",
  80: "深入拆解机制，享受把结构看清楚的过程",
  90: "强烈的思辨欲，争议与未知都会被你继续推演",
  100: "以穷尽理解为默认姿态，几乎总要把因果补全",
};

export function agencyLine(score: number): string {
  return AGENCY_LEVELS[toScoreLevel(score)];
}

export function relatednessLine(score: number): string {
  return RELATEDNESS_LEVELS[toScoreLevel(score)];
}

export function inquiryLine(score: number): string {
  return INQUIRY_LEVELS[toScoreLevel(score)];
}
