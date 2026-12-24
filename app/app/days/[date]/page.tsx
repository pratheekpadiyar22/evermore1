"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, Plus, Sparkles } from "lucide-react";
import { Button, ConfirmDialog, EmptyState, Photo } from "@/components/ui";
import { EntryEditor } from "@/components/entry-editor";
import { useEvermore, uid } from "@/lib/store";
import {
  addDays,
  formatLong,
  formatMonthYear,
  isFuture,
  isToday,
  nowTime,
  parseISO,
  previousYearDates,
  relatedYearLabel,
  weekdayLong,
} from "@/lib/dates";
import type { Entry } from "@/lib/types";

const prompts = [
  "What is one small thing you noticed today?",
  "Write the day as a list of sounds.",
  "Who did you spend the most time with — even in your thoughts?",
  "What would you want to remember about this week in ten years?",
  "Describe the weather, and how it changed the day.",
  "What did you almost forget to write down?",
  "A meal, a song, a doorway. Begin there.",
  "What were you wrong about today?",
  "Write a single sentence you'd be glad to find here later.",
  "What did today smell like?",
];

export default function DayPage() {
  const params = useParams<{ date: string }>();
  const router = useRouter();
  const date = params.date;
  const { user, entries, media, saveEntry, deleteEntry, notify } = useEvermore();
  const [deleteAllOpen, setDeleteAllOpen] = useState(false);

  const valid = /^\d{4}-\d{2}-\d{2}$/.test(date);
  const dayEntries = useMemo(
    () => entries.filter((e) => e.date === date).sort((a, b) => (a.time || "").localeCompare(b.time || "")),
    [entries, date],
  );

  const dayMedia = useMemo(() => {
    const ids = new Set(dayEntries.flatMap((e) => e.blocks.map((b) => b.mediaId)).filter(Boolean));
    return media.filter((m) => ids.has(m.id));
  }, [dayEntries, media]);

  const wordCount = dayEntries.reduce(
    (acc, e) =>
      acc +
      e.blocks.reduce((s, b) => {
        if (!b.html) return s;
        const text = b.html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
        return s + (text ? text.split(" ").length : 0);
      }, 0),
    0,
  );

  const prompt = prompts[Number(date.replace(/-/g, "")) % prompts.length];
  const priorYears = previousYearDates(date, 3).map((d) => entries.find((e) => e.date === d)).filter(Boolean) as Entry[];

  if (!user) return null;
  if (!valid) {
    return (
      <EmptyState
        title="That date doesn't exist here."
        action={<Link href="/app/days"><Button size="sm">Back to My Days</Button></Link>}
      >
        Perhaps it was a typo. Every real date has a page waiting.
      </EmptyState>
    );
  }

  const addEntry = async () => {
    const now = new Date().toISOString();
    const entry: Entry = {
      id: uid("entry"),
      userId: user.id,
      date,
      title: "",
      time: nowTime(),
      tags: [],
      blocks: [],
      createdAt: now,
      updatedAt: now,
    };
    await saveEntry(entry);
  };

  const deleteDay = async () => {
    await Promise.all(dayEntries.map((e) => deleteEntry(e.id)));
    notify("The day's entries have been removed.");
    setDeleteAllOpen(false);
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-6 flex items-center justify-between">
        <Link
          href="/app/days"
          className="inline-flex items-center gap-2 text-[10.5px] uppercase tracking-[0.12em] text-[var(--ink-faint)] transition-colors hover:text-[var(--ink)]"
        >
          <ArrowLeft size={13} /> My Days
        </Link>
        <div className="flex items-center gap-1">
          <Link
            href={`/app/days/${addDays(date, -1)}`}
            aria-label="Previous day"
            className="flex h-8 w-8 items-center justify-center text-[var(--ink-soft)] hover:bg-[var(--paper-2)]"
          >
            <ArrowLeft size={15} />
          </Link>
          <Link
            href={`/app/days/${isToday(date) ? date : addDays(date, 1)}`}
            aria-label="Next day"
            className="flex h-8 w-8 items-center justify-center text-[var(--ink-soft)] hover:bg-[var(--paper-2)]"
          >
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>

      <header className="border-b border-[var(--line)] pb-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="u-label mb-3">
              {isToday(date) ? "Today" : isFuture(date) ? "Yet to come" : formatMonthYear(date)}
            </p>
            <h1 className="font-display text-[3rem] leading-[0.98] sm:text-[4.2rem]">
              {parseISO(date).getDate()} <span className="italic text-[var(--olive)]">
                {parseISO(date).toLocaleDateString("en-GB", { month: "long" })}
              </span>
            </h1>
            <p className="mt-2 font-serif text-[13px] italic text-[var(--ink-soft)]">
              {weekdayLong(date)}, {parseISO(date).getFullYear()}
              {isFuture(date) && " — a page waiting for what hasn't happened yet"}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link href={`/app/day/${date}`}>
              <Button variant="outline" size="sm">
                <Sparkles size={13} strokeWidth={1.5} /> The Day I Lived
              </Button>
            </Link>
            <Button size="sm" onClick={addEntry}>
              <Plus size={13} /> New entry
            </Button>
          </div>
        </div>
        {dayEntries.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-[10px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
            <span>{dayEntries.length} {dayEntries.length === 1 ? "moment" : "moments"}</span>
            <span>{wordCount.toLocaleString("en-GB")} words</span>
            <span>{dayMedia.length} {dayMedia.length === 1 ? "memory" : "memories"}</span>
            <span className="text-[var(--olive)]">Autosaves as you write</span>
            <button onClick={() => setDeleteAllOpen(true)} className="ml-auto hover:text-[var(--rose)]">
              Clear this day
            </button>
          </div>
        )}
      </header>

      <div className="mt-8 space-y-8">
        {dayEntries.length === 0 ? (
          <div className="relative overflow-hidden border border-[var(--line)] bg-[var(--paper-3)] px-6 py-14 text-center sm:px-10">
            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rotate-12 bg-[var(--paper-2)]" />
            <div className="relative">
              <BookOpen size={20} strokeWidth={1.2} className="mx-auto text-[var(--photo)]" />
              <p className="u-label mt-5">A page with nothing on it yet</p>
              <h2 className="mx-auto mt-3 max-w-lg font-display text-[2.2rem] leading-tight sm:text-[2.7rem]">
                Some days begin with a single sentence.
              </h2>
              <p className="mx-auto mt-3 max-w-sm font-serif text-[13.5px] italic leading-relaxed text-[var(--ink-soft)]">
                “{prompt}”
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-2">
                <Button onClick={addEntry}>
                  <Plus size={14} /> Begin this day
                </Button>
                <Link href="/app/memories">
                  <Button variant="outline">Add a photograph</Button>
                </Link>
              </div>
              <p className="mt-6 text-[10px] uppercase tracking-[0.14em] text-[var(--ink-faint)]">
                Nothing is required. Miss a day and the page simply waits.
              </p>
            </div>
          </div>
        ) : (
          dayEntries.map((entry) => (
            <EntryEditor
              key={entry.id}
              entry={entry}
              onDelete={() => deleteEntry(entry.id)}
            />
          ))
        )}
      </div>

      {dayEntries.length > 0 && (
        <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-[var(--line)] pt-5 sm:flex-row">
          <button
            onClick={addEntry}
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.1em] text-[var(--ink-soft)] hover:text-[var(--ink)]"
          >
            <Plus size={13} /> Add another moment to this day
          </button>
          <p className="font-serif text-[11.5px] italic text-[var(--ink-faint)]">
            Every word is saved on this device.
          </p>
        </div>
      )}

      {priorYears.length > 0 && (
        <section className="mt-14 border-t border-[var(--line)] pt-7">
          <p className="u-label mb-4">This day in other years</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {priorYears.map((entry) => {
              const asset = media.find((m) => m.id === entry.blocks.find((b) => b.mediaId)?.mediaId);
              return (
                <Link
                  key={entry.id}
                  href={`/app/day/${entry.date}`}
                  className="group flex gap-3 border border-[var(--line)] bg-[var(--paper-3)] p-3"
                >
                  {asset && (
                    <div className="h-16 w-16 shrink-0 overflow-hidden">
                      <Photo asset={asset} className="h-full w-full object-cover" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="u-label">{relatedYearLabel(entry.date, date)}</p>
                    <h3 className="mt-0.5 truncate font-display text-[1.15rem] group-hover:text-[var(--olive)]">{entry.title || "Untitled"}</h3>
                    <p className="truncate font-serif text-[11px] italic text-[var(--ink-faint)]">{entry.date}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <ConfirmDialog
        open={deleteAllOpen}
        title="Clear this entire day?"
        description="All entries written for this date will be removed. Photographs and recordings remain in your archive. This cannot be undone."
        confirmLabel="Clear the day"
        onCancel={() => setDeleteAllOpen(false)}
        onConfirm={deleteDay}
      />
    </div>
  );
}
