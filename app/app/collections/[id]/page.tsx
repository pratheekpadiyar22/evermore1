"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowLeft, Check, Copy, FolderHeart, ImagePlus, Lock, Pencil, Share2, Trash2, X } from "lucide-react";
import {
  Button,
  ConfirmDialog,
  EmptyState,
  Field,
  Modal,
  Photo,
  inputClass,
} from "@/components/ui";
import { useEvermore } from "@/lib/store";
import { formatMedium } from "@/lib/dates";
import { buildCollectionShare, buildShareUrl, shareAsText } from "@/lib/share";
import type { MediaAsset } from "@/lib/types";

export default function CollectionDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, collections, media, entries, saveCollection, deleteCollection, notify } = useEvermore();
  const collection = collections.find((c) => c.id === params.id);
  const [editOpen, setEditOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [name, setName] = useState(collection?.name || "");
  const [description, setDescription] = useState(collection?.description || "");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [lightbox, setLightbox] = useState<MediaAsset | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [includePhotos, setIncludePhotos] = useState(true);
  const [shareLink, setShareLink] = useState("");
  const [building, setBuilding] = useState(false);
  const [copied, setCopied] = useState(false);

  const items = useMemo(
    () => (collection ? collection.mediaIds.map((id) => media.find((m) => m.id === id)).filter(Boolean) as MediaAsset[] : []),
    [collection, media],
  );
  const linkedEntries = useMemo(
    () => (collection ? entries.filter((e) => collection.entryIds.includes(e.id)) : []),
    [collection, entries],
  );

  if (!collection) {
    return (
      <EmptyState
        eyebrow="Album not found"
        title="This collection has closed."
        action={<Link href="/app/collections"><Button size="sm">Back to collections</Button></Link>}
      >
        It may have been removed, or belongs to a different home.
      </EmptyState>
    );
  }

  const saveEdits = async () => {
    await saveCollection({ ...collection, name: name.trim() || collection.name, description: description.trim() });
    setEditOpen(false);
    notify("Collection updated.");
  };

  const openAdd = () => {
    setSelectedIds(collection.mediaIds);
    setAddOpen(true);
  };

  const saveMedia = async () => {
    await saveCollection({ ...collection, mediaIds: selectedIds });
    setAddOpen(false);
    notify("Collection updated.");
  };

  const generateLink = async () => {
    if (!user) return;
    setBuilding(true);
    try {
      const data = await buildCollectionShare(collection, entries, media, user.name, includePhotos);
      const url = buildShareUrl(data);
      setShareLink(url);
      try {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2500);
        notify("A private link has been copied.");
      } catch {
        notify("Link ready below — copy it manually.", "rose");
      }
    } finally {
      setBuilding(false);
    }
  };

  const nativeShare = async () => {
    if (!user) return;
    const data = await buildCollectionShare(collection, entries, media, user.name, includePhotos);
    try {
      if (navigator.share) {
        await navigator.share({ title: collection.name, text: shareAsText(data).slice(0, 1200), url: buildShareUrl(data) });
      } else {
        await generateLink();
      }
    } catch {
      /* cancelled */
    }
  };

  const toggle = (id: string) =>
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  return (
    <div className="animate-fade-in">
      <div className="mb-5">
        <Link href="/app/collections" className="inline-flex items-center gap-2 text-[10.5px] uppercase tracking-[0.12em] text-[var(--ink-faint)] hover:text-[var(--ink)]">
          <ArrowLeft size={13} /> Collections
        </Link>
      </div>

      <header className="border-b border-[var(--line)] pb-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="u-label mb-3">A collection · {items.length} {items.length === 1 ? "memory" : "memories"}</p>
            <h1 className="font-display text-[2.7rem] leading-[1] sm:text-[3.6rem]">{collection.name}</h1>
            {collection.description && (
              <p className="mt-3 max-w-lg font-serif text-[14px] italic leading-relaxed text-[var(--ink-soft)]">{collection.description}</p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => { setName(collection.name); setDescription(collection.description); setEditOpen(true); }}>
              <Pencil size={12} /> Edit
            </Button>
            <Button size="sm" onClick={openAdd}><ImagePlus size={13} /> Add memories</Button>
            <Button size="sm" variant="outline" onClick={() => setShareOpen(true)}><Share2 size={13} /> Share</Button>
            <button onClick={() => setConfirmDelete(true)} aria-label="Delete collection" className="flex h-8 w-8 items-center justify-center text-[var(--ink-faint)] hover:text-[var(--rose)]">
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      </header>

      {items.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={<FolderHeart size={24} strokeWidth={1.1} />}
            eyebrow="An empty album"
            title="Choose the first memory."
            action={<Button size="sm" onClick={openAdd}>Add from the archive</Button>}
          >
            A collection can hold as much or as little as you like. There is no right number.
          </EmptyState>
        </div>
      ) : (
        <div className="mt-7 columns-2 gap-3 sm:columns-3 sm:gap-4">
          {items.map((asset) => (
            <div key={asset.id} className="group relative mb-3 break-inside-avoid border border-[var(--line)] bg-[var(--paper-3)] p-1.5 sm:mb-4">
              <button onClick={() => setLightbox(asset)} className="block w-full overflow-hidden">
                <Photo asset={asset} className="h-auto w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]" />
              </button>
              <div className="flex items-start justify-between gap-2 px-1 pb-0.5 pt-2">
                <div className="min-w-0">
                  <p className="line-clamp-2 font-serif text-[11px] italic text-[var(--ink-soft)]">{asset.caption || asset.name}</p>
                  <p className="mt-0.5 text-[8.5px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">{formatMedium(asset.date)}</p>
                </div>
                <button
                  onClick={async () => {
                    await saveCollection({ ...collection, mediaIds: collection.mediaIds.filter((id) => id !== asset.id) });
                    notify("Removed from this collection.");
                  }}
                  aria-label="Remove from collection"
                  className="shrink-0 p-1 text-[var(--ink-faint)] opacity-0 transition-opacity hover:text-[var(--rose)] group-hover:opacity-100"
                >
                  <X size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {linkedEntries.length > 0 && (
        <section className="mt-14 border-t border-[var(--line)] pt-7">
          <p className="u-label mb-4">Days in this collection</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {linkedEntries.map((e) => (
              <Link key={e.id} href={`/app/day/${e.date}`} className="group flex items-center justify-between gap-3 border border-[var(--line)] px-4 py-3">
                <div>
                  <p className="text-[9.5px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">{formatMedium(e.date)}</p>
                  <p className="font-display text-[1.2rem] group-hover:text-[var(--olive)]">{e.title || "Untitled moment"}</p>
                </div>
                <span className="text-[10px] text-[var(--ink-faint)]">→</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Edit modal */}
      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit collection">
        <div className="space-y-4">
          <Field label="Name">
            <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label="A line about it">
            <textarea className={`${inputClass} min-h-[90px] resize-y font-serif`} value={description} onChange={(e) => setDescription(e.target.value)} />
          </Field>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button onClick={saveEdits}>Save changes</Button>
          </div>
        </div>
      </Modal>

      {/* Add memories modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add memories" wide>
        <p className="mb-4 text-[12.5px] text-[var(--ink-soft)]">Choose any memories from your archive. Click again to remove them.</p>
        {media.length === 0 ? (
          <p className="border border-dashed border-[var(--line)] px-4 py-8 text-center font-serif text-[13px] italic text-[var(--ink-faint)]">
            Your archive is empty. Add photographs from the Memories page first.
          </p>
        ) : (
          <div className="grid max-h-[52vh] grid-cols-3 gap-2 overflow-y-auto pr-1 sm:grid-cols-4">
            {media.map((asset) => {
              const active = selectedIds.includes(asset.id);
              return (
                <button
                  key={asset.id}
                  onClick={() => toggle(asset.id)}
                  className={`relative aspect-square overflow-hidden border p-1 transition-all ${active ? "border-[var(--olive)] bg-[rgba(137,139,114,0.14)]" : "border-[var(--line)]"}`}
                >
                  <Photo asset={asset} className="h-full w-full object-cover" />
                  {active && (
                    <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--olive)] text-white">
                      <Check size={11} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
        <div className="mt-5 flex items-center justify-between border-t border-[var(--line)] pt-4">
          <span className="text-[10px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">{selectedIds.length} selected</span>
          <div className="flex gap-3">
            <Button variant="ghost" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button onClick={saveMedia}>Save collection</Button>
          </div>
        </div>
      </Modal>

      {lightbox && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-[rgba(24,19,15,0.9)] p-4" onClick={() => setLightbox(null)}>
          <button className="absolute right-5 top-5 text-white/70 hover:text-white" aria-label="Close" onClick={() => setLightbox(null)}>
            <X size={22} />
          </button>
          <div className="max-h-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
            <Photo asset={lightbox} className="max-h-[80vh] w-auto max-w-full object-contain" />
            <p className="mt-3 text-center font-serif text-[12px] italic text-[#f0e9dc]/80">{lightbox.caption || lightbox.name}</p>
          </div>
        </div>
      )}

      <Modal
        open={shareOpen}
        onClose={() => {
          setShareOpen(false);
          setShareLink("");
        }}
        title="Share this collection"
      >
        <div className="space-y-5">
          <p className="font-serif text-[13.5px] leading-relaxed text-[var(--ink-soft)]">
            A shared album is a read-only snapshot that travels inside its own link. It is not published anywhere,
            and there is no public gallery.
          </p>
          <label className="flex items-start gap-3 border border-[var(--line)] px-3 py-3">
            <input
              type="checkbox"
              checked={includePhotos}
              onChange={(e) => setIncludePhotos(e.target.checked)}
              className="mt-1 accent-[var(--olive)]"
            />
            <span>
              <span className="block text-[12px] text-[var(--ink)]">Include photographs</span>
              <span className="block text-[10.5px] leading-relaxed text-[var(--ink-faint)]">
                Photographs stored on this device are embedded only when small enough. Large files stay private.
              </span>
            </span>
          </label>
          <div className="border border-[var(--line)] bg-[var(--paper-2)]/50 px-4 py-4">
            <p className="flex items-center gap-2 text-[10px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">
              <Lock size={10} /> Private by design
            </p>
            <p className="mt-2 text-[11px] leading-relaxed text-[var(--ink-faint)]">
              Only the memories in this album are included. Removing an item later does not recall a copy already
              sent.
            </p>
          </div>
          {shareLink && (
            <Field label="Your private link">
              <div className="flex gap-2">
                <input
                  readOnly
                  value={shareLink}
                  className={`${inputClass} text-[11px]`}
                  onFocus={(e) => e.currentTarget.select()}
                />
                <button
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(shareLink);
                      setCopied(true);
                      window.setTimeout(() => setCopied(false), 2000);
                    } catch {
                      /* ignore */
                    }
                  }}
                  className="flex h-[38px] w-[38px] shrink-0 items-center justify-center border border-[var(--line-strong)] text-[var(--ink-soft)] hover:text-[var(--ink)]"
                  aria-label="Copy link"
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                </button>
              </div>
            </Field>
          )}
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="ghost" onClick={() => setShareOpen(false)}>Close</Button>
            <Button variant="outline" onClick={nativeShare} disabled={building}>
              <Share2 size={13} /> System share
            </Button>
            <Button onClick={generateLink} disabled={building}>
              {building ? "Preparing…" : shareLink ? "Copy a fresh link" : "Create private link"}
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete this collection?"
        description="The album will be removed. The photographs and words inside it stay safely in your archive."
        confirmLabel="Delete collection"
        onCancel={() => setConfirmDelete(false)}
        onConfirm={async () => {
          await deleteCollection(collection.id);
          notify("Collection deleted.");
          router.push("/app/collections");
        }}
      />
    </div>
  );
}
