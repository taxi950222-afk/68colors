import { getQuizAccess } from "@/lib/license/access";
import { routes } from "@/lib/routes";
import { redirect } from "next/navigation";

export default async function QuizCompleteRedirectPage() {
  const access = await getQuizAccess();
  if (!access.ok) {
    redirect(`${routes.licenseDenied}?reason=${access.reason}`);
  }
  redirect(routes.quizGenerating);
}
