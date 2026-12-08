import { ColorAura } from "@/components/home/ColorAura";
import { StartButton } from "@/components/home/StartButton";
import { APP_VERSION_LABEL, BRAND_MARK } from "@/lib/copy/brand";

export function HomePage() {
  return (
    <div className="page-frame relative flex w-full flex-col bg-background text-foreground">
      <ColorAura />
      <p
        className="pointer-events-none absolute right-5 font-mono text-[11px] leading-none tracking-wide text-muted"
        style={{ top: "max(1rem, env(safe-area-inset-top))" }}
        aria-label={`版本 ${APP_VERSION_LABEL}`}
      >
        {APP_VERSION_LABEL}
      </p>
      <main
        className="relative mx-auto flex w-full max-w-[430px] flex-1 flex-col items-center justify-center px-6 sm:max-w-xl"
        style={{
          paddingTop: "max(3rem, env(safe-area-inset-top))",
          paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))",
        }}
      >
        <div className="flex flex-col items-start">
          <p className="text-left text-2xl font-medium leading-10">
            第一直觉回答，
            <br />
            融合三原色，
            <br />
            获得你的专属人格颜色！
          </p>
          <StartButton />
        </div>
      </main>
      <p
        className="pointer-events-none absolute right-5 font-display text-[13px] font-normal italic leading-none tracking-[0.18em] text-muted"
        style={{ bottom: "max(1rem, env(safe-area-inset-bottom))" }}
      >
        {BRAND_MARK}
      </p>
    </div>
  );
}
