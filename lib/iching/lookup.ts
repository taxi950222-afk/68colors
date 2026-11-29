import { hexagramByNumber } from "@/lib/iching/hexagrams";
import type { Hexagram } from "@/types/iching";

const KING_WEN_BY_UPPER_LOWER: readonly (readonly number[])[] = [
  [2, 24, 7, 19, 15, 36, 46, 11],
  [16, 51, 40, 54, 62, 55, 32, 34],
  [8, 3, 29, 60, 39, 63, 48, 5],
  [45, 17, 47, 58, 31, 49, 28, 43],
  [23, 27, 4, 41, 52, 22, 18, 26],
  [35, 21, 64, 38, 56, 30, 50, 14],
  [20, 42, 59, 61, 53, 37, 57, 9],
  [12, 25, 6, 10, 33, 13, 44, 1],
];

export function binaryFromYangFlags(yang: readonly boolean[]): number {
  if (yang.length !== 6) {
    throw new Error("A hexagram needs six lines.");
  }
  return yang.reduce((value, isYang, index) => value + (isYang ? 1 << index : 0), 0);
}

export function kingWenNumberFromBinary(binary: number): number {
  const lower = binary & 0b111;
  const upper = (binary >> 3) & 0b111;
  return KING_WEN_BY_UPPER_LOWER[upper][lower];
}

export function hexagramFromYangFlags(yang: readonly boolean[]): Hexagram {
  const binary = binaryFromYangFlags(yang);
  return hexagramByNumber(kingWenNumberFromBinary(binary));
}
