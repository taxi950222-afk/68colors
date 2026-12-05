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
    <section className="w-full text-left">
      <p className="text-[1.05rem] leading-8">
        <span className="mr-2 text-sm text-muted">{indexLabel}</span>
        {question.question}
      </p>
      <ChoiceGroup
        name={question.id}
        value={value}
        onChange={onChange}
        options={question.options}
      />
    </section>
  );
}
