import { hexagramFromYangFlags } from "@/lib/iching/lookup";
import type { CastLine, CastResult, CoinValue, LineValue, YaoKind } from "@/types/iching";

const YAO_KIND: Record<LineValue, YaoKind> = {
  6: "old-yin",
  7: "young-yang",
  8: "young-yin",
  9: "old-yang",
};

export function randomUnit(): number {
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const bytes = new Uint32Array(1);
    crypto.getRandomValues(bytes);
    return bytes[0] / 2 ** 32;
  }
  return Math.random();
}

export function tossCoin(random: () => number = randomUnit): CoinValue {
  return random() < 0.5 ? 2 : 3;
}

export function lineFromCoins(coins: readonly CoinValue[]): CastLine {
  if (coins.length !== 3) {
    throw new Error("Each line is cast with three coins.");
  }
  const value = coins.reduce<number>((sum, coin) => sum + coin, 0) as LineValue;
  if (value < 6 || value > 9) {
    throw new Error(`Invalid line value: ${value}`);
  }
  const yang = value === 7 || value === 9;
  return {
    value,
    yang,
    changing: value === 6 || value === 9,
    kind: YAO_KIND[value],
  };
}

export function castLine(random: () => number = randomUnit): CastLine {
  return lineFromCoins([tossCoin(random), tossCoin(random), tossCoin(random)]);
}

export function resultFromLines(lines: readonly CastLine[]): CastResult {
  if (lines.length !== 6) {
    throw new Error("A hexagram needs six lines.");
  }
  const primary = hexagramFromYangFlags(lines.map((line) => line.yang));
  const changingPositions = lines
    .map((line, index) => (line.changing ? index + 1 : 0))
    .filter((position) => position > 0);
  const changed =
    changingPositions.length === 0
      ? null
      : hexagramFromYangFlags(lines.map((line) => (line.changing ? !line.yang : line.yang)));
  return {
    lines: [...lines],
    primary,
    changed,
    changingPositions,
  };
}

export function castHexagram(random: () => number = randomUnit): CastResult {
  const lines = Array.from({ length: 6 }, () => castLine(random));
  return resultFromLines(lines);
}
