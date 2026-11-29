import type { Metadata } from "next";
import { CastView } from "@/components/iching/CastView";

export const metadata: Metadata = {
  title: "摇卦",
  description: "三钱六爻，一键成卦。静心一念，摇出此刻的象与解释。",
};

export default function GuaPage() {
  return <CastView />;
}
