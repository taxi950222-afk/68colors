import { DIMENSION_EN, DIMENSION_FULL } from "@/lib/copy/dimensions";
import type { ChromaScores } from "@/lib/scoring/scoring";

type ScoreBarsProps = {
  scores: ChromaScores;
};

export function ScoreBars({ scores }: ScoreBarsProps) {
  return (
    <div className="flex flex-col gap-5">
      <Bar
        label={DIMENSION_FULL.red}
        english={DIMENSION_EN.red}
        value={scores.redScore}
        raw={scores.redRaw}
        fill="oklch(0.62 0.18 25)"
      />
      <Bar
        label={DIMENSION_FULL.green}
        english={DIMENSION_EN.green}
        value={scores.greenScore}
        raw={scores.greenRaw}
        fill="oklch(0.62 0.14 145)"
      />
      <Bar
        label={DIMENSION_FULL.blue}
        english={DIMENSION_EN.blue}
        value={scores.blueScore}
        raw={scores.blueRaw}
        fill="oklch(0.58 0.14 255)"
      />
    </div>
  );
}

function Bar({
  label,
  english,
  value,
  raw,
  fill,
}: {
  label: string;
  english: string;
  value: number;
  raw: number;
  fill: string;
}) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <p className="text-sm">
          {label}
          <span className="ml-2 text-xs tracking-wide text-muted">{english}</span>
        </p>
        <p className="font-mono text-sm tabular-nums">
          {value}
          {Number.isFinite(raw) ? (
            <span className="ml-2 text-[11px] text-muted">raw {raw}/10</span>
          ) : null}
        </p>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-black/30">
        <div
          className="h-full rounded-full"
          style={{ width: `${value}%`, backgroundColor: fill }}
        />
      </div>
    </div>
  );
}
