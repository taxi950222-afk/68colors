export type Dimension = "red" | "green" | "blue";

/** UI choice. Scoring maps this in Phase 3. */
export type Choice = "very" | "somewhat" | "not";

export type Question = {
  id: string;
  text: string;
  dimension: Dimension;
  reverse: boolean;
};

export type QuizDraft = {
  version: 1;
  pageIndex: number;
  answers: Record<string, Choice>;
  updatedAt: number;
};
