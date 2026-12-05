"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { ScoreBars } from "@/components/result/ScoreBars";
import { ShareActions } from "@/components/share/ShareActions";
import { prominentInk } from "@/lib/color/theme";
import { BRAND_MARK, SCOPE_HINT } from "@/lib/copy/brand";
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
  const captureRef = useRef<HTMLDivElement>(null);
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
  const detailLine = persona.detailDescription
    ? `——${
        persona.detailDescription.endsWith("。")
          ? persona.detailDescription
          : `${persona.detailDescription}。`
      }`
    : "";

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
        <div
          ref={captureRef}
          data-result-capture=""
          style={{ backgroundColor: theme.background }}
        >
        <div className="mt-2 flex items-baseline justify-between gap-3">
          <p data-card-kicker="" className="hidden text-left text-xs" style={{ color: theme.muted }} />
          <p data-page-hint="" className="text-left text-[11px] leading-none" style={{ color: theme.muted }}>
            {SCOPE_HINT}
          </p>
          <p
            className="ml-auto text-right font-mono text-[13px] font-normal leading-none tracking-wide"
            style={{ color: theme.muted }}
          >
            {`RGB ${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b}`}
          </p>
        </div>
        <div
          className="mt-1.5 h-24 w-full rounded-[22px]"
          style={{
            backgroundColor: color.hex,
            boxShadow:
              "inset 0 1px 0 rgba(255,255,255,0.45), inset 0 -12px 20px rgba(58,46,40,0.12)",
          }}
          aria-hidden="true"
        />

        <p className="mt-3 text-[13px] font-normal leading-5" style={{ color: theme.text }}>
          你的颜色
        </p>
        <p className="mt-0.5 font-mono text-[22px] font-medium leading-7 tracking-[0.04em]" style={{ color: color.hex }}>
          {color.hex}
        </p>
        <p className="mt-2 text-[13px] font-normal leading-5">接近颜色</p>
        <p className="mt-0.5 font-display text-[29px] font-semibold leading-none tracking-tight" style={{ color: nameInk }}>{persona.exclusiveColorName}</p>
        {detailLine ? (
          <p className="mt-1.5 text-right text-[15px] italic leading-6" style={{ color: theme.muted }}>
            {detailLine}
          </p>
        ) : null}
        <section
          className="mt-3 rounded-2xl px-3 py-2.5"
          style={{ backgroundColor: theme.surface, border: `1px solid ${theme.border}` }}
        >
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-xs font-medium">你的色谱</h2>
            <p className="text-[13px] font-medium leading-5">
              <span style={{ color: "oklch(0.48 0.1 28)" }}>{persona.personaTitle}</span>
              类型
            </p>
          </div>
          <div className="mt-2">
            <ScoreBars scores={scores} />
          </div>
        </section>

        <ul className="mt-3 flex flex-wrap gap-1.5">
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

        <section className="mt-3 text-[15px] leading-6">
          <h2 className="font-medium">个性寄语</h2>
          <p className="mt-1 font-medium" style={{ color: nameInk }}>
            {persona.closing}
          </p>
        </section>

        <section className="mt-3 text-[15px] leading-6">
          <h2 className="font-medium">核心特征</h2>
          <p className="mt-1 min-h-16">{persona.coreDescription}</p>
        </section>
        </div>
        <ShareActions result={view} captureRef={captureRef} />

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
        <p
          className="mt-4 text-right font-display text-[13px] font-normal italic leading-none tracking-[0.18em]"
          style={{ color: theme.muted }}
        >
          {BRAND_MARK}
        </p>
      </main>
    </div>
  );
}

function subscribeAlways() {
  return () => undefined;
}
