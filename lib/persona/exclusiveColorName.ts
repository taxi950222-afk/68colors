import {
  EXCLUSIVE_COLOR_NAMES,
  NAME_BUCKET_BIAS,
} from "@/lib/persona/materials/exclusiveColorNames";
import type { ColorIdentity } from "@/lib/persona/types";

/**
 * Exclusive color naming — independent from persona title.
 * Same RGB / HSL identity ⇒ same name. Never uses max dimension.
 */
export function nameExclusiveColor(identity: ColorIdentity): string {
  const bank = EXCLUSIVE_COLOR_NAMES[identity.family];
  if (bank.length === 0) {
    return identity.familyLabel;
  }

  // Extreme neutrals get fixed poetic anchors for clarity.
  if (identity.family === "neutral") {
    if (identity.lightness < 0.08) {
      return "墨夜";
    }
    if (identity.lightness > 0.92) {
      return "素笺";
    }
  }

  const biasPool = resolveBiasIndices(identity);
  const seed = stableSeed(identity.hue, identity.saturation, identity.lightness);
  const index = biasPool[seed % biasPool.length] ?? seed % bank.length;
  return bank[index] ?? bank[0]!;
}

function resolveBiasIndices(identity: ColorIdentity): readonly number[] {
  const bias = NAME_BUCKET_BIAS[identity.family];
  const bankLen = EXCLUSIVE_COLOR_NAMES[identity.family].length;

  if (identity.saturationTone === "muted" && bias.muted?.length) {
    return clampIndices(bias.muted, bankLen);
  }
  if (bias[identity.lightnessTone]?.length) {
    return clampIndices(bias[identity.lightnessTone]!, bankLen);
  }
  return Array.from({ length: bankLen }, (_, index) => index);
}

function clampIndices(indices: readonly number[], length: number): readonly number[] {
  const next = indices.filter((index) => index >= 0 && index < length);
  return next.length > 0 ? next : Array.from({ length }, (_, index) => index);
}

/** Integer seed from HSL — stable across runs, independent of personality scores. */
export function stableSeed(hue: number, saturation: number, lightness: number): number {
  const h = Math.round(hue * 10);
  const s = Math.round(saturation * 1000);
  const l = Math.round(lightness * 1000);
  // Simple deterministic mix
  return Math.abs((h * 73856093) ^ (s * 19349663) ^ (l * 83492791));
}
