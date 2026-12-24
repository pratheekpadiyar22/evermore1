"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import {
  Camera,
  Check,
  Download,
  Film,
  ImagePlus,
  Mic,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  Badge,
  Button,
  ConfirmDialog,
  EmptyState,
  Field,
  Modal,
  PageHeader,
  Photo,
  inputClass,
} from "@/components/ui";
import { useEvermore, useMediaUrl } from "@/lib/store";
import { fileToMedia, formatBytes, downloadBlob } from "@/lib/upload";
import { formatMedium, todayISO } from "@/lib/dates";
import type { MediaAsset } from "@/lib/types";

type Filter = "all" | "photo" | "video" | "audio";

function AudioBars() {
  return (
    <div className="flex h-8 items-center gap-[3px]">
      {[5, 9, 14, 8, 17, 11, 6, 13, 9, 16, 7, 12, 5, 10, 4].map((h, i) => (
        <span key={i} className="w-[2px] rounded-full bg-[var(--olive)]" style={{ height: h }} />
      ))}
    </div>
  );
}

function TileMedia({ asset }: { asset: MediaAsset }) {
  const url = useMediaUrl(asset);
  if (!url) return <div className="aspect-square bg-[var(--paper-2)]" />;
  if (asset.kind === "video") {
    return <video src={url} muted playsInline preload="metadata" className="h-full w-full object-cover" />;
  }
  if (asset.kind === "audio") {
    return (
      <div className="flex aspect-[4/3] flex-col items-center justify-center gap-3 bg-[var(--paper-2)] px-6">
        <AudioBars />
        <span className="font-serif text-[11px] italic text-[var(--ink-soft)]">a voice recording</span>
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt={asset.caption || asset.name} className="h-full w-full object-cover transition-transform duration-[1.2s] group-hover:scale-[1.03]" loading="lazy" />;
}

export default function MemoriesPage() {
  const { user, media, entries, collections, addMedia, updateMedia, deleteMedia, saveCollection, notify } = useEvermore();
  const [filter, setFilter] = useState<Filter>("all");
  const [tag, setTag] = useState("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [uploading, setUploading] = useState(false);
  const [selected, setSelected] = useState<MediaAsset | null>(null);
  const [editCaption, setEditCaption] = useState("");
  const [editDate, setEditDate] = useState("");
  const [editTags, setEditTags] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [collectionToAdd, setCollectionToAdd] = useState("");
  const [addedCollection, setAddedCollection] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const tags = useMemo(() => {
    const set = new Set<string>();
    media.forEach((m) => m.tags.forEach((t) => set.add(t)));
    return Array.from(set).sort();
  }, [media]);

  const filtered = useMemo(() => {
    let list = [...media];
    if (filter !== "all") list = list.filter((m) => m.kind === filter);
    if (tag !== "all") list = list.filter((m) => m.tags.includes(tag));
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((m) =>
        [m.name, m.caption, m.tags.join(" "), m.date].join(" ").toLowerCase().includes(q),
      );
    }
    list.sort((a, b) => (sort === "newest" ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)));
    return list;
  }, [media, filter, tag, query, sort]);

  const openAsset = (asset: MediaAsset) => {
    setSelected(asset);
    setEditCaption(asset.caption);
    setEditDate(asset.date);
    setEditTags(asset.tags.join(", "));
    setAddedCollection(false);
    setCollectionToAdd("");
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files || !user) return;
    setUploading(true);
    let count = 0;
    for (const file of Array.from(files)) {
      if (file.size > 60 * 1024 * 1024) {
        notify(`${file.name} is over 60MB and was skipped.`, "rose");
        continue;
      }
      await addMedia(fileToMedia(file, { userId: user.id, date: todayISO() }));
      count++;
    }
    setUploading(false);
    if (count) notify(`${count} ${count === 1 ? "memory" : "memories"} added.`);
    if (fileRef.current) fileRef.current.value = "";
  };

  const saveDetails = async () => {
    if (!selected) return;
    const updated: MediaAsset = {
      ...selected,
      caption: editCaption,
      date: editDate,
      tags: editTags.split(",").map((t) => t.trim()).filter(Boolean),
    };
    await updateMedia(updated);
    setSelected(updated);
    notify("Details saved.");
  };

  const relatedDates = selected
    ? entries.filter((e) => e.blocks.some((b) => b.mediaId === selected.id)).map((e) => e.date)
    : [];
  const uniqueRelated = Array.from(new Set(relatedDates));

  const download = async () => {
    if (!selected) return;
    if (selected.blob) {
      downloadBlob(selected.blob, selected.name || "evermore-memory");
    } else if (selected.src) {
      const res = await fetch(selected.src);
      const blob = await res.blob();
      downloadBlob(blob, selected.name || "evermore-memory");
    }
  };

  const uploadArea = (
    <div
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        handleFiles(e.dataTransfer.files);
      }}
      onClick={() => fileRef.current?.click()}
      className="mb-8 flex cursor-pointer flex-col items-center justify-center border border-dashed border-[var(--line-strong)] px-6 py-8 text-center transition-colors hover:bg-[var(--paper-2)]/60"
    >
      <Upload size={18} strokeWidth={1.2} className="text-[var(--olive)]" />
      <p className="mt-3 font-serif text-[13px] italic text-[var(--ink-soft)]">
        {uploading ? "Gathering your memories…" : "Drop photographs or film here, or choose files"}
      </p>
      <p className="mt-1 text-[9.5px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">Private · stored in your archive</p>
    </div>
  );

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="The visual archive"
        title={<>Your <em className="italic text-[var(--olive)]">Memories</em></>}
        description="Photographs, film, screenshots and voice recordings. A photograph is a small argument against forgetting."
        action={
          <Button size="sm" onClick={() => fileRef.current?.click()}>
            <ImagePlus size={13} /> Add memories
          </Button>
        }
      />

      <input ref={fileRef} type="file" accept="image/*,video/*" multiple className="hidden" onChange={(e) => handleFiles(e.target.files)} />

      {/* Filters */}
      <div className="mb-6 space-y-3 border-b border-[var(--line)] pb-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-faint)]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search captions, tags, dates…"
              className={`${inputClass} pl-9`}
              aria-label="Search memories"
            />
          </div>
          <div className="flex items-center gap-2">
            <select value={sort} onChange={(e) => setSort(e.target.value as "newest" | "oldest")} className={`${inputClass} w-auto py-2 text-[12px]`} aria-label="Sort memories">
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
            <select value={tag} onChange={(e) => setTag(e.target.value)} className={`${inputClass} w-auto py-2 text-[12px]`} aria-label="Filter by tag">
              <option value="all">All tags</option>
              {tags.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {([
            ["all", "Everything", null],
            ["photo", "Photographs", Camera],
            ["video", "Film", Film],
            ["audio", "Voice", Mic],
          ] as const).map(([key, label, Icon]) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-[10.5px] uppercase tracking-[0.08em] transition-colors ${
                filter === key
                  ? "border-[var(--ink-soft)] bg-[var(--ink)] text-[var(--paper)]"
                  : "border-[var(--line)] text-[var(--ink-soft)] hover:border-[var(--line-strong)] hover:text-[var(--ink)]"
              }`}
            >
              {Icon && <Icon size={11} strokeWidth={1.5} />}
              {label}
            </button>
          ))}
          <span className="ml-auto text-[10px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">
            {filtered.length} {filtered.length === 1 ? "memory" : "memories"}
          </span>
        </div>
      </div>

      {media.length === 0 ? (
        <>
          {uploadArea}
          <EmptyState
            icon={<Camera size={24} strokeWidth={1.1} />}
            eyebrow="An empty archive"
            title="The first photograph goes here."
            action={<Button size="sm" onClick={() => fileRef.current?.click()}>Choose photographs</Button>}
          >
            Blurry kitchen light, the wrong exposure, the last picture of someone. All of it belongs.
          </EmptyState>
        </>
      ) : filtered.length === 0 ? (
        <EmptyState
          eyebrow="Nothing found"
          title="No memories match that."
          action={<Button variant="outline" size="sm" onClick={() => { setQuery(""); setTag("all"); setFilter("all"); }}>Clear filters</Button>}
        >
          Try a different word, or clear the filters to wander the whole archive.
        </EmptyState>
      ) : (
        <>
          {uploadArea}
          <div className="columns-2 gap-3 sm:columns-3 sm:gap-4 xl:columns-4">
            {filtered.map((asset) => (
              <button
                key={asset.id}
                onClick={() => openAsset(asset)}
                className="group mb-3 block w-full break-inside-avoid border border-[var(--line)] bg-[var(--paper-3)] p-1.5 text-left transition-all hover:border-[var(--line-strong)] sm:mb-4"
              >
                <div className="relative overflow-hidden">
                  <TileMedia asset={asset} />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-[rgba(30,24,19,0.65)] via-transparent to-transparent px-2.5 pb-2 pt-8 opacity-0 transition-opacity group-hover:opacity-100">
                    <span className="line-clamp-2 font-serif text-[11px] italic leading-tight text-[#f0e9dc]">
                      {asset.caption || asset.name}
                    </span>
                    {asset.kind !== "photo" && (
                      <span className="shrink-0 text-[#f0e9dc]">
                        {asset.kind === "video" ? <Film size={13} /> : <Mic size={13} />}
                      </span>
                    )}
                  </div>
                  {asset.sample && (
                    <span className="absolute left-2 top-2 border border-[rgba(240,233,220,0.4)] bg-[rgba(48,40,32,0.45)] px-1.5 py-0.5 text-[8px] uppercase tracking-[0.12em] text-[#f0e9dc]">
                      Sample
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2 px-1 pb-0.5 pt-2">
                  <span className="text-[9px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">{formatMedium(asset.date)}</span>
                  {asset.tags[0] && <span className="truncate text-[9px] uppercase tracking-[0.08em] text-[var(--olive)]">{asset.tags[0]}</span>}
                </div>
              </button>
            ))}
          </div>
        </>
      )}

      {/* Detail modal */}
      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={selected?.name || "Memory"} wide>
        {selected && (
          <div className="grid gap-6 sm:grid-cols-[1.25fr_0.75fr]">
            <div>
              <div className="border border-[var(--line)] bg-[var(--paper)] p-2">
                {selected.kind === "photo" ? (
                  <Photo asset={selected} className="max-h-[58vh] w-full object-contain" />
                ) : selected.kind === "video" ? (
                  <VideoInModal asset={selected} />
                ) : (
                  <AudioInModal asset={selected} />
                )}
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[9.5px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">
                <span>{formatMedium(selected.date)} {selected.size ? `· ${formatBytes(selected.size)}` : ""}</span>
                <div className="flex gap-3">
                  <button onClick={download} className="inline-flex items-center gap-1 hover:text-[var(--ink)]"><Download size={11} /> Download</button>
                  <button onClick={() => setConfirmDelete(true)} className="inline-flex items-center gap-1 hover:text-[var(--rose)]"><Trash2 size={11} /> Delete</button>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <Field label="Caption">
                <textarea className={`${inputClass} min-h-[90px] resize-y font-serif`} value={editCaption} onChange={(e) => setEditCaption(e.target.value)} placeholder="What do you want to remember about this?" />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Date">
                  <input type="date" className={inputClass} value={editDate} onChange={(e) => setEditDate(e.target.value)} />
                </Field>
                <Field label="Tags">
                  <input className={inputClass} value={editTags} onChange={(e) => setEditTags(e.target.value)} placeholder="People, Places" />
                </Field>
              </div>
              <Button size="sm" onClick={saveDetails} className="w-full">
                <Check size={13} /> Save details
              </Button>

              {collections.length > 0 && (
                <div className="border-t border-[var(--line)] pt-4">
                  <p className="u-label mb-2">Add to a collection</p>
                  <div className="flex gap-2">
                    <select value={collectionToAdd} onChange={(e) => setCollectionToAdd(e.target.value)} className={`${inputClass} py-2 text-[12px]`}>
                      <option value="">Choose…</option>
                      {collections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={!collectionToAdd}
                      onClick={async () => {
                        const c = collections.find((x) => x.id === collectionToAdd);
                        if (!c) return;
                        await saveCollection({ ...c, mediaIds: Array.from(new Set([...c.mediaIds, selected.id])) });
                        setAddedCollection(true);
                        notify(`Added to ${c.name}.`);
                      }}
                    >
                      Add
                    </Button>
                  </div>
                  {addedCollection && <p className="mt-1.5 text-[10px] uppercase tracking-[0.1em] text-[var(--olive)]">Added</p>}
                </div>
              )}

              {uniqueRelated.length > 0 && (
                <div className="border-t border-[var(--line)] pt-4">
                  <p className="u-label mb-2">Found on these pages</p>
                  <div className="flex flex-wrap gap-1.5">
                    {uniqueRelated.map((d) => (
                      <Link key={d} href={`/app/day/${d}`} onClick={() => setSelected(null)} className="border border-[var(--line)] px-2 py-1 text-[10px] text-[var(--ink-soft)] hover:border-[var(--line-strong)] hover:text-[var(--ink)]">
                        {formatMedium(d)}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
              <p className="border-t border-[var(--line)] pt-3 text-[10px] leading-relaxed text-[var(--ink-faint)]">
                This memory is private. It appears in your archive and on any day you attach it to.
              </p>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={confirmDelete}
        title="Remove this memory?"
        description="It will be removed from your archive and from any collection it belongs to. Any day pages that referenced it will keep their words."
        confirmLabel="Delete memory"
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          if (!selected) return;
          deleteMedia(selected.id);
          setSelected(null);
          notify("Memory removed from the archive.");
        }}
      />
    </div>
  );
}

function VideoInModal({ asset }: { asset: MediaAsset }) {
  const url = useMediaUrl(asset);
  if (!url) return <div className="aspect-video bg-[var(--paper-2)]" />;
  return <video src={url} controls className="max-h-[58vh] w-full bg-black" />;
}

function AudioInModal({ asset }: { asset: MediaAsset }) {
  const url = useMediaUrl(asset);
  return (
    <div className="flex flex-col items-center px-4 py-10">
      <AudioBars />
      <p className="mt-4 text-[11px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">Voice memory</p>
      {url && <audio controls src={url} className="mt-4 w-full" />}
    </div>
  );
}
