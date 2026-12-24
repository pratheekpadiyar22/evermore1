"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Check, Copy, Feather, Pencil, Share2, Trash2 } from "lucide-react";
import { Badge, Button, ConfirmDialog, EmptyState, SaveStatus, inputClass } from "@/components/ui";
import { RichText } from "@/components/rich-text";
import { useEvermore } from "@/lib/store";
import { formatMedium, todayISO } from "@/lib/dates";
import { stripHtml } from "@/lib/upload";
import type { Writing, WritingKind } from "@/lib/types";

export default function WritingPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { writings, saveWriting, deleteWriting, notify } = useEvermore();
  const found = writings.find((w) => w.id === params.id);
  const [draft, setDraft] = useState<Writing | null>(found || null);
  const [editing, setEditing] = useState(false);
  const [status, setStatus] = useState<"saved" | "saving" | "dirty" | "error">("saved");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const first = useRef(true);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.search.includes("edit=1")) {
      setEditing(true);
    }
  }, []);

  useEffect(() => {
    if (found && (!draft || draft.id !== found.id)) {
      setDraft(found);
      setStatus("saved");
    }
  }, [found, draft]);

  useEffect(() => {
    if (!draft) return;
    if (first.current) {
      first.current = false;
      return;
    }
    setStatus("dirty");
    const timeout = window.setTimeout(async () => {
      setStatus("saving");
      try {
        await saveWriting({
          ...draft,
          excerpt: stripHtml(draft.html).slice(0, 160),
          updatedAt: new Date().toISOString(),
        });
        setStatus("saved");
      } catch {
        setStatus("error");
      }
    }, 750);
    return () => window.clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft]);

  if (!found) {
    return (
      <EmptyState
        eyebrow="Not on the shelf"
        title="This page has gone missing."
        action={<Link href="/app/writings"><Button size="sm">Return to the library</Button></Link>}
      >
        It may have been removed, or the link may belong to a different account.
      </EmptyState>
    );
  }

  if (!draft) return null;

  const words = stripHtml(draft.html).split(/\s+/).filter(Boolean).length;

  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(`${draft.title}\n\n${stripHtml(draft.html)}`);
      notify("Copied to your clipboard.");
    } catch {
      notify("Your browser wouldn't allow copying.", "rose");
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-4">
        <Link href="/app/writings" className="inline-flex items-center gap-2 text-[10.5px] uppercase tracking-[0.12em] text-[var(--ink-faint)] hover:text-[var(--ink)]">
          <ArrowLeft size={13} /> The library
        </Link>
        <div className="flex items-center gap-2">
          {editing && <SaveStatus state={status} />}
          <Button variant="ghost" size="sm" onClick={copyText}><Copy size={13} /> Copy</Button>
          {!editing ? (
            <Button variant="outline" size="sm" onClick={() => setEditing(true)}><Pencil size={13} /> Edit</Button>
          ) : (
            <Button size="sm" onClick={() => { setEditing(false); notify("Saved to the library."); }}>
              <Check size={13} /> Finished
            </Button>
          )}
          <button onClick={() => setConfirmDelete(true)} aria-label="Delete writing" className="flex h-8 w-8 items-center justify-center text-[var(--ink-faint)] hover:text-[var(--rose)]">
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {editing ? (
        <div className="mx-auto max-w-3xl">
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={draft.kind}
              onChange={(e) => setDraft({ ...draft, kind: e.target.value as WritingKind })}
              className="border border-[var(--line)] bg-transparent px-2 py-1 text-[10px] uppercase tracking-[0.1em] text-[var(--olive)] focus:outline-none"
            >
              <option value="poem">Poem</option>
              <option value="story">Story</option>
              <option value="essay">Essay</option>
              <option value="reflection">Reflection</option>
              <option value="other">Other</option>
            </select>
            <input
              type="date"
              value={draft.date}
              onChange={(e) => setDraft({ ...draft, date: e.target.value })}
              className="border-0 bg-transparent text-[10px] uppercase tracking-[0.1em] text-[var(--ink-faint)] focus:outline-none"
              aria-label="Date"
            />
            <span className="text-[10px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">{words} words</span>
          </div>
          <input
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            placeholder="Untitled"
            className="mt-4 w-full border-0 bg-transparent font-display text-[2.8rem] leading-[1.05] focus:outline-none sm:text-[3.4rem]"
            aria-label="Title"
          />
          <div className="mt-8 border-t border-[var(--line)] pt-7">
            <RichText
              value={draft.html}
              onChange={(html) => setDraft({ ...draft, html })}
              placeholder="Begin anywhere…"
              minHeight={420}
              autoFocus={!draft.html}
            />
          </div>
          <div className="mt-8 flex items-center justify-between border-t border-[var(--line)] pt-4">
            <label className="flex items-center gap-2 text-[11px] text-[var(--ink-soft)]">
              <input
                type="checkbox"
                checked={draft.draft}
                onChange={(e) => setDraft({ ...draft, draft: e.target.checked })}
                className="accent-[var(--olive)]"
              />
              Still a draft
            </label>
            <p className="text-[10px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">Autosaving as you write</p>
          </div>
        </div>
      ) : (
        <article className="mx-auto max-w-[680px] pb-16">
          <div className="text-center">
            <p className="u-label mb-4">{draft.kind}</p>
            <h1 className="font-display text-[2.9rem] leading-[1.02] sm:text-[3.8rem]">{draft.title}</h1>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-[10px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
              <span>{formatMedium(draft.date)}</span>
              <span className="h-3 w-px bg-[var(--line-strong)]" />
              <span>{words} words</span>
              {draft.draft && <Badge>Draft</Badge>}
              {draft.sample && <Badge tone="sample">Sample</Badge>}
            </div>
            <div className="mx-auto mt-8 h-px w-16 bg-[var(--rose)]" />
          </div>
          <div
            className="prose-journal mt-10 text-[1.06rem] leading-[1.95] [&_p]:mb-5"
            dangerouslySetInnerHTML={{ __html: draft.html || "<p><em>This page is still blank. It is waiting.</em></p>" }}
          />
          <div className="mt-14 flex items-center justify-center gap-2 border-t border-[var(--line)] pt-6 text-[10px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
            <Feather size={11} /> Kept in the Evermore library
          </div>
          <div className="mt-3 text-center">
            <button onClick={() => setEditing(true)} className="font-serif text-[12px] italic text-[var(--ink-soft)] underline decoration-[var(--line-strong)] underline-offset-4 hover:text-[var(--ink)]">
              Return to the page
            </button>
          </div>
        </article>
      )}

      <ConfirmDialog
        open={confirmDelete}
        title="Remove this piece?"
        description="The words will be deleted from your library. This cannot be undone."
        confirmLabel="Delete writing"
        onCancel={() => setConfirmDelete(false)}
        onConfirm={async () => {
          await deleteWriting(found.id);
          notify("Writing removed.");
          router.push("/app/writings");
        }}
      />
    </div>
  );
}
