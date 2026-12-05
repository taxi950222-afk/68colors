"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { ScoreBars } from "@/components/result/ScoreBars";
import { ShareActions } from "@/components/share/ShareActions";
import { prominentInk } from "@/lib/color/theme";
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
      <div className="min-h-dvh bg-background text-foreground" />
    );
  }

  const { color, scores, theme, copy, persona } = view;
  const nameInk = prominentInk(color, theme.background);

  return (
    <div
      className="min-h-dvh w-full max-w-[100vw] overflow-x-clip"
      style={{ backgroundColor: theme.background, color: theme.text }}
    >
      <main
        className="mx-auto flex w-full max-w-[430px] flex-col px-5 sm:max-w-xl"
        style={{
          paddingTop: "max(0.75rem, env(safe-area-inset-top))",
          paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))",
        }}
      >
        <p className="text-xs" style={{ color: theme.muted }}>
          十五个问题，一种颜色
        </p>

        <div
          className="mt-2 h-24 w-full rounded-[22px]"
          style={{
            backgroundColor: color.hex,
            boxShadow:
              "inset 0 1px 0 rgba(255,255,255,0.45), inset 0 -12px 20px rgba(58,46,40,0.12)",
          }}
          aria-hidden="true"
        />

        <p className="mt-3 text-xs" style={{ color: theme.muted }}>
          你的颜色是
        </p>
        <h1
          className="font-display mt-0.5 text-3xl font-semibold leading-none tracking-tight"
          style={{ color: nameInk }}
        >
          {persona.exclusiveColorName}
        </h1>
        <p className="mt-2 text-xs" style={{ color: theme.muted }}>
          人格称号
        </p>
        <p className="font-display text-xl font-semibold leading-tight">
          {persona.personaTitle}
        </p>
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {persona.keywords.map((word) => (
            <li
              key={word}
              className="rounded-full px-2.5 py-0.5 text-[13px] font-medium leading-5"
              style={{
                backgroundColor: theme.surface,
                border: `1px solid ${theme.border}`,
              }}
            >
              {word}
            </li>
          ))}
        </ul>
        <p className="mt-1.5 font-mono text-[11px] leading-4" style={{ color: theme.muted }}>
          {color.hex}
          <span className="mx-1.5">·</span>
          RGB {color.rgb.r}, {color.rgb.g}, {color.rgb.b}
        </p>

        <section
          className="mt-3 rounded-2xl px-3 py-2.5"
          style={{ backgroundColor: theme.surface, border: `1px solid ${theme.border}` }}
        >
          <h2 className="text-xs font-medium">你的色谱</h2>
          <p className="mt-1 text-[11px] leading-4" style={{ color: theme.muted }}>
            能动性 · 联结性 · 探究性相互独立，共同决定专属颜色，不是互斥的人格类型。
          </p>
          <div className="mt-2">
            <ScoreBars scores={scores} />
          </div>
        </section>

        <section className="mt-3 flex flex-col gap-3 text-[13px] leading-5">
          <div>
            <h2 className="text-xs font-medium">核心特征</h2>
            <p className="mt-1 min-h-16">{persona.coreDescription}</p>
          </div>
          <div>
            <h3 className="text-xs font-medium">个性寄语</h3>
            <p className="mt-1 min-h-10 font-medium" style={{ color: nameInk }}>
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
          className="mt-2 inline-flex min-h-11 w-full touch-manipulation items-center justify-center rounded-full border px-6 text-[15px] font-medium"
          style={{ borderColor: theme.border, color: theme.text }}
        >
          重新检测
        </button>

        <p className="mt-3 text-[11px] leading-4" style={{ color: theme.muted }}>
          {copy.disclaimer}
        </p>
      </main>
    </div>
  );
}

function subscribeAlways() {
  return () => undefined;
}
