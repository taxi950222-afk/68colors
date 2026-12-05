import { describe, expect, it } from "vitest";
import { scoresToPersonalColor } from "@/lib/color/colorEngine";
import { buildPersonaProfile } from "@/lib/persona/buildPersonaProfile";
import { copyAnchor } from "@/lib/persona/narrative/bands";
import {
  STORED_CLOSINGS,
  STORED_CORES,
  storedClosing,
  storedCore,
  storedCoreKey,
} from "@/lib/persona/narrative/storedCores";
import { SCORE_LEVELS } from "@/lib/persona/materials/dimensionLevels";

describe("dynamic coverage of all 1331 score triples", () => {
  it("generates a complete, deterministic dossier for every combination", () => {
    const ids = new Set<string>();
    const hexes = new Set<string>();
    let count = 0;

    for (const red of SCORE_LEVELS) {
      for (const green of SCORE_LEVELS) {
        for (const blue of SCORE_LEVELS) {
          const scores = { redScore: red, greenScore: green, blueScore: blue };
          const color = scoresToPersonalColor(red, green, blue);
          const a = buildPersonaProfile(scores);
          const b = buildPersonaProfile(scores);

          expect(a).toEqual(b);
          expect(a.hex).toBe(color.hex);
          expect(a.rgb).toEqual(color.rgb);
          expect(a.personaTitle.endsWith("者")).toBe(true);
          expect(a.exclusiveColorName.length).toBeGreaterThan(1);
          expect(a.fullName).toBe(`${a.personaTitle}${a.exclusiveColorName}`);
          expect(a.keywords.length).toBeGreaterThanOrEqual(3);
          expect(a.charm.length).toBeGreaterThan(4);
          expect(a.closing).toBe(storedClosing(scores));

          if (red === 100 && green === 100 && blue === 100) {
            expect(a.personaTitle).toBe("开拓者");
          } else {
            expect(a.coreDescription).not.toContain("三高满格");
          }

          if (!(red === 100 && green === 100 && blue === 100)) {
            // Only the true full-high sample may use 开拓者 among balanced highs;
            // other combos may still use 开拓者? We reserved 开拓者 only for 100/100/100.
            if (red === green && green === blue && red >= 70 && red < 100) {
              expect(a.personaTitle).not.toBe("开拓者");
              expect(a.coreDescription).not.toContain("三高");
            }
          }

          ids.add(a.id);
          hexes.add(a.hex);
          const bandKey = `${copyAnchor(red)}-${copyAnchor(green)}-${copyAnchor(blue)}`;
          expect(STORED_CORES).toHaveProperty(bandKey);
          expect(a.coreDescription).toBe(storedCore(scores));
          count += 1;
        }
      }
    }

    expect(count).toBe(1331);
    expect(ids.size).toBe(1331);
    expect(hexes.size).toBe(1331);
    expect(Object.keys(STORED_CORES)).toHaveLength(125);
    expect(Object.keys(STORED_CLOSINGS)).toHaveLength(125);
  });

  it("keeps all 125 cores filled with 80/100 opening style rules", () => {
    for (const [key, text] of Object.entries(STORED_CORES)) {
      expect(text.trim().length).toBeGreaterThan(20);
      const parts = key.split("-").map(Number);
      if (parts.includes(80) && !parts.includes(100)) {
        expect(text).not.toMatch(/^太(绝了|棒了|牛了)/);
        expect(text).not.toMatch(/^你非常擅长|^你极其擅长/);
      }
      if (parts.includes(100)) {
        expect(text).toMatch(/^太(绝了|棒了|牛了)！/);
      }
    }

    // Key order is red-green-blue; anchors match score bands.
    expect(storedCoreKey({ redScore: 75, greenScore: 35, blueScore: 95 })).toBe(
      "80-40-100",
    );
    expect(copyAnchor(20)).toBe(10);
    expect(copyAnchor(70)).toBe(80);
    expect(copyAnchor(90)).toBe(100);
  });

  it("keeps all 125 closings filled", () => {
    for (const [key, text] of Object.entries(STORED_CLOSINGS)) {
      expect(text.trim().length, key).toBeGreaterThan(10);
    }
    expect(STORED_CLOSINGS["10-10-10"]).toContain("群山之巅");
    expect(STORED_CLOSINGS["100-100-100"]).toBe("无敌之人，无限潜力！");
  });
});
