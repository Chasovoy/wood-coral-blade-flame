import { Lock } from "lucide-react";
import type { MonthTheme } from "@/data/months";
import {
  type DayStatus,
  type MonthGate,
  availableDays,
  countFlags,
  currentStreak,
  dayKey,
  dayStatus,
  daysInMonth,
  isFutureDay,
} from "@/lib/calendar";
import { cn } from "@/lib/cn";
import { useProgress } from "@/lib/progress";

type ThreadViewProps = {
  year: number;
  month: MonthTheme;
  today: Date;
  gate: MonthGate;
  onOpenDay: (day: number) => void;
};

const STATUS_LABEL: Record<DayStatus, string> = {
  future: "Ещё впереди",
  waiting: "Карта закрыта",
  opened: "Задание ждёт",
  done: "Сделано",
};

export function ThreadView({ year, month, today, gate, onOpenDay }: ThreadViewProps) {
  const opened = useProgress((state) => state.opened);
  const done = useProgress((state) => state.done);
  const notes = useProgress((state) => state.notes);
  const total = daysInMonth(year, month.id);
  const doneCount = countFlags(done, year, month.id, total);
  const available = gate === "ahead" ? 0 : availableDays(year, month.id, today);
  const streak = currentStreak(done, today);
  const locked = gate === "archive";

  return (
    <section className="mx-auto w-full max-w-xl">
      <p className="text-xs tracking-widest text-muted uppercase">Нить</p>
      <h2 className="mt-2 font-display text-4xl text-fg italic">{month.theme}</h2>
      <p className="mt-3 text-base leading-relaxed text-muted">{month.invitation}</p>

      <dl className="mt-6 grid grid-cols-3 gap-2">
        <Stat label="Сделано" value={locked ? "—" : String(doneCount)} hint={locked ? "архив" : `из ${available || total}`} />
        <Stat label="Нить" value={String(streak)} hint={streak === 1 ? "день" : "дней подряд"} />
        <Stat label="В месяце" value={String(total)} hint={month.name.toLowerCase()} />
      </dl>

      <ol className="mt-8">
        {Array.from({ length: total }, (_, index) => {
          const day = index + 1;
          const future = isFutureDay(year, month.id, day, today) || gate === "ahead";
          const key = dayKey(year, month.id, day);
          const status = dayStatus(key, future, opened, done);
          const practice = month.practices[day - 1];
          const note = notes[key];
          const canOpen = !future;
          const revealed = practice && !locked && (status === "opened" || status === "done");
          const heading =
            locked
              ? "Откроется с подпиской"
              : revealed && practice
                ? practice.title
                : status === "waiting"
                  ? "Открыть карту"
                  : "Ещё впереди";

          return (
            <li key={day} className="relative flex gap-4 pb-4">
              {day !== total ? (
                <span className="absolute top-8 bottom-0 left-3 w-px bg-border" aria-hidden="true" />
              ) : null}
              <span
                className={cn(
                  "relative z-10 mt-1 size-6 shrink-0 rounded-full border",
                  status === "done" && !locked && "border-accent bg-accent",
                  status === "opened" && !locked && "border-primary bg-primary",
                  status === "waiting" && !locked && "border-line bg-surface",
                  (status === "future" || locked) && "border-border bg-bg",
                )}
                aria-hidden="true"
              />
              <button
                type="button"
                disabled={!canOpen}
                onClick={() => onOpenDay(day)}
                className="min-h-11 flex-1 rounded-cell border border-transparent px-2 py-1 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-default"
              >
                <span className="flex items-baseline justify-between gap-3">
                  <span className="text-sm text-muted tabular-nums">{day}</span>
                  <span className="text-xs tracking-wide text-muted uppercase">
                    {locked ? "В архиве" : STATUS_LABEL[status]}
                  </span>
                </span>
                <span className="mt-1 block font-display text-xl text-fg italic">
                  {locked ? (
                    <span className="inline-flex items-center gap-2 font-sans text-base text-muted not-italic">
                      <Lock className="size-3.5" aria-hidden="true" />
                      {heading}
                    </span>
                  ) : (
                    heading
                  )}
                </span>
                {status === "done" && note ? (
                  <span className="mt-1 block text-sm leading-relaxed text-muted">«{note}»</span>
                ) : null}
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-card border border-border bg-surface px-3 py-3">
      <dt className="text-xs tracking-widest text-muted uppercase">{label}</dt>
      <dd className="mt-1 font-display text-3xl text-fg tabular-nums">{value}</dd>
      <p className="text-xs text-muted">{hint}</p>
    </div>
  );
}
