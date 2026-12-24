"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  Check,
  Copy,
  Feather,
  Lock,
  MapPin,
  Printer,
  Share2,
  Sparkles,
  User,
} from "lucide-react";
import { Button, EmptyState, Field, Modal, Photo, inputClass } from "@/components/ui";
import { useEvermore, useMediaUrl } from "@/lib/store";
import { addDays, formatLong, formatMedium, isToday, parseISO, weekdayLong } from "@/lib/dates";
import { buildDayShare, buildShareUrl, shareAsText } from "@/lib/share";
import type { Block, Entry } from "@/lib/types";

function BlockView({ block, index }: { block: Block; index: number }) {
  const { media } = useEvermore();
  const asset = block.mediaId ? media.find((m) => m.id === block.mediaId) : undefined;
  const rotate = index % 2 === 0 ? "-rotate-[1.2deg]" : "rotate-[1.2deg]";

  if (block.type === "photo" && asset) {
    return (
      <figure className={`mx-auto my-8 w-[92%] max-w-2xl ${rotate} border border-[var(--line)] bg-[var(--paper-3)] p-2 shadow-[0_18px_40px_-28px_rgba(48,40,32,0.55)] sm:p-2.5`}>
        <Photo asset={asset} className="max-h-[560px] w-full object-cover" />
        {block.caption && <figcaption className="px-2 pb-1 pt-3 text-center font-serif text-[11.5px] italic text-[var(--ink-faint)]">{block.caption}</figcaption>}
      </figure>
    );
  }

  if (block.type === "video" && asset) {
    return (
      <div className="my-7 border border-[var(--line)] bg-[var(--paper-3)] p-2">
        <VideoBlock mediaId={asset.id} />
        {block.caption && <p className="pt-2 text-center font-serif text-[11.5px] italic text-[var(--ink-faint)]">{block.caption}</p>}
      </div>
    );
  }

  if (block.type === "audio" && asset) {
    return (
      <div className="my-7 border border-[var(--line)] bg-[var(--paper-3)] px-5 py-4">
        <p className="text-[9px] uppercase tracking-[0.14em] text-[var(--olive)]">A voice, kept</p>
        <div className="mt-2"><AudioBlock mediaId={asset.id} /></div>
        {block.caption && <p className="mt-2 font-serif text-[11.5px] italic text-[var(--ink-faint)]">{block.caption}</p>}
      </div>
    );
  }

  if (block.type === "event") {
    return (
      <div className="my-7 flex gap-4 border border-[var(--line)] bg-[var(--paper-3)] px-5 py-5">
        <CalendarClock size={17} strokeWidth={1.3} className="mt-1 shrink-0 text-[var(--olive)]" />
        <div>
          <p className="text-[9px] uppercase tracking-[0.14em] text-[var(--olive)]">An event</p>
          <h3 className="mt-1 font-display text-[1.55rem] leading-tight">{block.title}</h3>
          {block.meta?.time && <p className="mt-1 text-[10px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">{block.meta.time}</p>}
          {block.meta?.note && <p className="mt-1.5 font-serif text-[13px] italic leading-relaxed text-[var(--ink-soft)]">{block.meta.note}</p>}
        </div>
      </div>
    );
  }

  if (block.type === "place") {
    return (
      <div className="my-6 flex items-start gap-3 border-l border-[var(--line-strong)] pl-4">
        <MapPin size={14} strokeWidth={1.4} className="mt-1 shrink-0 text-[var(--olive)]" />
        <div>
          <p className="font-display text-[1.2rem] leading-tight">{block.title}</p>
          {block.meta?.location && <p className="text-[10px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">{block.meta.location}</p>}
          {block.meta?.note && <p className="mt-1 font-serif text-[12.5px] italic text-[var(--ink-soft)]">{block.meta.note}</p>}
        </div>
      </div>
    );
  }

  if (block.type === "person") {
    return (
      <div className="my-6 flex items-start gap-3 border-l border-[var(--line-strong)] pl-4">
        <User size={14} strokeWidth={1.4} className="mt-1 shrink-0 text-[var(--olive)]" />
        <div>
          <p className="font-display text-[1.2rem] leading-tight">{block.title}</p>
          {block.meta?.relation && <p className="text-[10px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">{block.meta.relation}</p>}
          {block.meta?.note && <p className="mt-1 font-serif text-[12.5px] italic text-[var(--ink-soft)]">{block.meta.note}</p>}
        </div>
      </div>
    );
  }

  if (!block.html) return null;

  if (block.type === "poem") {
    return (
      <div className="my-9 border-y border-[var(--line)] px-2 py-7 text-center">
        <p className="mb-4 text-[9px] uppercase tracking-[0.2em] text-[var(--olive)]">Poem</p>
        <div className="prose-journal mx-auto max-w-md italic" dangerouslySetInnerHTML={{ __html: block.html }} />
      </div>
    );
  }

  if (block.type === "quote") {
    return (
      <blockquote className="my-9 border-l-2 border-[var(--rose)] pl-6">
        <div className="prose-journal text-[1.15rem] italic leading-relaxed" dangerouslySetInnerHTML={{ __html: block.html }} />
      </blockquote>
    );
  }

  if (block.type === "note") {
    return (
      <div className="my-5">
        <p className="mb-2 text-[9px] uppercase tracking-[0.18em] text-[var(--olive)]">A note</p>
        <div className="prose-journal max-w-xl text-[15px] leading-[1.9]" dangerouslySetInnerHTML={{ __html: block.html }} />
      </div>
    );
  }

  return (
    <div className="my-5">
      <div className="prose-journal" dangerouslySetInnerHTML={{ __html: block.html }} />
    </div>
  );
}

function VideoBlock({ mediaId }: { mediaId: string }) {
  const { media } = useEvermore();
  const asset = media.find((m) => m.id === mediaId);
  const url = useMediaUrl(asset);
  return url ? <video src={url} controls className="max-h-[520px] w-full bg-black" /> : <div className="aspect-video bg-[var(--paper-2)]" />;
}

function AudioBlock({ mediaId }: { mediaId: string }) {
  const { media } = useEvermore();
  const asset = media.find((m) => m.id === mediaId);
  const url = useMediaUrl(asset);
  return url ? <audio src={url} controls className="w-full" /> : <div className="h-10 bg-[var(--paper-2)]" />;
}

export default function DayILivedPage() {
  const params = useParams<{ date: string }>();
  const date = params.date;
  const { user, entries, media, notify } = useEvermore();
  const [shareOpen, setShareOpen] = useState(false);
  const [includePhotos, setIncludePhotos] = useState(true);
  const [link, setLink] = useState("");
  const [building, setBuilding] = useState(false);
  const [copied, setCopied] = useState(false);

  const dayEntries = useMemo(
    () => entries.filter((e) => e.date === date).sort((a, b) => (a.time || "").localeCompare(b.time || "")),
    [entries, date],
  );
  const photos = useMemo(() => media.filter((m) => m.date === date), [media, date]);
  const heroPhotos = useMemo(() => {
    const fromBlocks = dayEntries
      .flatMap((e) => e.blocks)
      .map((b) => media.find((m) => m.id === b.mediaId))
      .filter((m): m is NonNullable<typeof m> => Boolean(m));
    const merged = [...fromBlocks, ...media.filter((m) => m.date === date)];
    return Array.from(new Map(merged.map((m) => [m.id, m])).values()).filter((m) => m.kind === "photo").slice(0, 3);
  }, [dayEntries, media, date]);

  const people = Array.from(
    new Set(dayEntries.flatMap((e) => e.blocks.filter((b) => b.type === "person" && b.title).map((b) => b.title!))),
  );
  const places = Array.from(
    new Set(dayEntries.flatMap((e) => e.blocks.filter((b) => b.type === "place" && b.title).map((b) => b.title!))),
  );
  const milestones = dayEntries.flatMap((e) => e.blocks.filter((b) => b.type === "event"));

  const generateLink = async () => {
    if (!user) return;
    setBuilding(true);
    const data = await buildDayShare(entries, media, user.name, date, includePhotos);
    const url = buildShareUrl(data);
    setLink(url);
    setBuilding(false);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
      notify("A private link has been copied.");
    } catch {
      notify("Link ready below — copy it manually.", "rose");
    }
  };

  const nativeShare = async () => {
    if (!user) return;
    const data = await buildDayShare(entries, media, user.name, date, includePhotos);
    try {
      if (navigator.share) {
        await navigator.share({ title: `The Day I Lived — ${formatLong(date)}`, text: shareAsText(data).slice(0, 1200), url: buildShareUrl(data) });
      } else {
        await generateLink();
      }
    } catch {
      /* cancelled */
    }
  };

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return <EmptyState title="That date doesn't exist." action={<Link href="/app/days"><Button size="sm">Back to My Days</Button></Link>} />;
  }

  if (dayEntries.length === 0 && photos.length === 0) {
    return (
      <div>
        <Link href={`/app/days/${date}`} className="inline-flex items-center gap-2 text-[10.5px] uppercase tracking-[0.12em] text-[var(--ink-faint)] hover:text-[var(--ink)]">
          <ArrowLeft size={13} /> Back to the day
        </Link>
        <div className="mt-8">
          <EmptyState
            icon={<Sparkles size={24} strokeWidth={1.1} />}
            eyebrow={formatLong(date)}
            title="This day hasn't been lived here yet."
            action={<Link href={`/app/days/${date}`}><Button size="sm">Write something</Button></Link>}
          >
            The Day I Lived gathers everything you keep on a date — notes, photographs, poems, voices and
            people — into one story. Begin and it will build itself.
          </EmptyState>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="no-print mb-6 flex items-center justify-between">
        <Link href={`/app/days/${date}`} className="inline-flex items-center gap-2 text-[10.5px] uppercase tracking-[0.12em] text-[var(--ink-faint)] hover:text-[var(--ink)]">
          <ArrowLeft size={13} /> The day&apos;s page
        </Link>
        <div className="flex items-center gap-1">
          <Link href={`/app/day/${addDays(date, -1)}`} aria-label="Previous day" className="flex h-8 w-8 items-center justify-center text-[var(--ink-soft)] hover:bg-[var(--paper-2)]"><ArrowLeft size={15} /></Link>
          <Link href={`/app/day/${addDays(date, 1)}`} aria-label="Next day" className="flex h-8 w-8 items-center justify-center text-[var(--ink-soft)] hover:bg-[var(--paper-2)]"><ArrowRight size={15} /></Link>
        </div>
      </div>

      {/* Hero */}
      <header className="relative overflow-hidden border-y border-[var(--line)] pb-10 pt-10 sm:pb-14 sm:pt-14">
        <div className="pointer-events-none absolute -right-6 top-2 select-none font-display text-[8rem] italic leading-none text-[var(--ink)]/[0.04] sm:text-[13rem]">
          {parseISO(date).toLocaleDateString("en-GB", { month: "long" })}
        </div>
        <div className="relative grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <div>
            <div className="flex items-center gap-3">
              <span className="h-px w-10 bg-[var(--rose)]" />
              <p className="u-label">The Day I Lived</p>
            </div>
            <h1 className="mt-5 font-display text-[clamp(3rem,7vw,5.4rem)] leading-[0.94]">
              {parseISO(date).getDate()} <span className="italic text-[var(--olive)]">{parseISO(date).toLocaleDateString("en-GB", { month: "long" })}</span>
              <br />
              <span className="text-[0.58em] text-[var(--ink-soft)]">{parseISO(date).getFullYear()}</span>
            </h1>
            <p className="mt-3 font-serif text-[14px] italic text-[var(--ink-soft)]">{weekdayLong(date)} — reconstructed from what you kept.</p>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-[10px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
              <span>{dayEntries.length} {dayEntries.length === 1 ? "moment" : "moments"}</span>
              <span>{photos.length} {photos.length === 1 ? "photograph" : "photographs"}</span>
              {people.length > 0 && <span>{people.length} {people.length === 1 ? "person" : "people"}</span>}
              {milestones.length > 0 && <span className="text-[var(--olive)]">{milestones.length} {milestones.length === 1 ? "milestone" : "milestones"}</span>}
            </div>
            <div className="no-print mt-7 flex flex-wrap gap-2">
              <Button size="sm" onClick={() => setShareOpen(true)}><Share2 size={13} /> Share this day</Button>
              <Button size="sm" variant="outline" onClick={() => window.print()}><Printer size={13} /> Print keepsake</Button>
              <Link href={`/app/days/${date}`}><Button size="sm" variant="ghost"><Feather size={13} /> Edit the day</Button></Link>
            </div>
          </div>
          {heroPhotos.length > 0 && (
            <div className="relative h-[220px] sm:h-[280px]">
              {heroPhotos.map((asset, i) => (
                <div
                  key={asset.id}
                  className={`absolute border border-[var(--line)] bg-[var(--paper-3)] p-1.5 shadow-[0_18px_45px_-26px_rgba(48,40,32,0.6)] ${
                    i === 0 ? "right-0 top-0 w-[68%] rotate-[2deg]" : i === 1 ? "bottom-0 left-0 w-[55%] -rotate-[3deg]" : "right-[8%] bottom-[-4%] w-[34%] rotate-[5deg]"
                  }`}
                >
                  <Photo asset={asset} className="aspect-[4/3] w-full object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* Story */}
      <div className="mx-auto mt-12 max-w-3xl">
        {dayEntries.length === 0 && (
          <p className="text-center font-serif text-[14px] italic text-[var(--ink-soft)]">
            This day is held only in photographs so far. The words are still yours to add.
          </p>
        )}
        {dayEntries.map((entry, idx) => (
          <article key={entry.id} className={`print-page ${idx > 0 ? "mt-16 border-t border-[var(--line)] pt-12" : ""}`}>
            <div className="flex flex-wrap items-baseline gap-3">
              {entry.time && (
                <span className="border border-[var(--line)] px-2 py-0.5 text-[9px] uppercase tracking-[0.14em] text-[var(--ink-faint)]">
                  {entry.time}
                </span>
              )}
              <h2 className="font-display text-[2.1rem] leading-tight sm:text-[2.6rem]">{entry.title || "Untitled moment"}</h2>
            </div>
            {entry.tags.length > 0 && (
              <p className="mt-2 text-[9px] uppercase tracking-[0.12em] text-[var(--olive)]">{entry.tags.join(" · ")}</p>
            )}
            <div className="mt-6">
              {entry.blocks.map((block, bi) => (
                <BlockView key={block.id} block={block} index={bi} />
              ))}
            </div>
          </article>
        ))}

        {/* Unattached photographs */}
        {photos.filter((p) => !dayEntries.some((e) => e.blocks.some((b) => b.mediaId === p.id))).length > 0 && (
          <section className="mt-14 border-t border-[var(--line)] pt-8">
            <p className="u-label mb-4">Also from this day</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {photos
                .filter((p) => !dayEntries.some((e) => e.blocks.some((b) => b.mediaId === p.id)))
                .map((asset) => (
                  <figure key={asset.id} className="border border-[var(--line)] bg-[var(--paper-3)] p-1.5">
                    <Photo asset={asset} className="aspect-square w-full object-cover" />
                    <figcaption className="px-1 pb-0.5 pt-2 text-center font-serif text-[10px] italic text-[var(--ink-faint)]">{asset.caption || asset.name}</figcaption>
                  </figure>
                ))}
            </div>
          </section>
        )}

        {/* Day summary */}
        <section className="mt-16 border-t border-[var(--line-strong)] pt-8">
          <p className="u-label mb-5">What this day held</p>
          <div className="grid grid-cols-2 gap-px border border-[var(--line)] bg-[var(--line)] sm:grid-cols-4">
            {[
              ["Moments", dayEntries.length],
              ["Photographs", photos.length],
              ["Words", dayEntries.reduce((acc, e) => acc + e.blocks.reduce((s, b) => s + (b.html ? b.html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length : 0), 0), 0)],
              ["Events", milestones.length],
            ].map(([label, value]) => (
              <div key={label} className="bg-[var(--paper-3)] px-4 py-4">
                <p className="u-label">{label}</p>
                <p className="mt-1 font-display text-[1.7rem] leading-none">{value}</p>
              </div>
            ))}
          </div>
          {(people.length > 0 || places.length > 0) && (
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {people.length > 0 && (
                <div className="border border-[var(--line)] px-4 py-4">
                  <p className="u-label mb-2">In the company of</p>
                  <p className="font-serif text-[14px] italic">{people.join(", ")}</p>
                </div>
              )}
              {places.length > 0 && (
                <div className="border border-[var(--line)] px-4 py-4">
                  <p className="u-label mb-2">Somewhere in</p>
                  <p className="font-serif text-[14px] italic">{places.join(", ")}</p>
                </div>
              )}
            </div>
          )}
          <p className="mt-6 text-center font-serif text-[11.5px] italic text-[var(--ink-faint)]">
            {isToday(date) ? "A day still being written." : "A day kept exactly as it was."} Reconstructed only from your own entries.
          </p>
        </section>

        <div className="no-print mt-12 flex flex-col items-center justify-between gap-4 border-t border-[var(--line)] pt-6 sm:flex-row">
          <Link href={`/app/day/${addDays(date, -1)}`} className="group flex items-center gap-3 text-left">
            <ArrowLeft size={14} className="text-[var(--ink-faint)] transition-transform group-hover:-translate-x-1" />
            <span>
              <span className="block text-[9px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">Previous day</span>
              <span className="font-display text-[1.05rem]">{formatMedium(addDays(date, -1))}</span>
            </span>
          </Link>
          <Link href={`/app/day/${addDays(date, 1)}`} className="group flex items-center gap-3 text-right">
            <span>
              <span className="block text-[9px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">Next day</span>
              <span className="font-display text-[1.05rem]">{formatMedium(addDays(date, 1))}</span>
            </span>
            <ArrowRight size={14} className="text-[var(--ink-faint)] transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>

      {/* Share modal */}
      <Modal open={shareOpen} onClose={() => { setShareOpen(false); setLink(""); }} title="Share this day">
        <div className="space-y-5">
          <p className="font-serif text-[13.5px] leading-relaxed text-[var(--ink-soft)]">
            A shared page is read-only and travels inside its own link. Anyone with the link can read it; it
            isn&apos;t published anywhere, and there is no public feed.
          </p>
          <label className="flex items-start gap-3 border border-[var(--line)] px-3 py-3">
            <input type="checkbox" checked={includePhotos} onChange={(e) => setIncludePhotos(e.target.checked)} className="mt-1 accent-[var(--olive)]" />
            <span>
              <span className="block text-[12px] text-[var(--ink)]">Include photographs</span>
              <span className="block text-[10.5px] leading-relaxed text-[var(--ink-faint)]">
                Photographs uploaded from this device are embedded only when small enough. Large files stay private.
              </span>
            </span>
          </label>
          <div className="border border-[var(--line)] bg-[var(--paper-2)]/50 px-4 py-4">
            <p className="flex items-center gap-2 text-[10px] uppercase tracking-[0.1em] text-[var(--ink-faint)]"><Lock size={10} /> Private by design</p>
            <p className="mt-2 text-[11px] leading-relaxed text-[var(--ink-faint)]">
              The link contains a snapshot of this page. Removing the entry later does not recall a copy already
              sent. Only share with people you trust.
            </p>
          </div>
          {link && (
            <Field label="Your private link">
              <div className="flex gap-2">
                <input readOnly value={link} className={`${inputClass} text-[11px]`} onFocus={(e) => e.currentTarget.select()} />
                <button
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(link);
                      setCopied(true);
                      window.setTimeout(() => setCopied(false), 2000);
                    } catch { /* ignore */ }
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
            <Button variant="outline" onClick={nativeShare} disabled={building}><Share2 size={13} /> System share</Button>
            <Button onClick={generateLink} disabled={building}>{building ? "Preparing…" : link ? "Copy a fresh link" : "Create private link"}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
