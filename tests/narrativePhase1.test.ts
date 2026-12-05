import { describe, expect, it } from "vitest";
import { analyzeRelation } from "@/lib/persona/narrative/analyzeRelation";
import { draftNarrative } from "@/lib/persona/narrative/composeNarrative";
import { storedCore } from "@/lib/persona/narrative/storedCores";
import { materialCount, SCORE_LEVELS, DIMENSION_MATERIALS } from "@/lib/persona/narrative/materials";
import { NARRATIVE_REVIEW_CASES } from "@/lib/persona/narrative/reviewCases";
import { buildPersonaProfile } from "@/lib/persona/buildPersonaProfile";

const BANNED = [
  "更靠前",
  "能动力",
  "联结力",
  "平衡力",
  "探究力",
  "审视力",
  "参与方式",
  "关键节点",
  "整体节奏",
  "看着生命",
  "看着和谐",
  "不改写人格",
  "视觉气质",
  "三高",
  "缺陷",
  "无能",
  "懒惰",
  "愚钝",
  "冷漠",
];

describe("phase-1 narrative draft", () => {
  it("keeps 33 distinct level materials", () => {
    expect(materialCount()).toBe(33);
    for (const dimension of ["agency", "relatedness", "inquiry"] as const) {
      for (const level of SCORE_LEVELS) {
        const material = DIMENSION_MATERIALS[dimension][level];
        expect(material.tendency.length).toBeGreaterThan(4);
        expect(material.behavior.length).toBeGreaterThan(4);
        expect(material.need.length).toBeGreaterThan(4);
        expect(material.strength.length).toBeGreaterThan(4);
        expect(material.limit.length).toBeGreaterThan(4);
      }
    }
  });

  it("shows the banded draft on the live profile without changing the title", () => {
    const proses = NARRATIVE_REVIEW_CASES.map((sample) => {
      const analysis = analyzeRelation(sample);
      expect(analysis.kind).toBe(sample.expectedKind);
      const draft = draftNarrative(sample);
      expect(draft.relationLabel.length).toBeGreaterThan(1);
      expect(draft.portrait.kernel.length).toBeGreaterThan(8);
      expect(draft.prose.length).toBeGreaterThan(40);
      expect(draft.prose.length).toBeGreaterThan(40);
      for (const phrase of BANNED) {
        expect(draft.prose).not.toContain(phrase);
      }
      return draft.prose;
    });
    expect(new Set(proses).size).toBe(10);

    const live = buildPersonaProfile({ redScore: 100, greenScore: 10, blueScore: 100 });
    expect(live.personaTitle).toBe("独行者");
    expect(live.exclusiveColorName).toBe("柔霓粉");
    expect(live.coreDescription).toBe(
      storedCore({ redScore: 100, greenScore: 10, blueScore: 100 }),
    );
  });

  it("keeps 70/70/70 and 100/100/100 from sharing a paragraph", () => {
    const even = draftNarrative({ redScore: 70, greenScore: 70, blueScore: 70 });
    const full = draftNarrative({ redScore: 100, greenScore: 100, blueScore: 100 });
    expect(even.relationLabel).toBe("相对均衡");
    expect(full.relationLabel).toBe("相互强化");
    expect(even.prose).not.toBe(full.prose);
    expect(full.prose).toContain("到了顶");
    expect(even.prose).not.toContain("到了顶");
  });

  it("does not let the pink name rewrite 100/10/100", () => {
    const draft = draftNarrative({ redScore: 100, greenScore: 10, blueScore: 100 });
    expect(draft.exclusiveColorName).toBe("柔霓粉");
    expect(draft.prose).not.toMatch(/温柔|浪漫|感性/);
    expect(draft.prose).not.toContain("颜色上没有裂缝");
  });

  it("writes the agency-versus-inquiry split as tension, not as cooperation", () => {
    const draft = draftNarrative({ redScore: 80, greenScore: 50, blueScore: 20 });
    expect(draft.relationLabel).toBe("相互制衡");
    expect(draft.prose).toContain("你的手比你的解释先到");
    expect(draft.prose).not.toContain("会把原因一起追着走");
  });

  it("addresses you in every sentence of the 10 drafts", () => {
    for (const sample of NARRATIVE_REVIEW_CASES) {
      const sentences = draftNarrative(sample)
        .prose.split("。")
        .map((sentence) => sentence.trim())
        .filter(Boolean);
      expect(sentences.length).toBeGreaterThan(2);
      for (const sentence of sentences) {
        expect(sentence, sample.id).toContain("你");
      }
    }
  });
});
