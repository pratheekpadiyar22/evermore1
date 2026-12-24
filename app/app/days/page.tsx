"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, CalendarDays, ChevronLeft, ChevronRight, Plus, Search } from "lucide-react";
import { Badge, Button, EmptyState, PageHeader, Photo, inputClass } from "@/components/ui";
import { useEvermore } from "@/lib/store";
import {
  MONTHS,
  WEEKDAYS,
  calendarMatrix,
  formatMonthYear,
  pad,
  relativeDay,
  todayISO,
} from "@/lib/dates";
import { stripHtml } from "@/lib/upload";
import type { Entry } from "@/lib/types";

function entryText(entry: Entry): string {
  return [
    entry.title,
    entry.tags.join(" "),
    ...entry.blocks.map((b) => (b.html ? stripHtml(b.html) : "") + " " + (b.caption || "") + " " + (b.title || "") + " " + Object.values(b.meta || {}).join(" ")),
  ]
    .join(" ")
    .toLowerCase();
}

export default function DaysPage() {
  const { entries, media } = useEvermore();
  const today = todayISO();
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return { year: d.getFullYear(), month: d.getMonth() };
  });
  const [query, setQuery] = useState("");

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    entries.forEach((e) => map.set(e.date, (map.get(e.date) || 0) + 1));
    return map;
  }, [entries]);

  const cells = useMemo(() => calendarMatrix(cursor.year, cursor.month), [cursor]);
  const monthKey = `${cursor.year}-${pad(cursor.month + 1)}`;
  const monthEntries = useMemo(
    () => entries.filter((e) => e.date.startsWith(monthKey)).sort((a, b) => b.date.localeCompare(a.date)),
    [entries, monthKey],
  );

  const filtered = useMemo(() => {
    if (!query.trim()) return null;
    const q = query.toLowerCase();
    return entries.filter((e) => entryText(e).includes(q));
  }, [entries, query]);

  const shift = (delta: number) => {
    setCursor((c) => {
      const d = new Date(c.year, c.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });
  };

  const grouped = useMemo(() => {
    const map = new Map<string, Entry[]>();
    (filtered || monthEntries).forEach((e) => {
      const list = map.get(e.date) || [];
      list.push(e);
      map.set(e.date, list);
    });
    return Array.from(map.entries()).sort((a, b) => (a[0] < b[0] ? 1 : -1));
  }, [filtered, monthEntries]);

  const listCount = (filtered || monthEntries).length;

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="Every date has its own page"
        title={<>My <em className="italic text-[var(--olive)]">Days</em></>}
        description="Some entries are chapters. Some are a single line. Neither is more of a life than the other."
        action={
          <Link href={`/app/days/${today}`}>
            <Button size="sm">
              <Plus size={13} /> Open today
            </Button>
          </Link>
        }
      />

      <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">
        {/* Calendar */}
        <section>
          <div className="border border-[var(--line)] bg-[var(--paper-3)] p-4 sm:p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="u-label">Calendar</p>
                <h2 className="mt-1 font-display text-[1.7rem] leading-none">{formatMonthYear(`${monthKey}-01`)}</h2>
              </div>
              <div className="flex items-center gap-0.5">
                <button onClick={() => shift(-1)} aria-label="Previous month" className="flex h-8 w-8 items-center justify-center text-[var(--ink-soft)] hover:bg-[var(--paper-2)]">
                  <ChevronLeft size={15} />
                </button>
                <button onClick={() => shift(1)} aria-label="Next month" className="flex h-8 w-8 items-center justify-center text-[var(--ink-soft)] hover:bg-[var(--paper-2)]">
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 border-b border-[var(--line)] pb-2">
              {WEEKDAYS.map((d) => (
                <div key={d} className="text-center text-[9px] uppercase tracking-[0.08em] text-[var(--ink-faint)]">{d[0]}</div>
              ))}
            </div>
            <div className="mt-1 grid grid-cols-7 gap-y-1">
              {cells.map((cell) => {
                const count = counts.get(cell.iso) || 0;
                const isToday = cell.iso === today;
                return (
                  <Link
                    key={cell.iso}
                    href={`/app/days/${cell.iso}`}
                    className={`relative flex aspect-square flex-col items-center justify-center text-[12px] transition-colors ${
                      cell.inMonth ? "text-[var(--ink)]" : "text-[var(--ink-faint)]/40"
                    } ${isToday ? "bg-[var(--walnut)] text-[var(--paper)]" : count > 0 ? "hover:bg-[var(--paper-2)]" : "hover:bg-[var(--paper-2)]/60"}`}
                  >
                    <span className={isToday ? "font-medium" : ""}>{cell.day}</span>
                    {count > 0 && (
                      <span className={`absolute bottom-[5px] flex gap-[2px] ${isToday ? "opacity-80" : ""}`}>
                        {Array.from({ length: Math.min(count, 3) }).map((_, i) => (
                          <span key={i} className={`h-[3px] w-[3px] rounded-full ${isToday ? "bg-[var(--paper)]" : "bg-[var(--rose)]"}`} />
                        ))}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-[var(--line)] pt-3">
              <p className="text-[10px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">
                {entries.length} {entries.length === 1 ? "day" : "days"} kept
              </p>
              <Link
                href={`/app/days/${today}`}
                className="text-[10px] uppercase tracking-[0.1em] text-[var(--olive)] hover:text-[var(--ink)]"
                onClick={() => setCursor({ year: Number(today.slice(0, 4)), month: Number(today.slice(5, 7)) - 1 })}
              >
                Return to today
              </Link>
            </div>
          </div>

          <div className="mt-5 border border-[var(--line)] bg-[var(--paper-2)]/60 p-5">
            <p className="u-label mb-2">A note on keeping</p>
            <p className="font-serif text-[12.5px] italic leading-relaxed text-[var(--ink-soft)]">
              There is no streak here, nothing to break. Open a page when you have something, or when you
              don&apos;t. The archive will hold either.
            </p>
          </div>
        </section>

        {/* Entries */}
        <section>
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-faint)]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search your days…"
                className={`${inputClass} pl-9`}
                aria-label="Search entries"
              />
            </div>
            <p className="shrink-0 text-[10px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">
              {listCount} {listCount === 1 ? "entry" : "entries"}
            </p>
          </div>

          {grouped.length === 0 ? (
            <EmptyState
              icon={<CalendarDays size={22} strokeWidth={1.2} />}
              eyebrow={query ? "Nothing found" : formatMonthYear(`${monthKey}-01`)}
              title={query ? "No days answer to that." : "A quiet month."}
              action={
                query ? (
                  <Button variant="outline" size="sm" onClick={() => setQuery("")}>Clear search</Button>
                ) : (
                  <Link href={`/app/days/${today}`}><Button size="sm">Write today instead</Button></Link>
                )
              }
            >
              {query
                ? "Try a word, a name, a place, or a feeling. Search looks through every word you've kept."
                : "No entries this month. That's allowed. The pages are still here."}
            </EmptyState>
          ) : (
            <div className="space-y-1">
              {grouped.map(([date, dayEntries]) => {
                const firstAsset = dayEntries
                  .flatMap((e) => e.blocks)
                  .map((b) => media.find((m) => m.id === b.mediaId))
                  .find(Boolean);
                return (
                  <div key={date} className="group/day border-b border-[var(--line)] py-4 first:pt-0">
                    <div className="flex gap-4">
                      <Link href={`/app/days/${date}`} className="w-14 shrink-0">
                        <p className="font-display text-[1.6rem] leading-none">{date.slice(8)}</p>
                        <p className="mt-0.5 text-[9px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">
                          {MONTHS[Number(date.slice(5, 7)) - 1].slice(0, 3)} {date.slice(0, 4)}
                        </p>
                        <p className="mt-1 text-[9px] text-[var(--ink-faint)]">{relativeDay(date)}</p>
                      </Link>
                      <div className="min-w-0 flex-1">
                        {dayEntries.map((entry) => {
                          const asset = media.find((m) => m.id === entry.blocks.find((b) => b.mediaId)?.mediaId);
                          const text = entry.blocks.map((b) => b.html ? stripHtml(b.html) : (b.caption || b.meta?.note || "")).find(Boolean);
                          return (
                            <Link key={entry.id} href={`/app/days/${date}`} className="group flex items-start gap-3 py-1">
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h3 className="font-serif text-[14.5px] text-[var(--ink)] group-hover:underline group-hover:decoration-[var(--rose)] group-hover:underline-offset-4">
                                    {entry.title || "Untitled moment"}
                                  </h3>
                                  {entry.sample && <Badge tone="sample">Sample</Badge>}
                                  {entry.blocks.some((b) => b.type === "event") && <Badge tone="olive">Milestone</Badge>}
                                </div>
                                {text && <p className="mt-0.5 line-clamp-2 font-serif text-[12px] leading-relaxed text-[var(--ink-soft)]">{text}</p>}
                                {entry.tags.length > 0 && (
                                  <p className="mt-1.5 text-[9px] uppercase tracking-[0.08em] text-[var(--ink-faint)]">
                                    {entry.tags.join(" · ")}
                                  </p>
                                )}
                              </div>
                              {asset && (
                                <div className="h-14 w-14 shrink-0 overflow-hidden border border-[var(--line)] p-0.5">
                                  <Photo asset={asset} className="h-full w-full object-cover" />
                                </div>
                              )}
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="mt-8 flex justify-center">
            <Link href={`/app/days/${today}`} className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.1em] text-[var(--ink-soft)] hover:text-[var(--ink)]">
              Begin a new page <ArrowRight size={12} />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
