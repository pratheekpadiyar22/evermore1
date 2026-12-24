import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SiteNav } from "@/components/site-nav";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui";

export const metadata = {
  title: "About — Evermore",
  description: "Why Evermore exists: a private home for a whole life, not a stage for its highlights.",
};

export default function AboutPage() {
  return (
    <main>
      <SiteNav />
      <section className="mx-auto max-w-[1100px] px-5 pb-16 pt-[132px] sm:px-8 sm:pt-[170px]">
        <Link href="/" className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-[var(--ink-faint)] hover:text-[var(--ink)]">
          <ArrowLeft size={13} strokeWidth={1.5} /> Back
        </Link>
        <p className="u-label mt-12 mb-5">About Evermore</p>
        <h1 className="max-w-4xl font-display text-[clamp(3rem,6.6vw,5.6rem)] leading-[0.98]">
          A home for everything <em className="italic text-[var(--olive)]">you&apos;ve ever been.</em>
        </h1>
        <div className="mt-12 grid gap-12 border-t border-[var(--line)] pt-12 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="relative">
            <div className="photo-frame rotate-[-2deg]">
              <div className="relative aspect-[4/5] w-full overflow-hidden">
                <Image src="/photos/p15.jpg" alt="A woman laughing in a blue doorway" fill sizes="440px" className="object-cover" />
              </div>
              <p className="px-1 pb-1 pt-3 text-center font-serif text-[11px] italic text-[var(--ink-faint)]">
                Someone&apos;s Tuesday, kept.
              </p>
            </div>
          </div>
          <div className="space-y-5 font-serif text-[15.5px] leading-[1.95] text-[var(--ink-soft)]">
            <p className="first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-[4.2rem] first-letter:leading-[0.8] first-letter:text-[var(--ink)]">
              Evermore began with a simple observation: we are extraordinary at documenting our achievements and
              remarkably bad at keeping our lives. The photographs live in three different phones. The poems are
              in a notebook under the bed. The important conversations survive only as a feeling.
            </p>
            <p>
              This is not another productivity system. There is nothing to optimise here, no streak to protect, no
              audience to grow. There is only the quiet pleasure of putting a day somewhere it can be found again.
            </p>
            <p>
              We believe a life is made mostly of ordinary days: the light in a kitchen, a song on a train, the way
              someone says your name. Evermore gives those days a home, and gives you the tools to walk back through
              them years later.
            </p>
            <div className="border-l border-[var(--rose)] pl-6 font-serif text-[15px] italic text-[var(--ink)]">
              “A home for everything you&apos;ve ever been.”
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-[var(--line)] bg-[var(--paper-2)]">
        <div className="mx-auto grid max-w-[1100px] gap-10 px-5 py-20 sm:grid-cols-3 sm:px-8">
          {[
            { n: "I", t: "Keep, don't perform", d: "No feed, no likes, no followers. Your life is not content." },
            { n: "II", t: "Softly structured", d: "Enough form to find things again; never enough to feel like admin." },
            { n: "III", t: "Private by default", d: "Every page begins closed. Sharing is a deliberate act, always." },
          ].map((item) => (
            <div key={item.n}>
              <p className="font-display text-[13px] italic text-[var(--olive)]">{item.n}.</p>
              <h2 className="mt-2 font-display text-[1.8rem]">{item.t}</h2>
              <p className="mt-2 text-[13px] leading-relaxed text-[var(--ink-soft)]">{item.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1100px] px-5 py-20 text-center sm:px-8">
        <h2 className="font-display text-[clamp(2.3rem,4.5vw,3.8rem)]">Come in and stay a while.</h2>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/auth?mode=signup"><Button size="lg">Begin your story</Button></Link>
          <Link href="/demo"><Button size="lg" variant="outline">Explore a sample home</Button></Link>
        </div>
      </section>

      <footer className="border-t border-[var(--line)]">
        <div className="mx-auto flex max-w-[1100px] flex-col items-center justify-between gap-3 px-5 py-8 text-[10px] uppercase tracking-[0.14em] text-[var(--ink-faint)] sm:flex-row sm:px-8">
          <Logo className="text-[26px]" />
          <span>© {new Date().getFullYear()} Evermore · Private by design</span>
        </div>
      </footer>
    </main>
  );
}
