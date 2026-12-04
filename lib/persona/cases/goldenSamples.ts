/**
 * Golden Samples — quality baseline for the dynamic persona engine.
 * These 10 score triples are regression fixtures, not a hand-written catalog.
 */

export const GOLDEN_SAMPLE_COUNT = 10;

export type GoldenSample = {
  id: string;
  redScore: number;
  greenScore: number;
  blueScore: number;
  cover: string;
  /** Expected persona title prefix+型 (independent of color name). */
  expectedPersonaTitle: string;
  /** Expected exclusive color name (locked to RGB/HSL naming). */
  expectedExclusiveColorName: string;
  /** Must NOT appear in generated copy for this sample. */
  forbiddenPhrases?: readonly string[];
};

export const GOLDEN_SAMPLES: readonly GoldenSample[] = [
  {
    id: "100-100-100",
    redScore: 100,
    greenScore: 100,
    blueScore: 100,
    cover: "三高满格",
    expectedPersonaTitle: "开拓者型",
    expectedExclusiveColorName: "素笺",
  },
  {
    id: "100-10-100",
    redScore: 100,
    greenScore: 10,
    blueScore: 100,
    cover: "高能动·低联结·高探究",
    expectedPersonaTitle: "独行者型",
    expectedExclusiveColorName: "柔霓粉",
  },
  {
    id: "10-100-100",
    redScore: 10,
    greenScore: 100,
    blueScore: 100,
    cover: "低能动·高联结·高探究",
    expectedPersonaTitle: "思辨者型",
    expectedExclusiveColorName: "碧澜青",
  },
  {
    id: "100-100-10",
    redScore: 100,
    greenScore: 100,
    blueScore: 10,
    cover: "高能动·高联结·低探究",
    expectedPersonaTitle: "创造者型",
    expectedExclusiveColorName: "琥珀黄",
  },
  {
    id: "0-0-0",
    redScore: 0,
    greenScore: 0,
    blueScore: 0,
    cover: "三低",
    expectedPersonaTitle: "守望者型",
    expectedExclusiveColorName: "墨夜",
    forbiddenPhrases: ["缺陷", "无能", "消极", "懒惰", "冷漠", "愚钝"],
  },
  {
    id: "50-50-50",
    redScore: 50,
    greenScore: 50,
    blueScore: 50,
    cover: "三中",
    expectedPersonaTitle: "均衡者型",
    expectedExclusiveColorName: "银灰",
  },
  {
    id: "100-30-20",
    redScore: 100,
    greenScore: 30,
    blueScore: 20,
    cover: "红色维度突出",
    expectedPersonaTitle: "引领者型",
    expectedExclusiveColorName: "榴火红",
  },
  {
    id: "20-100-30",
    redScore: 20,
    greenScore: 100,
    blueScore: 30,
    cover: "绿色维度突出",
    expectedPersonaTitle: "共鸣者型",
    expectedExclusiveColorName: "青瓷绿",
  },
  {
    id: "20-30-100",
    redScore: 20,
    greenScore: 30,
    blueScore: 100,
    cover: "蓝色维度突出",
    expectedPersonaTitle: "探索者型",
    expectedExclusiveColorName: "雾岚蓝",
  },
  {
    id: "70-70-70",
    redScore: 70,
    greenScore: 70,
    blueScore: 70,
    cover: "三维均衡偏高（非三高）",
    expectedPersonaTitle: "澄明者型",
    expectedExclusiveColorName: "霜色",
    forbiddenPhrases: ["三高", "开拓者"],
  },
] as const;

export function assertGoldenSampleCount(): void {
  if (GOLDEN_SAMPLES.length !== GOLDEN_SAMPLE_COUNT) {
    throw new Error(
      `Expected ${GOLDEN_SAMPLE_COUNT} golden samples (found ${GOLDEN_SAMPLES.length}).`,
    );
  }
}

assertGoldenSampleCount();

/** @deprecated Use GOLDEN_SAMPLES — kept for older imports during transition. */
export const PHASE1_SEEDS = GOLDEN_SAMPLES;
export const PHASE1_CASE_COUNT = GOLDEN_SAMPLE_COUNT;
