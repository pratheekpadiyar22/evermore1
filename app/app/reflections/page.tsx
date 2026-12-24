"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CalendarRange,
  Check,
  Copy,
  Feather,
  Lock,
  Moon,
  Search,
  Sparkles,
  Trash2,
  Unlock,
} from "lucide-react";
import {
  Badge,
  Button,
  ConfirmDialog,
  IconButton,
  Modal,
  PageHeader,
  Photo,
  inputClass,
} from "@/components/ui";
import { useEvermore, uid } from "@/lib/store";
import {
  formatMedium,
  formatMonthYear,
  monthKeyLabel,
  todayISO,
} from "@/lib/dates";
import {
  generateChapters,
  generateMonthly,
  generatePersonal,
  generateThemes,
  generateYearly,
  monthOptions,
  onThisDay,
  searchArchive,
  topThemes,
  yearOptions,
  type ReflectionDraft,
} from "@/lib/reflect";
import type { Entry, Reflection } from "@/lib/types";

const examples = ["rain", "Nonna", "the lake", "2025", "last summer", "moving day"];

export default function ReflectionsPage() {
  const { user, entries, media, reflections, saveReflection, deleteReflection, updateSettings, notify } = useEvermore();
  const months = useMemo(() => monthOptions(entries), [entries]);
  const years = useMemo(() => yearOptions(entries), [entries]);
  const [month, setMonth] = useState(months[0] || todayISO().slice(0, 7));
  const [year, setYear] = useState(years[0] || todayISO().slice(0, 4));
  const [result, setResult] = useState<ReflectionDraft | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [aiAvailable, setAiAvailable] = useState(false);
  const [aiUsed, setAiUsed] = useState(false);
  const [today, setToday] = useState("");
  const [query, setQuery] = useState("");
  const [searchRan, setSearchRan] = useState(false);
  const [searchResults, setSearchResults] = useState<ReturnType<typeof searchArchive>>([]);
  const [reading, setReading] = useState<Reflection | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Reflection | null>(null);
  const [copied, setCopied] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setToday(todayISO());
    fetch("/api/reflect/status")
      .then((r) => r.json())
      .then((d) => setAiAvailable(Boolean(d.available)))
      .catch(() => setAiAvailable(false));
    if (window.location.search.includes("search=1")) {
      window.setTimeout(() => searchRef.current?.focus(), 300);
    }
  }, []);

  useEffect(() => {
    if (months.length && !months.includes(month)) setMonth(months[0]);
  }, [months, month]);
  useEffect(() => {
    if (years.length && !years.includes(year)) setYear(years[0]);
  }, [years, year]);

  const thisDay = useMemo(() => (today ? onThisDay(entries, today) : []), [entries, today]);
  const chapters = useMemo(() => generateChapters(entries), [entries]);
  const aiEnabled = user?.settings.aiEnabled ?? false;

  const materialFor = (sourceEntries: Entry[]) =>
    sourceEntries
      .slice(0, 14)
      .map((e) => {
        const text = e.blocks
          .map((b) => {
            if (b.html) return b.html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
            if (b.caption) return b.caption;
            if (b.title) return b.title;
            if (b.meta?.note) return b.meta.note;
            return "";
          })
          .filter(Boolean)
          .join(" / ");
        return `[${e.date}] ${e.title || "Untitled"}\n${text.slice(0, 1600)}`;
      })
      .join("\n\n");

  const run = async (draft: ReflectionDraft | null, instruction: string, sourceEntries: Entry[]) => {
    if (!draft) {
      notify("There isn't enough kept in this period to reflect on yet.", "rose");
      return;
    }
    if (!aiEnabled) {
      notify("Reflections are turned off. Allow access first.", "rose");
      return;
    }
    setBusy(draft.kind);
    setResult(draft);
    setAiUsed(false);
    try {
      if (aiAvailable) {
        const res = await fetch("/api/reflect", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ instruction, material: materialFor(sourceEntries) }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.text) {
            setResult({ ...draft, body: data.text });
            setAiUsed(true);
          }
        }
      }
    } catch {
      // Local reflection remains in place.
    } finally {
      setBusy(null);
      window.setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    }
  };

  const monthly = () =>
    run(
      generateMonthly(entries, month),
      `Write a monthly reflection for ${monthKeyLabel(month)}. Summarise what is actually recorded, quote at most two lines, and note recurring words without interpreting the author's feelings.`,
      entries.filter((e) => e.date.startsWith(month)),
    );

  const yearly = (targetYear = year) =>
    run(
      generateYearly(entries, targetYear),
      `Write a yearly reflection for ${targetYear}. Describe what the entries actually contain: months kept, milestones marked, recurring words and one quoted line. Do not diagnose or judge.`,
      entries.filter((e) => e.date.startsWith(targetYear)),
    );

  const themes = () =>
    run(
      generateThemes(entries),
      "Describe the recurring words and motifs in this material. Quote one short line for each theme. Make clear this is a pattern in language, not a fact about the person.",
      entries,
    );

  const personal = () =>
    run(
      generatePersonal(entries),
      "Write a gentle personal reflection grounded only in these recent entries. Note recurring words and quote one or two lines. End with an open question, not a conclusion.",
      [...entries].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 9),
    );

  const doSearch = (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    const results = searchArchive(entries, trimmed);
    setSearchResults(results);
    setSearchRan(true);
    setQuery(trimmed);
  };

  const save = async () => {
    if (!result || !user) return;
    const reflection: Reflection = {
      id: uid("reflection"),
      userId: user.id,
      kind: result.kind,
      title: result.title,
      body: result.body,
      sources: result.sources,
      query: result.query,
      createdAt: new Date().toISOString(),
    };
    await saveReflection(reflection);
    notify("Reflection saved.");
  };

  const copy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(`${result.title}\n\n${result.body}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      notify("Copying isn't available in this browser.", "rose");
    }
  };

  const mediaInMonth = media.filter((m) => m.date.startsWith(month)).length;

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="A quiet companion"
        title={<>Reflections</>}
        description="Look back across your months and years. Everything here is drawn only from what you have saved, with its sources laid open beneath."
        action={
          <span className="inline-flex items-center gap-2 border border-[var(--line)] px-3 py-2 text-[9.5px] uppercase tracking-[0.12em] text-[var(--ink-soft)]">
            <Sparkles size={11} className="text-[var(--olive)]" />
            {aiAvailable ? "AI-assisted · OpenAI" : "On-device reflection engine"}
          </span>
        }
      />

      {/* AI permission */}
      <div className="mb-9 flex flex-col gap-4 border border-[var(--line)] bg-[var(--paper-3)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${aiEnabled ? "border-[var(--olive)] text-[var(--olive)]" : "border-[var(--line-strong)] text-[var(--ink-faint)]"}`}>
            {aiEnabled ? <Unlock size={14} /> : <Lock size={14} />}
          </div>
          <div>
            <p className="text-[12.5px] text-[var(--ink)]">Reflection access is {aiEnabled ? "allowed" : "closed"}</p>
            <p className="mt-0.5 max-w-lg text-[11px] leading-relaxed text-[var(--ink-faint)]">
              {aiEnabled
                ? "Reflections can read your entries. They never alter them, never share them, and always cite their sources. You can close access at any time."
                : "Your entries stay closed to the reflection engine. Turn access on only if you'd like summaries of your own writing."}
            </p>
          </div>
        </div>
        <button
          onClick={() => updateSettings({ aiEnabled: !aiEnabled })}
          className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors ${aiEnabled ? "border-[var(--olive)] bg-[var(--olive)]" : "border-[var(--line-strong)] bg-[var(--paper-2)]"}`}
          aria-label={aiEnabled ? "Disable AI access" : "Enable AI access"}
          aria-pressed={aiEnabled}
        >
          <span className={`absolute top-[2px] h-[18px] w-[18px] rounded-full bg-[var(--paper-3)] shadow-sm transition-all ${aiEnabled ? "left-[22px]" : "left-[2px]"}`} />
        </button>
      </div>

      {/* Search */}
      <section className="mb-12 border border-[var(--line)] bg-[var(--paper-2)]/40 p-5 sm:p-7">
        <p className="u-label mb-3">Ask your archive</p>
        <h2 className="font-display text-[1.8rem] leading-tight">What do you remember about…</h2>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-faint)]" />
            <input
              ref={searchRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && doSearch(query)}
              placeholder="the lake, Nonna, a rainy Sunday, 2024…"
              className={`${inputClass} py-3 pl-10`}
              aria-label="Search memories in natural language"
            />
          </div>
          <Button onClick={() => doSearch(query)} className="shrink-0">Search the archive</Button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-[9.5px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">Try</span>
          {examples.map((ex) => (
            <button
              key={ex}
              onClick={() => doSearch(ex)}
              className="border border-[var(--line)] px-2.5 py-1 font-serif text-[11px] italic text-[var(--ink-soft)] transition-colors hover:border-[var(--line-strong)] hover:text-[var(--ink)]"
            >
              {ex}
            </button>
          ))}
        </div>

        {searchRan && (
          <div className="mt-6 border-t border-[var(--line)] pt-5">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[10px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
                {searchResults.length} {searchResults.length === 1 ? "page" : "pages"} mention “{query}”
              </p>
              <button onClick={() => { setSearchRan(false); setSearchResults([]); }} className="text-[10px] uppercase tracking-[0.1em] text-[var(--ink-faint)] hover:text-[var(--ink)]">Clear</button>
            </div>
            {searchResults.length === 0 ? (
              <p className="font-serif text-[13px] italic text-[var(--ink-soft)]">
                Nothing in your archive matches that yet. Try a name, a place, a month or a year.
              </p>
            ) : (
              <div className="space-y-2">
                {searchResults.map(({ entry, snippet }) => (
                  <Link key={entry.id} href={`/app/day/${entry.date}`} className="group flex items-start justify-between gap-4 border-b border-[var(--line)] py-3">
                    <div className="min-w-0">
                      <p className="text-[9.5px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">{formatMedium(entry.date)}</p>
                      <p className="mt-0.5 font-display text-[1.2rem] group-hover:text-[var(--olive)]">{entry.title || "Untitled moment"}</p>
                      <p className="mt-0.5 line-clamp-2 font-serif text-[12px] italic text-[var(--ink-soft)]">{snippet}…</p>
                    </div>
                    <ArrowRight size={13} className="mt-2 shrink-0 text-[var(--ink-faint)]" />
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Result */}
      {result && (
        <section ref={resultRef} className="mb-12 scroll-mt-8">
          <div className="grain-card relative border border-[var(--photo)]/50 bg-[var(--paper-3)] px-6 py-7 shadow-[var(--shadow-soft)] sm:px-10 sm:py-10">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--line)] pb-5">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="u-label">{result.kind === "monthly" ? "Monthly reflection" : result.kind === "yearly" ? "Yearly reflection" : result.kind === "themes" ? "Recurring themes" : "Personal reflection"}</p>
                  <span className="text-[9px] uppercase tracking-[0.1em] text-[var(--olive)]">{aiUsed ? "AI-assisted" : "On-device"}</span>
                </div>
                <h2 className="mt-2 font-display text-[2.2rem] leading-tight sm:text-[2.8rem]">{result.title}</h2>
              </div>
              <div className="flex items-center gap-2">
                <IconButton label="Copy reflection" onClick={copy}>{copied ? <Check size={15} /> : <Copy size={15} />}</IconButton>
                <Button size="sm" onClick={save}>Save reflection</Button>
              </div>
            </div>
            {busy ? (
              <div className="flex items-center gap-2 py-10 text-[12px] text-[var(--ink-soft)]">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--olive)]" />
                Reading gently through your archive…
              </div>
            ) : (
              <div className="mt-6 max-w-2xl space-y-4">
                {result.body.split("\n\n").map((para, i) => (
                  <p key={i} className={`font-serif text-[14.5px] leading-[1.9] ${para.startsWith("“") || para.startsWith("One line") || para.startsWith("You also wrote") ? "border-l border-[var(--rose)] pl-5 italic text-[var(--ink-soft)]" : "text-[var(--ink)]"}`}>
                    {para}
                  </p>
                ))}
              </div>
            )}
            <div className="mt-7 border-t border-[var(--line)] pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[9px] uppercase tracking-[0.14em] text-[var(--ink-faint)]">Grounded in {result.sources.length} sources</p>
                <span className="h-3 w-px bg-[var(--line)]" />
                {result.sources.slice(0, 5).map((s) => (
                  <Link key={s.entryId} href={`/app/day/${s.date}`} className="border border-[var(--line)] px-2 py-0.5 text-[9.5px] text-[var(--ink-soft)] hover:border-[var(--line-strong)] hover:text-[var(--ink)]">
                    {formatMedium(s.date)}
                  </Link>
                ))}
                {result.sources.length > 5 && <span className="text-[9.5px] text-[var(--ink-faint)]">+ {result.sources.length - 5} more</span>}
              </div>
              <p className="mt-3 flex items-start gap-1.5 text-[10px] leading-relaxed text-[var(--ink-faint)]">
                <Lock size={10} className="mt-0.5 shrink-0" />
                Drawn only from your own entries. Interpretations are observations about the writing, never facts about your life.
              </p>
            </div>
          </div>
        </section>
      )}

      <div className="grid gap-12 xl:grid-cols-[1.3fr_0.9fr]">
        <div className="space-y-12">
          {/* Generators */}
          <section>
            <div className="mb-4 flex items-baseline justify-between border-b border-[var(--line)] pb-2">
              <h2 className="font-display text-[1.7rem]">Begin a reflection</h2>
              <span className="text-[9.5px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">Nothing is saved until you say so</span>
            </div>
            <div className="space-y-4">
              {/* Monthly */}
              <div className="border border-[var(--line)] bg-[var(--paper-3)] p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <CalendarRange size={17} strokeWidth={1.3} className="mt-1 shrink-0 text-[var(--olive)]" />
                    <div>
                      <h3 className="font-display text-[1.4rem] leading-tight">A month, gathered</h3>
                      <p className="mt-0.5 text-[11.5px] text-[var(--ink-faint)]">
                        {mediaInMonth} photographs and {entries.filter((e) => e.date.startsWith(month)).length} entries in this month.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <select value={month} onChange={(e) => setMonth(e.target.value)} className={`${inputClass} w-auto py-2 text-[11.5px]`} aria-label="Choose month">
                      {months.map((m) => <option key={m} value={m}>{monthKeyLabel(m)}</option>)}
                    </select>
                    <Button size="sm" onClick={monthly} disabled={Boolean(busy) || !aiEnabled || months.length === 0}>
                      {busy === "monthly" ? "Reading…" : "Reflect"}
                    </Button>
                  </div>
                </div>
              </div>

              {/* Yearly */}
              <div className="border border-[var(--line)] bg-[var(--paper-3)] p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <BookOpen size={17} strokeWidth={1.3} className="mt-1 shrink-0 text-[var(--olive)]" />
                    <div>
                      <h3 className="font-display text-[1.4rem] leading-tight">A year in review</h3>
                      <p className="mt-0.5 text-[11.5px] text-[var(--ink-faint)]">The shape of a whole year, in your own words.</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <select value={year} onChange={(e) => setYear(e.target.value)} className={`${inputClass} w-auto py-2 text-[11.5px]`} aria-label="Choose year">
                      {years.map((y) => <option key={y} value={y}>{y}</option>)}
                    </select>
                    <Button size="sm" onClick={() => yearly()} disabled={Boolean(busy) || !aiEnabled || years.length === 0}>
                      {busy === "yearly" ? "Reading…" : "Reflect"}
                    </Button>
                  </div>
                </div>
              </div>

              {/* Themes + personal */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="border border-[var(--line)] bg-[var(--paper-3)] p-5">
                  <Feather size={16} strokeWidth={1.3} className="text-[var(--olive)]" />
                  <h3 className="mt-3 font-display text-[1.3rem] leading-tight">Recurring themes</h3>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--ink-faint)]">Words and motifs that keep returning.</p>
                  <Button size="sm" variant="outline" className="mt-4" onClick={themes} disabled={Boolean(busy) || !aiEnabled}>
                    {busy === "themes" ? "Reading…" : "Find themes"}
                  </Button>
                </div>
                <div className="border border-[var(--line)] bg-[var(--paper-3)] p-5">
                  <Moon size={16} strokeWidth={1.3} className="text-[var(--olive)]" />
                  <h3 className="mt-3 font-display text-[1.3rem] leading-tight">A personal reflection</h3>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--ink-faint)]">A gentle look at recent entries.</p>
                  <Button size="sm" variant="outline" className="mt-4" onClick={personal} disabled={Boolean(busy) || !aiEnabled}>
                    {busy === "search" ? "Reading…" : "Reflect"}
                  </Button>
                </div>
              </div>
            </div>
            {!aiEnabled && (
              <p className="mt-4 flex items-center gap-2 text-[11px] text-[var(--ink-faint)]">
                <Lock size={11} /> Turn on reflection access above to generate.
              </p>
            )}
          </section>

          {/* Themes preview */}
          {entries.length > 0 && (
            <section>
              <div className="mb-4 flex items-baseline justify-between border-b border-[var(--line)] pb-2">
                <h2 className="font-display text-[1.7rem]">Words that return</h2>
                <Link href="/app/reflections" className="text-[9.5px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">From your writing</Link>
              </div>
              <div className="flex flex-wrap gap-2">
                {topThemes(entries, 12).map((t) => (
                  <button
                    key={t.word}
                    onClick={() => doSearch(t.word)}
                    className="group border border-[var(--line)] px-3 py-2 text-left transition-colors hover:border-[var(--line-strong)]"
                    title={`${t.count} appearances`}
                  >
                    <span className="font-display text-[1.15rem] text-[var(--ink)]">{t.word}</span>
                    <span className="ml-2 text-[9px] text-[var(--ink-faint)]">{t.count}</span>
                  </button>
                ))}
              </div>
              <p className="mt-3 text-[10px] leading-relaxed text-[var(--ink-faint)]">
                Word frequencies across everything you&apos;ve written. A pattern in language, not a conclusion about you.
              </p>
            </section>
          )}

          {/* On this day */}
          <section>
            <div className="mb-4 flex items-baseline justify-between border-b border-[var(--line)] pb-2">
              <h2 className="font-display text-[1.7rem]">On this day</h2>
              <span className="text-[9.5px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">{today ? formatMedium(today) : ""}</span>
            </div>
            {thisDay.length === 0 ? (
              <p className="border border-dashed border-[var(--line)] px-4 py-8 text-center font-serif text-[12.5px] italic text-[var(--ink-faint)]">
                No earlier pages from this date yet. Future years will find this one.
              </p>
            ) : (
              <div className="space-y-3">
                {thisDay.map((entry) => {
                  const asset = media.find((m) => m.id === entry.blocks.find((b) => b.mediaId)?.mediaId);
                  return (
                    <Link key={entry.id} href={`/app/day/${entry.date}`} className="group flex gap-4 border border-[var(--line)] bg-[var(--paper-3)] p-3">
                      {asset && (
                        <div className="h-20 w-20 shrink-0 overflow-hidden">
                          <Photo asset={asset} className="h-full w-full object-cover" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="u-label">{formatMedium(entry.date)}</p>
                        <h3 className="mt-1 font-display text-[1.3rem] leading-tight group-hover:text-[var(--olive)]">{entry.title}</h3>
                        <p className="mt-0.5 line-clamp-2 font-serif text-[11.5px] italic text-[var(--ink-soft)]">
                          {entry.blocks.map((b) => (b.html ? b.html.replace(/<[^>]+>/g, "") : b.caption || b.meta?.note || "")).find(Boolean)}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right rail */}
        <aside className="space-y-10">
          <section className="border border-[var(--line)] bg-[var(--paper-2)]/50 p-5">
            <div className="flex items-center gap-2">
              <Sparkles size={13} className="text-[var(--olive)]" />
              <p className="u-label">How this works</p>
            </div>
            <p className="mt-3 font-serif text-[12.5px] leading-relaxed text-[var(--ink-soft)]">
              Reflections are assembled from your saved entries and photographs. They quote only what is there,
              list their sources, and never edit the original pages. Where AI is configured, the same rules are
              given to the model; otherwise the reflection is composed on this device.
            </p>
            <div className="mt-4 space-y-2 border-t border-[var(--line)] pt-4 text-[11px] text-[var(--ink-soft)]">
              <p className="flex items-center gap-2"><Check size={11} className="text-[var(--olive)]" /> Sources cited beneath every reflection</p>
              <p className="flex items-center gap-2"><Check size={11} className="text-[var(--olive)]" /> Original entries are never changed</p>
              <p className="flex items-center gap-2"><Check size={11} className="text-[var(--olive)]" /> Access can be revoked at any time</p>
            </div>
          </section>

          <section>
            <div className="mb-4 flex items-baseline justify-between border-b border-[var(--line)] pb-2">
              <h2 className="font-display text-[1.5rem]">Life chapters</h2>
              <span className="text-[9px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">{chapters.length} years</span>
            </div>
            {chapters.length === 0 ? (
              <p className="font-serif text-[12px] italic text-[var(--ink-faint)]">A chapter begins with the first entry.</p>
            ) : (
              <div className="space-y-0">
                {chapters.map((chapter) => (
                  <div key={chapter.year} className="border-b border-[var(--line)] py-3">
                    <div className="flex items-baseline justify-between gap-3">
                      <button
                        onClick={() => { setYear(chapter.year); void yearly(chapter.year); }}
                        className="font-display text-[1.35rem] hover:text-[var(--olive)]"
                        disabled={!aiEnabled}
                      >
                        {chapter.year}
                      </button>
                      <span className="text-[9px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">
                        {chapter.entries.length} entries · {chapter.milestones} milestones
                      </span>
                    </div>
                    <p className="mt-0.5 text-[10.5px] italic text-[var(--ink-faint)]">
                      {chapter.themes.length ? `Recurring: ${chapter.themes.join(", ")}` : "A year of few words"}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section>
            <div className="mb-4 flex items-baseline justify-between border-b border-[var(--line)] pb-2">
              <h2 className="font-display text-[1.5rem]">Saved reflections</h2>
              <span className="text-[9px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">{reflections.length}</span>
            </div>
            {reflections.length === 0 ? (
              <p className="border border-dashed border-[var(--line)] px-4 py-6 text-center font-serif text-[11.5px] italic text-[var(--ink-faint)]">
                Reflections you save will live here, beside the days they came from.
              </p>
            ) : (
              <div className="space-y-2">
                {reflections.map((r) => (
                  <div key={r.id} className="group border border-[var(--line)] bg-[var(--paper-3)] p-4">
                    <button onClick={() => setReading(r)} className="block w-full text-left">
                      <p className="text-[9px] uppercase tracking-[0.12em] text-[var(--olive)]">{r.kind}</p>
                      <h3 className="mt-1 font-display text-[1.25rem] leading-tight group-hover:text-[var(--olive)]">{r.title}</h3>
                      <p className="mt-1 text-[9.5px] uppercase tracking-[0.08em] text-[var(--ink-faint)]">
                        {formatMedium(r.createdAt.slice(0, 10))} · {r.sources.length} sources
                      </p>
                    </button>
                    <div className="mt-2 flex justify-end">
                      <button onClick={() => setConfirmDelete(r)} aria-label="Delete reflection" className="text-[var(--ink-faint)] opacity-0 transition-opacity hover:text-[var(--rose)] group-hover:opacity-100">
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </aside>
      </div>

      {/* Saved reflection modal */}
      <Modal open={Boolean(reading)} onClose={() => setReading(null)} title={reading?.title} wide>
        {reading && (
          <div>
            <p className="u-label mb-4">{reading.kind} · saved {formatMedium(reading.createdAt.slice(0, 10))}</p>
            <div className="space-y-4 border-t border-[var(--line)] pt-5">
              {reading.body.split("\n\n").map((p, i) => (
                <p key={i} className="max-w-2xl font-serif text-[14px] leading-[1.9] text-[var(--ink)]">{p}</p>
              ))}
            </div>
            <div className="mt-6 border-t border-[var(--line)] pt-3">
              <p className="mb-2 text-[9px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">Sources</p>
              <div className="flex flex-wrap gap-1.5">
                {reading.sources.map((s) => (
                  <Link key={s.entryId} href={`/app/day/${s.date}`} onClick={() => setReading(null)} className="border border-[var(--line)] px-2 py-0.5 text-[9.5px] text-[var(--ink-soft)] hover:text-[var(--ink)]">
                    {formatMedium(s.date)}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Delete this reflection?"
        description="The reflection will be removed. The entries it drew from are untouched."
        confirmLabel="Delete reflection"
        onCancel={() => setConfirmDelete(null)}
        onConfirm={async () => {
          if (!confirmDelete) return;
          await deleteReflection(confirmDelete.id);
          notify("Reflection deleted.");
        }}
      />
    </div>
  );
}
