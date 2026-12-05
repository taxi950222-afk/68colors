import { toBlob } from "html-to-image";

export function resultShareFilename(name: string, hex: string): string {
  const safeName = name.replace(/[\\/:*?"<>|]/g, "");
  const safeHex = hex.replace("#", "");
  return `人格色谱-${safeName}-${safeHex}.png`;
}

export function resultShareText(name: string, hex: string): string {
  return `人格不是标签，而是一种颜色。我的颜色是${name} ${hex}`;
}

export async function captureCardPng(node: HTMLElement): Promise<Blob> {
  const blob = await toBlob(node, {
    pixelRatio: 3,
    cacheBust: true,
    skipFonts: true,
    backgroundColor: node.style.backgroundColor || "#F7F3EE",
  });
  if (!blob) {
    throw new Error("无法生成图片。");
  }
  return blob;
}

export function canShareImageFile(): boolean {
  if (typeof navigator === "undefined" || typeof navigator.canShare !== "function") {
    return false;
  }
  const probe = new File(["x"], "probe.png", { type: "image/png" });
  try {
    return navigator.canShare({ files: [probe] });
  } catch {
    return false;
  }
}

export function canShareText(): boolean {
  return typeof navigator !== "undefined" && typeof navigator.share === "function";
}

export async function shareImageFile(
  blob: Blob,
  filename: string,
  text: string,
): Promise<void> {
  const file = new File([blob], filename, { type: "image/png" });
  await navigator.share({
    files: [file],
    title: "人格色谱",
    text,
  });
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.rel = "noopener";
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
