import type { Shift } from "@/domain/opening-hours";
import { shiftsOn } from "@/domain/opening-hours";

const NAMES = [
  "domingo",
  "segunda",
  "terça",
  "quarta",
  "quinta",
  "sexta",
  "sábado",
];
const MONDAY_FIRST = [1, 2, 3, 4, 5, 6, 0];
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Agrupa dias consecutivos com o mesmo horário, de segunda a domingo. */
export function weeklyHours(
  shifts: Shift[],
): { days: string; hours: string }[] {
  const groups: { first: number; last: number; hours: string }[] = [];
  for (const weekday of MONDAY_FIRST) {
    const hours =
      shiftsOn(shifts, weekday)
        .map((s) => `${s.opensAt}–${s.closesAt}`)
        .join(" e ") || "Fechado";
    const previous = groups.at(-1);
    if (previous?.hours === hours) previous.last = weekday;
    else groups.push({ first: weekday, last: weekday, hours });
  }
  return groups.map(({ first, last, hours }) => ({
    days: capitalize(
      first === last ? NAMES[first]! : `${NAMES[first]} a ${NAMES[last]}`,
    ),
    hours,
  }));
}
