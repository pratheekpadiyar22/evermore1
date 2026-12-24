export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function pad(n: number): string {
  return n.toString().padStart(2, "0");
}

export function todayISO(): string {
  return toISO(new Date());
}

export function toISO(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Local-noon parse avoids timezone edge cases for YYYY-MM-DD strings. */
export function parseISO(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0);
}

export function formatLong(iso: string): string {
  const d = parseISO(iso);
  return d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

export function formatMedium(iso: string): string {
  const d = parseISO(iso);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

export function formatShort(iso: string): string {
  const d = parseISO(iso);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export function formatMonthYear(iso: string): string {
  const d = parseISO(iso);
  return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatMonth(iso: string): string {
  return MONTHS[parseISO(iso).getMonth()];
}

export function yearOf(iso: string): string {
  return iso.slice(0, 4);
}

export function monthKey(iso: string): string {
  return iso.slice(0, 7);
}

export function monthKeyLabel(key: string): string {
  const [y, m] = key.split("-");
  return `${MONTHS[Number(m) - 1]} ${y}`;
}

export function addDays(iso: string, delta: number): string {
  const d = parseISO(iso);
  d.setDate(d.getDate() + delta);
  return toISO(d);
}

export function addMonths(iso: string, delta: number): string {
  const d = parseISO(iso);
  d.setMonth(d.getMonth() + delta);
  return toISO(d);
}

export function daysBetween(a: string, b: string): number {
  const ms = parseISO(b).getTime() - parseISO(a).getTime();
  return Math.round(ms / 86_400_000);
}

export function relativeDay(iso: string): string {
  const diff = daysBetween(iso, todayISO());
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  if (diff > 1 && diff < 7) return `${diff} days ago`;
  if (diff === -1) return "Tomorrow";
  return formatMedium(iso);
}

export function isFuture(iso: string): boolean {
  return iso > todayISO();
}

export function isToday(iso: string): boolean {
  return iso === todayISO();
}

export function weekdayLong(iso: string): string {
  return parseISO(iso).toLocaleDateString("en-GB", { weekday: "long" });
}

export type CalendarCell = { iso: string; day: number; inMonth: boolean };

export function calendarMatrix(year: number, month: number): CalendarCell[] {
  const first = new Date(year, month, 1, 12);
  const start = new Date(year, month, 1 - first.getDay(), 12);
  const cells: CalendarCell[] = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    cells.push({ iso: toISO(d), day: d.getDate(), inMonth: d.getMonth() === month });
  }
  return cells;
}

export function previousYearDates(iso: string, count = 5): string[] {
  const d = parseISO(iso);
  const out: string[] = [];
  for (let i = 1; i <= count; i++) {
    const year = d.getFullYear() - i;
    const candidate = new Date(year, d.getMonth(), d.getDate(), 12);
    if (candidate.getMonth() === d.getMonth()) out.push(toISO(candidate));
  }
  return out;
}

export function relatedYearLabel(iso: string, reference: string): string {
  const diff = Number(reference.slice(0, 4)) - Number(iso.slice(0, 4));
  if (diff === 1) return "One year before";
  if (diff > 1) return `${diff} years before`;
  return formatMedium(iso);
}

export function formatTime(time?: string): string {
  if (!time) return "";
  const [h, m] = time.split(":").map(Number);
  if (Number.isNaN(h)) return time;
  const suffix = h >= 12 ? "pm" : "am";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}${m ? `:${pad(m)}` : ""}${suffix}`;
}

export function nowTime(): string {
  const d = new Date();
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function daysUntil(iso: string): number {
  return daysBetween(todayISO(), iso);
}

export function plural(n: number, word: string, pluralWord?: string): string {
  return `${n} ${n === 1 ? word : pluralWord || `${word}s`}`;
}

export function sortDatesDesc(dates: string[]): string[] {
  return [...dates].sort((a, b) => (a < b ? 1 : a > b ? -1 : 0));
}
