import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { ICONS } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { getPractice, monthById } from "@/data/months";
import { dayKey, formatLongDay } from "@/lib/calendar";
import { useProgress } from "@/lib/progress";

type DayDetailProps = {
  year: number;
  monthId: number;
  day: number;
  layout?: "sheet" | "page";
  onClose?: () => void;
};

export function DayDetail({ year, monthId, day, layout = "page", onClose }: DayDetailProps) {
  const month = monthById(monthId);
  const practice = getPractice(monthId, day);
  const key = dayKey(year, monthId, day);
  const Icon = ICONS[practice.icon];
  const markOpened = useProgress((state) => state.markOpened);
  const markDone = useProgress((state) => state.markDone);
  const markUndone = useProgress((state) => state.markUndone);
  const setNote = useProgress((state) => state.setNote);
  const done = useProgress((state) => Boolean(state.done[key]));
  const note = useProgress((state) => state.notes[key] ?? "");
  const [stage, setStage] = useState<"card" | "task">("card");
  const sheet = layout === "sheet";

  useEffect(() => {
    markOpened(key);
  }, [key, markOpened]);

  useEffect(() => {
    setStage("card");
  }, [key]);

  return (
    <div className={sheet ? "flex h-full min-h-0 flex-col" : "flex flex-col"}>
      <div className="mb-4 flex items-center justify-between gap-3">
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-11 items-center gap-2 rounded-full px-2 text-sm text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            К месяцу
          </button>
        ) : (
          <p className="text-xs tracking-widest text-muted uppercase">Карта дня</p>
        )}
        <p className="text-sm text-muted tabular-nums">{formatLongDay(year, monthId, day)}</p>
      </div>

      <div key={stage} className={sheet ? "rise min-h-0 flex-1 overflow-y-auto pb-4" : "rise pb-4"}>
        {stage === "card" ? (
          <article className="shadow-card rounded-card border border-border bg-surface px-6 py-7">
            <div className="flex items-center justify-between text-xs tracking-widest text-muted uppercase">
              <span>{month.name}</span>
              <span>день {day}</span>
            </div>
            <div className="mt-8 flex justify-center text-accent">
              <Icon className="size-12" strokeWidth={1.25} aria-hidden="true" />
            </div>
            <h2 className="mt-6 text-center font-display text-3xl text-fg italic">{practice.title}</h2>
            <p className="mt-4 text-center text-base leading-relaxed">{practice.metaphor}</p>
            <p className="mt-6 border-t border-border pt-4 text-center font-display text-lg text-primary italic">
              {practice.question}
            </p>
            {done ? (
              <p className="mt-5 text-center text-sm text-accent">Карта проявилась — день в своём цвете.</p>
            ) : null}
          </article>
        ) : (
          <article className="rounded-card border border-border bg-surface px-6 py-7">
            <p className="text-xs tracking-widest text-muted uppercase">Задание · около десяти минут</p>
            <h2 className="mt-3 font-display text-3xl text-fg italic">{practice.title}</h2>
            <p className="mt-4 text-base leading-relaxed">{practice.task}</p>
            <label className="mt-6 block text-sm text-muted" htmlFor={`note-${key}`}>
              Что отозвалось — одна фраза, если хочется
            </label>
            <textarea
              id={`note-${key}`}
              value={note}
              maxLength={280}
              rows={3}
              onChange={(event) => setNote(key, event.target.value)}
              placeholder="Можно ничего не писать"
              className="mt-2 w-full resize-none rounded-cell border border-border bg-bg px-3 py-3 text-base text-fg outline-none placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            />
          </article>
        )}
      </div>

      <div className="mt-auto flex flex-col gap-2 border-t border-border pt-4">
        {stage === "card" ? (
          <Button full onClick={() => setStage("task")}>
            Читать задание
          </Button>
        ) : (
          <>
            {done ? (
              <Button variant="quiet" full onClick={() => markUndone(key)}>
                Вернуть в процесс
              </Button>
            ) : (
              <Button full onClick={() => markDone(key)}>
                Я сделала это
              </Button>
            )}
            <Button variant="ghost" full onClick={() => setStage("card")}>
              Снова к карте
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
