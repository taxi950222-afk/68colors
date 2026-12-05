import { describe, expect, it } from "vitest";
import {
  resultShareFilename,
  resultShareText,
} from "@/lib/share/exportCard";

describe("share helpers", () => {
  it("builds a safe png filename", () => {
    expect(resultShareFilename("琥珀", "#795B18")).toBe("人格色谱-琥珀-795B18.png");
    expect(resultShareFilename("暮/林", "#AABBCC")).toBe("人格色谱-暮林-AABBCC.png");
  });

  it("builds share copy around the color, not a type label", () => {
    const text = resultShareText("琥珀", "#795B18");
    expect(text).toContain("琥珀");
    expect(text).toContain("#795B18");
    expect(text).toContain("人格不是标签，而是一种颜色");
    expect(text).not.toContain("红色人格");
    expect(text).not.toContain("红 ");
    expect(text).not.toContain("绿 ");
    expect(text).not.toContain("蓝 ");
  });
});
