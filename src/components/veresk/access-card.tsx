import { useState } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PRICE_LABEL } from "@/lib/calendar";
import { useProgress } from "@/lib/progress";

const POINTS = [
  "Все прошедшие месяцы: карта и короткое задание на каждый день",
  "Нить прогресса — по цвету видно, что открыто и что уже сделано",
  "Новый месяц открывается сам, когда наступает его первое число",
  "Будущие дни остаются закрытыми даже с подпиской",
];

export function AccessCard({ monthName }: { monthName?: string }) {
  const subscribed = useProgress((state) => state.subscribed);
  const setSubscribed = useProgress((state) => state.setSubscribed);
  const resetProgress = useProgress((state) => state.resetProgress);
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <section className="shadow-card rounded-card border border-border bg-surface px-6 py-7">
      <p className="text-xs tracking-widest text-muted uppercase">Подписка</p>
      <h2 className="mt-2 font-display text-3xl text-fg italic">Архив месяцев</h2>
      <p className="mt-3 text-base leading-relaxed">
        Текущий месяц всегда открыт. Прошлые месяцы — это архив практик
        {monthName ? `, включая «${monthName}»` : ""}. Подписка {PRICE_LABEL} в месяц.
      </p>
      <p className="mt-4 font-display text-4xl text-fg tabular-nums">
        {PRICE_LABEL}
        <span className="ml-2 font-sans text-base text-muted">в месяц</span>
      </p>
      <ul className="mt-5 space-y-3">
        {POINTS.map((point) => (
          <li key={point} className="flex gap-3 text-sm leading-relaxed">
            <Check className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
            <span>{point}</span>
          </li>
        ))}
      </ul>
      {subscribed ? (
        <>
          <p className="mt-6 text-sm text-accent">Архив открыт на этом устройстве.</p>
          <Button className="mt-3" variant="quiet" full onClick={() => setSubscribed(false)}>
            Снова закрыть архив
          </Button>
        </>
      ) : (
        <Button className="mt-6" full onClick={() => setSubscribed(true)}>
          Открыть архив в этой версии
        </Button>
      )}
      <p className="mt-4 text-sm leading-relaxed text-muted">
        Оплата здесь не списывается — так можно посмотреть, как устроен доступ. Прогресс хранится на этом
        устройстве.
      </p>
      <div className="mt-6 border-t border-border pt-4">
        {confirmReset ? (
          <div className="flex flex-col gap-2">
            <p className="text-sm">Стереть открытые дни, отметки и заметки?</p>
            <Button
              variant="quiet"
              full
              onClick={() => {
                resetProgress();
                setConfirmReset(false);
              }}
            >
              Да, стереть прогресс
            </Button>
            <Button variant="ghost" full onClick={() => setConfirmReset(false)}>
              Оставить
            </Button>
          </div>
        ) : (
          <Button variant="ghost" full onClick={() => setConfirmReset(true)}>
            Сбросить прогресс на этом устройстве
          </Button>
        )}
      </div>
    </section>
  );
}
