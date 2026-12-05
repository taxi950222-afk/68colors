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

/**
 * Every saved card is one mainstream phone screen: the logical size of
 * iPhone 14 / 15 / 16 (also the band most current Android phones sit in).
 * Side inset stays about 10% of the content width.
 */
export const PHONE_CARD_WIDTH = 390;
export const PHONE_CARD_HEIGHT = 844;
export const PHONE_CARD_PAD = 32;
export const PHONE_CARD_RADIUS = 28;
export const PHONE_CONTENT_WIDTH = PHONE_CARD_WIDTH - PHONE_CARD_PAD * 2;
const BRAND_BAND = 44;

export function cardContentBox(
  contentWidth: number,
  contentHeight: number,
): {
  x: number;
  y: number;
  width: number;
  height: number;
} {
  const available = PHONE_CARD_HEIGHT - PHONE_CARD_PAD - BRAND_BAND;
  const safeWidth = Math.max(1, contentWidth);
  const safeHeight = Math.max(1, contentHeight);
  const scale = Math.min(1, available / safeHeight, PHONE_CONTENT_WIDTH / safeWidth);
  const width = safeWidth * scale;
  const height = safeHeight * scale;
  return {
    x: (PHONE_CARD_WIDTH - width) / 2,
    y: PHONE_CARD_PAD,
    width,
    height,
  };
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
  frameWidth: number = PHONE_CARD_WIDTH,
  frameHeight: number = PHONE_CARD_HEIGHT,
  padX: number = PHONE_CARD_PAD,
): { x: number; y: number } {
  return { x: frameWidth - padX, y: frameHeight - 22 };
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
  const pageHint = node.querySelector<HTMLElement>("[data-page-hint]");
  const previousWidth = node.style.width;
  const previousMaxWidth = node.style.maxWidth;
  const previousAlign = node.style.alignSelf;
  if (kicker && caption) {
    kicker.textContent = caption;
    kicker.classList.remove("hidden");
  }
  pageHint?.classList.add("hidden");
  node.style.width = `${PHONE_CONTENT_WIDTH}px`;
  node.style.maxWidth = `${PHONE_CONTENT_WIDTH}px`;
  node.style.alignSelf = "flex-start";
  try {
    const paper = opaqueColor(
      colors?.background || node.style.backgroundColor || getComputedStyle(node).backgroundColor,
      PAPER_FALLBACK,
    );
    const contentWidth = node.clientWidth || PHONE_CONTENT_WIDTH;
    const contentHeight = node.clientHeight;
    const content = await renderContentPng(node, paper, contentWidth, contentHeight);
    return composeCardPng({
      content,
      paper,
      ink: opaqueColor(colors?.muted || "", BRAND_INK),
      contentWidth,
      contentHeight,
    });
  } finally {
    node.style.width = previousWidth;
    node.style.maxWidth = previousMaxWidth;
    node.style.alignSelf = previousAlign;
    if (kicker && caption) {
      kicker.textContent = previousKicker;
      if (kickerWasHidden) {
        kicker.classList.add("hidden");
      }
    }
    pageHint?.classList.remove("hidden");
  }
}

async function renderContentPng(
  node: HTMLElement,
  paper: string,
  width: number,
  height: number,
): Promise<Blob> {
  const blob = await toBlob(node, {
    width,
    height,
    pixelRatio: EXPORT_RATIO,
    cacheBust: true,
    skipFonts: true,
    backgroundColor: paper,
    style: { backgroundColor: paper, width: `${width}px` },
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
  const box = cardContentBox(options.contentWidth, options.contentHeight);
  const canvas = document.createElement("canvas");
  canvas.width = PHONE_CARD_WIDTH * EXPORT_RATIO;
  canvas.height = PHONE_CARD_HEIGHT * EXPORT_RATIO;
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("无法生成图片。");
  }
  context.scale(EXPORT_RATIO, EXPORT_RATIO);
  clipRoundedCard(context, PHONE_CARD_WIDTH, PHONE_CARD_HEIGHT, PHONE_CARD_RADIUS);
  context.fillStyle = options.paper;
  context.fillRect(0, 0, PHONE_CARD_WIDTH, PHONE_CARD_HEIGHT);
  const image = await loadImage(options.content);
  context.drawImage(image, box.x, box.y, box.width, box.height);
  paintBrand(context, PHONE_CARD_WIDTH, PHONE_CARD_HEIGHT, PHONE_CARD_PAD, options.ink);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) {
    throw new Error("无法生成图片。");
  }
  return blob;
}

function clipRoundedCard(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  radius: number,
): void {
  context.beginPath();
  context.roundRect(0, 0, width, height, radius);
  context.clip();
}

function paintBrand(
  context: CanvasRenderingContext2D,
  frameWidth: number,
  frameHeight: number,
  padX: number,
  ink: string,
): void {
  const point = cardBrandPoint(frameWidth, frameHeight, padX);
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
