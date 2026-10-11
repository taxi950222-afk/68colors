import "server-only";

import { LicenseDenied } from "@/components/license/LicenseDenied";
import { getQuizAccess } from "@/lib/license/access";
import type { ReactNode } from "react";

export async function QuizAccessGate({ children }: { children: ReactNode }) {
  const access = await getQuizAccess();
  if (!access.ok) {
    return <LicenseDenied reason={access.reason} />;
  }
  return children;
}
