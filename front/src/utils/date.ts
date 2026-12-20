const ISO_CALENDAR_DAY = /^\d{4}-\d{2}-\d{2}$/;
const DAYS_PER_WEEK = 7;
const MONDAY_OFFSET = 6;
const SHORT_WEEKDAYS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
const SHORT_MONTHS = [
  "jan",
  "fev",
  "mar",
  "abr",
  "mai",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
];

function parseISODate(isoDate: string): Date {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(year ?? 1970, (month ?? 1) - 1, day ?? 1);
}

function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function todayISODate(): string {
  return toISODate(new Date());
}

export function formatDateBR(isoDate: string): string {
  const [year, month, day] = isoDate.split("-");
  if (!year || !month || !day) return isoDate;
  return `${day}/${month}/${year}`;
}

export function formatDayMonthBR(isoDate: string): string {
  const [, month, day] = isoDate.split("-");
  return `${day}/${month}`;
}

export function formatTodayLongBR(): string {
  return new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long" });
}

export function formatFullDateBR(isoDate: string): string {
  return parseISODate(isoDate).toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
  });
}

export function isISODate(value: string): boolean {
  if (!ISO_CALENDAR_DAY.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number) as [number, number, number];
  const parsed = new Date(year, month - 1, day);
  return (
    parsed.getFullYear() === year && parsed.getMonth() === month - 1 && parsed.getDate() === day
  );
}

export function isPastOrToday(isoDate: string): boolean {
  return isoDate <= todayISODate();
}

export function addDays(isoDate: string, days: number): string {
  const date = parseISODate(isoDate);
  date.setDate(date.getDate() + days);
  return toISODate(date);
}

export function startOfWeek(isoDate: string): string {
  const daysSinceMonday = (parseISODate(isoDate).getDay() + MONDAY_OFFSET) % DAYS_PER_WEEK;
  return addDays(isoDate, -daysSinceMonday);
}

export function weekDays(weekStart: string): string[] {
  return Array.from({ length: DAYS_PER_WEEK }, (_, index) => addDays(weekStart, index));
}

export function lastDayOfWeek(weekStart: string): string {
  return addDays(weekStart, DAYS_PER_WEEK - 1);
}

export function shortWeekday(isoDate: string): string {
  return SHORT_WEEKDAYS[parseISODate(isoDate).getDay()]!;
}

export function formatLongDayBR(isoDate: string): string {
  return parseISODate(isoDate).toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

export function relativeDayLabel(isoDate: string, today = todayISODate()): string {
  if (isoDate === today) return "hoje";
  if (isoDate === addDays(today, -1)) return "ontem";
  return formatLongDayBR(isoDate);
}

export function formatWeekRange(weekStart: string): string {
  const first = parseISODate(weekStart);
  const last = parseISODate(lastDayOfWeek(weekStart));
  const dayOf = (date: Date) => `${date.getDate()}`;
  const monthOf = (date: Date) => SHORT_MONTHS[date.getMonth()];
  const lastLabel = `${dayOf(last)} de ${monthOf(last)} de ${last.getFullYear()}`;
  if (first.getFullYear() !== last.getFullYear()) {
    return `${dayOf(first)} de ${monthOf(first)} de ${first.getFullYear()} – ${lastLabel}`;
  }
  if (first.getMonth() !== last.getMonth()) {
    return `${dayOf(first)} de ${monthOf(first)} – ${lastLabel}`;
  }
  return `${dayOf(first)} – ${lastLabel}`;
}

export function formatShortDayBR(isoDate: string, today = todayISODate()): string {
  const isSameYear = isoDate.slice(0, 4) === today.slice(0, 4);
  const day = isSameYear ? formatDayMonthBR(isoDate) : formatDateBR(isoDate);
  return `${shortWeekday(isoDate)} · ${day}`;
}
