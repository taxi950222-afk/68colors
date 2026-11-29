import Link from "next/link";
import { ColorAura } from "@/components/home/ColorAura";
import { routes } from "@/lib/routes";

export function HomePage() {
  return (
    <div className="relative flex min-h-dvh w-full max-w-[100vw] flex-col overflow-x-clip bg-background text-foreground">
      <ColorAura />
      <main
        className="relative mx-auto flex w-full max-w-[430px] flex-1 flex-col px-5 sm:max-w-xl lg:max-w-2xl"
        style={{
          paddingTop: "max(3rem, env(safe-area-inset-top))",
          paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))",
        }}
      >
        <p className="pt-10 text-[11px] font-medium uppercase tracking-[0.28em] text-muted">
          Personality Chromatograph
        </p>

        <div className="mt-auto flex flex-col items-start pb-6 pt-16">
          <h1 className="text-[2.5rem] font-semibold leading-[1.15] tracking-tight sm:text-5xl">
            人格色谱
          </h1>
          <p className="mt-5 max-w-[22rem] text-[1.05rem] leading-7 text-muted">
            21个问题，生成属于你的专属颜色。
          </p>
          <p className="mt-4 max-w-[22rem] text-sm leading-6 text-muted/80">
            人格不是标签，而是一种颜色。
          </p>

          <div className="mt-10 flex w-full flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href={routes.quiz}
              className="inline-flex min-h-11 w-full touch-manipulation items-center justify-center rounded-full bg-foreground px-6 text-[15px] font-medium text-background transition-opacity active:opacity-80 sm:w-auto sm:min-w-[220px]"
            >
              开始测试
            </Link>
            <Link
              href={routes.gua}
              className="inline-flex min-h-11 w-full touch-manipulation items-center justify-center rounded-full border border-border px-6 text-[15px] font-medium text-foreground transition-opacity active:opacity-80 sm:w-auto sm:min-w-[160px]"
            >
              摇一卦
            </Link>
          </div>
        </div>

        <p className="mt-auto pb-6 pt-10 text-[11px] leading-5 text-muted/70">
          本测试用于娱乐与自我探索，不构成专业心理测评或诊断。
        </p>
      </main>
    </div>
  );
}
