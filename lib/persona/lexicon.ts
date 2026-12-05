import type { ColorFamily } from "@/lib/persona/types";

export type FamilyLexicon = {
  colorName: string;
  core: readonly string[];
  extended: readonly string[];
};

/**
 * Color-family symbolism only. These words describe the RGB hue's visual mood.
 * They must not become the personality portrait; dimension scores own that.
 */
export const FAMILY_LEXICON: Record<ColorFamily, FamilyLexicon> = {
  red: {
    colorName: "红色",
    core: ["热情", "勇敢", "力量"],
    extended: ["勇气", "热忱", "自信", "果断", "活力", "魄力"],
  },
  purple: {
    colorName: "紫色",
    core: ["高贵", "优雅", "神秘"],
    extended: ["尊贵", "远见", "深邃", "华贵"],
  },
  green: {
    colorName: "绿色",
    core: ["生命", "和谐", "希望"],
    extended: ["温和", "包容", "平衡", "亲和力", "成长", "共鸣"],
  },
  blue: {
    colorName: "蓝色",
    core: ["理性", "沉静", "智慧"],
    extended: ["冷静", "深邃", "可靠", "洞察力", "专注", "思辨"],
  },
  yellow: {
    colorName: "黄色",
    core: ["阳光", "乐观", "创造"],
    extended: ["明朗", "灵感", "自由", "好奇", "感染力", "活力"],
  },
  pink: {
    colorName: "粉色",
    core: ["温柔", "浪漫", "感性"],
    extended: ["柔和", "细腻", "善意", "想象力", "温暖", "共情"],
  },
  // Transitional / neutral — still first-class for RGB edge cases
  orange: {
    colorName: "橙色",
    core: ["热忱", "明朗", "力量"],
    extended: ["活力", "开放", "感染力", "勇气"],
  },
  teal: {
    colorName: "青绿色",
    core: ["清澈", "平衡", "沉静"],
    extended: ["洞察", "秩序", "生长", "清晰"],
  },
  neutral: {
    colorName: "灰调",
    core: ["克制", "沉稳", "留白"],
    extended: ["内敛", "清晰", "边界感", "安静"],
  },
};
