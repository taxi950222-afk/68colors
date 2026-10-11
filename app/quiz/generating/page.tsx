import { ColorGenerating } from "@/components/result/ColorGenerating";
import { QuizAccessGate } from "@/lib/license/gate";

export default function QuizGeneratingPage() {
  return (
    <QuizAccessGate>
      <ColorGenerating />
    </QuizAccessGate>
  );
}
