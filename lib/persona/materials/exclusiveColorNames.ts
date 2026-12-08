import type { ColorFamily, LightnessTone, SaturationTone } from "@/lib/persona/types";

export type ColorNameChroma = SaturationTone; // muted | soft | vivid
export type ColorNameDepth = LightnessTone; // deep | mid | bright

/**
 * Appearance prototype for an exclusive color name.
 * Selection picks the nearest proto inside the classified family.
 */
export type ColorNameProto = {
  name: string;
  /** Optional hue lean within the family (degrees). */
  h?: number;
  /** Target saturation 0–1. */
  s: number;
  /** Target lightness 0–1. */
  l: number;
  chroma: ColorNameChroma;
  depth: ColorNameDepth;
};

/**
 * Per-family poetic names with HSL appearance anchors.
 * Names are matched to the user's RGB — never drawn by seed alone.
 */
export const COLOR_NAME_PROTOS: Record<ColorFamily, readonly ColorNameProto[]> = {
  red: [
    { name: "赤焰红", h: 8, s: 0.92, l: 0.42, chroma: "vivid", depth: "mid" },
    { name: "绯霞红", h: 355, s: 0.72, l: 0.62, chroma: "soft", depth: "bright" },
    { name: "烈阳红", h: 12, s: 0.95, l: 0.5, chroma: "vivid", depth: "mid" },
    { name: "朱砂红", h: 5, s: 0.55, l: 0.38, chroma: "soft", depth: "deep" },
    { name: "榴火红", h: 10, s: 0.88, l: 0.36, chroma: "vivid", depth: "deep" },
    { name: "丹霞红", h: 2, s: 0.7, l: 0.55, chroma: "soft", depth: "bright" },
    { name: "暮焰红", h: 8, s: 0.45, l: 0.28, chroma: "muted", depth: "deep" },
    { name: "陶朱红", h: 15, s: 0.35, l: 0.58, chroma: "muted", depth: "mid" },
  ],
  orange: [
    { name: "柿火橙", h: 22, s: 0.9, l: 0.38, chroma: "vivid", depth: "deep" },
    { name: "橘焰橙", h: 28, s: 0.95, l: 0.52, chroma: "vivid", depth: "mid" },
    { name: "琥珀橙", h: 32, s: 0.75, l: 0.45, chroma: "soft", depth: "mid" },
    // Dusty sand / taupe-orange — not a glowing “暖晖” read.
    { name: "沙褐橙", h: 30, s: 0.22, l: 0.5, chroma: "muted", depth: "mid" },
    { name: "丹橘橙", h: 18, s: 0.85, l: 0.48, chroma: "vivid", depth: "mid" },
    { name: "金盏橙", h: 36, s: 0.95, l: 0.55, chroma: "vivid", depth: "bright" },
  ],
  yellow: [
    { name: "曦光黄", h: 52, s: 0.9, l: 0.7, chroma: "vivid", depth: "bright" },
    { name: "琥珀黄", h: 48, s: 0.85, l: 0.48, chroma: "vivid", depth: "mid" },
    { name: "鎏金黄", h: 45, s: 0.8, l: 0.55, chroma: "vivid", depth: "mid" },
    { name: "向日葵黄", h: 55, s: 0.95, l: 0.58, chroma: "vivid", depth: "mid" },
    { name: "蜜蜡黄", h: 42, s: 0.55, l: 0.42, chroma: "soft", depth: "mid" },
    { name: "金萱黄", h: 70, s: 0.85, l: 0.45, chroma: "vivid", depth: "mid" },
    { name: "暖沙黄", h: 40, s: 0.25, l: 0.55, chroma: "muted", depth: "mid" },
    { name: "晴空黄", h: 58, s: 0.35, l: 0.72, chroma: "muted", depth: "bright" },
  ],
  green: [
    { name: "森林绿", h: 140, s: 0.55, l: 0.32, chroma: "soft", depth: "deep" },
    { name: "翡翠绿", h: 155, s: 0.85, l: 0.48, chroma: "vivid", depth: "mid" },
    { name: "苔原绿", h: 130, s: 0.28, l: 0.42, chroma: "muted", depth: "mid" },
    { name: "晨露绿", h: 145, s: 0.7, l: 0.68, chroma: "soft", depth: "bright" },
    { name: "青瓷绿", h: 160, s: 0.45, l: 0.58, chroma: "soft", depth: "bright" },
    // #75766C — olive-grey soot; keep it off #33804D so that hex stays 森林绿.
    { name: "松烟绿", h: 66, s: 0.044, l: 0.443, chroma: "muted", depth: "mid" },
    { name: "翠微绿", h: 142, s: 0.75, l: 0.42, chroma: "vivid", depth: "mid" },
    { name: "烟岚绿", h: 148, s: 0.18, l: 0.55, chroma: "muted", depth: "mid" },
  ],
  teal: [
    { name: "潮汐青", h: 175, s: 0.7, l: 0.35, chroma: "soft", depth: "deep" },
    { name: "碧澜青", h: 180, s: 0.9, l: 0.55, chroma: "vivid", depth: "mid" },
    { name: "湖光青", h: 170, s: 0.55, l: 0.58, chroma: "soft", depth: "bright" },
    { name: "雾汀青", h: 178, s: 0.22, l: 0.55, chroma: "muted", depth: "mid" },
    { name: "璃波青", h: 185, s: 0.75, l: 0.48, chroma: "vivid", depth: "mid" },
    { name: "澄湾青", h: 172, s: 0.4, l: 0.65, chroma: "soft", depth: "bright" },
  ],
  blue: [
    { name: "克莱因蓝", h: 220, s: 0.75, l: 0.28, chroma: "soft", depth: "deep" },
    { name: "风鸢蓝", h: 230, s: 0.85, l: 0.5, chroma: "vivid", depth: "mid" },
    { name: "苍穹蓝", h: 210, s: 0.7, l: 0.58, chroma: "soft", depth: "bright" },
    { name: "冰晶蓝", h: 200, s: 0.65, l: 0.72, chroma: "soft", depth: "bright" },
    { name: "雾岚蓝", h: 215, s: 0.25, l: 0.55, chroma: "muted", depth: "mid" },
    { name: "绀青蓝", h: 235, s: 0.55, l: 0.35, chroma: "soft", depth: "deep" },
    { name: "静海蓝", h: 205, s: 0.5, l: 0.48, chroma: "soft", depth: "mid" },
    { name: "夜航蓝", h: 225, s: 0.4, l: 0.22, chroma: "muted", depth: "deep" },
  ],
  purple: [
    { name: "星辉紫", h: 275, s: 0.85, l: 0.52, chroma: "vivid", depth: "mid" },
    { name: "暮光紫", h: 285, s: 0.55, l: 0.32, chroma: "soft", depth: "deep" },
    { name: "鸢尾紫", h: 270, s: 0.7, l: 0.48, chroma: "soft", depth: "mid" },
    { name: "梦境紫", h: 290, s: 0.65, l: 0.62, chroma: "soft", depth: "bright" },
    { name: "琉璃紫", h: 265, s: 0.8, l: 0.55, chroma: "vivid", depth: "mid" },
    { name: "烟罗紫", h: 280, s: 0.22, l: 0.5, chroma: "muted", depth: "mid" },
    { name: "玄晶紫", h: 272, s: 0.5, l: 0.25, chroma: "muted", depth: "deep" },
    { name: "紫陌", h: 295, s: 0.35, l: 0.58, chroma: "muted", depth: "bright" },
  ],
  pink: [
    { name: "樱雾紫", h: 300, s: 0.12, l: 0.55, chroma: "muted", depth: "mid" },
    { name: "玫瑰粉", h: 330, s: 0.7, l: 0.55, chroma: "soft", depth: "mid" },
    // #FF8B9A — sunset rose; hue wraps into pink, not 绯霞红.
    { name: "晚霞粉", h: 352.2, s: 1, l: 0.773, chroma: "vivid", depth: "bright" },
    { name: "蜜桃粉", h: 350, s: 0.55, l: 0.72, chroma: "soft", depth: "bright" },
    { name: "霞光粉", h: 335, s: 0.45, l: 0.65, chroma: "muted", depth: "bright" },
    { name: "桃夭粉", h: 345, s: 0.55, l: 0.68, chroma: "soft", depth: "bright" },
    { name: "胭脂粉", h: 350, s: 0.7, l: 0.42, chroma: "soft", depth: "mid" },
    { name: "柔霓粉", h: 320, s: 0.9, l: 0.55, chroma: "vivid", depth: "mid" },
  ],
  neutral: [
    { name: "墨夜", s: 0, l: 0.04, chroma: "muted", depth: "deep" },
    { name: "纯白", s: 0, l: 0.97, chroma: "muted", depth: "bright" },
    { name: "银灰", s: 0, l: 0.52, chroma: "muted", depth: "mid" },
    { name: "雾灰", s: 0, l: 0.42, chroma: "muted", depth: "mid" },
    { name: "月白", s: 0, l: 0.88, chroma: "muted", depth: "bright" },
    { name: "玄青", s: 0.05, l: 0.18, chroma: "muted", depth: "deep" },
    { name: "霜色", s: 0, l: 0.72, chroma: "muted", depth: "bright" },
    { name: "云母灰", s: 0.04, l: 0.58, chroma: "muted", depth: "mid" },
  ],
};

/** Flat name lists — derived from prototypes for callers that only need the bank. */
export const EXCLUSIVE_COLOR_NAMES: Record<ColorFamily, readonly string[]> = {
  red: COLOR_NAME_PROTOS.red.map((p) => p.name),
  orange: COLOR_NAME_PROTOS.orange.map((p) => p.name),
  yellow: COLOR_NAME_PROTOS.yellow.map((p) => p.name),
  green: COLOR_NAME_PROTOS.green.map((p) => p.name),
  teal: COLOR_NAME_PROTOS.teal.map((p) => p.name),
  blue: COLOR_NAME_PROTOS.blue.map((p) => p.name),
  purple: COLOR_NAME_PROTOS.purple.map((p) => p.name),
  pink: COLOR_NAME_PROTOS.pink.map((p) => p.name),
  neutral: COLOR_NAME_PROTOS.neutral.map((p) => p.name),
};

/** @deprecated Bias pools replaced by prototype nearest-neighbor matching. */
export const NAME_BUCKET_BIAS: Record<
  ColorFamily,
  Partial<Record<LightnessTone | SaturationTone, readonly number[]>>
> = {
  red: {},
  orange: {},
  yellow: {},
  green: {},
  teal: {},
  blue: {},
  purple: {},
  pink: {},
  neutral: {},
};
