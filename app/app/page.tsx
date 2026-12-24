"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Camera,
  Feather,
  Images,
  Mail,
  Mic,
  Plus,
  Sparkles,
  X,
} from "lucide-react";
import { Badge, Button, Photo } from "@/components/ui";
import { CreateModal } from "@/components/create-modal";
import { useEvermore } from "@/lib/store";
import { formatLong, formatMedium, formatShort, relativeDay, todayISO, yearOf } from "@/lib/dates";
import { stripHtml } from "@/lib/upload";
import type { Entry } from "@/lib/types";

const prompts = [
  "What did yesterdaysound like?",
  "Write about a small thing you noticed and nearly walked past.",
  "What is one thing you want to remember about this week?",
  "Describe the room you're in without naming it.",
  "Who did you think about today, and why?",
  "What has been quietly changing in your life lately?",
  "Write a sentence you'd like to find here in ten years.",
  "What did you avoid today? No judgement — just notice.",
  "A photograph you didn't take, but wish you had.",
  "What are you looking forward to, even slightly?",
  "Describe a meal you remember better than the day around it.",
  "What would you tell yourself one year ago tonight?",
];

function excerpt(entry: Entry): string {
  for (const b of entry.blocks) {
    if (b.html) {
      const text = stripHtml(b.html);
      if (text) return text;
    }
    if (b.caption) return b.caption;
    if (b.title) return b.meta?.note || b.title;
  }
  return "";
}

function entryMediaIds(entry: Entry): string[] {
  return entry.blocks.filter((b) => b.mediaId).map((b) => b.mediaId!) as string[];
}

function greeting(hour: number) {
  if (hour < 5) return "Still awake";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default function HomePage() {
  const { user, entries, media, writings, letters, collections, notify } = useEvermore();
  const [today, setToday] = useState("");
  const [hour, setHour] = useState(9);
  const [createOpen, setCreateOpen] = useState(false);
  const [sampleDismissed, setSampleDismissed] = useState(true);

  useEffect(() => {
    setToday(todayISO());
    setHour(new Date().getHours());
    setSampleDismissed(localStorage.getItem("evermore.sampleBanner") === "hidden");
  }, []);

  const hasSamples = useMemo(
    () => entries.some((e) => e.sample) || media.some((m) => m.sample),
    [entries, media],
  );

  const todaysEntries = entries.filter((e) => e.date === today);
  const recent = entries.slice(0, 4);
  const recentMedia = media.slice(0, 5);
  const recentWritings = writings.filter((w) => !w.draft).slice(0, 2);
  const totalWords = entries.reduce((acc, e) => acc + e.blocks.reduce((s, b) => s + (b.html ? stripHtml(b.html).split(/\s+/).length : 0), 0), 0);

  const onThisDay = useMemo(() => {
    if (!today) return [];
    const md = today.slice(5);
    return entries
      .filter((e) => e.date.slice(5) === md && yearOf(e.date) !== yearOf(today))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [entries, today]);

  const rediscovery = useMemo(() => {
    if (onThisDay.length > 0) return null;
    return entries.filter((e) => e.date !== today).slice(12)[0] || entries[entries.length - 2] || null;
  }, [entries, onThisDay, today]);

  const prompt = useMemo(() => {
    if (!today) return prompts[0];
    const seed = Number(today.replace(/-/g, ""));
    return prompts[seed % prompts.length];
  }, [today]);

  const links = [
    { href: `/app/days/${today || todayISO()}`, label: "Today's page", icon: BookOpen },
    { href: "/app/memories", label: "Add photographs", icon: Camera },
    { href: "/app/writings", label: "Begin writing", icon: Feather },
    { href: "/app/letters", label: "Write a letter", icon: Mail },
  ];

  return (
    <div className="animate-fade-in">
      {/* Sample banner */}
      {hasSamples && !sampleDismissed && (
        <div className="mb-7 flex items-start gap-3 border border-[var(--photo)]/60 bg-[rgba(183,164,139,0.14)] px-4 py-3">
          <Sparkles size={14} strokeWidth={1.5} className="mt-0.5 shrink-0 text-[var(--olive)]" />
          <div className="flex-1">
            <p className="text-[12px] leading-relaxed text-[var(--ink)]">
              <span className="font-medium">You&apos;re in a sample home.</span>{" "}
              <span className="text-[var(--ink-soft)]">
                Everything marked <span className="italic">Sample</span> is fictional, here to show you around. Your own entries will sit beside it — or remove it all and start clean.
              </span>
            </p>
            <div className="mt-1.5 flex gap-4 text-[10.5px] uppercase tracking-[0.1em]">
              <Link href="/app/settings" className="border-b border-[var(--line-strong)] text-[var(--ink)]">
                Remove sample content
              </Link>
              <button
                onClick={() => {
                  localStorage.setItem("evermore.sampleBanner", "hidden");
                  setSampleDismissed(true);
                }}
                className="text-[var(--ink-faint)]"
              >
                Keep for now
              </button>
            </div>
          </div>
          <button
            aria-label="Dismiss"
            onClick={() => {
              localStorage.setItem("evermore.sampleBanner", "hidden");
              setSampleDismissed(true);
            }}
            className="p-1 text-[var(--ink-faint)] hover:text-[var(--ink)]"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Greeting */}
      <header className="mb-10 flex flex-col gap-6 border-b border-[var(--line)] pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="u-label mb-3 min-h-[13px]">{today ? formatLong(today) : "\u00a0"}</p>
          <h1 className="font-display text-[2.8rem] leading-[1.02] sm:text-[3.6rem]">
            {today ? `${greeting(hour)},` : "Welcome,"}
            <br />
            <em className="italic text-[var(--olive)]">{user?.name.split(" ")[0]}.</em>
          </h1>
          <p className="mt-3 max-w-md font-serif text-[14px] italic leading-relaxed text-[var(--ink-soft)]">
            {todaysEntries.length > 0
              ? "Today already has a page. You can add to it whenever you like."
              : "There's no page for today yet. It can be one line, or nothing at all."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/app/days/${today || todayISO()}`}>
            <Button variant={todaysEntries.length ? "outline" : "primary"} size="sm">
              {todaysEntries.length ? "Open today's page" : "Begin today"} <ArrowRight size={13} />
            </Button>
          </Link>
          <Button variant="ghost" size="sm" onClick={() => setCreateOpen(true)}>
            <Plus size={13} /> Something else
          </Button>
        </div>
      </header>

      <div className="grid gap-12 xl:grid-cols-[1.55fr_1fr] xl:gap-14">
        <div className="min-w-0 space-y-12">
          {/* Quick links */}
          <section className="grid grid-cols-2 gap-px border border-[var(--line)] bg-[var(--line)] sm:grid-cols-4">
            {links.map((l) => (
              <Link
                key={l.label}
                href={l.href}
                className="group flex flex-col gap-3 bg-[var(--paper-3)] p-4 transition-colors hover:bg-[var(--paper-2)]"
              >
                <l.icon size={17} strokeWidth={1.3} className="text-[var(--olive)]" />
                <span className="text-[11.5px] leading-tight text-[var(--ink-soft)] group-hover:text-[var(--ink)]">{l.label}</span>
              </Link>
            ))}
          </section>

          {/* Today */}
          <section>
            <div className="mb-4 flex items-baseline justify-between">
              <h2 className="font-display text-[1.7rem]">Today&apos;s page</h2>
              <Link href="/app/days" className="text-[10.5px] uppercase tracking-[0.12em] text-[var(--ink-faint)] hover:text-[var(--ink)]">
                All days
              </Link>
            </div>
            {todaysEntries.length === 0 ? (
              <div className="relative overflow-hidden border border-[var(--line)] bg-[var(--paper-3)] px-6 py-8 sm:px-8">
                <div className="absolute right-0 top-0 h-24 w-24 translate-x-8 -translate-y-8 rotate-12 bg-[var(--paper-2)]" />
                <p className="u-label mb-3">A gentle prompt</p>
                <p className="max-w-md font-serif text-[1.35rem] italic leading-[1.5] text-[var(--ink)]">“{prompt}”</p>
                <div className="mt-6 flex flex-wrap gap-2">
                  <Link href={`/app/days/${today || todayISO()}`}>
                    <Button size="sm">Write a few lines</Button>
                  </Link>
                  <Button size="sm" variant="ghost" onClick={() => setCreateOpen(true)}>
                    <Mic size={13} /> Record instead
                  </Button>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
                {todaysEntries.map((entry) => {
                  const mediaIds = entryMediaIds(entry);
                  const asset = media.find((m) => m.id === mediaIds[0]);
                  return (
                    <Link key={entry.id} href={`/app/days/${entry.date}`} className="group flex gap-5 py-5">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-3">
                          <p className="text-[10px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
                            {entry.time ? entry.time : "Today"}
                          </p>
                          {entry.sample && <Badge tone="sample">Sample</Badge>}
                        </div>
                        <h3 className="mt-1 font-display text-[1.45rem] leading-tight group-hover:text-[var(--olive)]">{entry.title}</h3>
                        <p className="mt-1 line-clamp-2 font-serif text-[12.5px] leading-relaxed text-[var(--ink-soft)]">{excerpt(entry)}</p>
                      </div>
                      {asset && (
                        <div className="h-20 w-20 shrink-0 overflow-hidden border border-[var(--line)] p-1">
                          <Photo asset={asset} className="h-full w-full object-cover" />
                        </div>
                      )}
                    </Link>
                  );
                })}
              </div>
            )}
          </section>

          {/* Recent entries */}
          <section>
            <div className="mb-4 flex items-baseline justify-between">
              <h2 className="font-display text-[1.7rem]">Recently kept</h2>
              <Link href="/app/days" className="text-[10.5px] uppercase tracking-[0.12em] text-[var(--ink-faint)] hover:text-[var(--ink)]">
                All entries
              </Link>
            </div>
            {recent.length === 0 ? (
              <div className="border border-dashed border-[var(--line-strong)] px-6 py-10 text-center">
                <p className="font-display text-2xl">The first page is still blank.</p>
                <p className="mx-auto mt-2 max-w-xs font-serif text-[13px] italic text-[var(--ink-soft)]">
                  That is not a problem. It is an invitation.
                </p>
                <Link href={`/app/days/${today || todayISO()}`} className="mt-5 inline-block">
                  <Button size="sm">Open today</Button>
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
                {recent.map((entry) => {
                  const asset = media.find((m) => m.id === entryMediaIds(entry)[0]);
                  return (
                    <Link key={entry.id} href={`/app/days/${entry.date}`} className="group flex gap-4 py-4">
                      <div className="w-14 shrink-0 pt-1">
                        <p className="font-display text-[1.35rem] leading-none">{entry.date.slice(8)}</p>
                        <p className="mt-0.5 text-[9px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">
                          {new Date(entry.date + "T12:00:00").toLocaleDateString("en-GB", { month: "short" })} · {yearOf(entry.date)}
                        </p>
                      </div>
                      <div className="min-w-0 flex-1 border-l border-[var(--line)] pl-4">
                        <div className="flex items-center gap-2">
                          <h3 className="truncate font-serif text-[14px] text-[var(--ink)] group-hover:underline group-hover:decoration-[var(--rose)] group-hover:underline-offset-4">
                            {entry.title}
                          </h3>
                          {entry.sample && <span className="shrink-0 text-[9px] uppercase tracking-[0.1em] text-[var(--photo)]">Sample</span>}
                        </div>
                        <p className="mt-0.5 line-clamp-1 text-[11.5px] text-[var(--ink-faint)]">{excerpt(entry)}</p>
                        <p className="mt-1 text-[10px] uppercase tracking-[0.08em] text-[var(--ink-faint)]">
                          {relativeDay(entry.date)} · {entry.blocks.length} {entry.blocks.length === 1 ? "moment" : "moments"}
                        </p>
                      </div>
                      {asset && (
                        <div className="h-12 w-12 shrink-0 self-center overflow-hidden border border-[var(--line)] p-0.5">
                          <Photo asset={asset} className="h-full w-full object-cover" />
                        </div>
                      )}
                    </Link>
                  );
                })}
              </div>
            )}
          </section>

          {/* On this day */}
          <section>
            <div className="mb-4 flex items-baseline justify-between">
              <h2 className="font-display text-[1.7rem]">On this day</h2>
              <span className="text-[10.5px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">Previous years</span>
            </div>
            {onThisDay.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {onThisDay.slice(0, 2).map((entry) => {
                  const asset = media.find((m) => m.id === entryMediaIds(entry)[0]);
                  return (
                    <Link
                      key={entry.id}
                      href={`/app/day/${entry.date}`}
                      className="group relative overflow-hidden border border-[var(--line)] bg-[var(--paper-3)]"
                    >
                      {asset && (
                        <div className="relative aspect-[16/9] overflow-hidden">
                          <Photo asset={asset} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                        </div>
                      )}
                      <div className="p-4">
                        <p className="u-label">{formatMedium(entry.date)}</p>
                        <h3 className="mt-1 font-display text-[1.35rem] leading-tight group-hover:text-[var(--olive)]">{entry.title}</h3>
                        <p className="mt-1 line-clamp-2 font-serif text-[12px] italic text-[var(--ink-soft)]">{excerpt(entry)}</p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : rediscovery ? (
              <Link
                href={`/app/day/${rediscovery.date}`}
                className="group flex flex-col gap-5 border border-[var(--line)] bg-[var(--paper-2)] p-5 sm:flex-row sm:items-center sm:p-6"
              >
                {media.find((m) => m.id === entryMediaIds(rediscovery)[0]) && (
                  <div className="h-28 w-full shrink-0 overflow-hidden border border-[var(--line)] p-1 sm:w-36">
                    <Photo asset={media.find((m) => m.id === entryMediaIds(rediscovery)[0])} className="h-full w-full object-cover" />
                  </div>
                )}
                <div>
                  <p className="u-label">A page from your archive · {formatMedium(rediscovery.date)}</p>
                  <h3 className="mt-2 font-display text-[1.5rem] leading-tight group-hover:text-[var(--olive)]">{rediscovery.title}</h3>
                  <p className="mt-1 line-clamp-2 font-serif text-[12.5px] italic text-[var(--ink-soft)]">{excerpt(rediscovery)}</p>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.1em] text-[var(--ink-faint)] group-hover:text-[var(--ink)]">
                    Relive the day <ArrowRight size={12} />
                  </span>
                </div>
              </Link>
            ) : (
              <p className="border border-dashed border-[var(--line)] px-5 py-8 text-center font-serif text-[13px] italic text-[var(--ink-faint)]">
                Old days will surface here as your archive grows.
              </p>
            )}
          </section>
        </div>

        {/* Sidebar column */}
        <aside className="space-y-10">
          {/* Prompt */}
          <section className="border-t border-[var(--line)] pt-5">
            <p className="u-label">If you feel like it</p>
            <p className="mt-3 font-serif text-[14.5px] italic leading-[1.75] text-[var(--ink-soft)]">“{prompt}”</p>
            <Link
              href={`/app/days/${today || todayISO()}`}
              className="mt-3 inline-flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.1em] text-[var(--ink)] hover:text-[var(--olive)]"
            >
              Answer on today&apos;s page <ArrowRight size={11} />
            </Link>
          </section>

          {/* Recently added media */}
          <section className="border-t border-[var(--line)] pt-5">
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-[1.4rem]">New in the archive</h2>
              <Link href="/app/memories" className="text-[10px] uppercase tracking-[0.1em] text-[var(--ink-faint)] hover:text-[var(--ink)]">All</Link>
            </div>
            {recentMedia.length > 0 ? (
              <div className="mt-4 grid grid-cols-3 gap-1.5">
                {recentMedia.map((m, i) => (
                  <Link
                    key={m.id}
                    href="/app/memories"
                    className={`group relative overflow-hidden border border-[var(--line)] bg-[var(--paper-2)] ${
                      i === 0 ? "col-span-2 row-span-2 aspect-square" : "aspect-square"
                    }`}
                  >
                    {m.kind === "photo" ? (
                      <Photo asset={m} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[var(--ink-faint)]">
                        {m.kind === "audio" ? <Mic size={18} /> : <Camera size={18} />}
                      </div>
                    )}
                  </Link>
                ))}
              </div>
            ) : (
              <Link href="/app/memories" className="mt-4 flex items-center gap-3 border border-dashed border-[var(--line)] px-4 py-5 text-[12px] text-[var(--ink-soft)]">
                <Images size={16} strokeWidth={1.3} className="text-[var(--olive)]" /> Add your first photograph
              </Link>
            )}
          </section>

          {/* Writings */}
          <section className="border-t border-[var(--line)] pt-5">
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-[1.4rem]">From the library</h2>
              <Link href="/app/writings" className="text-[10px] uppercase tracking-[0.1em] text-[var(--ink-faint)] hover:text-[var(--ink)]">All</Link>
            </div>
            {recentWritings.length > 0 ? (
              <div className="mt-3 divide-y divide-[var(--line)]">
                {recentWritings.map((w) => (
                  <Link key={w.id} href={`/app/writings/${w.id}`} className="group block py-3">
                    <p className="text-[9.5px] uppercase tracking-[0.12em] text-[var(--olive)]">{w.kind}</p>
                    <h3 className="mt-0.5 font-display text-[1.15rem] leading-tight group-hover:underline group-hover:decoration-[var(--rose)] group-hover:underline-offset-4">
                      {w.title}
                    </h3>
                    <p className="mt-0.5 line-clamp-1 font-serif text-[11.5px] italic text-[var(--ink-faint)]">{w.excerpt}</p>
                  </Link>
                ))}
              </div>
            ) : (
              <Link href="/app/writings" className="mt-3 block border border-dashed border-[var(--line)] px-4 py-5 text-[12px] text-[var(--ink-soft)]">
                A blank page is waiting in the library.
              </Link>
            )}
            <button
              onClick={() => setCreateOpen(true)}
              className="mt-2 inline-flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.1em] text-[var(--ink)] hover:text-[var(--olive)]"
            >
              <Feather size={11} /> Begin something new
            </button>
          </section>

          {/* Small numbers */}
          <section className="border-t border-[var(--line)] pt-5">
            <p className="u-label mb-3">This home holds</p>
            <dl className="grid grid-cols-2 gap-y-3 text-[12px]">
              <dt className="text-[var(--ink-faint)]">Days kept</dt>
              <dd className="text-right font-display text-[1.1rem] leading-none">{entries.length}</dd>
              <dt className="text-[var(--ink-faint)]">Memories</dt>
              <dd className="text-right font-display text-[1.1rem] leading-none">{media.length}</dd>
              <dt className="text-[var(--ink-faint)]">Words written</dt>
              <dd className="text-right font-display text-[1.1rem] leading-none">{totalWords.toLocaleString("en-GB")}</dd>
              <dt className="text-[var(--ink-faint)]">Letters sealed</dt>
              <dd className="text-right font-display text-[1.1rem] leading-none">{letters.length}</dd>
            </dl>
            {collections.length > 0 && (
              <p className="mt-4 text-[10.5px] text-[var(--ink-faint)]">
                Gathered into {collections.length} {collections.length === 1 ? "collection" : "collections"}.
              </p>
            )}
          </section>
        </aside>
      </div>

      <CreateModal open={createOpen} onClose={() => setCreateOpen(false)} />
    </div>
  );
}
