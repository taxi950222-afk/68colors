import { describe, expect, it } from "vitest";
import { nameFromOklch } from "@/lib/color/colorName";
import { identifyColorFromRgb } from "@/lib/persona/colorIdentity";
import { nameExclusiveColor } from "@/lib/persona/exclusiveColorName";
import {
  COLOR_DESCRIPTIONS,
  missingColorDescriptions,
} from "@/lib/persona/materials/colorDescriptions";
import {
  COLOR_NAME_PROTOS,
  EXCLUSIVE_COLOR_NAMES,
} from "@/lib/persona/materials/exclusiveColorNames";
import { buildResultFromScores } from "@/lib/result/buildResult";

const INDIGO_NAMES = ["靛蓝", "深紫"];
const GREEN_TEAL_NAMES = ["青绿", "青瓷", "青苔", "森林", "苔原", "雾绿", "青柠", "暮林", "苍青"];
const NEUTRAL_NAMES = EXCLUSIVE_COLOR_NAMES.neutral;
const VIVID_ORANGE = new Set(["金盏橙", "橘焰橙", "柿火橙", "丹橘橙"]);

describe("color names follow appearance", () => {
  it("does not call a teal green 靛蓝", () => {
    // #4A8C76 — sRGB green-teal, OKLCH hue ~170°
    const name = nameFromOklch(0.5896, 0.0764, 169.83);
    expect(INDIGO_NAMES).not.toContain(name);
    expect(GREEN_TEAL_NAMES).toContain(name);
  });

  it("keeps green-dominant scores in a green-family exclusive color name", () => {
    const result = buildResultFromScores({
      redScore: 20,
      greenScore: 100,
      blueScore: 30,
    });
    expect(result.color.rgb.g).toBeGreaterThan(result.color.rgb.r);
    expect(result.color.rgb.g).toBeGreaterThan(result.color.rgb.b);
    expect(result.persona.colorIdentity.family).toBe("green");
    expect(result.persona.fullName).toBe(
      `${result.persona.personaTitle}${result.persona.exclusiveColorName}`,
    );
    expect(result.name).toBe(result.persona.fullName);
    expect(INDIGO_NAMES).not.toContain(result.persona.exclusiveColorName);
  });

  it("does not name muted or pale green-dominant RGB as 银灰", () => {
    // #7A9E80 — soft green, HSL sat ≈0.16; previously collapsed to neutral/银灰
    const soft = buildResultFromScores({
      redScore: 48,
      greenScore: 62,
      blueScore: 50,
    });
    expect(soft.persona.colorIdentity.family).toBe("green");
    expect(NEUTRAL_NAMES).not.toContain(soft.persona.exclusiveColorName);
    expect(EXCLUSIVE_COLOR_NAMES.green).toContain(soft.persona.exclusiveColorName);

    // #4D664D — deeper muted green
    const deep = buildResultFromScores({
      redScore: 30,
      greenScore: 40,
      blueScore: 30,
    });
    expect(deep.persona.colorIdentity.family).toBe("green");
    expect(NEUTRAL_NAMES).not.toContain(deep.persona.exclusiveColorName);
    expect(EXCLUSIVE_COLOR_NAMES.green).toContain(deep.persona.exclusiveColorName);

    // #E6FFE6 — pale mint; lightness > 0.94 must not force 纯白
    const pale = buildResultFromScores({
      redScore: 90,
      greenScore: 100,
      blueScore: 90,
    });
    expect(pale.persona.colorIdentity.family).toBe("green");
    expect(NEUTRAL_NAMES).not.toContain(pale.persona.exclusiveColorName);
    expect(EXCLUSIVE_COLOR_NAMES.green).toContain(pale.persona.exclusiveColorName);
  });

  it("still names true greys as neutral", () => {
    const result = buildResultFromScores({
      redScore: 50,
      greenScore: 50,
      blueScore: 50,
    });
    expect(result.persona.colorIdentity.family).toBe("neutral");
    expect(result.persona.exclusiveColorName).toBe("银灰");
  });

  it("names #33804D as 森林绿, not 松烟绿", () => {
    const result = buildResultFromScores({
      redScore: 20,
      greenScore: 50,
      blueScore: 30,
    });
    expect(result.color.hex).toBe("#33804D");
    expect(result.persona.colorIdentity.family).toBe("green");
    expect(result.persona.exclusiveColorName).toBe("森林绿");
  });

  it("names pine-soot grey #75766C as 松烟绿", () => {
    const identity = identifyColorFromRgb({ r: 0x75, g: 0x76, b: 0x6c });
    expect(identity.family).toBe("green");
    expect(nameExclusiveColor(identity)).toBe("松烟绿");

    const nearest = buildResultFromScores({
      redScore: 50,
      greenScore: 50,
      blueScore: 40,
    });
    expect(nearest.color.hex).toBe("#808066");
    expect(nearest.persona.exclusiveColorName).toBe("松烟绿");
  });

  it("renames 灼华红 to 陶朱红", () => {
    const result = buildResultFromScores({
      redScore: 70,
      greenScore: 50,
      blueScore: 50,
    });
    expect(result.persona.exclusiveColorName).toBe("陶朱红");
    expect(COLOR_DESCRIPTIONS["陶朱红"]).toBe("赤陶土烧制后的温润色泽");
  });

  it("names sunset rose #FF8B9A as 晚霞粉", () => {
    const identity = identifyColorFromRgb({ r: 0xff, g: 0x8b, b: 0x9a });
    expect(identity.family).toBe("pink");
    expect(nameExclusiveColor(identity)).toBe("晚霞粉");

    const nearest = buildResultFromScores({
      redScore: 100,
      greenScore: 50,
      blueScore: 60,
    });
    expect(nearest.color.hex).toBe("#FF8099");
    expect(nearest.persona.colorIdentity.family).toBe("pink");
    expect(nearest.persona.exclusiveColorName).toBe("晚霞粉");
  });

  it("names the old 深海蓝 slot as 克莱因蓝", () => {
    const result = buildResultFromScores({
      redScore: 10,
      greenScore: 30,
      blueScore: 70,
    });
    expect(result.color.hex).toBe("#1A4DB3");
    expect(result.persona.exclusiveColorName).toBe("克莱因蓝");
    expect(COLOR_DESCRIPTIONS["克莱因蓝"]).toBe("纯粹之蓝");
  });

  it("keeps the original 森林绿 hex #1A6633 as 森林绿", () => {
    const result = buildResultFromScores({
      redScore: 10,
      greenScore: 40,
      blueScore: 20,
    });
    expect(result.color.hex).toBe("#1A6633");
    expect(result.persona.exclusiveColorName).toBe("森林绿");
  });

  it("names chartreuse / olive as yellow, not green", () => {
    // #668000 — hue ~72°, previously green 翠微绿
    const result = buildResultFromScores({
      redScore: 40,
      greenScore: 50,
      blueScore: 0,
    });
    expect(result.persona.colorIdentity.family).toBe("yellow");
    expect(EXCLUSIVE_COLOR_NAMES.yellow).toContain(result.persona.exclusiveColorName);
  });

  it("reaches deep/bright neutral names instead of only mid greys", () => {
    const deep = buildResultFromScores({
      redScore: 10,
      greenScore: 10,
      blueScore: 10,
    });
    expect(deep.persona.colorIdentity.family).toBe("neutral");
    expect(["墨夜", "玄青"]).toContain(deep.persona.exclusiveColorName);

    const bright = buildResultFromScores({
      redScore: 70,
      greenScore: 70,
      blueScore: 70,
    });
    expect(bright.persona.colorIdentity.family).toBe("neutral");
    expect(["纯白", "月白", "霜色"]).toContain(bright.persona.exclusiveColorName);
  });

  it("keeps exclusive name suffix aligned with family across the score grid", () => {
    const markers: Record<string, RegExp> = {
      red: /红$/,
      orange: /橙$/,
      yellow: /黄$/,
      green: /绿$/,
      teal: /青$/,
      blue: /蓝$/,
      purple: /紫|紫陌/,
      pink: /粉$|樱雾紫$/,
    };
    for (let r = 0; r <= 100; r += 20) {
      for (let g = 0; g <= 100; g += 20) {
        for (let b = 0; b <= 100; b += 20) {
          const result = buildResultFromScores({
            redScore: r,
            greenScore: g,
            blueScore: b,
          });
          const family = result.persona.colorIdentity.family;
          const name = result.persona.exclusiveColorName;
          expect(EXCLUSIVE_COLOR_NAMES[family]).toContain(name);
          if (family === "neutral") {
            expect(NEUTRAL_NAMES).toContain(name);
          } else {
            expect(markers[family]!.test(name)).toBe(true);
          }
        }
      }
    }
  });

  it("does not name amber OKLCH hues 青柠", () => {
    expect(nameFromOklch(0.7, 0.14, 60)).not.toContain("青柠");
    expect(["琥珀", "金砂", "雾杏", "暮铜"]).toContain(nameFromOklch(0.7, 0.14, 60));
  });

  it("reserves 靛蓝 for blue-indigo hues", () => {
    const name = nameFromOklch(0.5, 0.1, 255);
    expect(["靛蓝", "深紫", "深海", "暮色", "雾青"]).toContain(name);
  });

  it("names muted taupe-orange 沙褐橙, not 金盏橙", () => {
    // #998066 — dusty sand/taupe orange, not a glowing warm-orange read
    const muted = buildResultFromScores({
      redScore: 60,
      greenScore: 50,
      blueScore: 40,
    });
    expect(muted.color.hex).toBe("#998066");
    expect(muted.persona.colorIdentity.family).toBe("orange");
    expect(muted.persona.exclusiveColorName).toBe("沙褐橙");
    expect(VIVID_ORANGE.has(muted.persona.exclusiveColorName)).toBe(false);
  });

  it("names vivid orange with a vivid orange prototype", () => {
    const vivid = buildResultFromScores({
      redScore: 100,
      greenScore: 55,
      blueScore: 0,
    });
    expect(vivid.persona.colorIdentity.family).toBe("orange");
    expect(vivid.persona.colorIdentity.saturation).toBeGreaterThan(0.8);
    const proto = COLOR_NAME_PROTOS.orange.find(
      (item) => item.name === vivid.persona.exclusiveColorName,
    );
    expect(proto?.chroma).toBe("vivid");
  });

  it("never assigns vivid prototypes to low-saturation chromatic colors", () => {
    for (let r = 0; r <= 100; r += 10) {
      for (let g = 0; g <= 100; g += 10) {
        for (let b = 0; b <= 100; b += 10) {
          const result = buildResultFromScores({
            redScore: r,
            greenScore: g,
            blueScore: b,
          });
          const identity = result.persona.colorIdentity;
          if (identity.family === "neutral" || identity.saturation >= 0.18) {
            continue;
          }
          const proto = COLOR_NAME_PROTOS[identity.family].find(
            (item) => item.name === result.persona.exclusiveColorName,
          );
          expect(proto, `${r}-${g}-${b} ${result.color.hex}`).toBeTruthy();
          expect(proto!.chroma).not.toBe("vivid");
        }
      }
    }
  });

  it("gives every exclusive color name a poetic description", () => {
    expect(missingColorDescriptions()).toEqual([]);
    expect(Object.keys(COLOR_DESCRIPTIONS)).toHaveLength(68);
    const named = buildResultFromScores({
      redScore: 100,
      greenScore: 10,
      blueScore: 100,
    });
    expect(named.persona.detailDescription).toBe(
      COLOR_DESCRIPTIONS[named.persona.exclusiveColorName],
    );
    expect(named.persona.detailDescription.length).toBeGreaterThan(0);
  });
});
