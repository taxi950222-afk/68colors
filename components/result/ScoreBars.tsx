import { DIMENSION_LABELS } from "@/lib/copy/dimensions";
import type { ChromaScores } from "@/lib/scoring/scoring";

type ScoreBarsProps = {
  scores: ChromaScores;
};

export function ScoreBars({ scores }: ScoreBarsProps) {
  return (
    <div className="flex flex-col gap-2.5">
      <Bar label={DIMENSION_LABELS.red} value={scores.redScore} fill="oklch(0.62 0.18 25)" />
      <Bar label={DIMENSION_LABELS.green} value={scores.greenScore} fill="oklch(0.62 0.14 145)" />
      <Bar label={DIMENSION_LABELS.blue} value={scores.blueScore} fill="oklch(0.58 0.14 255)" />
    </div>
  );
}

function Bar({
  label,
  value,
  fill,
}: {
  label: string;
  value: number;
  fill: string;
}) {
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between gap-3">
        <p className="text-xs font-medium">{label}</p>
        <p className="text-xs tabular-nums">{value}</p>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-black/10">
        <div
          className="h-full rounded-full"
          style={{ width: `${value}%`, backgroundColor: fill }}
        />
      </div>
    </div>
  );
}
