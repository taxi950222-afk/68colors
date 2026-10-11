import { ResultView } from "@/components/result/ResultView";
import { QuizAccessGate } from "@/lib/license/gate";

export default function QuizResultPage() {
  return (
    <QuizAccessGate>
      <ResultView />
    </QuizAccessGate>
  );
}
