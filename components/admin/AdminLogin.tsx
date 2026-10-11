"use client";

import { routes } from "@/lib/routes";
import Link from "next/link";
import { useState, type FormEvent } from "react";

export function AdminLogin() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ password }),
      });
      if (!response.ok) {
        setError("口令不正确。");
        return;
      }
      window.location.replace(routes.admin);
    } catch {
      setError("无法登录，请稍后重试。");
    } finally {
      setPending(false);
    }
  }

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
          Admin
        </p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight">管理后台</h1>
        <p className="mt-4 max-w-sm text-sm leading-6 text-muted">
          使用环境变量中的管理员口令登录。不会在浏览器中存放密钥。
        </p>
        <form className="mt-8 flex flex-col gap-4" onSubmit={onSubmit}>
          <label className="flex flex-col gap-2 text-sm text-muted">
            口令
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="min-h-11 rounded-full border border-border bg-transparent px-4 text-base text-foreground outline-none"
            />
          </label>
          {error ? <p className="text-sm text-muted">{error}</p> : null}
          <button
            type="submit"
            disabled={pending}
            className="inline-flex min-h-11 w-full touch-manipulation items-center justify-center rounded-full bg-foreground px-6 text-[15px] font-medium text-background disabled:opacity-60 sm:w-auto"
          >
            {pending ? "登录中…" : "登录"}
          </button>
        </form>
        <Link
          href={routes.home}
          className="mt-8 inline-flex min-h-11 items-center text-sm text-muted"
        >
          返回首页
        </Link>
      </main>
    </div>
  );
}
