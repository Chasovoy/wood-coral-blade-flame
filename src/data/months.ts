import { april } from "./april";
import { august } from "./august";
import { december } from "./december";
import { february } from "./february";
import { january } from "./january";
import { july } from "./july";
import { june } from "./june";
import { march } from "./march";
import { may } from "./may";
import { november } from "./november";
import { october } from "./october";
import { september } from "./september";
import type { MonthTheme, Practice } from "./types";

export type { MonthTheme, Practice };

export const MONTHS: MonthTheme[] = [
  january,
  february,
  march,
  april,
  may,
  june,
  july,
  august,
  september,
  october,
  november,
  december,
];

for (const month of MONTHS) {
  if (month.practices.length < 31) {
    throw new Error(`${month.name} содержит ${month.practices.length} дней вместо 31`);
  }
}

export function monthById(id: number) {
  const month = MONTHS.find((item) => item.id === id);
  if (!month) throw new Error("Неизвестный месяц");
  return month;
}

export function getPractice(monthId: number, day: number): Practice {
  const list = monthById(monthId).practices;
  return list[day - 1] ?? list[list.length - 1];
}
