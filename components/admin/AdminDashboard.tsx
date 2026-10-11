"use client";

import { routes } from "@/lib/routes";
import type { AdminLicenseView } from "@/types/license";
import { useRouter } from "next/navigation";
import { useState } from "react";

const STATUS_LABEL: Record<AdminLicenseView["status"], string> = {
  UNUSED: "未使用",
  ACTIVATED: "已激活",
  COMPLETED: "已完成",
  DISABLED: "已禁用",
  EXPIRED: "已过期",
};

type IssuedLicense = {
  id: string;
  url: string;
};

export function AdminDashboard({ licenses }: { licenses: AdminLicenseView[] }) {
  const router = useRouter();
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [issued, setIssued] = useState<IssuedLicense | null>(null);
  const [copied, setCopied] = useState(false);
  const [orderId, setOrderId] = useState("");

  async function issueLicense() {
    setPending("issue");
    setError(null);
    setCopied(false);
    try {
      const response = await fetch("/api/admin/licenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({}),
      });
      const data = (await response.json().catch(() => ({}))) as {
        license?: AdminLicenseView;
        url?: string;
        error?: string;
      };
      if (!response.ok || !data.license || !data.url) {
        setError("发码失败。");
        return;
      }
      setIssued({ id: data.license.id, url: data.url });
      router.refresh();
    } catch {
      setError("发码失败。");
    } finally {
      setPending(null);
    }
  }

  async function runAction(id: string, action: "disable" | "reset-device") {
    setPending(`${action}:${id}`);
    setError(null);
    try {
      const response = await fetch(`/api/admin/licenses/${id}/${action}`, {
        method: "POST",
        credentials: "same-origin",
      });
      if (!response.ok) {
        setError(action === "disable" ? "禁用失败。" : "重置设备失败。");
        return;
      }
      router.refresh();
    } catch {
      setError(action === "disable" ? "禁用失败。" : "重置设备失败。");
    } finally {
      setPending(null);
    }
  }

  async function fulfillMockOrder() {
    setPending("fulfill");
    setError(null);
    setCopied(false);
    try {
      const response = await fetch("/api/orders/fulfill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          provider: "mock",
          externalOrderId: orderId,
          payload: { status: "paid" },
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        alreadyFulfilled?: boolean;
        url?: string | null;
        license?: AdminLicenseView;
        reason?: string;
        error?: string;
      };
      if (response.status === 201 && data.license && data.url) {
        setIssued({ id: data.license.id, url: data.url });
        router.refresh();
        return;
      }
      if (data.alreadyFulfilled) {
        setError("该订单已履约，链接不会再次显示。");
        router.refresh();
        return;
      }
      if (data.reason === "pending") {
        setError("订单仍待支付，未发码。");
        return;
      }
      if (data.reason === "refunded") {
        setError("订单已退款，未发码。");
        return;
      }
      setError("履约失败。");
    } catch {
      setError("履约失败。");
    } finally {
      setPending(null);
    }
  }

  async function logout() {
    setPending("logout");
    await fetch("/api/admin/logout", {
      method: "POST",
      credentials: "same-origin",
    });
    window.location.replace(routes.admin);
  }

  async function copyIssued() {
    if (!issued) {
      return;
    }
    try {
      await navigator.clipboard.writeText(issued.url);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-background px-5 text-foreground">
      <main
        className="mx-auto flex w-full max-w-[430px] flex-1 flex-col sm:max-w-xl lg:max-w-2xl"
        style={{
          paddingTop: "max(1.5rem, env(safe-area-inset-top))",
          paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))",
        }}
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-muted">
              Admin
            </p>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight">许可证</h1>
          </div>
          <button
            type="button"
            onClick={() => void logout()}
            disabled={pending === "logout"}
            className="inline-flex min-h-11 shrink-0 touch-manipulation items-center justify-center whitespace-nowrap rounded-full border border-border px-5 text-[15px] font-medium"
          >
            退出
          </button>
        </div>

        <p className="mt-4 text-sm leading-6 text-muted">
          明文链接只显示一次。状态与设备绑定由服务端判定。
        </p>

        <button
          type="button"
          onClick={() => void issueLicense()}
          disabled={pending === "issue"}
          className="mt-8 inline-flex min-h-11 w-full touch-manipulation items-center justify-center rounded-full bg-foreground px-6 text-[15px] font-medium text-background disabled:opacity-60 sm:w-auto"
        >
          {pending === "issue" ? "发码中…" : "发码"}
        </button>

        <form
          className="mt-6 flex flex-col gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            void fulfillMockOrder();
          }}
        >
          <label className="flex flex-col gap-2 text-sm text-muted">
            模拟订单号
            <input
              type="text"
              name="externalOrderId"
              autoComplete="off"
              value={orderId}
              onChange={(event) => setOrderId(event.target.value)}
              className="min-h-11 rounded-full border border-border bg-transparent px-4 text-base text-foreground outline-none"
            />
          </label>
          <button
            type="submit"
            disabled={pending === "fulfill"}
            className="inline-flex min-h-11 w-full touch-manipulation items-center justify-center rounded-full border border-border px-6 text-[15px] font-medium disabled:opacity-60 sm:w-auto"
          >
            {pending === "fulfill" ? "履约中…" : "模拟履约"}
          </button>
        </form>

        {issued ? (
          <div className="mt-6 rounded-2xl border border-border px-4 py-4">
            <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-muted">
              仅显示一次
            </p>
            <p className="mt-3 break-all text-sm leading-6">{issued.url}</p>
            <button
              type="button"
              onClick={() => void copyIssued()}
              className="mt-4 inline-flex min-h-11 touch-manipulation items-center justify-center rounded-full border border-border px-5 text-[15px] font-medium"
            >
              {copied ? "已复制" : "复制链接"}
            </button>
          </div>
        ) : null}

        {error ? <p className="mt-4 text-sm text-muted">{error}</p> : null}

        <ul className="mt-8 flex flex-col gap-4 pb-8">
          {licenses.length === 0 ? (
            <li className="text-sm text-muted">还没有许可证。</li>
          ) : (
            licenses.map((license) => (
              <li
                key={license.id}
                className="rounded-2xl border border-border px-4 py-4"
              >
                <p className="font-mono text-sm">{license.id.slice(0, 8)}</p>
                <p className="mt-2 text-sm">
                  {STATUS_LABEL[license.status]} ·{" "}
                  {license.deviceBound ? "已绑设备" : "未绑设备"}
                </p>
                <p className="mt-2 text-xs leading-5 text-muted">
                  创建 {formatTime(license.createdAt)}
                  <br />
                  激活 {formatTime(license.firstActivatedAt)}
                  <br />
                  最近 {formatTime(license.lastSeenAt)}
                </p>
                <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    disabled={
                      license.status === "DISABLED" ||
                      pending === `disable:${license.id}`
                    }
                    onClick={() => void runAction(license.id, "disable")}
                    className="inline-flex min-h-11 flex-1 touch-manipulation items-center justify-center rounded-full border border-border px-5 text-[15px] font-medium disabled:opacity-40"
                  >
                    禁用
                  </button>
                  <button
                    type="button"
                    disabled={pending === `reset-device:${license.id}`}
                    onClick={() => void runAction(license.id, "reset-device")}
                    className="inline-flex min-h-11 flex-1 touch-manipulation items-center justify-center rounded-full border border-border px-5 text-[15px] font-medium disabled:opacity-40"
                  >
                    重置设备
                  </button>
                </div>
              </li>
            ))
          )}
        </ul>
      </main>
    </div>
  );
}

function formatTime(value: string | null): string {
  if (!value) {
    return "—";
  }
  return new Date(value).toLocaleString("zh-CN", { hour12: false });
}
