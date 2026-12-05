"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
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
} from "@/lib/quiz/questions";
import { BRAND_MARK, SCOPE_HINT } from "@/lib/copy/brand";
import { routes } from "@/lib/routes";
import type { Choice, QuizDraft } from "@/types/quiz";

export function QuizFlow() {
  const router = useRouter();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const advanceTimer = useRef<number | null>(null);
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

  const clearAdvance = () => {
    if (advanceTimer.current !== null) {
      window.clearTimeout(advanceTimer.current);
      advanceTimer.current = null;
    }
  };

  useEffect(() => clearAdvance, []);

  const select = (questionId: string, choice: Choice) => {
    const nextDraft: QuizDraft = {
      ...draft,
      answers: { ...draft.answers, [questionId]: choice },
    };
    persist(nextDraft);
    clearAdvance();
    const pageIndex = draft.pageIndex;
    advanceTimer.current = window.setTimeout(() => {
      advanceTimer.current = null;
      if (pageIndex >= PAGE_COUNT - 1) {
        router.push(routes.quizGenerating);
        return;
      }
      persist({ ...nextDraft, pageIndex: pageIndex + 1 });
      scrollerRef.current?.scrollTo({ top: 0, behavior: "auto" });
    }, 200);
  };

  const goPrev = () => {
    clearAdvance();
    if (draft.pageIndex === 0) {
      router.push(routes.home);
      return;
    }
    persist({ ...draft, pageIndex: draft.pageIndex - 1 });
    scrollerRef.current?.scrollTo({ top: 0, behavior: "auto" });
  };

  const goNext = () => {
    if (!pageReady) {
      return;
    }
    clearAdvance();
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
        <p className="mb-2 text-left text-[11px] leading-none text-muted">{SCOPE_HINT}</p>
        <QuizProgress
          pageIndex={draft.pageIndex}
          pageCount={PAGE_COUNT}
          label={formatProgressLabel(draft.pageIndex)}
        />
      </div>

      <div className="flex min-h-0 flex-1 overflow-y-auto" ref={scrollerRef}>
        <div className="mx-auto w-full max-w-[430px] self-start px-5 pt-4 pb-8 sm:max-w-xl">
          {questions.map((question) => (
            <QuestionBlock
              key={question.id}
              question={question}
              value={draft.answers[question.id]}
              onChange={(choice) => select(question.id, choice)}
            />
          ))}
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
            className="inline-flex min-h-11 flex-1 touch-manipulation items-center justify-center rounded-full border border-border px-4 text-[15px] font-medium"
          >
            {draft.pageIndex === 0 ? "首页" : "上一题"}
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
