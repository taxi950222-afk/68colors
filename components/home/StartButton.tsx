"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { routes } from "@/lib/routes";

export function StartButton() {
  const router = useRouter();
  const [lit, setLit] = useState(false);

  const start = () => {
    if (lit) {
      return;
    }
    setLit(true);
    window.setTimeout(() => {
      router.push(routes.quiz);
    }, 360);
  };

  return (
    <button
      type="button"
      onClick={start}
      className={
        lit
          ? "mt-10 inline-flex min-h-14 min-w-44 touch-manipulation items-center justify-center rounded-full border border-border bg-white px-10 text-xl font-medium text-foreground transition-colors duration-200"
          : "mt-10 inline-flex min-h-14 min-w-44 touch-manipulation items-center justify-center rounded-full border border-foreground bg-foreground px-10 text-xl font-medium text-background transition-colors duration-200"
      }
    >
      <span className="relative">
        开始
        <span className="absolute top-0 left-full">！</span>
      </span>
    </button>
  );
}
