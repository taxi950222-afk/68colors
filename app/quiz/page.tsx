import { QuizFlow } from "@/components/quiz/QuizFlow";
import { QuizAccessGate } from "@/lib/license/gate";

export default function QuizPage() {
  return (
    <QuizAccessGate>
      <QuizFlow />
    </QuizAccessGate>
  );
}
