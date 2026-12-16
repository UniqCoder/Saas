"use client";
// Runs fully on the user's device. Assets are self-hosted in /public/ocr → no API, no CDN, no cost.
import type { PSM, Worker } from "tesseract.js";
import { fmt, parseScreenTime } from "./parse";

let workerP: Promise<Worker> | null = null;
let progress: ((value: number) => void) | undefined;

function getWorker() {
  if (!workerP) {
    workerP = import("tesseract.js").then(({ createWorker }) =>
      createWorker("eng", 1, {
        workerPath: "/ocr/worker.min.js",
        corePath: "/ocr",
        langPath: "/ocr",
        logger: (m) => m.status === "recognizing text" && progress?.(m.progress),
      }),
    );
    workerP.catch(() => (workerP = null));
  }
  return workerP;
}

/** Warm up the engine while the user picks a roast style. */
export const preloadOcr = () => void getWorker();

/** Grayscale + auto-invert dark mode + crop status bar → much better OCR on phone UIs. */
async function prep(file: Blob): Promise<HTMLCanvasElement> {
  const bmp = await createImageBitmap(file);
  // keep native res (downscaling hurts small grey text); upscale low-res images, cap giant ones
  const scale = bmp.height < 1400 ? 2 : Math.min(1, 4200 / bmp.height);
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(bmp, 0, 0, c.width, c.height);
  const img = ctx.getImageData(0, 0, c.width, c.height);
  const d = img.data;
  let sum = 0;
  for (let i = 0; i < d.length; i += 4) {
    const g = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    d[i] = d[i + 1] = d[i + 2] = g;
    sum += g;
  }
  const dark = sum / (d.length / 4) < 110;
  for (let i = 0; i < d.length; i += 4) {
    const gray = dark ? 255 - d[i] : d[i];
    const contrast = (gray - 90) * (255 / 165);
    d[i] = d[i + 1] = d[i + 2] = contrast;
  }
  bmp.close();
  ctx.putImageData(img, 0, 0);
  return c;
}

export async function readScreenshot(file: Blob, onProgress?: (p: number) => void): Promise<string> {
  const [worker, canvas] = await Promise.all([getWorker(), prep(file)]);
  progress = onProgress;
  try {
    await worker.setParameters({ tessedit_pageseg_mode: "6" as PSM }); // uniform text block
    const full = (await worker.recognize(canvas)).data.text;
    const result = parseScreenTime(full);
    if (result.explicitTotal) return full;

    // Chart-heavy layouts can hide the large total in block mode.
    await worker.setParameters({ tessedit_pageseg_mode: "11" as PSM }); // sparse text
    const sparse = (await worker.recognize(canvas)).data.text;
    const fallback = parseScreenTime(sparse);
    if (!fallback.explicitTotal) return full;
    if (fallback.weekly || fallback.apps.length >= result.apps.length) return sparse;
    return "Daily total " + fmt(fallback.totalMinutes) + "\n" + full;
  } finally {
    progress = undefined;
  }
}
