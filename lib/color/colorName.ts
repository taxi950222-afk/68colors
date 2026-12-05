export function nameFromOklch(l: number, c: number, h: number): string {
  const hue = wrapHue(h);
  const family = hueFamily(hue);
  const depth = l < 0.4 ? "deep" : l >= 0.56 ? "light" : "mid";
  const intensity = c < 0.055 ? "mute" : c >= 0.12 ? "vivid" : "plain";
  const names = NAME_TABLE[family][depth][intensity];
  const index = pickIndex(l, c, hue, names.length);
  return names[index] ?? names[0] ?? "暮色";
}

type Depth = "deep" | "mid" | "light";
type Intensity = "mute" | "plain" | "vivid";
type Family =
  | "crimson"
  | "ember"
  | "amber"
  | "lime"
  | "forest"
  | "sea"
  | "indigo"
  | "violet"
  | "berry";

const NAME_TABLE: Record<Family, Record<Depth, Record<Intensity, readonly string[]>>> = {
  crimson: {
    deep: { mute: ["暮赤", "烬褐"], plain: ["赤焰", "熔岩"], vivid: ["绯红", "赤焰"] },
    mid: { mute: ["赭石", "暮赤"], plain: ["绯红", "赤焰"], vivid: ["赤焰", "熔岩"] },
    light: { mute: ["雾玫", "暮赤"], plain: ["绯红", "莓果"], vivid: ["绯红", "赤焰"] },
  },
  ember: {
    deep: { mute: ["暮铜", "烬褐"], plain: ["熔岩", "琥珀"], vivid: ["熔岩", "赤焰"] },
    mid: { mute: ["赭石", "金砂"], plain: ["琥珀", "金砂"], vivid: ["琥珀", "熔岩"] },
    light: { mute: ["雾杏", "金砂"], plain: ["琥珀", "金砂"], vivid: ["琥珀", "金砂"] },
  },
  amber: {
    deep: { mute: ["暮铜", "金砂"], plain: ["琥珀", "金砂"], vivid: ["琥珀", "金砂"] },
    mid: { mute: ["金砂", "雾杏"], plain: ["金砂", "琥珀"], vivid: ["琥珀", "金砂"] },
    light: { mute: ["雾杏", "金砂"], plain: ["金砂", "琥珀"], vivid: ["琥珀", "金砂"] },
  },
  lime: {
    deep: { mute: ["苔原", "暮林"], plain: ["苔原", "青柠"], vivid: ["青柠", "森林"] },
    mid: { mute: ["苔原", "青苔"], plain: ["青柠", "青苔"], vivid: ["青柠", "森林"] },
    light: { mute: ["雾绿", "青柠"], plain: ["青柠", "青苔"], vivid: ["青柠", "森林"] },
  },
  forest: {
    deep: { mute: ["暮林", "苔原"], plain: ["森林", "暮林"], vivid: ["森林", "青苔"] },
    mid: { mute: ["苔原", "暮林"], plain: ["森林", "青绿"], vivid: ["森林", "青苔"] },
    light: { mute: ["雾绿", "青苔"], plain: ["青绿", "青瓷"], vivid: ["青柠", "森林"] },
  },
  sea: {
    deep: { mute: ["深海", "暮林"], plain: ["深海", "苍青"], vivid: ["深海", "青绿"] },
    mid: { mute: ["苍青", "苔原"], plain: ["青绿", "苍青"], vivid: ["青绿", "深海"] },
    light: { mute: ["雾青", "苍青"], plain: ["青绿", "雾青"], vivid: ["青瓷", "青绿"] },
  },
  indigo: {
    deep: { mute: ["暮色", "深海"], plain: ["靛蓝", "深海"], vivid: ["靛蓝", "深紫"] },
    mid: { mute: ["暮色", "靛蓝"], plain: ["靛蓝", "深紫"], vivid: ["靛蓝", "深紫"] },
    light: { mute: ["雾青", "暮色"], plain: ["靛蓝", "暮色"], vivid: ["靛蓝", "深紫"] },
  },
  violet: {
    deep: { mute: ["暮色", "深紫"], plain: ["深紫", "暮色"], vivid: ["深紫", "莓果"] },
    mid: { mute: ["暮色", "深紫"], plain: ["深紫", "莓果"], vivid: ["深紫", "莓果"] },
    light: { mute: ["雾紫", "暮色"], plain: ["深紫", "莓果"], vivid: ["莓果", "深紫"] },
  },
  berry: {
    deep: { mute: ["暮色", "暮赤"], plain: ["莓果", "深紫"], vivid: ["莓果", "绯红"] },
    mid: { mute: ["暮色", "莓果"], plain: ["莓果", "绯红"], vivid: ["莓果", "绯红"] },
    light: { mute: ["雾玫", "暮色"], plain: ["莓果", "绯红"], vivid: ["绯红", "莓果"] },
  },
};

function hueFamily(hue: number): Family {
  if (hue < 20 || hue >= 350) {
    return "crimson";
  }
  if (hue < 45) {
    return "ember";
  }
  if (hue < 88) {
    return "amber";
  }
  if (hue < 118) {
    return "lime";
  }
  if (hue < 175) {
    return "forest";
  }
  if (hue < 215) {
    return "sea";
  }
  if (hue < 265) {
    return "indigo";
  }
  if (hue < 305) {
    return "violet";
  }
  return "berry";
}

function wrapHue(hue: number): number {
  const wrapped = hue % 360;
  return wrapped < 0 ? wrapped + 360 : wrapped;
}

function pickIndex(l: number, c: number, h: number, length: number): number {
  const key = Math.round(h * 10) * 1000 + Math.round(l * 100) * 10 + Math.round(c * 100);
  return Math.abs(key) % Math.max(length, 1);
}
