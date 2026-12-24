"use client";

import { useMemo, useState } from "react";
import { ArrowRight, Lock, Mail, MailOpen, PenLine, Plus, Trash2, Unlock } from "lucide-react";
import {
  Badge,
  Button,
  ConfirmDialog,
  EmptyState,
  Field,
  Modal,
  PageHeader,
  inputClass,
} from "@/components/ui";
import { useEvermore, uid } from "@/lib/store";
import { addMonths, daysUntil, formatMedium, isFuture, todayISO } from "@/lib/dates";
import type { Letter } from "@/lib/types";

export default function LettersPage() {
  const { user, letters, saveLetter, deleteLetter, notify } = useEvermore();
  const [writeOpen, setWriteOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [recipient, setRecipient] = useState("Myself");
  const [unlockAt, setUnlockAt] = useState(addMonths(todayISO(), 12));
  const [body, setBody] = useState("");
  const [reading, setReading] = useState<Letter | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Letter | null>(null);

  const waiting = useMemo(() => letters.filter((l) => isFuture(l.unlockAt)), [letters]);
  const ready = useMemo(() => letters.filter((l) => !isFuture(l.unlockAt) && !l.readAt), [letters]);
  const opened = useMemo(() => letters.filter((l) => l.readAt), [letters]);

  const write = async () => {
    if (!user || !title.trim()) return;
    const letter: Letter = {
      id: uid("letter"),
      userId: user.id,
      title: title.trim(),
      recipient: recipient.trim() || "Myself",
      html: body
        .split(/\n{2,}/)
        .map((p) => `<p>${p.replace(/\n/g, "<br>").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</p>`)
        .join(""),
      unlockAt,
      createdAt: new Date().toISOString(),
    };
    await saveLetter(letter);
    setWriteOpen(false);
    setTitle("");
    setBody("");
    setRecipient("Myself");
    setUnlockAt(addMonths(todayISO(), 12));
    notify("Your letter is sealed until the day you chose.");
  };

  const openLetter = async (letter: Letter) => {
    setReading(letter);
    if (!letter.readAt) {
      const next = { ...letter, readAt: new Date().toISOString() };
      await saveLetter(next);
    }
  };

  const card = (letter: Letter, sealed: boolean) => {
    const days = daysUntil(letter.unlockAt);
    return (
      <div key={letter.id} className={`group relative border bg-[var(--paper-3)] p-5 transition-colors sm:p-6 ${sealed ? "border-[var(--line)]" : "border-[var(--photo)]/60 hover:border-[var(--photo)]"}`}>
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="u-label">To {letter.recipient}</p>
              {letter.sample && <Badge tone="sample">Sample</Badge>}
              {!sealed && !letter.readAt && <Badge tone="rose">Unopened</Badge>}
            </div>
            <h3 className="mt-2 font-display text-[1.55rem] leading-tight">{letter.title}</h3>
            <p className="mt-2 text-[11px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">
              {sealed ? `Sealed until ${formatMedium(letter.unlockAt)}` : `Unlocked ${formatMedium(letter.unlockAt)}`}
            </p>
          </div>
          <div className={`flex h-14 w-14 shrink-0 -rotate-3 items-center justify-center rounded-full border ${sealed ? "border-[var(--rose)] bg-[rgba(196,154,145,0.16)] text-[var(--rose)]" : "border-[var(--olive)] bg-[rgba(137,139,114,0.12)] text-[var(--olive)]"}`}>
            {sealed ? <Lock size={18} strokeWidth={1.3} /> : <MailOpen size={19} strokeWidth={1.3} />}
          </div>
        </div>

        <div className="mt-5 flex items-end justify-between gap-3 border-t border-[var(--line)] pt-4">
          {sealed ? (
            <p className="font-serif text-[11.5px] italic text-[var(--ink-soft)]">
              {days} {days === 1 ? "day" : "days"} still to wait
            </p>
          ) : (
            <button onClick={() => openLetter(letter)} className="inline-flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.1em] text-[var(--ink)] hover:text-[var(--olive)]">
              {letter.readAt ? "Read again" : "Open the letter"} <ArrowRight size={12} />
            </button>
          )}
          <button
            onClick={() => setConfirmDelete(letter)}
            aria-label="Delete letter"
            className="text-[var(--ink-faint)] opacity-0 transition-opacity hover:text-[var(--rose)] group-hover:opacity-100"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="Words across time"
        title={<>Letters to <em className="italic text-[var(--olive)]">Future</em></>}
        description="Write to yourself, or to someone you love, and seal it until the day it should be read."
        action={
          <Button size="sm" onClick={() => setWriteOpen(true)}>
            <PenLine size={13} /> Write a letter
          </Button>
        }
      />

      {letters.length === 0 ? (
        <EmptyState
          icon={<Mail size={24} strokeWidth={1.1} />}
          eyebrow="No letters yet"
          title="Write to the person you'll become."
          action={<Button size="sm" onClick={() => setWriteOpen(true)}>Begin a letter</Button>}
        >
          Tell them what this year was really like. Seal it for a date you choose.
        </EmptyState>
      ) : (
        <div className="space-y-12">
          {ready.length > 0 && (
            <section>
              <div className="mb-4 flex items-baseline justify-between border-b border-[var(--line)] pb-2">
                <h2 className="font-display text-[1.65rem]">Ready to open</h2>
                <span className="inline-flex items-center gap-1.5 text-[9.5px] uppercase tracking-[0.12em] text-[var(--olive)]">
                  <Unlock size={10} /> {ready.length} waiting for you
                </span>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">{ready.map((l) => card(l, false))}</div>
            </section>
          )}

          {waiting.length > 0 && (
            <section>
              <div className="mb-4 flex items-baseline justify-between border-b border-[var(--line)] pb-2">
                <h2 className="font-display text-[1.65rem]">Still sealed</h2>
                <span className="inline-flex items-center gap-1.5 text-[9.5px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
                  <Lock size={10} /> {waiting.length} letter{waiting.length === 1 ? "" : "s"} in the future
                </span>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">{waiting.map((l) => card(l, true))}</div>
            </section>
          )}

          {opened.length > 0 && (
            <section>
              <div className="mb-4 flex items-baseline justify-between border-b border-[var(--line)] pb-2">
                <h2 className="font-display text-[1.65rem]">Read &amp; kept</h2>
                <span className="text-[9.5px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">{opened.length} opened</span>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">{opened.map((l) => card(l, false))}</div>
            </section>
          )}
        </div>
      )}

      <div className="mt-14 border-t border-[var(--line)] pt-6">
        <div className="max-w-xl">
          <p className="u-label">Why letters?</p>
          <p className="mt-2 font-serif text-[13px] italic leading-relaxed text-[var(--ink-soft)]">
            A journal records what happened. A letter can say what you were afraid to say at the time. Sealing
            one until a future date is a small act of trust in the person you&apos;re becoming.
          </p>
        </div>
      </div>

      {/* Write modal */}
      <Modal open={writeOpen} onClose={() => setWriteOpen(false)} title="A letter across time" wide>
        <div className="space-y-4">
          <Field label="Title">
            <input autoFocus className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="To Elena, one year from now" />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="To">
              <input className={inputClass} value={recipient} onChange={(e) => setRecipient(e.target.value)} placeholder="Myself" />
            </Field>
            <Field label="Unlocks on">
              <input type="date" className={inputClass} value={unlockAt} min={todayISO()} onChange={(e) => setUnlockAt(e.target.value)} />
            </Field>
          </div>
          <Field label="The letter" hint="It will stay sealed until the date above.">
            <textarea
              className={`${inputClass} min-h-[240px] resize-y font-serif text-[14.5px] leading-[1.85]`}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={"Dear future me,\n\nI hope the kitchen still smells of coffee in the morning…"}
            />
          </Field>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setWriteOpen(false)}>Cancel</Button>
            <Button onClick={write} disabled={!title.trim()}>
              <Lock size={13} /> Seal this letter
            </Button>
          </div>
        </div>
      </Modal>

      {/* Reading modal */}
      <Modal open={Boolean(reading)} onClose={() => setReading(null)} title={reading?.title} wide hideHeader>
        {reading && (
          <div className="grain-card bg-[var(--paper-3)] px-6 py-8 sm:px-12 sm:py-12">
            <div className="flex items-start justify-between">
              <div>
                <p className="u-label">A letter to {reading.recipient}</p>
                <h2 className="mt-2 font-display text-[2.4rem] leading-tight sm:text-[3rem]">{reading.title}</h2>
                <p className="mt-2 text-[10px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
                  Written {formatMedium(reading.createdAt.slice(0, 10))} · Unlocked {formatMedium(reading.unlockAt)}
                </p>
              </div>
              <button onClick={() => setReading(null)} aria-label="Close" className="p-2 text-[var(--ink-faint)] hover:text-[var(--ink)]">
                <Plus size={18} className="rotate-45" />
              </button>
            </div>
            <div className="mx-auto mt-8 h-px w-16 bg-[var(--rose)]" />
            <div className="prose-journal mx-auto mt-8 max-w-[560px] text-[15px] leading-[1.95]" dangerouslySetInnerHTML={{ __html: reading.html || "<p><em>An empty letter, save for the thought of you.</em></p>" }} />
            <div className="mt-12 flex items-center justify-center gap-2 border-t border-[var(--line)] pt-5 text-[9.5px] uppercase tracking-[0.14em] text-[var(--ink-faint)]">
              <Mail size={11} /> Kept in Evermore
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Let this letter go?"
        description="The letter will be removed from your home. This cannot be undone."
        confirmLabel="Delete letter"
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => {
          if (!confirmDelete) return;
          deleteLetter(confirmDelete.id);
          if (reading?.id === confirmDelete.id) setReading(null);
          notify("Letter deleted.");
        }}
      />
    </div>
  );
}
