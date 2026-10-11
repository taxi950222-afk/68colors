import type { Choice } from "@/types/quiz";

export const CHOICE_OPTIONS: readonly { value: Choice; label: string }[] = [
  { value: "very", label: "很像我" },
  { value: "somewhat", label: "有些像" },
  { value: "not", label: "不像我" },
];

export function isChoice(value: unknown): value is Choice {
  return value === "very" || value === "somewhat" || value === "not";
}
