import { describe, expect, it } from "vitest";
import { lineFromCoins, resultFromLines } from "@/lib/iching/cast";
import { HEXAGRAMS, hexagramByNumber } from "@/lib/iching/hexagrams";
import {
  binaryFromYangFlags,
  hexagramFromYangFlags,
  kingWenNumberFromBinary,
} from "@/lib/iching/lookup";
import type { CastLine } from "@/types/iching";

function yang(flags: string): boolean[] {
  return flags.split("").map((bit) => bit === "1");
}

function line(yangFlag: boolean, changing = false): CastLine {
  if (yangFlag) {
    return {
      value: changing ? 9 : 7,
      yang: true,
      changing,
      kind: changing ? "old-yang" : "young-yang",
    };
  }
  return {
    value: changing ? 6 : 8,
    yang: false,
    changing,
    kind: changing ? "old-yin" : "young-yin",
  };
}

describe("hexagram catalog", () => {
  it("contains sixty-four unique hexagrams", () => {
    expect(HEXAGRAMS).toHaveLength(64);
    expect(new Set(HEXAGRAMS.map((item) => item.number)).size).toBe(64);
    expect(HEXAGRAMS.every((item) => item.judgment && item.meaning && item.advice)).toBe(
      true,
    );
  });
});

describe("king wen lookup", () => {
  it("maps the eight pure and classic mixed hexagrams", () => {
    expect(hexagramFromYangFlags(yang("111111")).number).toBe(1);
    expect(hexagramFromYangFlags(yang("000000")).number).toBe(2);
    expect(hexagramFromYangFlags(yang("111000")).number).toBe(11);
    expect(hexagramFromYangFlags(yang("000111")).number).toBe(12);
    expect(hexagramFromYangFlags(yang("101010")).number).toBe(63);
    expect(hexagramFromYangFlags(yang("010101")).number).toBe(64);
    expect(kingWenNumberFromBinary(binaryFromYangFlags(yang("100100")))).toBe(51);
  });
});

describe("coin casting", () => {
  it("turns three coins into a line", () => {
    expect(lineFromCoins([2, 2, 2])).toMatchObject({
      value: 6,
      yang: false,
      changing: true,
    });
    expect(lineFromCoins([3, 3, 3])).toMatchObject({
      value: 9,
      yang: true,
      changing: true,
    });
    expect(lineFromCoins([3, 2, 2])).toMatchObject({
      value: 7,
      yang: true,
      changing: false,
    });
  });

  it("builds the changed hexagram from moving lines", () => {
    const result = resultFromLines([
      line(true, true),
      line(true),
      line(true),
      line(true),
      line(true),
      line(true),
    ]);
    expect(result.primary.number).toBe(1);
    expect(result.changed).toEqual(hexagramByNumber(44));
    expect(result.changingPositions).toEqual([1]);
  });
});
