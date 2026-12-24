"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, BookOpen, Feather, FileText, Plus, Search } from "lucide-react";
import { Badge, Button, EmptyState, Field, Modal, PageHeader, inputClass } from "@/components/ui";
import { useEvermore, uid } from "@/lib/store";
import { formatMedium, todayISO } from "@/lib/dates";
import { stripHtml } from "@/lib/upload";
import type { Writing, WritingKind } from "@/lib/types";

const kinds: { key: WritingKind | "all" | "drafts"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "poem", label: "Poems" },
  { key: "story", label: "Stories" },
  { key: "essay", label: "Essays" },
  { key: "reflection", label: "Reflections" },
  { key: "drafts", label: "Drafts" },
];

export default function WritingsPage() {
  const router = useRouter();
  const { user, writings, saveWriting, notify } = useEvermore();
  const [filter, setFilter] = useState<WritingKind | "all" | "drafts">("all");
  const [query, setQuery] = useState("");
  const [newOpen, setNewOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<WritingKind>("poem");

  const filtered = useMemo(() => {
    let list = [...writings];
    if (filter === "drafts") list = list.filter((w) => w.draft);
    else if (filter !== "all") list = list.filter((w) => w.kind === filter);
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((w) => `${w.title} ${w.excerpt} ${stripHtml(w.html)}`.toLowerCase().includes(q));
    }
    return list.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [writings, filter, query]);

  const begin = async () => {
    if (!user) return;
    const w: Writing = {
      id: uid("writing"),
      userId: user.id,
      title: title.trim() || "Untitled",
      kind,
      html: "",
      excerpt: "",
      date: todayISO(),
      draft: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await saveWriting(w);
    setNewOpen(false);
    setTitle("");
    notify("A blank page is open.");
    router.push(`/app/writings/${w.id}?edit=1`);
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="The library"
        title={<>My <em className="italic text-[var(--olive)]">Writings</em></>}
        description="Poems, essays, stories and the beginnings you aren't sure about yet. A quiet room for language."
        action={
          <Button size="sm" onClick={() => setNewOpen(true)}>
            <Plus size={13} /> New writing
          </Button>
        }
      />

      <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {kinds.map((k) => (
            <button
              key={k.key}
              onClick={() => setFilter(k.key)}
              className={`border px-3 py-1.5 text-[10.5px] uppercase tracking-[0.08em] transition-colors ${
                filter === k.key
                  ? "border-[var(--ink-soft)] bg-[var(--ink)] text-[var(--paper)]"
                  : "border-[var(--line)] text-[var(--ink-soft)] hover:border-[var(--line-strong)] hover:text-[var(--ink)]"
              }`}
            >
              {k.label}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-faint)]" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search the library…" className={`${inputClass} py-2 pl-9`} />
        </div>
      </div>

      {writings.length === 0 ? (
        <EmptyState
          icon={<Feather size={24} strokeWidth={1.1} />}
          eyebrow="The shelves are quiet"
          title="Begin with a single line."
          action={<Button size="sm" onClick={() => setNewOpen(true)}>Open a blank page</Button>}
        >
          A poem, a story, an essay you'll never show anyone. It doesn't have to become anything.
        </EmptyState>
      ) : filtered.length === 0 ? (
        <EmptyState
          eyebrow="Nothing on this shelf"
          title="No writing matches."
          action={<Button variant="outline" size="sm" onClick={() => { setFilter("all"); setQuery(""); }}>Clear filters</Button>}
        >
          Try another form, or a different word.
        </EmptyState>
      ) : (
        <div className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
          {filtered.map((w) => {
            const words = stripHtml(w.html).split(/\s+/).filter(Boolean).length;
            return (
              <Link key={w.id} href={`/app/writings/${w.id}`} className="group grid gap-3 py-6 sm:grid-cols-[130px_1fr_auto] sm:items-baseline sm:gap-6">
                <div>
                  <p className="text-[9.5px] uppercase tracking-[0.14em] text-[var(--olive)]">{w.kind}</p>
                  <p className="mt-0.5 text-[10px] uppercase tracking-[0.08em] text-[var(--ink-faint)]">{formatMedium(w.date)}</p>
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-[1.75rem] leading-tight group-hover:text-[var(--olive)]">{w.title}</h2>
                    {w.draft && <Badge>Draft</Badge>}
                    {w.sample && <Badge tone="sample">Sample</Badge>}
                  </div>
                  <p className="mt-1.5 line-clamp-2 max-w-2xl font-serif text-[12.5px] italic leading-relaxed text-[var(--ink-soft)]">{w.excerpt || "No words yet — only the space where they'll go."}</p>
                </div>
                <div className="flex items-center gap-4 self-center">
                  <span className="text-[9.5px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">{words} words</span>
                  <ArrowRight size={14} className="text-[var(--ink-faint)] transition-transform group-hover:translate-x-1 group-hover:text-[var(--ink)]" />
                </div>
              </Link>
            );
          })}
        </div>
      )}

      <div className="mt-8 flex items-center justify-between gap-4 border-t border-[var(--line)] pt-5">
        <p className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
          <FileText size={11} /> {writings.length} pieces · {writings.filter((w) => w.draft).length} drafts
        </p>
        <p className="hidden font-serif text-[11.5px] italic text-[var(--ink-faint)] sm:block">“Begin badly. That is what first pages are for.”</p>
      </div>

      <Modal open={newOpen} onClose={() => setNewOpen(false)} title="Open a new page">
        <div className="space-y-4">
          <Field label="Title">
            <input autoFocus className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Untitled" />
          </Field>
          <Field label="Form">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {(["poem", "story", "essay", "reflection", "other"] as WritingKind[]).map((k) => (
                <button
                  key={k}
                  onClick={() => setKind(k)}
                  className={`border px-3 py-2.5 text-[11px] capitalize transition-colors ${
                    kind === k ? "border-[var(--ink-soft)] bg-[var(--paper-2)] text-[var(--ink)]" : "border-[var(--line)] text-[var(--ink-soft)]"
                  }`}
                >
                  {k}
                </button>
              ))}
            </div>
          </Field>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setNewOpen(false)}>Cancel</Button>
            <Button onClick={begin}><BookOpen size={13} /> Begin writing</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
