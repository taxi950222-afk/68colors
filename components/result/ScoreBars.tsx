import { DIMENSION_EN, DIMENSION_LABELS } from "@/lib/copy/dimensions";
import type { ChromaScores } from "@/lib/scoring/scoring";

type ScoreBarsProps = {
  scores: ChromaScores;
};

export function ScoreBars({ scores }: ScoreBarsProps) {
  return (
    <div className="flex flex-col gap-5">
      <Bar
        label={DIMENSION_LABELS.red}
        english={DIMENSION_EN.red}
        value={scores.redScore}
        fill="oklch(0.62 0.18 25)"
      />
      <Bar
        label={DIMENSION_LABELS.green}
        english={DIMENSION_EN.green}
        value={scores.greenScore}
        fill="oklch(0.62 0.14 145)"
      />
      <Bar
        label={DIMENSION_LABELS.blue}
        english={DIMENSION_EN.blue}
        value={scores.blueScore}
        fill="oklch(0.58 0.14 255)"
      />
    </div>
  );
}

function Bar({
  label,
  english,
  value,
  fill,
}: {
  label: string;
  english: string;
  value: number;
  fill: string;
}) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <p className="text-sm">
          {label}
          <span className="ml-2 text-xs tracking-wide text-muted">{english}</span>
        </p>
        <p className="font-mono text-sm tabular-nums">{value}</p>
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
