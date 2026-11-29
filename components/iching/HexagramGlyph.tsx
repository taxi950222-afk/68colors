import type { CastLine } from "@/types/iching";

export function HexagramGlyph({
  lines,
  compact = false,
}: {
  lines: readonly Pick<CastLine, "yang" | "changing">[];
  compact?: boolean;
}) {
  const gap = compact ? "gap-1.5" : "gap-2.5";
  const height = compact ? "h-1.5" : "h-2";

  return (
    <div
      className={`flex w-full flex-col-reverse ${gap}`}
      aria-hidden="true"
    >
      {lines.map((line, index) => (
        <div key={index} className="relative flex items-center justify-center">
          {line.yang ? (
            <div
              className={`w-full rounded-full ${height} ${
                line.changing ? "bg-amber-200" : "bg-foreground/90"
              }`}
            />
          ) : (
            <div className="flex w-full items-center gap-[18%]">
              <div
                className={`flex-1 rounded-full ${height} ${
                  line.changing ? "bg-amber-200" : "bg-foreground/90"
                }`}
              />
              <div
                className={`flex-1 rounded-full ${height} ${
                  line.changing ? "bg-amber-200" : "bg-foreground/90"
                }`}
              />
            </div>
          )}
          {line.changing ? (
            <span className="absolute h-2 w-2 rounded-full bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.7)]" />
          ) : null}
        </div>
      ))}
    </div>
  );
}
