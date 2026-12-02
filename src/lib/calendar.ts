export function dayKey(year: number, month: number, day: number) {
  return `${year}-${month}-${day}`;
}

export function daysInMonth(year: number, month: number) {
  return new Date(year, month, 0).getDate();
}

export function mondayOffset(year: number, month: number) {
  return (new Date(year, month - 1, 1).getDay() + 6) % 7;
}

export function isFutureDay(year: number, month: number, day: number, today: Date) {
  const cursor = new Date(year, month - 1, day).getTime();
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  return cursor > start;
}

export function isToday(year: number, month: number, day: number, today: Date) {
  return (
    today.getFullYear() === year && today.getMonth() + 1 === month && today.getDate() === day
  );
}

export type MonthGate = "current" | "archive" | "ahead";

export function monthGate(
  year: number,
  month: number,
  today: Date,
  subscribed: boolean,
): MonthGate {
  const cursor = year * 12 + month;
  const now = today.getFullYear() * 12 + (today.getMonth() + 1);
  if (cursor > now) return "ahead";
  if (cursor < now && !subscribed) return "archive";
  return "current";
}

export type DayStatus = "future" | "waiting" | "opened" | "done";

export function dayStatus(
  key: string,
  future: boolean,
  opened: Record<string, true>,
  done: Record<string, true>,
): DayStatus {
  if (future) return "future";
  if (done[key]) return "done";
  if (opened[key]) return "opened";
  return "waiting";
}

export function countFlags(flags: Record<string, true>, year: number, month: number, days: number) {
  let count = 0;
  for (let day = 1; day <= days; day += 1) {
    if (flags[dayKey(year, month, day)]) count += 1;
  }
  return count;
}

export function availableDays(year: number, month: number, today: Date) {
  const total = daysInMonth(year, month);
  let count = 0;
  for (let day = 1; day <= total; day += 1) {
    if (!isFutureDay(year, month, day, today)) count += 1;
  }
  return count;
}

export function currentStreak(done: Record<string, true>, today: Date) {
  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const keyOf = (date: Date) => dayKey(date.getFullYear(), date.getMonth() + 1, date.getDate());
  if (!done[keyOf(cursor)]) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (done[keyOf(cursor)] && streak < 400) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function formatLongDay(year: number, month: number, day: number) {
  return new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long" }).format(
    new Date(year, month - 1, day),
  );
}

export const WEEKDAYS = ["пн", "вт", "ср", "чт", "пт", "сб", "вс"] as const;

export const PRICE_LABEL = "450 ₽";
