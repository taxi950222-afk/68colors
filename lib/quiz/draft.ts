import { isChoice } from "@/lib/quiz/choices";
import { PAGE_COUNT, QUESTIONS } from "@/lib/quiz/questions";
import type { Choice, QuizDraft } from "@/types/quiz";

/**
 * v3 = formal V2 question bank.
 * Ignores v1 (21-q / very|somewhat|not) and v2 placeholder drafts so old
 * answers cannot produce a new-bank result.
 */
export const QUIZ_DRAFT_KEY = "chroma.quiz.draft.v3";
export const QUIZ_DRAFT_VERSION = 3 as const;

const EMPTY_DRAFT: QuizDraft = {
  version: QUIZ_DRAFT_VERSION,
  pageIndex: 0,
  answers: {},
  updatedAt: 0,
};

const listeners = new Set<() => void>();
let snapshot: QuizDraft = EMPTY_DRAFT;
let snapshotRaw: string | null = null;
let hydrated = false;

export function createEmptyDraft(): QuizDraft {
  return EMPTY_DRAFT;
}

export function subscribeQuizDraft(onStoreChange: () => void): () => void {
  listeners.add(onStoreChange);
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStoreChange);
  }
  return () => {
    listeners.delete(onStoreChange);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStoreChange);
    }
  };
}

export function getQuizDraftSnapshot(): QuizDraft {
  if (typeof window === "undefined") {
    return EMPTY_DRAFT;
  }
  syncFromLocalStorage();
  return snapshot;
}

export function getQuizDraftServerSnapshot(): QuizDraft {
  return EMPTY_DRAFT;
}

export function clearQuizDraft(): void {
  writeQuizDraft(createEmptyDraft());
}

export function writeQuizDraft(draft: QuizDraft): void {
  const next: QuizDraft = {
    ...draft,
    version: QUIZ_DRAFT_VERSION,
    updatedAt: Date.now(),
  };
  const raw = JSON.stringify(next);
  snapshot = next;
  snapshotRaw = raw;
  hydrated = true;
  if (typeof window !== "undefined") {
    window.localStorage.setItem(QUIZ_DRAFT_KEY, raw);
  }
  listeners.forEach((listener) => listener());
}

export function isPageComplete(
  answers: Record<string, Choice>,
  questionIds: readonly string[],
): boolean {
  return questionIds.every((id) => isChoice(answers[id]));
}

export function isQuizComplete(answers: Record<string, Choice>): boolean {
  return QUESTIONS.every((question) => isChoice(answers[question.id]));
}

function syncFromLocalStorage(): void {
  try {
    const raw = window.localStorage.getItem(QUIZ_DRAFT_KEY);
    if (hydrated && raw === snapshotRaw) {
      return;
    }
    snapshotRaw = raw;
    snapshot = raw ? normalizeDraft(JSON.parse(raw) as unknown) : EMPTY_DRAFT;
    hydrated = true;
  } catch {
    snapshot = EMPTY_DRAFT;
    snapshotRaw = null;
    hydrated = true;
  }
}

function normalizeDraft(value: unknown): QuizDraft {
  if (!value || typeof value !== "object") {
    return EMPTY_DRAFT;
  }

  const record = value as Record<string, unknown>;
  if (record.version !== QUIZ_DRAFT_VERSION) {
    return EMPTY_DRAFT;
  }

  const answers: Record<string, Choice> = {};
  if (record.answers && typeof record.answers === "object") {
    for (const question of QUESTIONS) {
      const choice = (record.answers as Record<string, unknown>)[question.id];
      if (isChoice(choice)) {
        answers[question.id] = choice;
      }
    }
  }

  const firstOpen = QUESTIONS.findIndex((question) => !isChoice(answers[question.id]));
  const pageIndex = firstOpen === -1 ? PAGE_COUNT - 1 : firstOpen;

  return {
    version: QUIZ_DRAFT_VERSION,
    pageIndex,
    answers,
    updatedAt: typeof record.updatedAt === "number" ? record.updatedAt : 0,
  };
}
