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
  0: "你很少主动介入，更愿意把行动留到时机足够清楚的时候",
  10: "你的行动欲很低，习惯先观望，再决定要不要出手",
  20: "你偏审慎，只有必要时才会推动改变",
  30: "你能行动，但更常让环境和他人先启动",
  40: "你会在关键节点介入，整体节奏仍偏稳妥",
  50: "你的行动与等待大致平衡，能按情境切换",
  60: "你较常主动推进，也会在阻力前稍作调整",
  70: "你习惯先迈一步，再用行动打开局面",
  80: "你果断介入现实，敢于把未完成的想法付诸实践",
  90: "你有强烈的破局欲，遇阻也倾向立刻寻找替代路径",
  100: "你以推动改变为默认姿态，几乎总是最先行动的人",
};

/** Relatedness (green) — 通过关系参与世界的倾向 */
export const RELATEDNESS_LEVELS: Record<ScoreLevel, string> = {
  0: "你很少主动深交，把大部分能量留给自己的空间",
  10: "你的联结很克制，只与少数必要的人保持联络，也更习惯独立",
  20: "你偏独立，交流以清楚表达为主，不深究情绪暗流",
  30: "你能回应他人，但更珍惜边界与独处",
  40: "你会建立联系，深度和频率仍有所选择",
  50: "你既能靠近也能抽离，关系投入保持弹性",
  60: "你较关注他人的状态，愿意在分歧里寻找沟通空间",
  70: "你善于理解与回应，常把人带进共同决定",
  80: "你把共鸣当作重要的参与方式，重视被包括、被听见",
  90: "你对关系里的气氛很敏感，会主动维系和谐与共同感",
  100: "你以深度联结为默认路径，几乎总在把人与人重新对齐",
};

/** Inquiry (blue) — 通过理解机制认识世界的倾向 */
export const INQUIRY_LEVELS: Record<ScoreLevel, string> = {
  0: "你很少追问机制，更信任直观经验和眼前的结果",
  10: "你的探究欲很低，觉得够用就不继续拆解",
  20: "你偏重实用判断，只在必要时才去查找说明",
  30: "你能分析，但不愿在细节里停留太久",
  40: "你会补上需要的信息，深度以把问题解决为限",
  50: "你把分析和经验一起用，探究停在够清楚的地方",
  60: "你较常比较不同解释，想弄清关键因素",
  70: "你习惯追问原因和前提，把问题摊开再判断",
  80: "你喜欢深入拆解机制，把结构看清楚",
  90: "你有强烈的思辨欲，争议和未知都会被你继续推演",
  100: "你以穷尽理解为默认姿态，几乎总要把因果补全",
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
