import { ActivateToken } from "@/components/license/ActivateToken";

export default async function TokenActivatePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return <ActivateToken token={token} />;
}
