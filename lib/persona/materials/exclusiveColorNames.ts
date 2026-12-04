import type { ColorFamily, LightnessTone, SaturationTone } from "@/lib/persona/types";

/**
 * Exclusive color-name banks (素材，非固定一一对应).
 * Selection is deterministic from HSL — never from max dimension score.
 */
export const EXCLUSIVE_COLOR_NAMES: Record<ColorFamily, readonly string[]> = {
  red: [
    "赤焰红",
    "绯霞红",
    "烈阳红",
    "朱砂红",
    "榴火红",
    "丹霞红",
    "暮焰红",
    "灼华红",
  ],
  purple: [
    "星辉紫",
    "暮光紫",
    "鸢尾紫",
    "梦境紫",
    "琉璃紫",
    "烟罗紫",
    "玄晶紫",
    "紫陌",
  ],
  blue: [
    "深海蓝",
    "星河蓝",
    "苍穹蓝",
    "冰晶蓝",
    "雾岚蓝",
    "绀青蓝",
    "静海蓝",
    "夜航蓝",
  ],
  green: [
    "森林绿",
    "翡翠绿",
    "苔原绿",
    "晨露绿",
    "青瓷绿",
    "松烟绿",
    "翠微绿",
    "烟岚绿",
  ],
  yellow: [
    "曦光黄",
    "琥珀黄",
    "鎏金黄",
    "向日葵黄",
    "蜜蜡黄",
    "金萱黄",
    "暖沙黄",
    "晴空黄",
  ],
  pink: [
    "樱雾粉",
    "玫瑰粉",
    "晚霞粉",
    "蜜桃粉",
    "霞光粉",
    "桃夭粉",
    "胭脂粉",
    "柔霓粉",
  ],
  orange: [
    "柿火橙",
    "橘焰橙",
    "琥珀橙",
    "暖晖橙",
    "丹橘橙",
    "金盏橙",
  ],
  teal: [
    "潮汐青",
    "碧澜青",
    "湖光青",
    "雾汀青",
    "璃波青",
    "澄湾青",
  ],
  neutral: [
    "墨夜",
    "素笺",
    "银灰",
    "雾灰",
    "月白",
    "玄青",
    "霜色",
    "云母灰",
  ],
};

/** Prefer certain names for deep / bright / muted buckets within a family. */
export const NAME_BUCKET_BIAS: Record<
  ColorFamily,
  Partial<Record<LightnessTone | SaturationTone, readonly number[]>>
> = {
  red: {
    deep: [0, 4, 6],
    bright: [1, 2, 5],
    muted: [3, 7],
  },
  purple: {
    deep: [1, 4, 6],
    bright: [0, 2, 3],
    muted: [5, 7],
  },
  blue: {
    deep: [0, 5, 7],
    bright: [1, 2, 3],
    muted: [4, 6],
  },
  green: {
    deep: [0, 5, 6],
    bright: [1, 3, 4],
    muted: [2, 7],
  },
  yellow: {
    deep: [1, 4, 5],
    bright: [0, 2, 3],
    muted: [6, 7],
  },
  pink: {
    deep: [2, 6],
    bright: [0, 1, 3],
    muted: [4, 5, 7],
  },
  orange: {
    deep: [0, 4],
    bright: [1, 2, 3],
    muted: [5],
  },
  teal: {
    deep: [0, 4],
    bright: [1, 2],
    muted: [3, 5],
  },
  neutral: {
    deep: [0, 5],
    bright: [1, 4],
    mid: [2, 3, 7],
    muted: [2, 3, 6],
  },
};
