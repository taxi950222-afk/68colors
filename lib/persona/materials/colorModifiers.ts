import type { LightnessTone, SaturationTone } from "@/lib/persona/types";

/** Phrases derived from HSL lightness / saturation — not from dimension scores. */
export const LIGHTNESS_MODIFIERS: Record<LightnessTone, string> = {
  deep: "深沉内敛",
  mid: "沉稳有度",
  bright: "明朗开阔",
};

export const SATURATION_MODIFIERS: Record<SaturationTone, string> = {
  muted: "含蓄低语",
  soft: "柔和铺展",
  vivid: "鲜明夺目",
};

export const LIGHTNESS_CLOSING: Record<LightnessTone, string> = {
  deep: "深色里也有清楚的轮廓",
  mid: "不必最响，也能被记住",
  bright: "亮处行走，也留得出余地",
};

export function colorMoodLine(
  lightness: LightnessTone,
  saturation: SaturationTone,
): string {
  return `${LIGHTNESS_MODIFIERS[lightness]}，又${SATURATION_MODIFIERS[saturation]}`;
}
