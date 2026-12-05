import { ChoiceGroup } from "@/components/quiz/ChoiceGroup";
import type { Choice, Question } from "@/types/quiz";

type QuestionBlockProps = {
  question: Question;
  value: Choice | undefined;
  onChange: (value: Choice) => void;
};

export function QuestionBlock({
  question,
  value,
  onChange,
}: QuestionBlockProps) {
  return (
    <section className="w-full text-left">
      <p className="text-[1.05rem] font-bold leading-8">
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
