import { describe, expect, it } from "vitest";
import { BRAND_MARK } from "@/lib/copy/brand";
import {
  captureFramePadding,
  cardBrandPoint,
  colorCardCaption,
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

  it("pads the saved frame on all sides without changing its aspect ratio", () => {
    const width = 350;
    const height = 700;
    const pad = captureFramePadding(width, height);
    expect(pad.x).toBeGreaterThanOrEqual(32);
    expect((width + pad.x * 2) / (height + pad.y * 2)).toBeCloseTo(width / height, 2);
  });

  it("labels a saved card with the entered name", () => {
    expect(colorCardCaption("  小林  ")).toBe("小林的专属卡");
  });

  it("places the brand mark in the card's bottom margin", () => {
    expect(BRAND_MARK).toBe("From：就测测呗");
    const pad = captureFramePadding(390, 640);
    const frameWidth = 390 + pad.x * 2;
    const frameHeight = 640 + pad.y * 2;
    const point = cardBrandPoint(frameWidth, frameHeight, pad.x, pad.y);
    expect(point.x).toBe(frameWidth - pad.x);
    expect(point.y).toBeGreaterThan(frameHeight - pad.y);
    expect(point.y).toBeLessThan(frameHeight);
  });
});
