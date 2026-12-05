"use client";

import { useState, useSyncExternalStore, type RefObject } from "react";
import type { ChromaResult } from "@/lib/result/buildResult";
import {
  canShareImageFile,
  canShareText,
  captureCardPng,
  downloadBlob,
  resultShareFilename,
  resultShareText,
  shareImageFile,
} from "@/lib/share/exportCard";

type ShareActionsProps = {
  result: ChromaResult;
  captureRef: RefObject<HTMLElement | null>;
};

export function ShareActions({ result, captureRef }: ShareActionsProps) {
  const [status, setStatus] = useState<"idle" | "working" | "error">("idle");
  const [message, setMessage] = useState("");
  const [askName, setAskName] = useState(false);
  const [ownerName, setOwnerName] = useState("");
  const shareAvailable = useSyncExternalStore(
    subscribeNever,
    () => canShareImageFile() || canShareText(),
    () => false,
  );

  const capture = async (ownerName?: string) => {
    const node = captureRef.current;
    if (!node) {
      throw new Error("找不到结果卡片。");
    }
    return captureCardPng(node, ownerName, {
      background: result.theme.background,
      color: result.theme.text,
      muted: result.theme.muted,
    });
  };

  const onSave = () => {
    setMessage("");
    setAskName(true);
  };

  const confirmSave = async () => {
    const name = ownerName.trim();
    if (!name) {
      return;
    }
    setAskName(false);
    setStatus("working");
    setMessage("");
    try {
      const blob = await capture(name);
      downloadBlob(blob, resultShareFilename(result.name, result.color.hex));
      setStatus("idle");
    } catch {
      setStatus("error");
      setMessage("图片生成失败，请改用系统截图。");
    }
  };

  const onShare = async () => {
    setStatus("working");
    setMessage("");
    const text = resultShareText(result.name, result.color.hex);
    const filename = resultShareFilename(result.name, result.color.hex);
    try {
      const blob = await capture();
      if (canShareImageFile()) {
        await shareImageFile(blob, filename, text);
      } else if (canShareText()) {
        downloadBlob(blob, filename);
        await navigator.share({ title: "人格色谱", text });
      } else {
        downloadBlob(blob, filename);
      }
      setStatus("idle");
    } catch (error) {
      if (isAbort(error)) {
        setStatus("idle");
        return;
      }
      setStatus("error");
      setMessage("分享未完成，可改用生成专属卡片或系统截图。");
    }
  };

  return (
    <div className="mt-3">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onSave}
          disabled={status === "working"}
          className="inline-flex min-h-11 flex-1 touch-manipulation items-center justify-center rounded-full px-6 text-[15px] font-medium disabled:opacity-50"
          style={{
            backgroundColor: result.theme.text,
            color: result.theme.background,
          }}
        >
          {status === "working" ? "生成中…" : "生成专属卡片吧"}
        </button>
        {shareAvailable ? (
          <button
            type="button"
            onClick={onShare}
            disabled={status === "working"}
            className="inline-flex min-h-11 flex-1 touch-manipulation items-center justify-center rounded-full border px-6 text-[15px] font-medium disabled:opacity-50"
            style={{ borderColor: result.theme.border, color: result.theme.text }}
          >
            分享
          </button>
        ) : null}
      </div>
      {message ? (
        <p className="mt-3 text-sm" style={{ color: result.theme.muted }}>
          {message}
        </p>
      ) : null}
      {askName ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center px-5 pb-8 sm:items-center"
          style={{ backgroundColor: "rgba(58,46,40,0.35)" }}
          onClick={() => setAskName(false)}
        >
          <form
            role="dialog"
            aria-labelledby="owner-name-label"
            className="w-full max-w-sm rounded-2xl px-5 py-5"
            style={{ backgroundColor: result.theme.background, color: result.theme.text }}
            onClick={(event) => event.stopPropagation()}
            onSubmit={(event) => {
              event.preventDefault();
              void confirmSave();
            }}
          >
            <label id="owner-name-label" htmlFor="owner-name" className="text-[15px] font-medium">
              输入你的名字吧：
            </label>
            <input
              id="owner-name"
              autoFocus
              value={ownerName}
              maxLength={20}
              onChange={(event) => setOwnerName(event.target.value)}
              className="mt-3 w-full rounded-xl border px-3 py-2 text-[15px] outline-none"
              style={{
                borderColor: result.theme.border,
                backgroundColor: result.theme.surface,
              }}
            />
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setAskName(false)}
                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full border text-[15px] font-medium"
                style={{ borderColor: result.theme.border }}
              >
                取消
              </button>
              <button
                type="submit"
                disabled={!ownerName.trim() || status === "working"}
                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full text-[15px] font-medium disabled:opacity-50"
                style={{
                  backgroundColor: result.theme.text,
                  color: result.theme.background,
                }}
              >
                确定
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}

function subscribeNever() {
  return () => undefined;
}

function isAbort(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}
