export type Dimension = "red" | "green" | "blue";

/** Scoring direction for a question. */
export type Direction = "positive" | "reverse";

/**
 * Option key used by scoring. A/B/C map to 2/1/0 on positive items
 * and 0/1/2 on reverse items.
 */
export type Choice = "A" | "B" | "C";

export type QuestionOption = {
  label: Choice;
  text: string;
};

/**
 * Question bank item. Replace `question` and `options[].text` with final
 * copy later — scoring only reads `id`, `dimension`, `direction`, and choice keys.
 */
export type Question = {
  id: string;
  dimension: Dimension;
  direction: Direction;
  question: string;
  options: readonly QuestionOption[];
};

export type QuizDraft = {
  /** v3 = formal 15-question V2 bank (invalidates placeholder / v1 drafts). */
  version: 3;
  pageIndex: number;
  answers: Record<string, Choice>;
  updatedAt: number;
};
