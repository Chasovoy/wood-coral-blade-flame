import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Flower2, KeyRound, Lock, Rows3 } from "lucide-react";
import { AccessCard } from "@/components/veresk/access-card";
import { DayDetail } from "@/components/veresk/day-detail";
import { ThreadView } from "@/components/veresk/thread-view";
import { Button } from "@/components/ui/button";
import { ICONS } from "@/components/icons";
import { MONTHS, monthById } from "@/data/months";
import {
  WEEKDAYS,
  availableDays,
  countFlags,
  dayKey,
  dayStatus,
  daysInMonth,
  isFutureDay,
  isToday,
  mondayOffset,
  monthGate,
  type DayStatus,
} from "@/lib/calendar";
import { cn } from "@/lib/cn";
import { useProgress } from "@/lib/progress";

type View = "month" | "thread" | "access";
type Panel = { kind: "day"; day: number } | { kind: "gate" } | null;

export function VereskApp() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    void Promise.resolve(useProgress.persist.rehydrate()).finally(() => setReady(true));
  }, []);

  if (!ready) return <Skeleton />;
  return <ReadyApp />;
}

function ReadyApp() {
  const [today, setToday] = useState(() => new Date());
  const [monthId, setMonthId] = useState(() => new Date().getMonth() + 1);
  const [view, setView] = useState<View>("month");
  const [panel, setPanel] = useState<Panel>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [desktop, setDesktop] = useState(false);
  const year = today.getFullYear();
  const month = monthById(monthId);
  const subscribed = useProgress((state) => state.subscribed);
  const seenHint = useProgress((state) => state.seenHint);
  const dismissHint = useProgress((state) => state.dismissHint);
  const opened = useProgress((state) => state.opened);
  const done = useProgress((state) => state.done);
  const gate = monthGate(year, monthId, today, subscribed);
  const live = today.getFullYear() === year && today.getMonth() + 1 === monthId;
  const showOverlay = panel !== null && !desktop;

  useEffect(() => {
    const onFocus = () => setToday(new Date());
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const apply = () => setDesktop(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (!showOverlay) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [showOverlay]);

  function selectMonth(id: number) {
    setMonthId(id);
    setPanel(null);
    setNotice(null);
    setView("month");
  }

  function openDay(day: number) {
    const future = isFutureDay(year, monthId, day, today) || gate === "ahead";
    if (future) {
      setNotice("Этот день ещё впереди. Его нельзя открыть заранее.");
      return;
    }
    if (gate === "archive") {
      setNotice(null);
      setPanel({ kind: "gate" });
      return;
    }
    setNotice(null);
    setPanel({ kind: "day", day });
  }

  const total = daysInMonth(year, monthId);
  const available = gate === "ahead" ? 0 : availableDays(year, monthId, today);
  const doneCount = countFlags(done, year, monthId, total);
  const openedCount = countFlags(opened, year, monthId, total);
  const inProgress = Math.max(openedCount - doneCount, 0);
  const pct = available === 0 ? 0 : Math.round((doneCount / available) * 100);
  const todayStatus = live
    ? dayStatus(dayKey(year, monthId, today.getDate()), false, opened, done)
    : null;

  return (
    <div className="min-h-screen pb-28">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-5 pt-6">
        <div className="flex items-center gap-2">
          <Flower2 className="size-5 text-accent" aria-hidden="true" />
          <h1 className="font-display text-2xl text-fg">Вереск</h1>
        </div>
        <p className="text-sm text-muted tabular-nums">{year}</p>
      </header>

      <main className="mx-auto mt-6 w-full max-w-5xl px-5">
        {view === "month" ? (
          <div className="grid gap-10 lg:grid-cols-[minmax(0,28rem)_minmax(0,1fr)] lg:items-start">
            <section className="min-w-0">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  aria-label="Предыдущий месяц"
                  disabled={monthId === 1}
                  onClick={() => selectMonth(monthId - 1)}
                  className="inline-flex size-11 items-center justify-center rounded-full border border-border bg-surface text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-40"
                >
                  <ChevronLeft className="size-5" aria-hidden="true" />
                </button>
                <div className="text-center">
                  <p className="text-xs tracking-widest text-muted uppercase">{month.name}</p>
                  <h2 className="font-display text-4xl text-fg italic">{month.theme}</h2>
                </div>
                <button
                  type="button"
                  aria-label="Следующий месяц"
                  disabled={monthId === 12}
                  onClick={() => selectMonth(monthId + 1)}
                  className="inline-flex size-11 items-center justify-center rounded-full border border-border bg-surface text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-40"
                >
                  <ChevronRight className="size-5" aria-hidden="true" />
                </button>
              </div>

              <MonthStrip monthId={monthId} onSelect={selectMonth} />

              <p className="mt-4 text-base leading-relaxed">{month.essence}</p>

              {gate !== "ahead" ? (
                <div className="mt-5">
                  <div className="flex items-baseline justify-between text-sm">
                    <p className="tabular-nums">
                      {gate === "archive" ? "Архив закрыт" : `${doneCount} из ${available} сделано`}
                    </p>
                    <p className="text-muted tabular-nums">
                      {gate === "archive" ? `${total} дней` : `${inProgress} в процессе`}
                    </p>
                  </div>
                  <div
                    className="mt-2 h-2 overflow-hidden rounded-full bg-border"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={available || total}
                    aria-valuenow={gate === "archive" ? 0 : doneCount}
                    aria-label="Сделанные дни месяца"
                  >
                    <div className="h-full bg-accent" style={{ width: gate === "archive" ? "0%" : `${pct}%` }} />
                  </div>
                </div>
              ) : (
                <p className="mt-5 text-sm text-muted">Этот месяц ещё не начался. Дни откроются сами.</p>
              )}

              <Calendar
                year={year}
                monthId={monthId}
                today={today}
                gate={gate}
                opened={opened}
                done={done}
                onOpenDay={openDay}
              />

              {notice ? (
                <p className="mt-4 text-sm text-primary" role="status">
                  {notice}
                </p>
              ) : null}

              <div className="mt-4">
                {gate === "archive" ? (
                  <Button full onClick={() => setPanel({ kind: "gate" })}>
                    Открыть архив
                  </Button>
                ) : null}
                {live && todayStatus ? (
                  <Button full onClick={() => openDay(today.getDate())}>
                    {todayStatus === "done"
                      ? "Сегодняшняя карта"
                      : todayStatus === "opened"
                        ? "Вернуться к заданию"
                        : "Открыть сегодняшний день"}
                  </Button>
                ) : null}
              </div>

              <Legend />

              {!seenHint && gate === "current" ? (
                <div className="mt-5 rounded-card border border-border bg-surface p-4">
                  <p className="font-display text-xl italic">Как читать цвет</p>
                  <p className="mt-2 text-sm leading-relaxed">
                    Бумага — день можно открыть. Винный — карта открыта, задание ждёт. Мох — сделано, день
                    снова в цвете своей картинки. Замок — день ещё впереди.
                  </p>
                  <Button className="mt-3" variant="quiet" onClick={dismissHint}>
                    Понятно
                  </Button>
                </div>
              ) : null}

              <p className="mt-6 text-xs text-muted">Вереск · практики внимания, не лечение и не медицинский совет.</p>
            </section>

            <aside className="hidden lg:block">
              <div className="sticky top-6">
                <SidePanel
                  panel={panel}
                  year={year}
                  monthId={monthId}
                  monthName={month.name}
                  title={month.theme}
                  invitation={month.invitation}
                  onClose={() => setPanel(null)}
                />
              </div>
            </aside>
          </div>
        ) : null}

        {view === "thread" ? (
          <ThreadView year={year} month={month} today={today} gate={gate} onOpenDay={openDay} />
        ) : null}

        {view === "access" ? (
          <div className="mx-auto max-w-xl">
            <AccessCard monthName={month.theme} />
          </div>
        ) : null}
      </main>

      {showOverlay ? (
        <div className="fixed inset-0 z-40 flex flex-col bg-bg px-5 pt-5 pb-6">
          {panel?.kind === "day" ? (
            <DayDetail layout="sheet" year={year} monthId={monthId} day={panel.day} onClose={() => setPanel(null)} />
          ) : (
            <div className="flex h-full min-h-0 flex-col">
              <button
                type="button"
                onClick={() => setPanel(null)}
                className="mb-4 inline-flex min-h-11 items-center text-sm text-muted"
              >
                Закрыть
              </button>
              <div className="min-h-0 flex-1 overflow-y-auto">
                <AccessCard monthName={month.theme} />
              </div>
            </div>
          )}
        </div>
      ) : null}

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface">
        <div className="mx-auto grid max-w-5xl grid-cols-3">
          <NavButton active={view === "month"} label="Месяц" onClick={() => setView("month")}>
            <Flower2 className="size-5" aria-hidden="true" />
          </NavButton>
          <NavButton active={view === "thread"} label="Нить" onClick={() => setView("thread")}>
            <Rows3 className="size-5" aria-hidden="true" />
          </NavButton>
          <NavButton active={view === "access"} label="Доступ" onClick={() => setView("access")}>
            <KeyRound className="size-5" aria-hidden="true" />
          </NavButton>
        </div>
      </nav>
    </div>
  );
}

function SidePanel({
  panel,
  year,
  monthId,
  monthName,
  title,
  invitation,
  onClose,
}: {
  panel: Panel;
  year: number;
  monthId: number;
  monthName: string;
  title: string;
  invitation: string;
  onClose: () => void;
}) {
  if (panel?.kind === "day") {
    return <DayDetail layout="page" year={year} monthId={monthId} day={panel.day} onClose={onClose} />;
  }
  if (panel?.kind === "gate") {
    return (
      <div>
        <button type="button" onClick={onClose} className="mb-4 min-h-11 text-sm text-muted">
          Закрыть
        </button>
        <AccessCard monthName={monthName} />
      </div>
    );
  }
  return (
    <section className="rounded-card border border-border bg-surface px-6 py-7">
      <p className="text-xs tracking-widest text-muted uppercase">Месяц</p>
      <h2 className="mt-2 font-display text-3xl italic">{title}</h2>
      <p className="mt-4 text-base leading-relaxed text-muted">{invitation}</p>
      <p className="mt-4 text-sm leading-relaxed">
        Нажми на день, который уже наступил. Сначала откроется метафорическая карта, следом — короткое задание.
        Его можно сделать не в тот же день: будущее закрыто, прошлое ждёт.
      </p>
    </section>
  );
}

function Calendar({
  year,
  monthId,
  today,
  gate,
  opened,
  done,
  onOpenDay,
}: {
  year: number;
  monthId: number;
  today: Date;
  gate: ReturnType<typeof monthGate>;
  opened: Record<string, true>;
  done: Record<string, true>;
  onOpenDay: (day: number) => void;
}) {
  const total = daysInMonth(year, monthId);
  const offset = mondayOffset(year, monthId);
  const cells: Array<number | null> = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: total }, (_, index) => index + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  const month = monthById(monthId);

  return (
    <div className="mt-5">
      <div className="grid grid-cols-7 gap-1.5">
        {WEEKDAYS.map((day) => (
          <div key={day} className="pb-1 text-center text-xs tracking-wide text-muted uppercase">
            {day}
          </div>
        ))}
        {cells.map((day, index) => {
          if (!day) return <div key={`empty-${index}`} />;
          const future = isFutureDay(year, monthId, day, today) || gate === "ahead";
          const status = dayStatus(dayKey(year, monthId, day), future, opened, done);
          const locked = gate === "archive";
          const todayCell = isToday(year, monthId, day, today);
          const practice = month.practices[day - 1];
          const Icon = practice ? ICONS[practice.icon] : null;
          const label = `${day} ${month.name}, ${describe(status, locked)}`;

          return (
            <button
              key={day}
              type="button"
              aria-label={label}
              disabled={future}
              onClick={() => onOpenDay(day)}
              className={cn(
                "relative flex h-11 flex-col items-center justify-center rounded-cell border text-sm tabular-nums transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                (future || locked) && "border-border bg-bg text-muted",
                !future && !locked && status === "waiting" && "border-border bg-surface text-fg",
                !future && !locked && status === "opened" && "border-primary bg-primary text-primary-fg",
                !future && !locked && status === "done" && "border-accent bg-accent-soft text-fg",
                todayCell && !future && status !== "opened" && "ring-2 ring-accent ring-offset-2 ring-offset-bg",
              )}
            >
              {future || locked ? <Lock className="mb-0.5 size-3" aria-hidden="true" /> : null}
              {!future && !locked && status === "done" && Icon ? (
                <Icon className="mb-0.5 size-3 text-accent" strokeWidth={1.75} aria-hidden="true" />
              ) : null}
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function describe(status: DayStatus, locked: boolean) {
  if (locked) return "архив по подписке";
  if (status === "future") return "ещё впереди";
  if (status === "opened") return "открыт, задание ждёт";
  if (status === "done") return "сделано";
  return "можно открыть";
}

function Legend() {
  return (
    <ul className="mt-4 grid grid-cols-2 gap-2 text-xs text-muted">
      <Swatch className="border-border bg-surface" label="Можно открыть" />
      <Swatch className="border-primary bg-primary" label="Открыто, ждёт" />
      <Swatch className="border-accent bg-accent-soft" label="Сделано" />
      <Swatch className="border-border bg-bg" label="Ещё впереди" />
    </ul>
  );
}

function Swatch({ className, label }: { className: string; label: string }) {
  return (
    <li className="flex items-center gap-2">
      <span className={cn("size-4 rounded-cell border", className)} aria-hidden="true" />
      {label}
    </li>
  );
}

function MonthStrip({ monthId, onSelect }: { monthId: number; onSelect: (id: number) => void }) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scroller = scrollerRef.current;
    const chip = scroller?.querySelector<HTMLElement>(`[data-month="${monthId}"]`);
    if (!scroller || !chip) return;
    const scrollerRect = scroller.getBoundingClientRect();
    const chipRect = chip.getBoundingClientRect();
    const delta = chipRect.left - scrollerRect.left - (scroller.clientWidth - chipRect.width) / 2;
    scroller.scrollTo({ left: scroller.scrollLeft + delta });
  }, [monthId]);

  return (
    <div ref={scrollerRef} className="no-scrollbar mt-4 flex gap-2 overflow-x-auto">
      {MONTHS.map((item) => (
        <button
          key={item.id}
          type="button"
          data-month={item.id}
          aria-pressed={item.id === monthId}
          onClick={() => onSelect(item.id)}
          className={cn(
            "min-h-11 shrink-0 rounded-full border px-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            item.id === monthId
              ? "border-primary bg-primary text-primary-fg"
              : "border-border bg-surface text-fg",
          )}
        >
          {item.name}
        </button>
      ))}
    </div>
  );
}

function NavButton({
  active,
  label,
  onClick,
  children,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex min-h-14 flex-col items-center justify-center gap-1 text-xs",
        active ? "text-primary" : "text-muted",
      )}
    >
      {children}
      {label}
    </button>
  );
}

function Skeleton() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-xl px-5 pt-6">
      <div className="flex items-center gap-2">
        <Flower2 className="size-5 text-accent" aria-hidden="true" />
        <h1 className="font-display text-2xl">Вереск</h1>
      </div>
      <p className="mt-6 text-muted">Собираю календарь месяца…</p>
    </main>
  );
}
