"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { ScoreBars } from "@/components/result/ScoreBars";
import { ShareActions } from "@/components/share/ShareActions";
import {
  clearQuizDraft,
  getQuizDraftServerSnapshot,
  getQuizDraftSnapshot,
  subscribeQuizDraft,
} from "@/lib/quiz/draft";
import { buildResultFromAnswers, type ChromaResult } from "@/lib/result/buildResult";
import { routes } from "@/lib/routes";

export function ResultView() {
  const router = useRouter();
  const leaving = useRef(false);
  const isClient = useSyncExternalStore(subscribeAlways, () => true, () => false);
  const draft = useSyncExternalStore(
    subscribeQuizDraft,
    getQuizDraftSnapshot,
    getQuizDraftServerSnapshot,
  );
  const result = useMemo(
    () => (isClient ? buildResultFromAnswers(draft.answers) : null),
    [draft.answers, isClient],
  );
  const [held, setHeld] = useState<ChromaResult | null>(null);
  if (result && result !== held) {
    setHeld(result);
  }
  const view = result ?? held;

  useEffect(() => {
    if (isClient && !result && !leaving.current) {
      router.replace(routes.quiz);
    }
  }, [isClient, result, router]);

  if (!view) {
    return (
      <div className="min-h-dvh bg-[#070708] text-[#f4f4f5]" />
    );
  }

  const { color, scores, theme, copy, persona } = view;

  return (
    <div
      className="min-h-dvh w-full max-w-[100vw] overflow-x-clip"
      style={{ backgroundColor: theme.background, color: theme.text }}
    >
      <main
        className="mx-auto flex w-full max-w-[430px] flex-col px-5 sm:max-w-xl"
        style={{
          paddingTop: "max(1.5rem, env(safe-area-inset-top))",
          paddingBottom: "max(2rem, env(safe-area-inset-bottom))",
        }}
      >
        <p
          className="pt-4 text-[11px] font-medium uppercase tracking-[0.28em]"
          style={{ color: theme.muted }}
        >
          Your Personal Color
        </p>

        <div
          className="mt-6 h-52 w-full rounded-[28px] sm:h-64"
          style={{ backgroundColor: color.hex }}
          aria-hidden="true"
        />

        <p className="mt-8 text-sm" style={{ color: theme.muted }}>
          你的颜色是
        </p>
        <h1
          className="mt-3 text-5xl font-semibold tracking-tight sm:text-6xl"
          style={{ color: color.hex }}
        >
          {persona.exclusiveColorName}
        </h1>
        <p className="mt-4 text-[15px] leading-6" style={{ color: theme.muted }}>
          人格称号
          <span className="ml-2 font-medium" style={{ color: theme.text }}>
            {persona.personaTitle}
          </span>
        </p>
        <p
          className="mt-6 font-mono text-xl leading-none tracking-wide sm:text-2xl"
          style={{ color: color.hex }}
        >
          {color.hex}
        </p>
        <p className="mt-2 font-mono text-xs leading-5" style={{ color: theme.muted }}>
          RGB {color.rgb.r}, {color.rgb.g}, {color.rgb.b}
        </p>

        <p className="mt-6 text-sm leading-6" style={{ color: theme.muted }}>
          {persona.keywords.join(" · ")}
        </p>

        <section
          className="mt-10 rounded-[24px] p-5"
          style={{ backgroundColor: theme.surface, border: `1px solid ${theme.border}` }}
        >
          <h2 className="text-sm font-medium">你的色谱</h2>
          <p className="mt-2 text-xs leading-5" style={{ color: theme.muted }}>
            能动性 · 联结性 · 探究性相互独立，共同决定专属颜色，不是互斥的人格类型。
          </p>
          <div className="mt-5">
            <ScoreBars scores={scores} />
          </div>
        </section>

        <section className="mt-10 flex flex-col gap-6 text-[15px] leading-7">
          <div>
            <h2 className="text-sm font-medium">核心特征</h2>
            <p className="mt-3">{persona.coreDescription}</p>
          </div>
          <div
            className="rounded-[20px] p-4"
            style={{ backgroundColor: theme.surface, border: `1px solid ${theme.border}` }}
          >
            <h3 className="text-sm font-medium">独特魅力</h3>
            <p className="mt-2">{persona.charm}</p>
          </div>
          <div>
            <h3 className="text-sm font-medium">个性寄语</h3>
            <p className="mt-3 text-[1.05rem] font-medium leading-8" style={{ color: color.hex }}>
              {persona.closing}
            </p>
          </div>
        </section>

        <ShareActions result={view} />

        <button
          type="button"
          onClick={() => {
            leaving.current = true;
            clearQuizDraft();
            router.replace(routes.quiz);
          }}
          className="mt-3 inline-flex min-h-11 w-full touch-manipulation items-center justify-center rounded-full border px-6 text-[15px] font-medium"
          style={{ borderColor: theme.border, color: theme.text }}
        >
          重新检测
        </button>

        <p className="mt-12 text-[11px] leading-5" style={{ color: theme.muted }}>
          {copy.disclaimer}
        </p>
      </main>
    </div>
  );
}

function subscribeAlways() {
  return () => undefined;
}
