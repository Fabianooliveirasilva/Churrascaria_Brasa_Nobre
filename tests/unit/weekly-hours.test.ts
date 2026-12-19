import { expect, test } from "vitest";
import { weeklyHours } from "@/lib/weekly-hours";

const shifts = (days: number[]) =>
  days.flatMap((weekday) => [
    { weekday, opensAt: "19:00", closesAt: "23:00" },
    { weekday, opensAt: "11:30", closesAt: "15:00" },
  ]);

test("agrupa dias seguidos com o mesmo horário, começando na segunda", () => {
  expect(weeklyHours(shifts([2, 3, 4, 5, 6, 0]))).toEqual([
    { days: "Segunda", hours: "Fechado" },
    { days: "Terça a domingo", hours: "11:30–15:00 e 19:00–23:00" },
  ]);
});

test("horários diferentes viram linhas diferentes", () => {
  expect(
    weeklyHours([
      { weekday: 1, opensAt: "11:00", closesAt: "15:00" },
      { weekday: 2, opensAt: "11:00", closesAt: "16:00" },
    ]),
  ).toEqual([
    { days: "Segunda", hours: "11:00–15:00" },
    { days: "Terça", hours: "11:00–16:00" },
    { days: "Quarta a domingo", hours: "Fechado" },
  ]);
});
