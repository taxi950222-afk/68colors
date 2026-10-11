import { CHOICE_OPTIONS } from "@/lib/quiz/choices";
import type { Choice } from "@/types/quiz";

type ChoiceGroupProps = {
  name: string;
  value: Choice | undefined;
  onChange: (value: Choice) => void;
};

export function ChoiceGroup({ name, value, onChange }: ChoiceGroupProps) {
  return (
    <div className="mt-3 flex flex-col gap-2" role="radiogroup" aria-label={name}>
      {CHOICE_OPTIONS.map((option) => {
        const selected = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.value)}
            className={
              selected
                ? "inline-flex min-h-11 w-full touch-manipulation items-center justify-center rounded-full bg-foreground px-4 text-[15px] font-medium text-background"
                : "inline-flex min-h-11 w-full touch-manipulation items-center justify-center rounded-full border border-border px-4 text-[15px] font-medium text-foreground active:bg-foreground/10"
            }
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
