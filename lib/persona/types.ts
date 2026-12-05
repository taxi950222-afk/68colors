import type { Band } from "@/lib/scoring/scoring";

/** Primary / transitional hue families from the actual RGB (never from max dimension). */
export type ColorFamily =
  | "red"
  | "orange"
  | "yellow"
  | "green"
  | "teal"
  | "blue"
  | "purple"
  | "pink"
  | "neutral";

export type SaturationTone = "muted" | "soft" | "vivid";
export type LightnessTone = "deep" | "mid" | "bright";

export type ColorIdentity = {
  family: ColorFamily;
  /** Broad family label for symbolism, e.g. 紫色 / 灰调 — not the exclusive color name. */
  familyLabel: string;
  hue: number;
  saturation: number;
  lightness: number;
  saturationTone: SaturationTone;
  lightnessTone: LightnessTone;
  coreKeywords: readonly string[];
  extendedKeywords: readonly string[];
};

export type DimensionBands = {
  agency: Band;
  relatedness: Band;
  inquiry: Band;
};

export type PersonaProfile = {
  /** Score key, e.g. `100-0-100`. */
  id: string;
  redScore: number;
  greenScore: number;
  blueScore: number;
  rgb: { r: number; g: number; b: number };
  hex: string;
  colorIdentity: ColorIdentity;
  /** Persona title only, e.g. 开拓者 */
  personaTitle: string;
  /** Exclusive color name from RGB/HSL, e.g. 星辉紫 */
  exclusiveColorName: string;
  /** Full display: 开拓者星辉紫 */
  fullName: string;
  /**
   * @deprecated Prefer fullName. Kept as alias of fullName for older UI bindings.
   */
  title: string;
  keywords: readonly string[];
  coreDescription: string;
  /** Exclusive poetic line for the color name, e.g. 星辰坠入暮色时晕开的光晕 */
  detailDescription: string;
  charm: string;
  closing: string;
  /** true when this profile is one of the Phase-1 showcase seeds. */
  curated: boolean;
};
