"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Lock, Printer } from "lucide-react";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui";
import { decodeShare, type ShareData } from "@/lib/share";
import { sanitizeHtml } from "@/lib/sanitize";
import { formatLong } from "@/lib/dates";

export default function SharedPage() {
  const [data, setData] = useState<ShareData | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "invalid">("loading");

  useEffect(() => {
    const decoded = decodeShare(window.location.hash);
    if (!decoded) {
      setState("invalid");
      return;
    }
    setData(decoded);
    setState("ready");
    const handle = window.setTimeout(() => {
      document.title = `${decoded.title} · Evermore`;
    }, 250);
    return () => window.clearTimeout(handle);
  }, []);

  if (state === "loading") {
    return <div className="min-h-dvh bg-[var(--paper)]" />;
  }

  if (state === "invalid" || !data) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-[var(--paper)] px-6 text-center">
        <Logo className="text-[34px]" href="/" />
        <div className="mt-8 max-w-md border border-[var(--line)] bg-[var(--paper-3)] px-8 py-10">
          <Lock size={20} strokeWidth={1.2} className="mx-auto text-[var(--photo)]" />
          <h1 className="mt-4 font-display text-3xl">This link has come apart.</h1>
          <p className="mt-3 font-serif text-[13.5px] italic leading-relaxed text-[var(--ink-soft)]">
            A shared page lives entirely inside its link. It may have been copied incompletely, or the link may
            have expired with the browser that made it.
          </p>
          <Link href="/" className="mt-6 inline-block">
            <Button variant="outline" size="sm">Visit Evermore</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-[var(--paper)]">
      <header className="no-print border-b border-[var(--line)]">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-5 py-5 sm:px-8">
          <Logo className="text-[30px]" href="/" />
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1.5 text-[9.5px] uppercase tracking-[0.12em] text-[var(--ink-faint)] sm:flex">
              <Lock size={10} /> A private page, shared by link
            </span>
            <button onClick={() => window.print()} className="flex items-center gap-1.5 border border-[var(--line)] px-3 py-1.5 text-[10px] uppercase tracking-[0.08em] text-[var(--ink-soft)] hover:text-[var(--ink)]">
              <Printer size={11} /> Print
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 pb-24 pt-12 sm:px-8 sm:pt-16">
        <div className="text-center">
          <p className="u-label">{data.kind === "day" ? "The Day I Lived" : "A collection"}</p>
          <h1 className="mt-3 font-display text-[2.8rem] leading-[1.02] sm:text-[4rem]">{data.title}</h1>
          <p className="mx-auto mt-3 max-w-xl font-serif text-[14px] italic leading-relaxed text-[var(--ink-soft)]">{data.subtitle}</p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-[10px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
            <span>{data.kind === "day" ? formatLong(data.date) : "Gathered by " + data.author}</span>
            <span className="h-3 w-px bg-[var(--line-strong)]" />
            <span>Shared from {data.author}&apos;s Evermore</span>
          </div>
          <div className="mx-auto mt-8 h-px w-16 bg-[var(--rose)]" />
        </div>

        {data.photos.length > 0 && (
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {data.photos.map((p, i) => (
              <figure key={i} className="border border-[var(--line)] bg-[var(--paper-3)] p-1.5">
                {p.src ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.src} alt={p.caption} className="aspect-square w-full object-cover" />
                ) : (
                  <div className="aspect-square w-full bg-[var(--paper-2)]" />
                )}
                {p.caption && <figcaption className="px-1 pb-0.5 pt-2 text-center font-serif text-[10px] italic text-[var(--ink-faint)]">{p.caption}</figcaption>}
              </figure>
            ))}
          </div>
        )}

        <div className="mt-12 space-y-14">
          {data.entries.map((entry, ei) => (
            <article key={ei} className="print-page">
              <div className="flex flex-wrap items-baseline gap-3 border-b border-[var(--line)] pb-3">
                {entry.time && <span className="text-[10px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">{entry.time}</span>}
                <h2 className="font-display text-[2rem] leading-tight">{entry.title}</h2>
                {entry.tags.map((t) => (
                  <span key={t} className="border border-[var(--line)] px-1.5 py-0.5 text-[8.5px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">{t}</span>
                ))}
              </div>
              <div className="mt-5 space-y-5">
                {entry.blocks.map((block, bi) => {
                  if (block.src && block.mediaKind === "photo") {
                    return (
                      <figure key={bi} className="mx-auto max-w-xl border border-[var(--line)] bg-[var(--paper-3)] p-2">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={block.src} alt={block.caption || ""} className="max-h-[70vh] w-full object-contain" />
                        {block.caption && <figcaption className="pt-2 text-center font-serif text-[11.5px] italic text-[var(--ink-faint)]">{block.caption}</figcaption>}
                      </figure>
                    );
                  }
                  if (block.src && block.mediaKind === "video") {
                    return <video key={bi} src={block.src} controls className="w-full" />;
                  }
                  if (block.src && block.mediaKind === "audio") {
                    return (
                      <div key={bi} className="border border-[var(--line)] bg-[var(--paper-3)] p-3">
                        <audio src={block.src} controls className="w-full" />
                        {block.caption && <p className="mt-1 text-[11px] italic text-[var(--ink-faint)]">{block.caption}</p>}
                      </div>
                    );
                  }
                  if (block.type === "photo" || block.type === "video" || block.type === "audio") {
                    return null;
                  }
                  if (block.type === "event" || block.type === "place" || block.type === "person") {
                    return (
                      <div key={bi} className="border border-[var(--line)] bg-[var(--paper-3)] px-4 py-3">
                        <p className="text-[9px] uppercase tracking-[0.14em] text-[var(--olive)]">{block.type}</p>
                        <p className="mt-1 font-display text-[1.3rem]">{block.title}</p>
                        {block.meta?.note && <p className="mt-1 font-serif text-[12.5px] italic text-[var(--ink-soft)]">{block.meta.note}</p>}
                        {block.meta?.time && <p className="mt-1 text-[10px] text-[var(--ink-faint)]">{block.meta.time}</p>}
                      </div>
                    );
                  }
                  if (block.type === "poem") {
                    return (
                      <div key={bi} className="border-l border-[var(--rose)] pl-6">
                        <div className="prose-journal italic" dangerouslySetInnerHTML={{ __html: sanitizeHtml(block.text || "") }} />
                      </div>
                    );
                  }
                  if (!block.text) return null;
                  return (
                    <div key={bi} className={block.type === "note" ? "max-w-xl font-serif text-[14px] leading-[1.9]" : "prose-journal"} dangerouslySetInnerHTML={{ __html: sanitizeHtml(block.text) }} />
                  );
                })}
              </div>
            </article>
          ))}
        </div>

        {data.entries.length === 0 && data.photos.length === 0 && (
          <p className="mt-12 text-center font-serif text-[14px] italic text-[var(--ink-soft)]">This keepsake holds no content yet.</p>
        )}

        {data.note && (
          <p className="mt-12 border-t border-[var(--line)] pt-4 text-center text-[10px] leading-relaxed text-[var(--ink-faint)]">{data.note}</p>
        )}

        <div className="mt-16 text-center">
          <p className="font-serif text-[11px] italic text-[var(--ink-faint)]">Kept with Evermore — a home for everything you&apos;ve ever been.</p>
          <Link href="/" className="mt-4 inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.12em] text-[var(--ink-soft)] hover:text-[var(--ink)]">
            <ArrowLeft size={11} /> Visit Evermore
          </Link>
        </div>
      </main>
    </div>
  );
}
