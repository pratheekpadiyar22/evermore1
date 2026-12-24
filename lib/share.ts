import type { Block, Collection, Entry, MediaAsset } from "./types";
import { blobToDataUrl } from "./upload";
import { stripHtml } from "./upload";

export interface ShareBlock {
  type: string;
  text?: string;
  title?: string;
  caption?: string;
  src?: string;
  mediaKind?: string;
  meta?: Record<string, string>;
}

export interface ShareEntry {
  time?: string;
  title: string;
  tags: string[];
  blocks: ShareBlock[];
}

export interface ShareData {
  version: 1;
  kind: "day" | "collection";
  title: string;
  subtitle: string;
  author: string;
  date: string;
  entries: ShareEntry[];
  photos: { src: string; caption: string }[];
  note?: string;
}

function encodeBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodeBase64Url(encoded: string): string {
  const base64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

async function mediaSrc(asset: MediaAsset | undefined): Promise<string | undefined> {
  if (!asset) return undefined;
  if (asset.src) return asset.src;
  if (asset.blob && asset.blob.size < 140_000) {
    try {
      return await blobToDataUrl(asset.blob);
    } catch {
      return undefined;
    }
  }
  return undefined;
}

async function shareBlocks(entry: Entry, media: MediaAsset[], includePhotos: boolean): Promise<ShareBlock[]> {
  const blocks: ShareBlock[] = [];
  for (const block of entry.blocks) {
    const base: ShareBlock = {
      type: block.type,
      title: block.title,
      caption: block.caption,
      meta: block.meta,
    };
    if (block.html) base.text = block.html;
    if (block.mediaId) {
      const asset = media.find((m) => m.id === block.mediaId);
      if (includePhotos && asset) {
        const src = await mediaSrc(asset);
        if (src) {
          base.src = src;
          base.mediaKind = asset.kind;
        }
      }
    }
    blocks.push(base);
  }
  return blocks;
}

export async function buildDayShare(
  entries: Entry[],
  media: MediaAsset[],
  author: string,
  date: string,
  includePhotos: boolean,
): Promise<ShareData> {
  const dayEntries = entries.filter((e) => e.date === date);
  const photos = includePhotos
    ? await Promise.all(
        media
          .filter((m) => m.date === date && m.kind === "photo")
          .slice(0, 6)
          .map(async (m) => ({ src: (await mediaSrc(m)) || "", caption: m.caption || m.name })),
      )
    : [];
  return {
    version: 1,
    kind: "day",
    title: "The Day I Lived",
    subtitle: dayEntries[0]?.title || "A day kept in Evermore",
    author,
    date,
    entries: await Promise.all(
      dayEntries.map(async (e) => ({
        time: e.time,
        title: e.title || "Untitled moment",
        tags: e.tags,
        blocks: await shareBlocks(e, media, includePhotos),
      })),
    ),
    photos: photos.filter((p) => p.src),
    note: includePhotos
      ? "Some photographs stored only on the author's device may not appear in this link."
      : "Shared without photographs.",
  };
}

export async function buildCollectionShare(
  collection: Collection,
  entries: Entry[],
  media: MediaAsset[],
  author: string,
  includePhotos: boolean,
): Promise<ShareData> {
  const items = collection.mediaIds.map((id) => media.find((m) => m.id === id)).filter(Boolean) as MediaAsset[];
  const photos = includePhotos
    ? await Promise.all(items.slice(0, 8).map(async (m) => ({ src: (await mediaSrc(m)) || "", caption: m.caption || m.name })))
    : [];
  const linked = entries.filter((e) => collection.entryIds.includes(e.id));
  return {
    version: 1,
    kind: "collection",
    title: collection.name,
    subtitle: collection.description || "A collection of memories",
    author,
    date: new Date().toISOString().slice(0, 10),
    entries: await Promise.all(
      linked.map(async (e) => ({
        time: e.time,
        title: e.title || "Untitled moment",
        tags: e.tags,
        blocks: await shareBlocks(e, media, includePhotos),
      })),
    ),
    photos: photos.filter((p) => p.src),
    note: includePhotos
      ? "Some photographs stored only on the author's device may not appear in this link."
      : "Shared without photographs.",
  };
}

export function buildShareUrl(data: ShareData): string {
  const trimmed: ShareData = {
    ...data,
    entries: data.entries.slice(0, 30).map((e) => ({
      ...e,
      blocks: e.blocks.slice(0, 40).map((b) => ({
        ...b,
        text: b.text ? b.text.slice(0, 3000) : b.text,
      })),
    })),
  };
  const encoded = encodeBase64Url(JSON.stringify(trimmed));
  return `${window.location.origin}/shared#${encoded}`;
}

export function decodeShare(hash: string): ShareData | null {
  try {
    const clean = hash.replace(/^#/, "");
    if (!clean) return null;
    const parsed = JSON.parse(decodeBase64Url(clean));
    if (parsed?.version !== 1 || !Array.isArray(parsed.entries)) return null;
    return parsed as ShareData;
  } catch {
    return null;
  }
}

export function shareAsText(data: ShareData): string {
  const lines = [data.title, data.date, data.subtitle, `Shared from ${data.author}'s Evermore`, ""];
  data.entries.forEach((e) => {
    lines.push(`${e.time || ""} ${e.title}`.trim());
    e.blocks.forEach((b) => {
      const text = b.text ? stripHtml(b.text) : b.caption || b.title || (b.meta?.note as string) || "";
      if (text) lines.push(text);
    });
    lines.push("");
  });
  return lines.join("\n");
}

export type { Block };
