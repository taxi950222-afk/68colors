type QuizProgressProps = {
  pageIndex: number;
  pageCount: number;
  label: string;
};

export function QuizProgress({ pageIndex, pageCount, label }: QuizProgressProps) {
  const current = pageIndex + 1;
  const percent = Math.min(100, Math.max(0, (current / pageCount) * 100));

  return (
    <header className="flex flex-col gap-3">
      <p className="font-mono text-[13px] tabular-nums tracking-wide text-muted">
        {label}
      </p>
      <div
        className="h-1.5 overflow-hidden rounded-full bg-border"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={pageCount}
        aria-valuenow={current}
        aria-label="测验进度"
      >
        <div
          className="h-full rounded-full bg-foreground"
          style={{ width: `${percent}%` }}
        />
      </div>
    </header>
  );
}
