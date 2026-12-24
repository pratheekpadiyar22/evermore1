"use client";

import { useEffect, useRef, useState } from "react";
import {
  CalendarClock,
  Check,
  GripVertical,
  ImagePlus,
  MapPin,
  Mic,
  MoreHorizontal,
  Plus,
  Quote,
  Trash2,
  User,
  X,
} from "lucide-react";
import { RichText } from "./rich-text";
import { Badge, Button, ConfirmDialog, IconButton, Modal, Photo, inputClass } from "./ui";
import { useEvermore, useMediaUrl, uid } from "@/lib/store";
import { fileToMedia, formatBytes } from "@/lib/upload";
import { formatTime } from "@/lib/dates";
import { SaveStatus } from "./ui";
import type { Block, BlockType, Entry, MediaAsset } from "@/lib/types";

const textTypes: BlockType[] = ["note", "journal", "poem", "story", "quote"];

const blockLabels: Record<BlockType, string> = {
  note: "Note",
  journal: "Journal",
  poem: "Poem",
  story: "Story",
  photo: "Photograph",
  video: "Video",
  audio: "Voice",
  event: "Event",
  place: "Place",
  person: "Person",
  quote: "Quotation",
};

const addOptions: { type: BlockType; label: string; desc: string }[] = [
  { type: "note", label: "Quick note", desc: "A line or two" },
  { type: "journal", label: "Journal entry", desc: "The longer version" },
  { type: "poem", label: "Poem", desc: "Lines, kept" },
  { type: "photo", label: "Photograph", desc: "From your archive" },
  { type: "video", label: "Video", desc: "Moving memory" },
  { type: "audio", label: "Voice recording", desc: "Upload audio" },
  { type: "event", label: "Event", desc: "Something happened" },
  { type: "place", label: "Place", desc: "Where you were" },
  { type: "person", label: "Person", desc: "Who was there" },
  { type: "quote", label: "Quotation", desc: "Words you kept" },
];

function AudioPlayer({ asset }: { asset: MediaAsset }) {
  const url = useMediaUrl(asset);
  if (!url) return <div className="h-12 bg-[var(--paper-2)]" />;
  return <audio controls src={url} className="w-full" preload="metadata" />;
}

function VideoPlayer({ asset }: { asset: MediaAsset }) {
  const url = useMediaUrl(asset);
  if (!url) return <div className="aspect-video bg-[var(--paper-2)]" />;
  return <video controls src={url} className="max-h-[520px] w-full bg-black" preload="metadata" />;
}

export function EntryEditor({
  entry,
  onDelete,
  onSaved,
}: {
  entry: Entry;
  onDelete: () => void;
  onSaved?: () => void;
}) {
  const { user, media, addMedia, saveEntry, notify } = useEvermore();
  const [draft, setDraft] = useState<Entry>(entry);
  const [status, setStatus] = useState<"saved" | "saving" | "dirty" | "error">("saved");
  const [addOpen, setAddOpen] = useState(false);
  const [tagInput, setTagInput] = useState("");
  const [tagOpen, setTagOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [lightbox, setLightbox] = useState<MediaAsset | null>(null);
  const [newBlockId, setNewBlockId] = useState<string | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const firstRender = useRef(true);
  const photoInput = useRef<HTMLInputElement>(null);
  const videoInput = useRef<HTMLInputElement>(null);
  const audioInput = useRef<HTMLInputElement>(null);
  const [pendingType, setPendingType] = useState<"photo" | "video" | "audio">("photo");

  useEffect(() => {
    setDraft(entry);
    setStatus("saved");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entry.id]);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    setStatus("dirty");
    const timeout = window.setTimeout(async () => {
      setStatus("saving");
      try {
        await saveEntry({ ...draft, updatedAt: new Date().toISOString() });
        setStatus("saved");
        onSaved?.();
      } catch {
        setStatus("error");
      }
    }, 700);
    return () => window.clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft]);

  const patch = (p: Partial<Entry>) => setDraft((d) => ({ ...d, ...p }));

  const patchBlock = (id: string, p: Partial<Block>) =>
    setDraft((d) => ({ ...d, blocks: d.blocks.map((b) => (b.id === id ? { ...b, ...p } : b)) }));

  const removeBlock = (id: string) =>
    setDraft((d) => ({ ...d, blocks: d.blocks.filter((b) => b.id !== id) }));

  const addBlock = (type: BlockType) => {
    setAddOpen(false);
    if (type === "photo" || type === "video" || type === "audio") {
      setPendingType(type);
      const input = type === "photo" ? photoInput : type === "video" ? videoInput : audioInput;
      input.current?.click();
      return;
    }
    const id = uid("blk");
    const block: Block = {
      id,
      type,
      html: "",
      title: "",
      meta: {},
      createdAt: new Date().toISOString(),
    };
    setDraft((d) => ({ ...d, blocks: [...d.blocks, block] }));
    setNewBlockId(id);
  };

  const handleMediaFiles = async (files: FileList | null) => {
    if (!files || files.length === 0 || !user) return;
    setUploading(true);
    const type = pendingType;
    const newBlocks: Block[] = [];
    for (const file of Array.from(files)) {
      if (file.size > 60 * 1024 * 1024) {
        notify(`${file.name} is larger than 60MB.`, "rose");
        continue;
      }
      const asset = fileToMedia(file, { userId: user.id, date: draft.date, name: file.name });
      await addMedia(asset);
      newBlocks.push({
        id: uid("blk"),
        type,
        mediaId: asset.id,
        caption: "",
        createdAt: new Date().toISOString(),
      });
    }
    setUploading(false);
    if (newBlocks.length) {
      setDraft((d) => ({ ...d, blocks: [...d.blocks, ...newBlocks] }));
      notify(type === "audio" ? "Voice recording added." : "Memory added to the page.");
    }
  };

  const handleDropAt = (target: number) => {
    if (dragIndex === null || dragIndex === target) {
      setDragIndex(null);
      setOverIndex(null);
      return;
    }
    setDraft((d) => {
      const blocks = [...d.blocks];
      const [moved] = blocks.splice(dragIndex, 1);
      blocks.splice(target, 0, moved);
      return { ...d, blocks };
    });
    setDragIndex(null);
    setOverIndex(null);
  };

  const words = draft.blocks.reduce((acc, b) => {
    if (!b.html) return acc;
    const text = b.html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    return acc + (text ? text.split(" ").length : 0);
  }, 0);

  return (
    <article className="relative border border-[var(--line)] bg-[var(--paper-3)]">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--line)] px-5 py-4 sm:px-7">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="time"
            value={draft.time || ""}
            onChange={(e) => patch({ time: e.target.value })}
            className="w-[74px] border-0 bg-transparent p-0 text-[10px] uppercase tracking-[0.12em] text-[var(--ink-faint)] focus:outline-none"
            aria-label="Time of day"
          />
          {draft.tags.map((tag) => (
            <span key={tag} className="inline-flex items-center gap-1 border border-[var(--line)] px-1.5 py-0.5 text-[9.5px] uppercase tracking-[0.1em] text-[var(--ink-soft)]">
              {tag}
              <button onClick={() => patch({ tags: draft.tags.filter((t) => t !== tag) })} aria-label={`Remove ${tag}`}>
                <X size={9} />
              </button>
            </span>
          ))}
          <button
            onClick={() => setTagOpen((v) => !v)}
            className="text-[9.5px] uppercase tracking-[0.1em] text-[var(--ink-faint)] hover:text-[var(--ink)]"
          >
            + Tag
          </button>
          {tagOpen && (
            <input
              autoFocus
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && tagInput.trim()) {
                  patch({ tags: Array.from(new Set([...draft.tags, tagInput.trim()])) });
                  setTagInput("");
                  setTagOpen(false);
                }
                if (e.key === "Escape") {
                  setTagInput("");
                  setTagOpen(false);
                }
              }}
              onBlur={() => {
                setTagOpen(false);
                setTagInput("");
              }}
              placeholder="tag…"
              className="w-20 border-0 border-b border-[var(--line-strong)] bg-transparent px-0 py-0.5 text-[10px] focus:outline-none"
            />
          )}
        </div>
        <div className="flex items-center gap-2">
          <SaveStatus state={status} />
          <div className="relative">
            <IconButton label="Entry options" onClick={() => setMenuOpen((s) => !s)} className="h-7 w-7">
              <MoreHorizontal size={15} />
            </IconButton>
            {menuOpen && (
              <div className="absolute right-0 top-full z-20 mt-1 w-44 border border-[var(--line)] bg-[var(--paper-3)] py-1 shadow-[var(--shadow-soft)]">
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    setConfirmDelete(true);
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-[11.5px] text-[var(--ink-soft)] hover:bg-[var(--paper-2)] hover:text-[var(--ink)]"
                >
                  <Trash2 size={13} /> Delete this entry
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="px-5 py-5 sm:px-7 sm:py-7">
        <input
          value={draft.title}
          onChange={(e) => patch({ title: e.target.value })}
          placeholder="Give this moment a name…"
          className="w-full border-0 bg-transparent font-display text-[1.9rem] leading-tight text-[var(--ink)] placeholder:text-[var(--ink-faint)]/60 focus:outline-none sm:text-[2.15rem]"
          aria-label="Entry title"
        />

        <div className="mt-5 space-y-3">
          {draft.blocks.map((block, index) => {
            const asset = block.mediaId ? media.find((m) => m.id === block.mediaId) : undefined;
            const isText = textTypes.includes(block.type);
            return (
              <div
                key={block.id}
                onDragOver={(e) => {
                  e.preventDefault();
                  setOverIndex(index);
                }}
                onDrop={() => handleDropAt(index)}
                className={`group/block relative transition-colors ${
                  overIndex === index && dragIndex !== null ? "border-t border-[var(--rose)] pt-2" : ""
                } ${block.type === "poem" ? "border-l border-[var(--rose)]/50 pl-4 sm:pl-6" : ""}`}
              >
                <div className="pointer-events-none absolute -left-1 top-1 flex -translate-x-full flex-col items-center gap-1 opacity-0 transition-opacity group-hover/block:pointer-events-auto group-hover/block:opacity-100 max-sm:hidden">
                  <button
                    draggable
                    onDragStart={() => setDragIndex(index)}
                    onDragEnd={() => {
                      setDragIndex(null);
                      setOverIndex(null);
                    }}
                    className="cursor-grab p-1 text-[var(--ink-faint)] active:cursor-grabbing"
                    aria-label="Drag to reorder"
                  >
                    <GripVertical size={14} />
                  </button>
                  <button
                    onClick={() => removeBlock(block.id)}
                    className="p-1 text-[var(--ink-faint)] hover:text-[var(--rose)]"
                    aria-label="Remove block"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>

                <div className="flex items-center justify-between pb-1">
                  <span className="text-[9px] uppercase tracking-[0.16em] text-[var(--ink-faint)]">{blockLabels[block.type]}</span>
                  <button
                    onClick={() => removeBlock(block.id)}
                    className="text-[var(--ink-faint)] hover:text-[var(--rose)] sm:hidden"
                    aria-label="Remove block"
                  >
                    <X size={13} />
                  </button>
                </div>

                {isText && (
                  <RichText
                    value={block.html || ""}
                    onChange={(html) => patchBlock(block.id, { html })}
                    placeholder={
                      block.type === "poem"
                        ? "A line, then another…"
                        : block.type === "quote"
                          ? "Words you want to keep…"
                          : block.type === "note"
                            ? "The small thing…"
                            : "Tell it how it happened…"
                    }
                    minHeight={block.type === "note" ? 60 : 120}
                    autoFocus={newBlockId === block.id}
                  />
                )}

                {(block.type === "photo" || block.type === "video") && (
                  <figure className="border border-[var(--line)] bg-[var(--paper)] p-2">
                    {!asset ? (
                      <div className="flex h-40 items-center justify-center text-[12px] text-[var(--ink-faint)]">
                        This memory is no longer in the archive.
                      </div>
                    ) : block.type === "photo" ? (
                      <Photo asset={asset} className="max-h-[620px] w-full cursor-zoom-in object-contain" onClick={() => setLightbox(asset)} />
                    ) : (
                      <VideoPlayer asset={asset} />
                    )}
                    <input
                      value={block.caption ?? ""}
                      onChange={(e) => patchBlock(block.id, { caption: e.target.value })}
                      placeholder="A caption, if you like…"
                      className="mt-2 w-full border-0 bg-transparent px-1 py-1 text-center font-serif text-[12px] italic text-[var(--ink-soft)] placeholder:text-[var(--ink-faint)] focus:outline-none"
                    />
                  </figure>
                )}

                {block.type === "audio" && (
                  <div className="border border-[var(--line)] bg-[var(--paper)] px-3 py-3">
                    {asset ? <AudioPlayer asset={asset} /> : <p className="text-[12px] text-[var(--ink-faint)]">Recording unavailable.</p>}
                    <input
                      value={block.caption ?? ""}
                      onChange={(e) => patchBlock(block.id, { caption: e.target.value })}
                      placeholder="What's in this recording?"
                      className="mt-2 w-full border-0 bg-transparent px-1 text-[12px] text-[var(--ink-soft)] placeholder:text-[var(--ink-faint)] focus:outline-none"
                    />
                  </div>
                )}

                {block.type === "event" && (
                  <div className="border border-[var(--line)] bg-[var(--paper)] px-4 py-4">
                    <div className="flex items-start gap-3">
                      <CalendarClock size={16} strokeWidth={1.3} className="mt-1.5 shrink-0 text-[var(--olive)]" />
                      <div className="flex-1 space-y-2">
                        <input
                          value={block.title || ""}
                          onChange={(e) => patchBlock(block.id, { title: e.target.value })}
                          placeholder="What happened?"
                          className="w-full border-0 bg-transparent font-display text-[1.3rem] focus:outline-none"
                        />
                        <div className="flex flex-wrap gap-2">
                          <input
                            type="time"
                            value={block.meta?.time || ""}
                            onChange={(e) => patchBlock(block.id, { meta: { ...block.meta, time: e.target.value } })}
                            className="border border-[var(--line)] bg-[var(--paper-3)] px-2 py-1 text-[11px] focus:outline-none"
                          />
                          <input
                            value={block.meta?.note || ""}
                            onChange={(e) => patchBlock(block.id, { meta: { ...block.meta, note: e.target.value } })}
                            placeholder="A detail worth keeping"
                            className="min-w-[140px] flex-1 border-0 border-b border-[var(--line)] bg-transparent py-1 text-[12px] focus:border-[var(--photo)] focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {block.type === "place" && (
                  <div className="border border-[var(--line)] bg-[var(--paper)] px-4 py-4">
                    <div className="flex items-start gap-3">
                      <MapPin size={16} strokeWidth={1.3} className="mt-1.5 shrink-0 text-[var(--olive)]" />
                      <div className="flex-1 space-y-2">
                        <input
                          value={block.title || ""}
                          onChange={(e) => patchBlock(block.id, { title: e.target.value })}
                          placeholder="Where were you?"
                          className="w-full border-0 bg-transparent font-display text-[1.3rem] focus:outline-none"
                        />
                        <input
                          value={block.meta?.location || ""}
                          onChange={(e) => patchBlock(block.id, { meta: { ...block.meta, location: e.target.value } })}
                          placeholder="Town, country, coordinates of the heart…"
                          className="w-full border-0 border-b border-[var(--line)] bg-transparent py-1 text-[12px] text-[var(--ink-soft)] focus:border-[var(--photo)] focus:outline-none"
                        />
                        <input
                          value={block.meta?.note || ""}
                          onChange={(e) => patchBlock(block.id, { meta: { ...block.meta, note: e.target.value } })}
                          placeholder="Why this place matters"
                          className="w-full border-0 bg-transparent py-1 font-serif text-[12.5px] italic text-[var(--ink-soft)] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {block.type === "person" && (
                  <div className="border border-[var(--line)] bg-[var(--paper)] px-4 py-4">
                    <div className="flex items-start gap-3">
                      <User size={16} strokeWidth={1.3} className="mt-1.5 shrink-0 text-[var(--olive)]" />
                      <div className="flex-1 space-y-2">
                        <div className="flex gap-2">
                          <input
                            value={block.title || ""}
                            onChange={(e) => patchBlock(block.id, { title: e.target.value })}
                            placeholder="Who was there?"
                            className="w-full border-0 bg-transparent font-display text-[1.3rem] focus:outline-none"
                          />
                          <input
                            value={block.meta?.relation || ""}
                            onChange={(e) => patchBlock(block.id, { meta: { ...block.meta, relation: e.target.value } })}
                            placeholder="relation"
                            className="w-24 border-0 border-b border-[var(--line)] bg-transparent py-1 text-right text-[10.5px] uppercase tracking-[0.08em] text-[var(--ink-faint)] focus:outline-none"
                          />
                        </div>
                        <input
                          value={block.meta?.note || ""}
                          onChange={(e) => patchBlock(block.id, { meta: { ...block.meta, note: e.target.value } })}
                          placeholder="Something you want to remember about them"
                          className="w-full border-0 bg-transparent py-1 font-serif text-[12.5px] italic text-[var(--ink-soft)] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Add block */}
        <div className="relative mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-4">
          <div className="relative">
            <button
              onClick={() => setAddOpen((s) => !s)}
              className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.1em] text-[var(--ink-soft)] transition-colors hover:text-[var(--ink)]"
            >
              <Plus size={13} /> Add to this moment
            </button>
            {addOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setAddOpen(false)} />
                <div className="absolute bottom-full left-0 z-20 mb-2 w-[290px] border border-[var(--line)] bg-[var(--paper-3)] p-1.5 shadow-[var(--shadow-soft)]">
                  <div className="grid grid-cols-2 gap-0.5">
                    {addOptions.map((opt) => (
                      <button
                        key={opt.type}
                        onClick={() => addBlock(opt.type)}
                        className="px-2.5 py-2 text-left transition-colors hover:bg-[var(--paper-2)]"
                      >
                        <span className="block text-[11.5px] text-[var(--ink)]">{opt.label}</span>
                        <span className="block text-[9.5px] text-[var(--ink-faint)]">{opt.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
          <div className="flex items-center gap-4 text-[10px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">
            {uploading && <span>Uploading…</span>}
            <span>{words} words</span>
            <span>{draft.blocks.length} {draft.blocks.length === 1 ? "block" : "blocks"}</span>
          </div>
        </div>
      </div>

      <input
        ref={photoInput}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          handleMediaFiles(e.target.files);
          e.target.value = "";
        }}
      />
      <input
        ref={videoInput}
        type="file"
        accept="video/*"
        multiple
        className="hidden"
        onChange={(e) => {
          handleMediaFiles(e.target.files);
          e.target.value = "";
        }}
      />
      <input
        ref={audioInput}
        type="file"
        accept="audio/*"
        className="hidden"
        onChange={(e) => {
          handleMediaFiles(e.target.files);
          e.target.value = "";
        }}
      />

      <ConfirmDialog
        open={confirmDelete}
        title="Let this entry go?"
        description="This removes the entry and its words from this day. Photographs and recordings stay in your archive. This cannot be undone."
        confirmLabel="Delete entry"
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          onDelete();
          notify("Entry deleted.");
        }}
      />

      <Modal open={Boolean(lightbox)} onClose={() => setLightbox(null)} title={lightbox?.name || "Photograph"} wide>
        {lightbox && (
          <div>
            <Photo asset={lightbox} className="max-h-[70vh] w-full object-contain" />
            <p className="mt-3 text-center font-serif text-[12.5px] italic text-[var(--ink-soft)]">
              {lightbox.caption || "No caption — some things speak for themselves."}
            </p>
            <p className="mt-1 text-center text-[9.5px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
              {lightbox.date} {lightbox.size ? `· ${formatBytes(lightbox.size)}` : ""}
            </p>
          </div>
        )}
      </Modal>
    </article>
  );
}
