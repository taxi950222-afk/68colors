"use client";

import { useRouter } from "next/navigation";
import { useMemo, useRef, useSyncExternalStore } from "react";
import { QuestionBlock } from "@/components/quiz/QuestionBlock";
import { QuizProgress } from "@/components/quiz/QuizProgress";
import {
  getQuizDraftServerSnapshot,
  getQuizDraftSnapshot,
  isPageComplete,
  subscribeQuizDraft,
  writeQuizDraft,
} from "@/lib/quiz/draft";
import {
  formatProgressLabel,
  getPageQuestions,
  PAGE_COUNT,
  QUESTIONS_PER_PAGE,
} from "@/lib/quiz/questions";
import { BRAND_MARK } from "@/lib/copy/brand";
import { routes } from "@/lib/routes";
import type { Choice, QuizDraft } from "@/types/quiz";

export function QuizFlow() {
  const router = useRouter();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const draft = useSyncExternalStore(
    subscribeQuizDraft,
    getQuizDraftSnapshot,
    getQuizDraftServerSnapshot,
  );

  const questions = useMemo(
    () => getPageQuestions(draft.pageIndex),
    [draft.pageIndex],
  );

  const pageReady = isPageComplete(
    draft.answers,
    questions.map((question) => question.id),
  );

  const persist = (next: QuizDraft) => {
    writeQuizDraft(next);
  };

  const select = (questionId: string, choice: Choice) => {
    persist({
      ...draft,
      answers: { ...draft.answers, [questionId]: choice },
    });
  };

  const goPrev = () => {
    if (draft.pageIndex === 0) {
      return;
    }
    persist({ ...draft, pageIndex: draft.pageIndex - 1 });
    scrollerRef.current?.scrollTo({ top: 0, behavior: "auto" });
  };

  const goNext = () => {
    if (!pageReady) {
      return;
    }
    if (draft.pageIndex >= PAGE_COUNT - 1) {
      router.push(routes.quizGenerating);
      return;
    }
    persist({ ...draft, pageIndex: draft.pageIndex + 1 });
    scrollerRef.current?.scrollTo({ top: 0, behavior: "auto" });
  };

  return (
    <div className="flex min-h-dvh w-full max-w-[100vw] flex-col overflow-x-clip bg-background text-foreground">
      <div
        className="mx-auto w-full max-w-[430px] shrink-0 px-5 pt-5 sm:max-w-xl"
        style={{
          paddingTop: "max(1.25rem, env(safe-area-inset-top))",
        }}
      >
        <QuizProgress
          pageIndex={draft.pageIndex}
          pageCount={PAGE_COUNT}
          label={formatProgressLabel(draft.pageIndex)}
        />
      </div>

      <div className="flex min-h-0 flex-1 overflow-y-auto" ref={scrollerRef}>
        <div className="m-auto w-full max-w-[430px] px-5 py-8 sm:max-w-xl">
          {questions.map((question, offset) => {
            const number = draft.pageIndex * QUESTIONS_PER_PAGE + offset + 1;
            return (
              <QuestionBlock
                key={question.id}
                indexLabel={`${String(number).padStart(2, "0")}`}
                question={question}
                value={draft.answers[question.id]}
                onChange={(choice) => select(question.id, choice)}
              />
            );
          })}
        </div>
      </div>

      <nav
        className="shrink-0 border-t border-border bg-background px-5 pt-3"
        style={{
          paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))",
        }}
      >
        <div className="mx-auto flex w-full max-w-[430px] gap-3 sm:max-w-xl">
          <button
            type="button"
            onClick={goPrev}
            disabled={draft.pageIndex === 0}
            className="inline-flex min-h-11 flex-1 touch-manipulation items-center justify-center rounded-full border border-border px-4 text-[15px] font-medium disabled:opacity-35"
          >
            上一题
          </button>
          <button
            type="button"
            onClick={goNext}
            disabled={!pageReady}
            className="inline-flex min-h-11 flex-1 touch-manipulation items-center justify-center rounded-full bg-foreground px-4 text-[15px] font-medium text-background disabled:opacity-35"
          >
            {draft.pageIndex >= PAGE_COUNT - 1 ? "完成" : "下一题"}
          </button>
        </div>
        <p className="mx-auto mt-2.5 w-full max-w-[430px] text-right font-display text-[13px] font-normal italic leading-none tracking-[0.18em] text-muted sm:max-w-xl">
          {BRAND_MARK}
        </p>
      </nav>
    </div>
  );
}
