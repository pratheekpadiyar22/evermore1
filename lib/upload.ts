import { uid } from "./store";
import type { MediaAsset } from "./types";

export function kindForMime(mime: string): MediaAsset["kind"] {
  if (mime.startsWith("video/")) return "video";
  if (mime.startsWith("audio/")) return "audio";
  return "photo";
}

export const MAX_UPLOAD_BYTES = 60 * 1024 * 1024;

export function fileToMedia(
  file: File | Blob,
  opts: { userId: string; date: string; name?: string; caption?: string; tags?: string[] },
): MediaAsset {
  const name = opts.name || (file instanceof File ? file.name : `voice-${Date.now()}.webm`);
  const mime = file.type || "application/octet-stream";
  return {
    id: uid("media"),
    userId: opts.userId,
    name,
    mime,
    size: file.size,
    blob: file,
    kind: kindForMime(mime),
    caption: opts.caption || "",
    date: opts.date,
    tags: opts.tags || [],
    createdAt: new Date().toISOString(),
  };
}

export function formatBytes(bytes: number): string {
  if (!bytes) return "—";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

export function stripHtml(html: string): string {
  if (typeof document === "undefined") return html.replace(/<[^>]+>/g, " ");
  const d = document.createElement("div");
  d.innerHTML = html;
  return (d.textContent || "").replace(/\s+/g, " ").trim();
}

export function plainToHtml(text: string): string {
  return text
    .split(/\n{2,}/)
    .map((p) => `<p>${p.replace(/\n/g, "<br>").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</p>`)
    .join("");
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}
