import type { Trigram } from "@/types/iching";

export const TRIGRAMS: readonly Trigram[] = [
  { bits: 0b000, name: "坤", nature: "地" },
  { bits: 0b001, name: "震", nature: "雷" },
  { bits: 0b010, name: "坎", nature: "水" },
  { bits: 0b011, name: "兑", nature: "泽" },
  { bits: 0b100, name: "艮", nature: "山" },
  { bits: 0b101, name: "离", nature: "火" },
  { bits: 0b110, name: "巽", nature: "风" },
  { bits: 0b111, name: "乾", nature: "天" },
];

export function trigramFromBits(bits: number): Trigram {
  const found = TRIGRAMS.find((item) => item.bits === (bits & 0b111));
  if (!found) {
    throw new Error(`Unknown trigram bits: ${bits}`);
  }
  return found;
}

export function trigramsFromBinary(binary: number): {
  lower: Trigram;
  upper: Trigram;
} {
  return {
    lower: trigramFromBits(binary & 0b111),
    upper: trigramFromBits((binary >> 3) & 0b111),
  };
}
