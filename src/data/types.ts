import type { IconName } from "@/components/icons";

export type Practice = {
  icon: IconName;
  title: string;
  metaphor: string;
  question: string;
  task: string;
};

export type MonthTheme = {
  id: number;
  name: string;
  theme: string;
  essence: string;
  invitation: string;
  practices: Practice[];
};

type Row = [IconName, string, string, string, string];

export function rows(list: Row[]): Practice[] {
  return list.map(([icon, title, metaphor, question, task]) => ({
    icon,
    title,
    metaphor,
    question,
    task,
  }));
}
