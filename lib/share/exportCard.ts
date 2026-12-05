import { toBlob } from "html-to-image";
import { BRAND_MARK } from "@/lib/copy/brand";

export function resultShareFilename(name: string, hex: string): string {
  const safeName = name.replace(/[\\/:*?"<>|]/g, "");
  const safeHex = hex.replace("#", "");
  return `人格色谱-${safeName}-${safeHex}.png`;
}

export function resultShareText(name: string, hex: string): string {
  return `人格不是标签，而是一种颜色。我的颜色是${name} ${hex}`;
}

/** Side inset is 10% of the content width, at least 32px. */
export function captureFramePadding(width: number, height: number): { x: number; y: number } {
  const x = Math.max(32, Math.round(width * 0.1));
  const y = width > 0 ? Math.round((x * height) / width) : x;
  return { x, y };
}

export function colorCardCaption(name: string): string {
  return `${name.trim()}的专属卡`;
}

const PAPER_FALLBACK = "#F7F3EE";
const EXPORT_RATIO = 3;

export type CaptureColors = {
  background: string;
  color: string;
  muted?: string;
};

const BRAND_INK = "#8A7B72";

/** Quiet signature in the bottom margin, aligned to the content's right edge. */
export function cardBrandPoint(
  frameWidth: number,
  frameHeight: number,
  padX: number,
  padY: number,
): { x: number; y: number } {
  const contentBottom = frameHeight - padY;
  const drop = Math.max(18, Math.min(padY - 14, padY * 0.42));
  return { x: frameWidth - padX, y: contentBottom + drop };
}

export async function captureCardPng(
  node: HTMLElement,
  ownerName?: string,
  colors?: CaptureColors,
): Promise<Blob> {
  const caption = ownerName?.trim() ? colorCardCaption(ownerName) : "";
  const kicker = node.querySelector<HTMLElement>("[data-card-kicker]");
  const previousKicker = kicker?.textContent ?? "";
  const kickerWasHidden = kicker?.classList.contains("hidden") ?? false;
  if (kicker && caption) {
    kicker.textContent = caption;
    kicker.classList.remove("hidden");
  }
  try {
    const paper = opaqueColor(
      colors?.background || node.style.backgroundColor || getComputedStyle(node).backgroundColor,
      PAPER_FALLBACK,
    );
    const content = await renderContentPng(node, paper);
    return composeCardPng({
      content,
      paper,
      ink: opaqueColor(colors?.muted || "", BRAND_INK),
      contentWidth: node.clientWidth,
      contentHeight: node.clientHeight,
    });
  } finally {
    if (kicker && caption) {
      kicker.textContent = previousKicker;
      if (kickerWasHidden) {
        kicker.classList.add("hidden");
      }
    }
  }
}

async function renderContentPng(node: HTMLElement, paper: string): Promise<Blob> {
  const blob = await toBlob(node, {
    pixelRatio: EXPORT_RATIO,
    cacheBust: true,
    skipFonts: true,
    backgroundColor: paper,
    style: { backgroundColor: paper },
  });
  if (!blob) {
    throw new Error("无法生成图片。");
  }
  return blob;
}

async function composeCardPng(options: {
  content: Blob;
  paper: string;
  ink: string;
  contentWidth: number;
  contentHeight: number;
}): Promise<Blob> {
  const pad = captureFramePadding(options.contentWidth, options.contentHeight);
  const frameWidth = options.contentWidth + pad.x * 2;
  const frameHeight = options.contentHeight + pad.y * 2;
  const canvas = document.createElement("canvas");
  canvas.width = frameWidth * EXPORT_RATIO;
  canvas.height = frameHeight * EXPORT_RATIO;
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("无法生成图片。");
  }
  context.scale(EXPORT_RATIO, EXPORT_RATIO);
  context.fillStyle = options.paper;
  context.fillRect(0, 0, frameWidth, frameHeight);
  const image = await loadImage(options.content);
  context.drawImage(image, pad.x, pad.y, options.contentWidth, options.contentHeight);
  paintBrand(context, frameWidth, frameHeight, pad.x, pad.y, options.ink);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) {
    throw new Error("无法生成图片。");
  }
  return blob;
}

function paintBrand(
  context: CanvasRenderingContext2D,
  frameWidth: number,
  frameHeight: number,
  padX: number,
  padY: number,
  ink: string,
): void {
  const point = cardBrandPoint(frameWidth, frameHeight, padX, padY);
  const custom =
    typeof document === "undefined"
      ? ""
      : getComputedStyle(document.documentElement).getPropertyValue("--font-serif").trim();
  const family = [custom, '"Songti SC"', '"STSong"', '"SimSun"', "serif"].filter(Boolean).join(", ");
  context.save();
  context.fillStyle = ink;
  context.font = `italic 400 12px ${family}`;
  context.letterSpacing = "0.16em";
  context.textAlign = "right";
  context.textBaseline = "middle";
  context.fillText(BRAND_MARK, point.x, point.y);
  context.restore();
}

function opaqueColor(input: string, fallback: string): string {
  const probe = document.createElement("canvas").getContext("2d");
  if (!probe) {
    return fallback;
  }
  probe.fillStyle = fallback;
  if (input) {
    probe.fillStyle = input;
  }
  const value = probe.fillStyle;
  if (typeof value !== "string" || value === "rgba(0, 0, 0, 0)" || value === "transparent") {
    return fallback;
  }
  return value;
}

function loadImage(blob: Blob): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(blob);
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("无法生成图片。"));
    };
    image.src = url;
  });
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
