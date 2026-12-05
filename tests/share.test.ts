import { describe, expect, it } from "vitest";
import { BRAND_MARK } from "@/lib/copy/brand";
import {
  PHONE_CARD_HEIGHT,
  PHONE_CARD_PAD,
  PHONE_CARD_RADIUS,
  PHONE_CARD_WIDTH,
  PHONE_CONTENT_WIDTH,
  cardBrandPoint,
  cardContentBox,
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

  it("exports every card at the same mainstream phone size", () => {
    expect(PHONE_CARD_WIDTH).toBe(390);
    expect(PHONE_CARD_HEIGHT).toBe(844);
    expect(PHONE_CARD_RADIUS).toBeGreaterThan(0);
    expect(PHONE_CARD_RADIUS).toBeLessThan(PHONE_CARD_PAD);
    expect(PHONE_CONTENT_WIDTH).toBe(PHONE_CARD_WIDTH - PHONE_CARD_PAD * 2);
    const short = cardContentBox(PHONE_CONTENT_WIDTH, 520);
    const tall = cardContentBox(PHONE_CONTENT_WIDTH, 900);
    expect(short.x).toBe(PHONE_CARD_PAD);
    expect(short.width).toBe(PHONE_CONTENT_WIDTH);
    expect(short.y).toBe(PHONE_CARD_PAD);
    expect(tall.height).toBeLessThanOrEqual(PHONE_CARD_HEIGHT - PHONE_CARD_PAD - 44);
    expect(tall.y + tall.height).toBeLessThanOrEqual(PHONE_CARD_HEIGHT - 44);
  });

  it("labels a saved card with the entered name", () => {
    expect(colorCardCaption("  小林  ")).toBe("小林的专属卡");
  });

  it("places the brand mark in the card's bottom margin", () => {
    expect(BRAND_MARK).toBe("From：就测测呗");
    const point = cardBrandPoint();
    expect(point.x).toBe(PHONE_CARD_WIDTH - PHONE_CARD_PAD);
    expect(point.y).toBeGreaterThan(PHONE_CARD_HEIGHT - 44);
    expect(point.y).toBeLessThan(PHONE_CARD_HEIGHT);
  });
});
