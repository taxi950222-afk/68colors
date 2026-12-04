import type { Choice, QuestionOption } from "@/types/quiz";

/** Default placeholder options — replace `text` per question in the bank. */
export const PLACEHOLDER_OPTIONS: readonly QuestionOption[] = [
  { label: "A", text: "待提供选项" },
  { label: "B", text: "待提供选项" },
  { label: "C", text: "待提供选项" },
] as const;

export const CHOICE_OPTIONS = PLACEHOLDER_OPTIONS;

export function isChoice(value: unknown): value is Choice {
  return value === "A" || value === "B" || value === "C";
}
