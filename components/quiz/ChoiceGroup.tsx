import { PLACEHOLDER_OPTIONS } from "@/lib/quiz/choices";
import type { Choice, QuestionOption } from "@/types/quiz";

type ChoiceGroupProps = {
  name: string;
  value: Choice | undefined;
  onChange: (value: Choice) => void;
  options?: readonly QuestionOption[];
};

export function ChoiceGroup({
  name,
  value,
  onChange,
  options = PLACEHOLDER_OPTIONS,
}: ChoiceGroupProps) {
  return (
    <div className="mt-3 flex flex-col gap-2" role="radiogroup" aria-label={name}>
      {options.map((option) => {
        const selected = value === option.label;
        return (
          <button
            key={option.label}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.label)}
            className={
              selected
                ? "flex min-h-11 w-full touch-manipulation items-center rounded-2xl border border-accent bg-accent-soft px-4 py-3 text-left text-[15px] leading-6 text-foreground"
                : "flex min-h-11 w-full touch-manipulation items-center rounded-2xl border border-border bg-white/80 px-4 py-3 text-left text-[15px] leading-6 text-foreground active:bg-accent-soft/60"
            }
          >
            {option.text}
          </button>
        );
      })}
    </div>
  );
}
