import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Camera,
  Download,
  EyeOff,
  Feather,
  Lock,
  Mic,
  Quote,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { SiteNav } from "@/components/site-nav";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui";
import { Logo } from "@/components/logo";

export default function LandingPage() {
  return (
    <main className="overflow-x-clip">
      <SiteNav />

      {/* ── HERO ───────────────────────────────────────────── */}
      <section className="relative pt-[118px] sm:pt-[136px]">
        <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[720px] bg-[radial-gradient(ellipse_at_78%_18%,rgba(183,164,139,0.22),transparent_58%)]" />
        <div className="mx-auto grid max-w-[1320px] items-center gap-14 px-5 pb-16 sm:px-8 lg:grid-cols-[1.04fr_0.96fr] lg:gap-10 lg:pb-28">
          <div className="animate-fade-up">
            <div className="mb-7 flex items-center gap-3">
              <span className="h-px w-8 bg-[var(--rose)]" />
              <p className="u-label">A private home for your life</p>
            </div>
            <h1 className="font-display text-[clamp(3rem,6.6vw,5.9rem)] leading-[0.96] tracking-[-0.02em]">
              Some moments
              <br />
              deserve <em className="font-light italic text-[var(--olive)]">more</em>
              <br />
              than a memory.
            </h1>
            <p className="mt-8 max-w-[27rem] font-serif text-[15.5px] leading-[1.85] text-[var(--ink-soft)]">
              Evermore is a quiet place to keep your journals, photographs, poetry, letters and the ordinary
              Tuesdays — so that the whole of your life has somewhere to stay.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link href="/auth?mode=signup">
                <Button size="lg" className="w-full sm:w-auto">
                  Begin your story <ArrowRight size={14} strokeWidth={1.5} />
                </Button>
              </Link>
              <Link
                href="/demo"
                className="group inline-flex items-center justify-center gap-2 px-2 py-3 font-sans text-[12px] tracking-[0.05em] text-[var(--ink-soft)] transition-colors hover:text-[var(--ink)] sm:justify-start"
              >
                <span className="border-b border-[var(--line-strong)] pb-0.5 transition-colors group-hover:border-[var(--ink)]">
                  Wander through a sample home
                </span>
                <ArrowRight size={13} strokeWidth={1.5} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
            <div className="mt-11 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[var(--line)] pt-5 text-[10.5px] tracking-[0.12em] uppercase text-[var(--ink-faint)]">
              <span className="inline-flex items-center gap-1.5">
                <Lock size={11} strokeWidth={1.5} /> Private by default
              </span>
              <span className="hidden h-3 w-px bg-[var(--line)] sm:block" />
              <span>No feed · No followers</span>
              <span className="hidden h-3 w-px bg-[var(--line)] sm:block" />
              <span>Yours to keep</span>
            </div>
          </div>

          {/* Collage */}
          <div className="relative mx-auto h-[420px] w-full max-w-[520px] sm:h-[540px] lg:h-[620px]">
            <div className="absolute inset-x-[8%] top-[6%] bottom-[4%] rounded-t-full border border-[var(--line)]" />
            <div className="photo-frame absolute right-0 top-0 w-[58%] rotate-[2.2deg]">
              <div className="relative aspect-[3/4] w-full overflow-hidden">
                <Image
                  src="/photos/p15.jpg"
                  alt="A woman laughing in a blue doorway"
                  fill
                  priority
                  sizes="(max-width: 1024px) 60vw, 320px"
                  className="object-cover"
                />
              </div>
              <p className="px-1 pb-1 pt-2.5 text-center font-serif text-[10.5px] italic text-[var(--ink-faint)]">
                Mara, in the blue doorway — 2023
              </p>
            </div>
            <div className="photo-frame absolute bottom-[6%] left-0 w-[57%] -rotate-[3deg]">
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <Image
                  src="/photos/p01.jpg"
                  alt="Mountain peaks above a sea of clouds at sunrise"
                  fill
                  sizes="(max-width: 1024px) 55vw, 300px"
                  className="object-cover"
                />
              </div>
              <p className="px-1 pb-1 pt-2.5 text-center font-serif text-[10.5px] italic text-[var(--ink-faint)]">
                Above the cloud line, 5:40am
              </p>
            </div>
            <div className="photo-frame absolute left-[2%] top-[3%] w-[29%] rotate-[-6deg] sm:left-[4%]">
              <div className="relative aspect-square w-full overflow-hidden">
                <Image
                  src="/photos/p05.jpg"
                  alt="Orange poppies against a blue sky"
                  fill
                  sizes="(max-width: 1024px) 30vw, 150px"
                  className="object-cover"
                />
              </div>
            </div>
            <div className="absolute right-[3%] bottom-[1%] w-[42%] rotate-[1.5deg] bg-[var(--paper-3)] px-4 py-4 shadow-[0_18px_40px_-24px_rgba(48,40,32,0.5)] sm:right-[6%]">
              <span className="u-label">a note to self</span>
              <p className="mt-2 font-serif text-[13px] italic leading-relaxed text-[var(--ink-soft)]">
                “for the days that don&apos;t photograph well, and the years that do.”
              </p>
            </div>
            <div className="absolute -left-1 bottom-[1%] hidden -rotate-90 items-center gap-2 text-[9px] uppercase tracking-[0.2em] text-[var(--ink-faint)] lg:flex">
              <span className="h-px w-10 bg-[var(--line-strong)]" />
              A private archive, est. 2026
            </div>
          </div>
        </div>
      </section>

      {/* ── PHILOSOPHY ─────────────────────────────────────── */}
      <section id="philosophy" className="relative border-y border-[var(--line)] bg-[var(--paper-2)]">
        <div className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 sm:py-28">
          <div className="grid gap-14 lg:grid-cols-[0.42fr_1fr] lg:gap-24">
            <Reveal>
              <p className="u-label mb-6">I. The philosophy</p>
              <p className="max-w-[15rem] font-serif text-[13px] italic leading-relaxed text-[var(--ink-soft)]">
                A life is not made of highlights. It is made of small, unremarkable, unrepeatable days.
              </p>
            </Reveal>
            <div>
              <Reveal>
                <h2 className="max-w-4xl font-display text-[clamp(2.3rem,4.4vw,4rem)] leading-[1.06]">
                  The things we think we&apos;ll remember are rarely the things we do.
                  <span className="text-[var(--ink-faint)]"> So we keep them somewhere.</span>
                </h2>
              </Reveal>
              <Reveal delay={0.1}>
                <div className="mt-12 grid gap-9 border-t border-[var(--line)] pt-10 sm:grid-cols-3">
                  {[
                    {
                      no: "I",
                      title: "Thoughts",
                      text: "The half-formed idea, the sentence you overheard, the thing you finally understood on the walk home.",
                    },
                    {
                      no: "II",
                      title: "Photographs",
                      text: "Not only the beautiful ones. The blurry kitchen light, the wrong exposure, the last picture of someone.",
                    },
                    {
                      no: "III",
                      title: "Ordinary days",
                      text: "Grocery lists and rain and the particular weight of a Sunday. They are the texture of a life.",
                    },
                  ].map((item) => (
                    <div key={item.no}>
                      <p className="font-display text-[13px] italic text-[var(--olive)]">{item.no}.</p>
                      <h3 className="mt-2 text-[1.55rem]">{item.title}</h3>
                      <p className="mt-2 text-[13px] leading-relaxed text-[var(--ink-soft)]">{item.text}</p>
                    </div>
                  ))}
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ── YOUR DAYS ──────────────────────────────────────── */}
      <section id="days" className="mx-auto max-w-[1320px] px-5 py-24 sm:px-8 sm:py-32">
        <div className="grid items-center gap-16 lg:grid-cols-2 lg:gap-24">
          <Reveal>
            <p className="u-label mb-5">II. Your days</p>
            <h2 className="font-display text-[clamp(2.6rem,4.5vw,4.2rem)] leading-[1.02]">
              Some days are chapters.
              <br />
              <em className="italic text-[var(--olive)]">Some are a single line.</em>
            </h2>
            <p className="mt-7 max-w-md font-serif text-[15px] leading-[1.9] text-[var(--ink-soft)]">
              Every date has its own quiet page. Add a note, a paragraph, a poem, a voice recording, a photograph,
              a person you spent the afternoon with. Nothing is compulsory. Miss a day and the page simply waits.
            </p>
            <div className="mt-9 space-y-3.5 border-t border-[var(--line)] pt-7">
              {[
                ["Blocks, not forms", "Build the day however it arrived."],
                ["Autosave, always", "Every word kept the moment you write it."],
                ["A page per date", "Never lose a memory to the wrong folder."],
              ].map(([title, text]) => (
                <div key={title} className="flex items-baseline gap-4">
                  <span className="h-1 w-1 shrink-0 translate-y-[-3px] rounded-full bg-[var(--rose)]" />
                  <p className="text-[13px] text-[var(--ink-soft)]">
                    <span className="font-medium text-[var(--ink)]">{title}.</span> {text}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.12} className="relative">
            <div className="absolute -inset-6 -z-10 rounded-[2px] border border-[var(--line)]" />
            <div className="paper-card grain-card relative px-6 py-8 shadow-[var(--shadow-soft)] sm:px-10 sm:py-11">
              <div className="flex items-start justify-between border-b border-[var(--line)] pb-5">
                <div>
                  <p className="u-label">Friday · 14 June</p>
                  <h3 className="mt-2 font-display text-[2.1rem] leading-none">Lago di Braies</h3>
                </div>
                <span className="text-[10px] tracking-[0.1em] uppercase text-[var(--olive)]">saved</span>
              </div>
              <p className="mt-6 font-serif text-[14.5px] leading-[1.85] text-[var(--ink)]">
                We hired a wooden boat for an hour. The water was so clear it looked like a rumour of water.
              </p>
              <div className="relative mt-6 w-[86%] -rotate-1 border border-[var(--line)] bg-[var(--paper)] p-2">
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <Image src="/photos/p09.jpg" alt="A wooden boat on a turquoise alpine lake" fill sizes="480px" className="object-cover" />
                </div>
                <p className="pt-2 font-serif text-[10px] italic text-[var(--ink-faint)]">
                  the boatman&apos;s second lap
                </p>
              </div>
              <div className="ml-auto mt-5 w-[88%] border-l border-[var(--rose)] pl-5">
                <p className="font-serif text-[13.5px] italic leading-relaxed text-[var(--ink-soft)]">
                  “I keep thinking about how we almost didn&apos;t come.”
                </p>
              </div>
              <div className="mt-7 flex items-center justify-between border-t border-[var(--line)] pt-4">
                <div className="flex -space-x-2">
                  {["p15", "p05"].map((p) => (
                    <div key={p} className="relative h-6 w-6 overflow-hidden rounded-full border border-[var(--paper-3)]">
                      <Image src={`/photos/${p}.jpg`} alt="" fill sizes="24px" className="object-cover" />
                    </div>
                  ))}
                  <span className="ml-3 self-center text-[10px] tracking-[0.08em] uppercase text-[var(--ink-faint)]">
                    People · Places
                  </span>
                </div>
                <span className="u-label">1 of 3 moments</span>
              </div>
            </div>
            <div className="absolute -bottom-6 -left-4 -rotate-2 border border-[var(--line)] bg-[var(--paper-3)] px-4 py-3 shadow-[0_12px_30px_-18px_rgba(0,0,0,0.4)] sm:-left-8">
              <p className="font-serif text-[12px] italic text-[var(--ink-soft)]">a voice note · 1:42</p>
              <div className="mt-1.5 flex items-end gap-[3px]">
                {[5, 9, 14, 8, 17, 11, 6, 13, 9, 16, 7, 12, 5, 10, 4].map((h, i) => (
                  <span key={i} className="w-[2px] bg-[var(--olive)]" style={{ height: h }} />
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── MEMORIES ───────────────────────────────────────── */}
      <section id="memories" className="border-y border-[var(--line)] bg-[var(--paper-2)]">
        <div className="mx-auto max-w-[1320px] px-5 py-24 sm:px-8 sm:py-32">
          <Reveal className="mb-14 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="u-label mb-5">III. Your memories</p>
              <h2 className="max-w-2xl font-display text-[clamp(2.5rem,4.6vw,4.2rem)] leading-[1.03]">
                A photograph is a small argument <em className="italic text-[var(--olive)]">against forgetting.</em>
              </h2>
            </div>
            <p className="max-w-xs font-serif text-[13.5px] italic leading-relaxed text-[var(--ink-soft)]">
              Photographs, film, voice notes and screenshots — gathered into one archive you can wander.
            </p>
          </Reveal>

          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-12">
            {[
              { src: "p03", cap: "Low tide, late July", cls: "lg:col-span-4 aspect-[4/5]" },
              { src: "p16", cap: "The woods at Nonna's", cls: "lg:col-span-5 aspect-square lg:mt-10" },
              { src: "p07", cap: "First snow on the ridge", cls: "lg:col-span-3 aspect-[3/4] lg:mt-20" },
              { src: "p11", cap: "Light through the larches", cls: "lg:col-span-3 aspect-[4/5] lg:-mt-6" },
              { src: "p13", cap: "Fog over the valley", cls: "col-span-2 lg:col-span-5 aspect-[16/9] lg:-mt-2" },
              { src: "p02", cap: "The field at the end of the lane", cls: "lg:col-span-4 aspect-[4/5] lg:mt-6" },
            ].map((img, i) => (
              <Reveal key={img.src} delay={i * 0.05} className={`${img.cls} group relative overflow-hidden bg-[var(--paper-3)] p-2`}>
                <div className="relative h-full w-full overflow-hidden">
                  <Image
                    src={`/photos/${img.src}.jpg`}
                    alt={img.cap}
                    fill
                    sizes="(max-width: 640px) 50vw, 33vw"
                    className="object-cover transition-transform duration-[1.4s] ease-out group-hover:scale-[1.035]"
                  />
                </div>
                <div className="pointer-events-none absolute inset-x-2 bottom-2 flex items-end justify-between bg-gradient-to-t from-[rgba(30,24,19,0.55)] to-transparent px-3 pb-2 pt-10">
                  <span className="font-serif text-[11.5px] italic text-[#f0e9dc]">{img.cap}</span>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-[11px] tracking-[0.1em] uppercase text-[var(--ink-faint)]">
            <span>Masonry archive</span>
            <span className="h-3 w-px bg-[var(--line-strong)]" />
            <span>Tagged &amp; searchable</span>
            <span className="h-3 w-px bg-[var(--line-strong)]" />
            <span>Curated into collections</span>
            <span className="h-3 w-px bg-[var(--line-strong)]" />
            <span>Videos &amp; voice recordings</span>
          </Reveal>
        </div>
      </section>

      {/* ── TIMELINE ───────────────────────────────────────── */}
      <section id="timeline" className="mx-auto max-w-[1320px] px-5 py-24 sm:px-8 sm:py-32">
        <div className="grid gap-16 lg:grid-cols-[0.85fr_1.15fr] lg:gap-24">
          <Reveal>
            <div className="lg:sticky lg:top-28">
              <p className="u-label mb-5">IV. Your life timeline</p>
              <h2 className="font-display text-[clamp(2.6rem,4.5vw,4.2rem)] leading-[1.02]">
                See your life
                <br />
                <em className="italic text-[var(--olive)]">as it happened.</em>
              </h2>
              <p className="mt-7 max-w-sm font-serif text-[15px] leading-[1.9] text-[var(--ink-soft)]">
                Days become months. Months become years. Without turning anything into a score, Evermore quietly
                arranges your life into a history you can walk back through.
              </p>
              <div className="mt-8 border-t border-[var(--line)] pt-6">
                <p className="font-serif text-[13px] italic leading-relaxed text-[var(--ink-soft)]">
                  “I had forgotten the year I wrote nothing but poems on the train.”
                </p>
              </div>
            </div>
          </Reveal>

          <div className="relative">
            <div className="absolute bottom-2 left-[7px] top-2 w-px bg-[var(--line-strong)] sm:left-[9px]" />
            {[
              {
                year: "2026",
                entries: [
                  { date: "14 June", title: "Lago di Braies", text: "A borrowed boat, a long afternoon, two photographs kept.", photo: "p09" },
                  { date: "22 March", title: "The poppies came back", text: "Three new flowers by the back gate. Mum called about a bakery.", photo: "p05" },
                ],
              },
              {
                year: "2025",
                entries: [
                  { date: "30 November", title: "The first snow", text: "Woke before the alarm because the room had gone that particular blue.", photo: "p07" },
                  { date: "19 July", title: "Low tide", text: "Walked out further than I meant to. Sand warm, horizon endless.", photo: "p03" },
                ],
              },
              {
                year: "2024",
                entries: [
                  { date: "3 October", title: "Moving day", text: "Two suitcases, one box of books, one box of things I couldn't explain.", photo: "p14" },
                ],
              },
            ].map((group, gi) => (
              <Reveal key={group.year} delay={gi * 0.06} className="relative pl-10 sm:pl-14">
                <div className="absolute left-0 top-1.5 h-[18px] w-[18px] rounded-full border border-[var(--line-strong)] bg-[var(--paper)] p-[4px]">
                  <div className="h-full w-full rounded-full bg-[var(--rose)]" />
                </div>
                <div className="pb-12">
                  <h3 className="font-display text-[2.4rem] leading-none text-[var(--ink)]">{group.year}</h3>
                  <div className="mt-6 space-y-8 border-l border-[var(--line)] pl-0">
                    {group.entries.map((e) => (
                      <div key={e.title} className="group grid grid-cols-[1fr_auto] gap-5 border-b border-[var(--line)] pb-7">
                        <div>
                          <p className="u-label mb-2">{e.date}</p>
                          <h4 className="font-display text-[1.45rem] leading-tight">{e.title}</h4>
                          <p className="mt-1.5 max-w-md font-serif text-[12.5px] italic leading-relaxed text-[var(--ink-soft)]">
                            {e.text}
                          </p>
                        </div>
                        <div className="relative h-16 w-16 shrink-0 overflow-hidden border border-[var(--line)] p-1 sm:h-20 sm:w-24">
                          <div className="relative h-full w-full overflow-hidden">
                            <Image src={`/photos/${e.photo}.jpg`} alt="" fill sizes="100px" className="object-cover grayscale-[35%] transition-all duration-700 group-hover:grayscale-0" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── REFLECTIONS ────────────────────────────────────── */}
      <section id="reflections" className="bg-[var(--walnut)] text-[var(--paper)]">
        <div className="mx-auto max-w-[1320px] px-5 py-24 sm:px-8 sm:py-32">
          <div className="grid gap-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-24">
            <Reveal>
              <div className="flex items-center gap-3">
                <Sparkles size={13} strokeWidth={1.5} className="text-[var(--rose)]" />
                <p className="font-sans text-[10px] uppercase tracking-[0.24em] text-[var(--photo)]">V. Reflections</p>
              </div>
              <h2 className="mt-5 font-display text-[clamp(2.6rem,4.5vw,4.3rem)] leading-[1.02]">
                A quiet companion
                <br />
                <em className="italic text-[var(--rose)]">for looking back.</em>
              </h2>
              <p className="mt-7 max-w-md font-serif text-[15px] leading-[1.9] text-[var(--paper)]/70">
                Evermore can draw your months and years into a gentle summary, find the themes running quietly
                through your writing, and bring an old day back to the surface. It reads only what you allow it
                to read — and it never invents a memory.
              </p>
              <div className="mt-9 space-y-3">
                {[
                  "Monthly & yearly summaries",
                  "Recurring themes, drawn from your words",
                  "On this day, rediscovered",
                  "Natural-language memory search",
                  "Sources cited beneath every reflection",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-3 border-b border-[var(--paper)]/10 pb-3">
                    <span className="h-1 w-1 rounded-full bg-[var(--rose)]" />
                    <span className="text-[12.5px] tracking-[0.02em] text-[var(--paper)]/75">{item}</span>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal delay={0.12}>
              <div className="grain-card relative bg-[#f0e9dc] px-6 py-8 text-[#42372d] shadow-[0_40px_90px_-40px_rgba(0,0,0,0.7)] sm:px-10 sm:py-10">
                <div className="flex items-start justify-between border-b border-[#42372d]/15 pb-5">
                  <div>
                    <p className="font-sans text-[9.5px] uppercase tracking-[0.22em] text-[#948574]">A reflection · 2025</p>
                    <h3 className="mt-2 font-display text-[2rem] leading-tight">The year you learned to stay</h3>
                  </div>
                  <Quote size={20} strokeWidth={1} className="mt-1 text-[#b7a48b]" />
                </div>
                <div className="mt-6 space-y-4 font-serif text-[13.5px] leading-[1.85] text-[#42372d]/85">
                  <p>
                    You wrote most often on Sunday evenings, usually after rain. Across forty-one entries, the
                    words that returned most were <em>light</em>, <em>kitchen</em>, <em>quiet</em> and <em>home</em>.
                  </p>
                  <p>
                    In November you kept returning to the idea of staying somewhere long enough to be known.
                    By the end of the year, the entries had grown shorter — but they had also grown calmer.
                  </p>
                </div>
                <div className="mt-7 border-t border-[#42372d]/15 pt-4">
                  <p className="font-sans text-[9.5px] uppercase tracking-[0.18em] text-[#948574]">Grounded in 41 entries</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {["30 November", "19 July", "12 May", "+ 38 more"].map((s) => (
                      <span key={s} className="border border-[#42372d]/15 px-2 py-0.5 font-sans text-[9.5px] text-[#6f6152]">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="mt-6 flex items-center gap-2 border-t border-[#42372d]/15 pt-4 text-[9.5px] uppercase tracking-[0.14em] text-[#948574]">
                  <Lock size={10} /> Generated only from content you allowed
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── PRIVACY ────────────────────────────────────────── */}
      <section id="privacy" className="mx-auto max-w-[1320px] px-5 py-24 sm:px-8 sm:py-32">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="u-label mb-5">VI. Privacy</p>
          <h2 className="font-display text-[clamp(2.5rem,4.6vw,4.2rem)] leading-[1.04]">
            This is a home, <em className="italic text-[var(--olive)]">not a stage.</em>
          </h2>
          <p className="mx-auto mt-6 max-w-xl font-serif text-[15px] leading-[1.9] text-[var(--ink-soft)]">
            Everything you write begins private. There is no public feed, no follower count, no algorithm deciding
            what your life is worth. You choose if, when and with whom a page is shared.
          </p>
        </Reveal>

        <div className="mt-16 grid gap-px border border-[var(--line)] bg-[var(--line)] sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Lock, title: "Private by default", text: "New entries are visible only to you until you decide otherwise." },
            { icon: EyeOff, title: "No audience", text: "No likes, no followers, no metrics. Nothing is performed here." },
            { icon: ShieldCheck, title: "You control AI access", text: "Reflections run only on the content you have explicitly allowed." },
            { icon: Download, title: "Yours to take", text: "Export everything at any time. Delete your account and its contents completely." },
          ].map((item, i) => (
            <Reveal key={item.title} delay={i * 0.06} className="bg-[var(--paper)] p-7 sm:p-8">
              <item.icon size={17} strokeWidth={1.3} className="text-[var(--olive)]" />
              <h3 className="mt-5 font-display text-[1.5rem]">{item.title}</h3>
              <p className="mt-2 text-[12.5px] leading-relaxed text-[var(--ink-soft)]">{item.text}</p>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-8 flex flex-wrap items-center justify-center gap-x-7 gap-y-2 text-[10.5px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
          <span className="inline-flex items-center gap-1.5"><Trash2 size={11} /> Account deletion</span>
          <span className="inline-flex items-center gap-1.5"><Download size={11} /> Full data export</span>
          <span className="inline-flex items-center gap-1.5"><Lock size={11} /> Encrypted at rest in Supabase</span>
        </Reveal>
      </section>

      {/* ── CLOSING ────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-t border-[var(--line)] bg-[var(--paper-2)]">
        <div className="mx-auto max-w-[1320px] px-5 pb-16 pt-24 sm:px-8 sm:pb-20 sm:pt-32">
          <Reveal className="text-center">
            <div className="mb-8 flex justify-center gap-3 opacity-80">
              {["p01", "p15", "p09"].map((p, i) => (
                <div
                  key={p}
                  className={`relative h-16 w-12 overflow-hidden border-2 border-[var(--paper-3)] shadow-sm sm:h-24 sm:w-20 ${
                    i === 1 ? "-translate-y-2 rotate-1" : i === 0 ? "-rotate-3" : "rotate-2"
                  }`}
                >
                  <Image src={`/photos/${p}.jpg`} alt="" fill sizes="90px" className="object-cover" />
                </div>
              ))}
            </div>
            <h2 className="mx-auto max-w-4xl font-display text-[clamp(2.9rem,6.5vw,5.6rem)] leading-[0.98]">
              Your story is still
              <br />
              <em className="italic text-[var(--olive)]">being written.</em>
            </h2>
            <p className="mx-auto mt-6 max-w-md font-serif text-[14.5px] leading-relaxed text-[var(--ink-soft)]">
              Start with today. One sentence is enough. The rest will gather around it.
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/auth?mode=signup">
                <Button size="lg">
                  Begin your story <ArrowRight size={14} strokeWidth={1.5} />
                </Button>
              </Link>
              <Link href="/demo">
                <Button size="lg" variant="outline">
                  Explore the sample home
                </Button>
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[10px] uppercase tracking-[0.14em] text-[var(--ink-faint)]">
              <span className="inline-flex items-center gap-1.5"><Feather size={11} /> Journal</span>
              <span className="inline-flex items-center gap-1.5"><Camera size={11} /> Photographs</span>
              <span className="inline-flex items-center gap-1.5"><Mic size={11} /> Voice</span>
              <span className="inline-flex items-center gap-1.5"><BookOpen size={11} /> Writing</span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── FOOTER ─────────────────────────────────────────── */}
      <footer className="border-t border-[var(--line)] bg-[var(--paper)]">
        <div className="mx-auto max-w-[1320px] px-5 py-12 sm:px-8">
          <div className="flex flex-col gap-10 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <Logo className="text-[32px]" />
              <p className="mt-2 font-serif text-[12px] italic text-[var(--ink-faint)]">
                A home for everything you&apos;ve ever been.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-x-14 gap-y-3 text-[12px] text-[var(--ink-soft)] sm:grid-cols-3">
              <Link href="/about" className="hover:text-[var(--ink)]">About</Link>
              <a href="#philosophy" className="hover:text-[var(--ink)]">Philosophy</a>
              <a href="#privacy" className="hover:text-[var(--ink)]">Privacy</a>
              <Link href="/auth?mode=signin" className="hover:text-[var(--ink)]">Sign in</Link>
              <Link href="/auth?mode=signup" className="hover:text-[var(--ink)]">Create account</Link>
              <Link href="/demo" className="hover:text-[var(--ink)]">Sample home</Link>
            </div>
          </div>
          <div className="mt-10 flex flex-col gap-2 border-t border-[var(--line)] pt-5 text-[10px] uppercase tracking-[0.12em] text-[var(--ink-faint)] sm:flex-row sm:justify-between">
            <span>© {new Date().getFullYear()} Evermore</span>
            <span>Private by design · No feed · No followers</span>
          </div>
        </div>
      </footer>
    </main>
  );
}
