"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { ResultCard } from "@/components/share/ResultCard";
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
};

export function ShareActions({ result }: ShareActionsProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"idle" | "working" | "error">("idle");
  const [message, setMessage] = useState("");
  const shareAvailable = useSyncExternalStore(
    subscribeNever,
    () => canShareImageFile() || canShareText(),
    () => false,
  );

  const capture = async () => {
    const node = cardRef.current?.querySelector<HTMLElement>("[data-result-card]");
    if (!node) {
      throw new Error("找不到结果卡片。");
    }
    return captureCardPng(node);
  };

  const onSave = async () => {
    setStatus("working");
    setMessage("");
    try {
      const blob = await capture();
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
      setMessage("分享未完成，可改用保存图片或系统截图。");
    }
  };

  return (
    <div className="mt-10">
      <div
        ref={cardRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 w-[360px]"
        style={{ left: "-10000px" }}
      >
        <ResultCard result={result} />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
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
          {status === "working" ? "生成中…" : "保存图片"}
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
    </div>
  );
}

function subscribeNever() {
  return () => undefined;
}

function isAbort(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}
