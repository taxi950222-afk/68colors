"use client";

import { getOrCreateStoredDeviceId, persistDeviceId } from "@/lib/device/id";
import { routes } from "@/lib/routes";
import { useEffect } from "react";

export function ActivateToken({ token }: { token: string }) {
  useEffect(() => {
    const deviceId = getOrCreateStoredDeviceId();
    let cancelled = false;

    async function activate() {
      const response = await fetch("/api/license/activate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ token, deviceId }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        reason?: string;
        deviceId?: string;
      };
      if (cancelled) {
        return;
      }
      if (data.ok) {
        if (typeof data.deviceId === "string") {
          persistDeviceId(data.deviceId);
        }
        window.location.replace(routes.quiz);
        return;
      }
      const reason = data.reason ?? "INVALID";
      window.location.replace(`${routes.licenseDenied}?reason=${reason}`);
    }

    void activate().catch(() => {
      if (!cancelled) {
        window.location.replace(`${routes.licenseDenied}?reason=INVALID`);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [token]);

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-background px-5 text-foreground">
      <main
        className="mx-auto flex w-full max-w-[430px] flex-1 flex-col justify-center sm:max-w-xl"
        style={{
          paddingTop: "max(1.5rem, env(safe-area-inset-top))",
          paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))",
        }}
      >
        <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-muted">
          License
        </p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight">正在验证链接</h1>
        <p className="mt-4 max-w-sm text-sm leading-6 text-muted">
          请稍候，我们正在确认这台设备能否开始测试。
        </p>
      </main>
    </div>
  );
}
