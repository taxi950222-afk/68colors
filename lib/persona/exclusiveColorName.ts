import {
  COLOR_NAME_PROTOS,
  EXCLUSIVE_COLOR_NAMES,
  type ColorNameProto,
} from "@/lib/persona/materials/exclusiveColorNames";
import type { ColorIdentity } from "@/lib/persona/types";

const WEIGHT_S = 1.2;
const WEIGHT_L = 1.0;
const WEIGHT_H = 0.35;

/**
 * Exclusive color naming — independent from persona title.
 * Same RGB / HSL identity ⇒ same name. Picks the nearest appearance
 * prototype inside the classified family (never max dimension).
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
      return "纯白";
    }
  }

  const protos = COLOR_NAME_PROTOS[identity.family];
  return pickNearestProto(identity, protos).name;
}

export function pickNearestProto(
  identity: ColorIdentity,
  protos: readonly ColorNameProto[],
): ColorNameProto {
  if (protos.length === 0) {
    throw new Error(`No color-name prototypes for family ${identity.family}`);
  }

  const seed = stableSeed(identity.hue, identity.saturation, identity.lightness);
  let best = protos[0]!;
  let bestDistance = Number.POSITIVE_INFINITY;
  let bestSeedRank = Number.POSITIVE_INFINITY;

  for (let i = 0; i < protos.length; i += 1) {
    const proto = protos[i]!;
    const distance = distanceToProto(identity, proto);
    const seedRank = (seed + i * 17) % 997;
    if (
      distance < bestDistance - 1e-9 ||
      (Math.abs(distance - bestDistance) <= 1e-9 && seedRank < bestSeedRank)
    ) {
      best = proto;
      bestDistance = distance;
      bestSeedRank = seedRank;
    }
  }

  return best;
}

/** Weighted HSL distance to a name prototype. Lower is closer. */
export function distanceToProto(identity: ColorIdentity, proto: ColorNameProto): number {
  const ds = Math.abs(identity.saturation - proto.s);
  const dl = Math.abs(identity.lightness - proto.l);
  const dh =
    proto.h === undefined ? 0 : circularHueDelta(identity.hue, proto.h) / 180;
  return WEIGHT_S * ds + WEIGHT_L * dl + WEIGHT_H * dh;
}

function circularHueDelta(a: number, b: number): number {
  const diff = Math.abs(wrapHue(a) - wrapHue(b)) % 360;
  return diff > 180 ? 360 - diff : diff;
}

function wrapHue(hue: number): number {
  const value = hue % 360;
  return value < 0 ? value + 360 : value;
}

/** Integer seed from HSL — stable tie-break only, not the primary selector. */
export function stableSeed(hue: number, saturation: number, lightness: number): number {
  const h = Math.round(hue * 10);
  const s = Math.round(saturation * 1000);
  const l = Math.round(lightness * 1000);
  return Math.abs((h * 73856093) ^ (s * 19349663) ^ (l * 83492791));
}
