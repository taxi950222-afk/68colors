import { describe, expect, it } from "vitest";
import { scoresToPersonalColor } from "@/lib/color/colorEngine";
import { buildPersonaProfile } from "@/lib/persona/buildPersonaProfile";
import { copyAnchor } from "@/lib/persona/narrative/bands";
import { STORED_CLOSINGS, STORED_CORES, storedClosing, storedCore } from "@/lib/persona/narrative/storedCores";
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
          expect(a.personaTitle.endsWith("型")).toBe(true);
          expect(a.exclusiveColorName.length).toBeGreaterThan(1);
          expect(a.fullName).toBe(`${a.personaTitle}${a.exclusiveColorName}`);
          expect(a.keywords.length).toBeGreaterThanOrEqual(3);
          expect(a.charm.length).toBeGreaterThan(4);
          expect(a.closing).toBe(storedClosing(scores));

          if (red === 100 && green === 100 && blue === 100) {
            expect(a.personaTitle).toBe("开拓者型");
          } else {
            expect(a.coreDescription).not.toContain("三高满格");
          }

          if (!(red === 100 && green === 100 && blue === 100)) {
            // Only the true full-high sample may use 开拓者 among balanced highs;
            // other combos may still use 开拓者? We reserved 开拓者 only for 100/100/100.
            if (red === green && green === blue && red >= 70 && red < 100) {
              expect(a.personaTitle).not.toBe("开拓者型");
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
});
