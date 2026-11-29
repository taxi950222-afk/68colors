"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { HexagramGlyph } from "@/components/iching/HexagramGlyph";
import { routes } from "@/lib/routes";
import { hexagramSymbol } from "@/lib/iching/hexagrams";
import { trigramsFromBinary } from "@/lib/iching/trigrams";
import { binaryFromYangFlags } from "@/lib/iching/lookup";
import { castHexagram } from "@/lib/iching/cast";
import { YAO_LABELS } from "@/lib/iching/yao";
import type { CastLine, CastResult } from "@/types/iching";

type Phase = "idle" | "shaking" | "result";

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export function CastView() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [visibleLines, setVisibleLines] = useState<CastLine[]>([]);
  const [result, setResult] = useState<CastResult | null>(null);
  const runId = useRef(0);

  useEffect(() => {
    return () => {
      runId.current += 1;
    };
  }, []);

  const shake = async () => {
    const id = ++runId.current;
    setPhase("shaking");
    setResult(null);
    setVisibleLines([]);

    const next = castHexagram();
    const instant = prefersReducedMotion();

    if (instant) {
      if (runId.current !== id) {
        return;
      }
      setVisibleLines(next.lines);
      setResult(next);
      setPhase("result");
      return;
    }

    for (let index = 0; index < next.lines.length; index += 1) {
      await wait(index === 0 ? 380 : 260);
      if (runId.current !== id) {
        return;
      }
      setVisibleLines(next.lines.slice(0, index + 1));
    }

    await wait(280);
    if (runId.current !== id) {
      return;
    }
    setResult(next);
    setPhase("result");
  };

  const primaryTrigrams = result
    ? trigramsFromBinary(binaryFromYangFlags(result.lines.map((line) => line.yang)))
    : null;
  const changedTrigrams =
    result?.changed && result.changingPositions.length > 0
      ? trigramsFromBinary(
          binaryFromYangFlags(
            result.lines.map((line) => (line.changing ? !line.yang : line.yang)),
          ),
        )
      : null;

  return (
    <div className="relative flex min-h-dvh w-full max-w-[100vw] flex-col overflow-x-clip bg-background text-foreground">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="gua-orb gua-orb-gold absolute -left-10 top-[12%] h-56 w-56 rounded-full" />
        <div className="gua-orb gua-orb-ember absolute -right-8 top-[42%] h-48 w-48 rounded-full" />
      </div>

      <main
        className="relative mx-auto flex w-full max-w-[430px] flex-1 flex-col px-5 sm:max-w-xl"
        style={{
          paddingTop: "max(1.5rem, env(safe-area-inset-top))",
          paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))",
        }}
      >
        <Link
          href={routes.home}
          className="pt-6 text-[11px] font-medium uppercase tracking-[0.28em] text-muted"
        >
          Personality Chromatograph
        </Link>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">摇卦</h1>
        <p className="mt-3 max-w-[22rem] text-sm leading-6 text-muted">
          三钱六爻，一键成卦。静心一念，再摇出此刻的象。
        </p>

        <section className="mt-10 flex flex-col items-center">
          <div className="flex h-[188px] w-[168px] items-end justify-center">
            {visibleLines.length === 0 ? (
              <div
                className={`flex h-24 w-24 items-center justify-center rounded-full border border-border/80 bg-foreground/5 text-2xl text-amber-200/90 ${
                  phase === "shaking" ? "gua-shake" : ""
                }`}
                aria-hidden="true"
              >
                ䷀
              </div>
            ) : (
              <div className="w-[148px]">
                <HexagramGlyph lines={visibleLines} />
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              void shake();
            }}
            disabled={phase === "shaking"}
            className="mt-8 inline-flex min-h-12 w-full touch-manipulation items-center justify-center rounded-full bg-foreground px-6 text-[15px] font-medium text-background transition-opacity disabled:opacity-50 active:opacity-80 sm:w-auto sm:min-w-[220px]"
          >
            {phase === "shaking" ? "爻象生成中…" : result ? "再摇一卦" : "摇一卦"}
          </button>
        </section>

        {result && phase === "result" ? (
          <article className="mt-10 rounded-[28px] border border-border/80 bg-foreground/[0.03] px-5 py-6">
            <p className="text-[11px] tracking-[0.22em] text-muted">本卦</p>
            <div className="mt-3 flex items-end justify-between gap-4">
              <div>
                <p className="text-5xl leading-none tracking-tight">
                  {hexagramSymbol(result.primary.number)}
                </p>
                <h2 className="mt-3 text-2xl font-semibold tracking-tight">
                  {result.primary.number}. {result.primary.title}
                </h2>
                {primaryTrigrams ? (
                  <p className="mt-2 text-sm text-muted">
                    上{primaryTrigrams.upper.name}为{primaryTrigrams.upper.nature}
                    ／下{primaryTrigrams.lower.name}为{primaryTrigrams.lower.nature}
                  </p>
                ) : null}
              </div>
            </div>

            <p className="mt-5 font-medium leading-7 text-amber-100/90">
              {result.primary.judgment}
            </p>
            <p className="mt-4 text-[15px] leading-7 text-foreground/90">
              {result.primary.meaning}
            </p>
            <p className="mt-4 text-sm leading-6 text-muted">{result.primary.advice}</p>

            {result.changingPositions.length > 0 ? (
              <div className="mt-6 border-t border-border/80 pt-5">
                <p className="text-[11px] tracking-[0.22em] text-muted">变爻</p>
                <p className="mt-2 text-sm leading-6 text-foreground/85">
                  {result.changingPositions
                    .map((position) => YAO_LABELS[position - 1])
                    .join("、")}
                  发动
                  {result.changed
                    ? `，之卦为${hexagramSymbol(result.changed.number)} ${result.changed.title}。`
                    : "。"}
                </p>
                {result.changed && changedTrigrams ? (
                  <>
                    <h3 className="mt-5 text-lg font-semibold tracking-tight">
                      {result.changed.number}. {result.changed.title}
                    </h3>
                    <p className="mt-2 text-sm text-muted">
                      上{changedTrigrams.upper.name}为{changedTrigrams.upper.nature}
                      ／下{changedTrigrams.lower.name}为{changedTrigrams.lower.nature}
                    </p>
                    <p className="mt-3 font-medium leading-7 text-amber-100/90">
                      {result.changed.judgment}
                    </p>
                    <p className="mt-3 text-[15px] leading-7 text-foreground/90">
                      {result.changed.meaning}
                    </p>
                    <p className="mt-3 text-sm leading-6 text-muted">
                      {result.changed.advice}
                    </p>
                  </>
                ) : null}
              </div>
            ) : (
              <p className="mt-6 text-sm leading-6 text-muted">
                六爻皆静，专看本卦。
              </p>
            )}
          </article>
        ) : null}

        <p className="mt-auto pb-6 pt-10 text-[11px] leading-5 text-muted/70">
          本工具用于自我省察与娱乐，不构成专业决策或预测依据。
        </p>
      </main>
    </div>
  );
}
