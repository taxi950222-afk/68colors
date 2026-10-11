import Link from "next/link";
import { licenseDenialMessage } from "@/lib/license/messages";
import { routes } from "@/lib/routes";
import type { LicenseDenial } from "@/types/license";

type LicenseDeniedProps = {
  reason: LicenseDenial | "MISSING";
};

export function LicenseDenied({ reason }: LicenseDeniedProps) {
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-background px-5 text-foreground">
      <main
        className="mx-auto flex w-full max-w-[430px] flex-1 flex-col justify-center sm:max-w-xl"
        style={{
          paddingTop: "max(1.5rem, env(safe-area-inset-top))",
          paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))",
        }}
      >
        <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-muted">
          License
        </p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight">无法开始测试</h1>
        <p className="mt-4 max-w-sm text-sm leading-6 text-muted">
          {licenseDenialMessage(reason)}
        </p>
        <Link
          href={routes.home}
          className="mt-8 inline-flex min-h-11 w-full touch-manipulation items-center justify-center rounded-full border border-border px-6 text-[15px] font-medium sm:w-auto"
        >
          返回首页
        </Link>
      </main>
    </div>
  );
}
