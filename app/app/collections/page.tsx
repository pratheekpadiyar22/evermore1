"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, FolderHeart, Plus } from "lucide-react";
import { Button, EmptyState, Field, Modal, PageHeader, Photo, inputClass } from "@/components/ui";
import { useEvermore, uid } from "@/lib/store";
import { formatMedium } from "@/lib/dates";
import type { Collection } from "@/lib/types";

export default function CollectionsPage() {
  const router = useRouter();
  const { user, collections, media, saveCollection, notify } = useEvermore();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const create = async () => {
    if (!user || !name.trim()) return;
    const collection: Collection = {
      id: uid("collection"),
      userId: user.id,
      name: name.trim(),
      description: description.trim(),
      mediaIds: [],
      entryIds: [],
      createdAt: new Date().toISOString(),
    };
    await saveCollection(collection);
    setOpen(false);
    setName("");
    setDescription("");
    notify("A new collection, ready for memories.");
    router.push(`/app/collections/${collection.id}`);
  };

  const covers = useMemo(() => {
    const map = new Map<string, string>();
    collections.forEach((c) => {
      const cover = c.coverMediaId || c.mediaIds[0];
      if (cover) map.set(c.id, cover);
    });
    return map;
  }, [collections]);

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="Curated by you"
        title={<>Your <em className="italic text-[var(--olive)]">Collections</em></>}
        description="Childhood, college days, the people who raised you, places that stayed. Albums with no rules."
        action={
          <Button size="sm" onClick={() => setOpen(true)}>
            <Plus size={13} /> New collection
          </Button>
        }
      />

      {collections.length === 0 ? (
        <EmptyState
          icon={<FolderHeart size={24} strokeWidth={1.1} />}
          eyebrow="No albums yet"
          title="Gather a few memories together."
          action={<Button size="sm" onClick={() => setOpen(true)}>Create a collection</Button>}
        >
          Collections are small rooms inside the archive: everyone in your family, every summer by the sea, or a
          single year you want to hold separately.
        </EmptyState>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {collections.map((c, index) => {
            const cover = media.find((m) => m.id === covers.get(c.id));
            const count = c.mediaIds.length;
            return (
              <Link
                key={c.id}
                href={`/app/collections/${c.id}`}
                className={`group relative flex flex-col border border-[var(--line)] bg-[var(--paper-3)] transition-all hover:border-[var(--line-strong)] ${index === 0 ? "sm:col-span-2 lg:col-span-1" : ""}`}
              >
                <div className={`relative overflow-hidden ${index === 0 ? "aspect-[16/10] sm:aspect-[2/1] lg:aspect-[4/3]" : "aspect-[4/3]"}`}>
                  {cover ? (
                    <Photo asset={cover} className="h-full w-full object-cover transition-transform duration-[1.2s] group-hover:scale-[1.03]" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[var(--paper-2)]">
                      <FolderHeart size={26} strokeWidth={1} className="text-[var(--photo)]" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[rgba(32,25,20,0.55)] via-transparent to-transparent" />
                  <p className="absolute bottom-3 left-4 font-display text-[1.7rem] leading-none text-[#f0e9dc] sm:text-[2rem]">{c.name}</p>
                  {c.sample && (
                    <span className="absolute right-3 top-3 border border-[rgba(240,233,220,0.4)] bg-[rgba(48,40,32,0.4)] px-1.5 py-0.5 text-[8px] uppercase tracking-[0.12em] text-[#f0e9dc]">
                      Sample
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <p className="line-clamp-2 font-serif text-[12px] italic leading-relaxed text-[var(--ink-soft)]">
                    {c.description || "A collection without a description — only the things inside it."}
                  </p>
                  <div className="mt-auto flex items-center justify-between pt-4">
                    <span className="text-[9.5px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">
                      {count} {count === 1 ? "memory" : "memories"}
                    </span>
                    <ArrowRight size={13} className="text-[var(--ink-faint)] transition-transform group-hover:translate-x-1 group-hover:text-[var(--ink)]" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      <div className="mt-12 border-t border-[var(--line)] pt-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="u-label">A small pleasure</p>
            <p className="mt-1 max-w-md font-serif text-[12.5px] italic leading-relaxed text-[var(--ink-soft)]">
              You can add memories to any collection from the archive — open a photograph and choose “Add to a collection”.
            </p>
          </div>
          <Link href="/app/memories" className="text-[10.5px] uppercase tracking-[0.1em] text-[var(--ink)] hover:text-[var(--olive)]">
            Wander the archive →
          </Link>
        </div>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="A new collection">
        <div className="space-y-4">
          <Field label="Name">
            <input autoFocus className={inputClass} value={name} onChange={(e) => setName(e.target.value)} placeholder="Childhood summers" />
          </Field>
          <Field label="A line about it" hint="Optional, but it will read beautifully later.">
            <textarea className={`${inputClass} min-h-[90px] resize-y font-serif`} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Salt in our hair, the car with no air conditioning, the long way home." />
          </Field>
          <div className="flex justify-end gap-3 pt-1">
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={create} disabled={!name.trim()}>Create collection</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
