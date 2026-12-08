"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useSyncExternalStore, type CSSProperties } from "react";
import {
  relativeLuminanceFromRgb,
  scoresToPersonalColor,
} from "@/lib/color/colorEngine";
import {
  getQuizDraftServerSnapshot,
  getQuizDraftSnapshot,
  subscribeQuizDraft,
} from "@/lib/quiz/draft";
import { buildResultFromAnswers } from "@/lib/result/buildResult";
import { BRAND_MARK } from "@/lib/copy/brand";
import { routes } from "@/lib/routes";

const SLOW = 2;
const FULL_BASE_MS = 4000 * SLOW;
const FULL_MS = 6000;
const PACE = FULL_MS / FULL_BASE_MS;
const REDUCED_MS = 800 * SLOW * PACE;
const TRAVEL = 3.35 * SLOW * PACE;
const START_RADIUS = 86;
const EASE_DRIFT: [number, number, number, number] = [0.22, 0.08, 0.18, 1];
const EASE_MELT: [number, number, number, number] = [0.45, 0, 0.2, 1];

function polar(degrees: number, radius: number): { x: number; y: number } {
  const radians = (degrees * Math.PI) / 180;
  return {
    x: Math.cos(radians) * radius,
    y: Math.sin(radians) * radius,
  };
}

export function ColorGenerating() {
  const router = useRouter();
  const prefersReduced = useReducedMotion();
  const isClient = useSyncExternalStore(
    subscribeAlways,
    () => true,
    () => false,
  );
  const draft = useSyncExternalStore(
    subscribeQuizDraft,
    getQuizDraftSnapshot,
    getQuizDraftServerSnapshot,
  );

  const result = useMemo(
    () => (isClient ? buildResultFromAnswers(draft.answers) : null),
    [draft.answers, isClient],
  );

  const sources = useMemo(() => {
    if (!result) {
      return [];
    }
    const keys = ["red", "green", "blue"] as const;
    const starts = [polar(210, START_RADIUS), polar(-30, START_RADIUS), polar(90, START_RADIUS)];
    return starts.map((point, index) => {
      const key = keys[index];
      const personal =
        key === "red"
          ? scoresToPersonalColor(result.scores.redScore, 0, 0)
          : key === "green"
            ? scoresToPersonalColor(0, result.scores.greenScore, 0)
            : scoresToPersonalColor(0, 0, result.scores.blueScore);
      return {
        key,
        hex: personal.hex,
        labelColor:
          relativeLuminanceFromRgb(personal.rgb) > 0.45 ? "#111113" : "#f4f4f5",
        x: point.x,
        y: point.y,
      };
    });
  }, [result]);

  useEffect(() => {
    if (isClient && !result) {
      router.replace(routes.quiz);
    }
  }, [isClient, result, router]);

  const reduceMotion = Boolean(isClient && prefersReduced);
  const totalMs = reduceMotion ? REDUCED_MS : FULL_MS;
  const duration = totalMs / 1000;
  const hex = result?.color.hex ?? "#111113";

  useEffect(() => {
    if (!isClient || !result) {
      return;
    }
    const timer = window.setTimeout(() => {
      router.replace(routes.quizResult);
    }, totalMs);
    return () => window.clearTimeout(timer);
  }, [isClient, result, router, totalMs]);

  return (
    <div className="page-frame page-frame-fixed relative flex w-full flex-col bg-background text-foreground">
      <main
        className="mx-auto flex min-h-0 w-full max-w-[430px] flex-1 flex-col items-center px-5 sm:max-w-xl"
        style={{
          paddingTop: "max(1.5rem, env(safe-area-inset-top))",
          paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))",
        }}
      >
        <div
          className="relative min-h-0 w-full flex-1 overflow-hidden"
          style={
            {
              isolation: "isolate",
              "--paint": "min(360px, 86vw, 46vh)",
              "--disc": "min(224px, 54vw, 29vh)",
            } as CSSProperties
          }
          aria-hidden="true"
        >
          <motion.div
            className="absolute top-1/2 left-1/2 rounded-full"
            style={{
              width: "var(--paint)",
              height: "var(--paint)",
              marginLeft: "calc(var(--paint) / -2)",
              marginTop: "calc(var(--paint) / -2)",
              background: `radial-gradient(circle closest-side, ${hex} 0%, transparent 100%)`,
              filter: "blur(28px)",
            }}
            initial={{ opacity: 0, scale: 0.72 }}
            animate={{ opacity: 0.7, scale: 1.08 }}
            transition={{
              duration: (reduceMotion ? 0.25 : 2.4) * SLOW * PACE,
              delay: (reduceMotion ? 0 : 1.1) * SLOW * PACE,
              ease: "easeInOut",
            }}
          />
          <motion.div
            className="absolute top-1/2 left-1/2 rounded-full"
            style={{
              width: "var(--disc)",
              height: "var(--disc)",
              marginLeft: "calc(var(--disc) / -2)",
              marginTop: "calc(var(--disc) / -2)",
              background: `radial-gradient(circle closest-side at 50% 46%, ${hex} 0%, ${hex} 68%, transparent 100%)`,
            }}
            initial={{ opacity: 0, scale: 0.82 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              duration: (reduceMotion ? 0.25 : 2.1) * SLOW * PACE,
              delay: (reduceMotion ? 0 : 1.45) * SLOW * PACE,
              ease: "easeInOut",
            }}
          />
          {sources.map((source) => (
            <Orb
              key={source.key}
              color={source.hex}
              hex={source.hex}
              labelColor={source.labelColor}
              reduced={reduceMotion}
              x={source.x}
              y={source.y}
            />
          ))}
        </div>

        <p className="text-center text-[17px] font-medium tracking-wide text-foreground">
          正根据三色分数合成专属颜色……
        </p>
        <div
          className="mt-3 mb-6 h-1 w-44 overflow-hidden rounded-full bg-border"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="正根据三色分数合成专属颜色……"
        >
          <motion.div
            className="h-full rounded-full bg-foreground"
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration, ease: "linear" }}
          />
        </div>
        <p className="w-full text-right font-display text-[13px] font-normal italic leading-none tracking-[0.18em] text-muted">
          {BRAND_MARK}
        </p>
      </main>
    </div>
  );
}

function subscribeAlways() {
  return () => undefined;
}

function Orb({
  color,
  hex,
  labelColor,
  reduced,
  x,
  y,
}: {
  color: string;
  hex: string;
  labelColor: string;
  reduced: boolean;
  x: number;
  y: number;
}) {
  const core = `radial-gradient(circle closest-side at 50% 44%, ${color} 0%, ${color} 42%, transparent 100%)`;
  const bloom = `radial-gradient(circle closest-side, ${color} 0%, transparent 100%)`;

  return (
    <motion.div
      className="absolute top-1/2 left-1/2 z-10"
      style={{
        width: "var(--paint)",
        height: "var(--paint)",
        marginLeft: "calc(var(--paint) / -2)",
        marginTop: "calc(var(--paint) / -2)",
      }}
      initial={{ x, y }}
      animate={{ x: 0, y: 0 }}
      transition={{
        duration: reduced ? 0.2 * SLOW * PACE : TRAVEL,
        ease: EASE_DRIFT,
      }}
    >
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{ background: bloom, mixBlendMode: "multiply" }}
        initial={{ opacity: 0.55, filter: "blur(12px)" }}
        animate={
          reduced
            ? { opacity: 0.15, filter: "blur(10px)" }
            : { opacity: [0.55, 0.85, 0.4, 0], filter: ["blur(12px)", "blur(16px)", "blur(26px)", "blur(32px)"] }
        }
        transition={
          reduced
            ? { duration: 0.2 * SLOW * PACE }
            : { duration: TRAVEL, times: [0, 0.4, 0.78, 1], ease: EASE_MELT }
        }
      />
      <motion.div
        className="absolute rounded-full"
        style={{
          background: core,
          mixBlendMode: "multiply",
          inset: "calc((var(--paint) - var(--disc)) / 2)",
        }}
        initial={{ opacity: 1, filter: "blur(0.6px)" }}
        animate={
          reduced
            ? { opacity: 0.2, filter: "blur(2px)" }
            : { opacity: [1, 0.92, 0.45, 0], filter: ["blur(0.6px)", "blur(2px)", "blur(10px)", "blur(18px)"] }
        }
        transition={
          reduced
            ? { duration: 0.2 * SLOW * PACE }
            : { duration: TRAVEL, times: [0, 0.42, 0.76, 1], ease: EASE_MELT }
        }
      />
      <motion.span
        className="pointer-events-none absolute flex items-center justify-center text-center font-mono text-[11px] leading-4 tracking-wide"
        style={{ color: labelColor, inset: "calc((var(--paint) - var(--disc)) / 2)" }}
        initial={{ opacity: 1 }}
        animate={reduced ? { opacity: 0.2 } : { opacity: [1, 0.92, 0.45, 0] }}
        transition={
          reduced
            ? { duration: 0.2 * SLOW * PACE }
            : { duration: TRAVEL, times: [0, 0.42, 0.76, 1], ease: EASE_MELT }
        }
      >
        {hex}
      </motion.span>
    </motion.div>
  );
}
