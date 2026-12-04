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
                ? "inline-flex min-h-11 w-full touch-manipulation items-center justify-center rounded-full bg-foreground px-4 text-[15px] font-medium text-background"
                : "inline-flex min-h-11 w-full touch-manipulation items-center justify-center rounded-full border border-border px-4 text-[15px] font-medium text-foreground active:bg-foreground/10"
            }
          >
            <span className="mr-2 font-mono text-[12px] opacity-70">{option.label}</span>
            {option.text}
          </button>
        );
      })}
    </div>
  );
}
