import { ChoiceGroup } from "@/components/quiz/ChoiceGroup";
import type { Choice, Question } from "@/types/quiz";

type QuestionBlockProps = {
  indexLabel: string;
  question: Question;
  value: Choice | undefined;
  onChange: (value: Choice) => void;
};

export function QuestionBlock({
  indexLabel,
  question,
  value,
  onChange,
}: QuestionBlockProps) {
  return (
    <section className="w-full text-center">
      <p className="font-mono text-[11px] tracking-wide text-muted">{indexLabel}</p>
      <p className="mt-3 text-[1.05rem] leading-7">{question.question}</p>
      <ChoiceGroup
        name={question.id}
        value={value}
        onChange={onChange}
        options={question.options}
      />
    </section>
  );
}
