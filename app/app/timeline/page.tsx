"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, Camera, Flag, Search } from "lucide-react";
import { Badge, EmptyState, PageHeader, Photo, inputClass } from "@/components/ui";
import { useEvermore } from "@/lib/store";
import { formatMonth, formatShort, yearOf } from "@/lib/dates";
import { stripHtml } from "@/lib/upload";
import type { Entry, MediaAsset } from "@/lib/types";

type Filter = "all" | "entries" | "milestones" | "photographs";

interface TimelineItem {
  kind: "entry" | "media";
  date: string;
  entry?: Entry;
  media?: MediaAsset;
}

export default function TimelinePage() {
  const { entries, media } = useEvermore();
  const [filter, setFilter] = useState<Filter>("all");
  const [year, setYear] = useState<string>("all");
  const [query, setQuery] = useState("");

  const usedMedia = useMemo(() => {
    const set = new Set<string>();
    entries.forEach((e) => e.blocks.forEach((b) => b.mediaId && set.add(b.mediaId)));
    return set;
  }, [entries]);

  const years = useMemo(() => {
    const set = new Set<string>();
    entries.forEach((e) => set.add(yearOf(e.date)));
    media.forEach((m) => set.add(yearOf(m.date)));
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [entries, media]);

  const grouped = useMemo(() => {
    const items: TimelineItem[] = [];
    if (filter !== "photographs") {
      entries.forEach((e) => {
        if (filter === "milestones" && !e.blocks.some((b) => b.type === "event")) return;
        if (query && !`${e.title} ${e.tags.join(" ")} ${e.blocks.map((b) => (b.html ? stripHtml(b.html) : b.caption || b.title || "")).join(" ")}`.toLowerCase().includes(query.toLowerCase())) return;
        items.push({ kind: "entry", date: e.date, entry: e });
      });
    }
    if (filter === "all" || filter === "photographs") {
      media
        .filter((m) => !usedMedia.has(m.id))
        .forEach((m) => {
          if (query && !`${m.name} ${m.caption} ${m.tags.join(" ")}`.toLowerCase().includes(query.toLowerCase())) return;
          items.push({ kind: "media", date: m.date, media: m });
        });
    }
    const filtered = year === "all" ? items : items.filter((i) => yearOf(i.date) === year);
    filtered.sort((a, b) => b.date.localeCompare(a.date));

    const byYear = new Map<string, Map<string, TimelineItem[]>>();
    filtered.forEach((item) => {
      const y = yearOf(item.date);
      const m = item.date.slice(0, 7);
      if (!byYear.has(y)) byYear.set(y, new Map());
      const months = byYear.get(y)!;
      if (!months.has(m)) months.set(m, []);
      months.get(m)!.push(item);
    });
    return Array.from(byYear.entries());
  }, [entries, media, filter, year, query, usedMedia]);

  const totalItems = grouped.reduce((acc, [, months]) => acc + Array.from(months.values()).reduce((s, arr) => s + arr.length, 0), 0);
  const earliest = years[years.length - 1];
  const milestones = entries.filter((e) => e.blocks.some((b) => b.type === "event")).length;

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="A life, in order"
        title={<>Life <em className="italic text-[var(--olive)]">Timeline</em></>}
        description="Days become months, months become years. A quiet history of everything you've chosen to keep."
        action={
          <div className="text-right">
            <p className="font-display text-[2rem] leading-none">{years.length > 0 ? `${years.length}` : "0"}</p>
            <p className="u-label mt-1">Years documented</p>
          </div>
        }
      />

      <div className="mb-8 flex flex-col gap-3 border-b border-[var(--line)] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {([
            ["all", "Everything"],
            ["entries", "Entries"],
            ["milestones", "Milestones"],
            ["photographs", "Photographs"],
          ] as const).map(([k, label]) => (
            <button
              key={k}
              onClick={() => setFilter(k)}
              className={`border px-3 py-1.5 text-[10.5px] uppercase tracking-[0.08em] transition-colors ${
                filter === k ? "border-[var(--ink-soft)] bg-[var(--ink)] text-[var(--paper)]" : "border-[var(--line)] text-[var(--ink-soft)] hover:border-[var(--line-strong)] hover:text-[var(--ink)]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-56">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-faint)]" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search the years…" className={`${inputClass} py-2 pl-9`} />
        </div>
      </div>

      {years.length > 1 && (
        <div className="mb-10 flex flex-wrap gap-2">
          <button
            onClick={() => setYear("all")}
            className={`font-display text-[1.15rem] ${year === "all" ? "text-[var(--ink)] underline decoration-[var(--rose)] underline-offset-4" : "text-[var(--ink-faint)] hover:text-[var(--ink)]"}`}
          >
            All years
          </button>
          {years.map((y) => (
            <button
              key={y}
              onClick={() => setYear(y)}
              className={`ml-2 font-display text-[1.15rem] ${year === y ? "text-[var(--ink)] underline decoration-[var(--rose)] underline-offset-4" : "text-[var(--ink-faint)] hover:text-[var(--ink)]"}`}
            >
              {y}
            </button>
          ))}
        </div>
      )}

      {totalItems === 0 ? (
        <EmptyState
          eyebrow="The archive is young"
          title="Your timeline begins with one day."
          action={<Link href="/app/days"><span className="inline-flex border border-[var(--line-strong)] px-5 py-3 text-[12px]">Open today&apos;s page</span></Link>}
        >
          Entries, milestones and photographs will arrange themselves here as you keep them.
        </EmptyState>
      ) : (
        <>
          <div className="mb-10 grid grid-cols-2 gap-px border border-[var(--line)] bg-[var(--line)] sm:grid-cols-4">
            {[
              ["Entries kept", String(entries.length)],
              ["Milestones", String(milestones)],
              ["Photographs", String(media.length)],
              ["Since", earliest || "—"],
            ].map(([label, value]) => (
              <div key={label} className="bg-[var(--paper-3)] px-4 py-4">
                <p className="u-label">{label}</p>
                <p className="mt-1 font-display text-[1.7rem] leading-none">{value}</p>
              </div>
            ))}
          </div>

          <div className="space-y-14">
            {grouped.map(([y, months]) => (
              <section key={y}>
                <div className="flex items-baseline gap-4 border-b border-[var(--line-strong)] pb-3">
                  <h2 className="font-display text-[3.4rem] leading-none sm:text-[4.4rem]">{y}</h2>
                  <p className="text-[10px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
                    {Array.from(months.values()).reduce((s, arr) => s + arr.length, 0)} moments
                  </p>
                </div>
                <div className="relative mt-6 pl-6 sm:pl-10">
                  <div className="absolute bottom-2 left-[5px] top-2 w-px bg-[var(--line-strong)] sm:left-[7px]" />
                  {Array.from(months.entries()).map(([m, items]) => (
                    <div key={m} className="relative mb-10">
                      <div className="absolute -left-6 top-1.5 h-[11px] w-[11px] rounded-full border border-[var(--line-strong)] bg-[var(--paper)] p-[2px] sm:-left-10">
                        <div className="h-full w-full rounded-full bg-[var(--olive)]" />
                      </div>
                      <h3 className="u-label mb-4">{formatMonth(`${m}-01`)}</h3>
                      <div className="space-y-4">
                        {items.map((item) =>
                          item.kind === "entry" ? (
                            <Link
                              key={item.entry!.id}
                              href={`/app/day/${item.date}`}
                              className="group grid gap-4 border border-[var(--line)] bg-[var(--paper-3)] p-4 transition-colors hover:border-[var(--line-strong)] sm:grid-cols-[1fr_auto] sm:p-5"
                            >
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <p className="text-[9.5px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">{formatShort(item.date)}</p>
                                  {item.entry!.blocks.some((b) => b.type === "event") && (
                                    <Badge tone="olive"><Flag size={8} /> Milestone</Badge>
                                  )}
                                  {item.entry!.sample && <Badge tone="sample">Sample</Badge>}
                                </div>
                                <h4 className="mt-1 font-display text-[1.4rem] leading-tight group-hover:text-[var(--olive)]">{item.entry!.title || "Untitled moment"}</h4>
                                <p className="mt-1 line-clamp-2 max-w-xl font-serif text-[12px] leading-relaxed text-[var(--ink-soft)]">
                                  {item.entry!.blocks.map((b) => (b.html ? stripHtml(b.html) : b.caption || b.meta?.note || "")).find(Boolean) || "A day kept without words."}
                                </p>
                                {item.entry!.tags.length > 0 && (
                                  <p className="mt-2 text-[9px] uppercase tracking-[0.08em] text-[var(--ink-faint)]">{item.entry!.tags.join(" · ")}</p>
                                )}
                              </div>
                              <div className="flex items-center gap-2">
                                {item.entry!.blocks
                                  .filter((b) => b.mediaId)
                                  .slice(0, 2)
                                  .map((b) => {
                                    const asset = media.find((mm) => mm.id === b.mediaId);
                                    return asset ? (
                                      <div key={b.id} className="h-16 w-16 overflow-hidden border border-[var(--line)] p-0.5">
                                        <Photo asset={asset} className="h-full w-full object-cover" />
                                      </div>
                                    ) : null;
                                  })}
                                {!item.entry!.blocks.some((b) => b.mediaId) && (
                                  <ArrowUpRight size={15} className="text-[var(--ink-faint)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--ink)]" />
                                )}
                              </div>
                            </Link>
                          ) : (
                            <Link
                              key={item.media!.id}
                              href={`/app/day/${item.date}`}
                              className="group flex items-center gap-4 border border-[var(--line)] bg-[var(--paper-2)]/50 p-3 transition-colors hover:border-[var(--line-strong)]"
                            >
                              <div className="h-16 w-20 shrink-0 overflow-hidden">
                                {item.media!.kind === "photo" ? (
                                  <Photo asset={item.media} className="h-full w-full object-cover" />
                                ) : (
                                  <div className="flex h-full w-full items-center justify-center bg-[var(--paper-3)] text-[var(--ink-faint)]"><Camera size={15} /></div>
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="text-[9.5px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">{formatShort(item.date)} · photograph</p>
                                <p className="truncate font-serif text-[13px] italic text-[var(--ink-soft)]">{item.media!.caption || item.media!.name}</p>
                              </div>
                              <ArrowUpRight size={14} className="ml-auto shrink-0 text-[var(--ink-faint)]" />
                            </Link>
                          ),
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
