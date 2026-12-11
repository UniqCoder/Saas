import "server-only";
import type { ImageInput } from "./claude";

const MAX_BYTES = 4.5 * 1024 * 1024;

/** Validate a data URL by magic bytes, not by the claimed type. */
export function parseImage(dataUrl: unknown): ImageInput | null {
  if (typeof dataUrl !== "string") return null;
  const m = /^data:image\/[a-z]+;base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!m) return null;
  const buf = Buffer.from(m[1], "base64");
  if (buf.length < 100 || buf.length > MAX_BYTES) return null;
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return { mediaType: "image/png", base64: m[1] };
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { mediaType: "image/jpeg", base64: m[1] };
  if (buf.subarray(0, 4).toString() === "RIFF" && buf.subarray(8, 12).toString() === "WEBP")
    return { mediaType: "image/webp", base64: m[1] };
  return null;
}
