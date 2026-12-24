import { formatMedium, formatMonthYear, MONTHS, monthKeyLabel, yearOf } from "./dates";
import { stripHtml } from "./upload";
import type { Entry, MediaAsset, ReflectionSource } from "./types";

const STOPWORDS = new Set(
  `the and that with just have this from they were been when what about there their which would could should into over after before because still very really like some more than then them these those your you're we're i'm don't didn't doesn't it's wasn't weren't isn't aren't there's here's she he his her hers him hers our ours out off our who whom whose will shall can may might must also only even ever never always sometimes something anything nothing everything someone anyone everyone day days today tonight morning evening night week month year years thing things want wanted know knew think thought feel felt make made take took come came went going get got said says say look looked see seen saw very much many little long way back down up around through between under again once now new old good great small big first last next other same another while where why how all any both each few own too s t don now`.split(
    /\s+/,
  ),
);

export interface ReflectionDraft {
  kind: "monthly" | "yearly" | "themes" | "search" | "chapter" | "onthisday";
  title: string;
  body: string;
  sources: ReflectionSource[];
  query?: string;
}

function entryText(entry: Entry): string {
  const parts = [entry.title, entry.tags.join(" ")];
  entry.blocks.forEach((b) => {
    if (b.html) parts.push(stripHtml(b.html));
    if (b.caption) parts.push(b.caption);
    if (b.title) parts.push(b.title);
    if (b.meta) parts.push(Object.values(b.meta).join(" "));
  });
  return parts.join(" ").replace(/\s+/g, " ").trim();
}

export function wordCount(entry: Entry): number {
  return entryText(entry).split(/\s+/).filter(Boolean).length;
}

export function topThemes(entries: Entry[], limit = 6): { word: string; count: number; example: { entry: Entry; quote: string } }[] {
  const counts = new Map<string, number>();
  const examples = new Map<string, { entry: Entry; quote: string }>();
  for (const entry of entries) {
    const text = entryText(entry);
    const seenInEntry = new Set<string>();
    const tokens = text.toLowerCase().match(/[a-zA-Z][a-zA-Z'-]{3,}/g) || [];
    for (const token of tokens) {
      if (STOPWORDS.has(token) || token.includes("'")) continue;
      counts.set(token, (counts.get(token) || 0) + 1);
      if (!seenInEntry.has(token)) {
        seenInEntry.add(token);
        if (!examples.has(token)) {
          const sentence = bestQuote(entry, token) || firstSentence(entry);
          if (sentence) examples.set(token, { entry, quote: sentence });
        }
      }
    }
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([word, count]) => ({ word, count, example: examples.get(word)! }))
    .filter((x) => Boolean(x.example));
}

function sentences(entry: Entry): string[] {
  return entryText(entry)
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 30 && s.length < 260);
}

function firstSentence(entry: Entry): string {
  return sentences(entry)[0] || "";
}

function bestQuote(entry: Entry, word: string): string {
  return sentences(entry).find((s) => s.toLowerCase().includes(word)) || "";
}

function quoteFrom(entries: Entry[], seed = 0): { entry: Entry; quote: string } | null {
  const candidates = entries
    .map((entry) => ({ entry, quote: sentences(entry).sort((a, b) => b.length - a.length)[0] || "" }))
    .filter((c) => c.quote);
  if (candidates.length === 0) return null;
  return candidates[seed % candidates.length];
}

function sourcesOf(entries: Entry[]): ReflectionSource[] {
  return entries.slice(0, 30).map((e) => ({ entryId: e.id, date: e.date, title: e.title || "Untitled moment" }));
}

function photosIn(entries: Entry[]): number {
  return entries.reduce((acc, e) => acc + e.blocks.filter((b) => b.type === "photo").length, 0);
}

function milestonesIn(entries: Entry[]): string[] {
  return entries.flatMap((e) =>
    e.blocks.filter((b) => b.type === "event").map((b) => `${b.title || "A milestone"} (${formatMedium(e.date)})`),
  );
}

function namesIn(entries: Entry[]): string[] {
  const set = new Set<string>();
  entries.forEach((e) => e.blocks.filter((b) => b.type === "person" && b.title).forEach((b) => set.add(b.title!)));
  return Array.from(set);
}

function placesIn(entries: Entry[]): string[] {
  const set = new Set<string>();
  entries.forEach((e) => e.blocks.filter((b) => b.type === "place" && b.title).forEach((b) => set.add(b.title!)));
  return Array.from(set);
}

function themeSentence(entries: Entry[]): string {
  const themes = topThemes(entries, 4);
  if (themes.length === 0) return "";
  const words = themes.map((t) => t.word);
  const list = words.length > 1 ? `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}` : words[0];
  return `The words that returned most often were ${list}. That is a record of language, not a verdict on the life.`;
}

export function generateMonthly(entries: Entry[], monthKey: string): ReflectionDraft | null {
  const monthEntries = entries.filter((e) => e.date.startsWith(monthKey));
  if (monthEntries.length === 0) return null;
  const [year, month] = monthKey.split("-");
  const days = new Set(monthEntries.map((e) => e.date)).size;
  const words = monthEntries.reduce((acc, e) => acc + wordCount(e), 0);
  const photos = photosIn(monthEntries);
  const themes = topThemes(monthEntries, 2);
  const title = themes.length ? `The month of ${themes[0].word}${themes[1] ? ` and ${themes[1].word}` : ""}` : `The shape of ${MONTHS[Number(month) - 1]}`;

  const paragraphs: string[] = [];
  paragraphs.push(
    `In ${MONTHS[Number(month) - 1]} ${year}, you kept ${monthEntries.length} ${monthEntries.length === 1 ? "entry" : "entries"} across ${days} ${days === 1 ? "day" : "days"}${photos ? `, with ${photos} ${photos === 1 ? "photograph" : "photographs"}` : ""}. Together they hold ${words.toLocaleString("en-GB")} words.`,
  );
  const t = themeSentence(monthEntries);
  if (t) paragraphs.push(t);

  const quote = quoteFrom(monthEntries, Number(month));
  if (quote) paragraphs.push(`On ${formatMedium(quote.entry.date)}, you wrote:\n\n“${quote.quote}”`);

  const milestones = milestonesIn(monthEntries);
  if (milestones.length) paragraphs.push(`You marked ${milestones.slice(0, 3).join("; ")}.`);

  const people = namesIn(monthEntries);
  const places = placesIn(monthEntries);
  if (people.length) paragraphs.push(`The people named in this month: ${people.join(", ")}.`);
  if (places.length) paragraphs.push(`The places that appear: ${places.join(", ")}.`);

  if (monthEntries.length <= 2) {
    paragraphs.push("Some months are held in a single entry, or in a photograph without many words. That is still a month lived.");
  }

  return { kind: "monthly", title, body: paragraphs.join("\n\n"), sources: sourcesOf(monthEntries) };
}

export function generateYearly(entries: Entry[], year: string): ReflectionDraft | null {
  const yearEntries = entries.filter((e) => yearOf(e.date) === year);
  if (yearEntries.length === 0) return null;
  const days = new Set(yearEntries.map((e) => e.date)).size;
  const months = Array.from(new Set(yearEntries.map((e) => e.date.slice(5, 7)))).sort();
  const words = yearEntries.reduce((acc, e) => acc + wordCount(e), 0);
  const photos = photosIn(yearEntries);
  const themes = topThemes(yearEntries, 4);

  const paragraphs: string[] = [];
  paragraphs.push(
    `Across ${year}, you kept ${yearEntries.length} ${yearEntries.length === 1 ? "entry" : "entries"} on ${days} different ${days === 1 ? "day" : "days"}, reaching into ${months.length} ${months.length === 1 ? "month" : "months"} of the year. The archive holds ${words.toLocaleString("en-GB")} words and ${photos} ${photos === 1 ? "photograph" : "photographs"} from these months.`,
  );
  const t = themeSentence(yearEntries);
  if (t) paragraphs.push(t);

  const quote = quoteFrom(yearEntries, Number(year));
  if (quote) paragraphs.push(`One line from ${formatMedium(quote.entry.date)}:\n\n“${quote.quote}”`);

  const milestones = milestonesIn(yearEntries);
  if (milestones.length) paragraphs.push(`The year's marked events: ${milestones.slice(0, 4).join("; ")}${milestones.length > 4 ? `, and ${milestones.length - 4} more` : ""}.`);

  const people = namesIn(yearEntries);
  if (people.length) paragraphs.push(`People who appear in the writing: ${people.slice(0, 6).join(", ")}.`);

  const sparseMonths = 12 - months.length;
  if (sparseMonths > 0) {
    paragraphs.push(`${sparseMonths} ${sparseMonths === 1 ? "month has" : "months have"} no entries. Silence is part of the record too.`);
  }

  return { kind: "yearly", title: `${year} in review`, body: paragraphs.join("\n\n"), sources: sourcesOf(yearEntries) };
}

export function generateThemes(entries: Entry[]): ReflectionDraft | null {
  if (entries.length === 0) return null;
  const themes = topThemes(entries, 6);
  if (themes.length === 0) return null;
  const paragraphs = [
    `Across ${entries.length} ${entries.length === 1 ? "entry" : "entries"}, certain words return more often than others. These are frequencies in the writing, offered for noticing rather than as conclusions.`,
  ];
  themes.forEach((theme) => {
    paragraphs.push(
      `${theme.word} — ${theme.count} ${theme.count === 1 ? "appearance" : "appearances"}\n\n“${theme.example.quote}” (${formatMedium(theme.example.entry.date)})`,
    );
  });
  return {
    kind: "themes",
    title: "What returned most often",
    body: paragraphs.join("\n\n"),
    sources: sourcesOf(Array.from(new Map(themes.map((t) => [t.example.entry.id, t.example.entry])).values())),
  };
}

export function generatePersonal(entries: Entry[]): ReflectionDraft | null {
  const recent = [...entries].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 9);
  if (recent.length === 0) return null;
  const themes = topThemes(recent, 3);
  const quote = quoteFrom(recent, 1);
  const paragraphs: string[] = [];
  paragraphs.push(
    `Looking across your ${recent.length} most recent entries — from ${formatMedium(recent[recent.length - 1].date)} to ${formatMedium(recent[0].date)} — here is what is actually written there.`,
  );
  if (themes.length) {
    paragraphs.push(
      `The words that recur are ${themes.map((t) => t.word).join(", ")}. In one entry, they appear like this: “${themes[0].example.quote}” (${formatMedium(themes[0].example.entry.date)}).`,
    );
  }
  if (quote) paragraphs.push(`You also wrote:\n\n“${quote.quote}”`);

  const people = namesIn(recent);
  if (people.length) paragraphs.push(`The people who appear most recently: ${people.join(", ")}.`);

  paragraphs.push(
    "This is not a conclusion about how you feel or who you are. It is only a view of what you chose to keep. If there is a question in it, it might be this: what would you like to write next?",
  );

  return {
    kind: "search",
    title: "A little distance",
    body: paragraphs.join("\n\n"),
    sources: sourcesOf(recent),
  };
}

export function generateChapters(entries: Entry[]): { year: string; entries: Entry[]; themes: string[]; milestones: number }[] {
  const map = new Map<string, Entry[]>();
  entries.forEach((e) => {
    const y = yearOf(e.date);
    const list = map.get(y) || [];
    list.push(e);
    map.set(y, list);
  });
  return Array.from(map.entries())
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([year, list]) => ({
      year,
      entries: list.sort((a, b) => a.date.localeCompare(b.date)),
      themes: topThemes(list, 3).map((t) => t.word),
      milestones: list.filter((e) => e.blocks.some((b) => b.type === "event")).length,
    }));
}

export function onThisDay(entries: Entry[], today: string): Entry[] {
  const md = today.slice(5);
  return entries
    .filter((e) => e.date.slice(5) === md && yearOf(e.date) !== yearOf(today))
    .sort((a, b) => b.date.localeCompare(a.date));
}

export interface SearchResult {
  entry: Entry;
  snippet: string;
  score: number;
}

export function searchArchive(entries: Entry[], query: string): SearchResult[] {
  const q = query.toLowerCase().trim();
  if (!q) return [];
  const tokens = q.split(/\s+/).filter((t) => t.length > 1);

  let yearFilter: string | null = null;
  const yearMatch = q.match(/\b(19|20)\d{2}\b/);
  if (yearMatch) yearFilter = yearMatch[0];

  let monthFilter: string | null = null;
  MONTHS.forEach((m, i) => {
    if (q.includes(m.toLowerCase())) monthFilter = String(i + 1).padStart(2, "0");
  });
  if (q.includes("last summer")) monthFilter = null;
  if (q.includes("winter")) monthFilter = null;

  const results: SearchResult[] = [];
  entries.forEach((entry) => {
    if (yearFilter && yearOf(entry.date) !== yearFilter) return;
    if (monthFilter && entry.date.slice(5, 7) !== monthFilter) return;

    const text = entryText(entry).toLowerCase();
    let score = 0;
    tokens.forEach((token) => {
      if (entry.title.toLowerCase().includes(token)) score += 5;
      if (entry.tags.some((t) => t.toLowerCase().includes(token))) score += 4;
      const occurrences = text.split(token).length - 1;
      score += Math.min(occurrences, 6);
    });
    if (text.includes(q)) score += 8;
    if (score <= 0) return;

    const idx = text.indexOf(tokens[0] || q);
    const start = Math.max(0, idx - 45);
    const snippet = entryText(entry).slice(start, start + 170).trim();
    results.push({ entry, snippet, score: score + (entry.sample ? 0 : 0.1) });
  });

  return results.sort((a, b) => b.score - a.score || b.entry.date.localeCompare(a.entry.date)).slice(0, 24);
}

export function monthOptions(entries: Entry[]): string[] {
  const set = new Set(entries.map((e) => e.date.slice(0, 7)));
  return Array.from(set).sort((a, b) => b.localeCompare(a));
}

export function yearOptions(entries: Entry[]): string[] {
  const set = new Set(entries.map((e) => yearOf(e.date)));
  return Array.from(set).sort((a, b) => b.localeCompare(a));
}

export function describeMedia(media: MediaAsset[]): string {
  if (media.length === 0) return "No photographs in this period.";
  return `${media.length} archive ${media.length === 1 ? "memory" : "memories"}.`;
}

export function summaryLabel(draft: ReflectionDraft): string {
  if (draft.kind === "monthly") return `Monthly reflection · ${draft.sources.length} sources`;
  if (draft.kind === "yearly") return `Yearly reflection · ${draft.sources.length} sources`;
  if (draft.kind === "themes") return `Themes · ${draft.sources.length} sources`;
  if (draft.kind === "chapter") return "Life chapter";
  return `Reflection · ${draft.sources.length} sources`;
}

export { monthKeyLabel };
