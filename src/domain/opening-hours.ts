import { DomainError } from "./errors";
import { parseHHmm, toLocalParts } from "./time";

const DAY_NAMES = [
  "domingo",
  "segunda",
  "terça",
  "quarta",
  "quinta",
  "sexta",
  "sábado",
];

export type Shift = { weekday: number; opensAt: string; closesAt: string };

export function validateShift(shift: Shift): void {
  const time = /^([01]\d|2[0-3]):[0-5]\d$/;
  const valid =
    Number.isInteger(shift.weekday) &&
    shift.weekday >= 0 &&
    shift.weekday <= 6 &&
    time.test(shift.opensAt) &&
    time.test(shift.closesAt) &&
    shift.closesAt > shift.opensAt;
  if (!valid) {
    throw new DomainError(
      "INVALID_SHIFT",
      "Turno inválido: o fechamento deve ser depois da abertura, no mesmo dia.",
    );
  }
}

export function shiftsOn(shifts: Shift[], weekday: number): Shift[] {
  return shifts
    .filter((s) => s.weekday === weekday)
    .sort((a, b) => a.opensAt.localeCompare(b.opensAt));
}

/** Turno em andamento: abertura inclusiva, fechamento exclusivo. */
export function currentShift(shifts: Shift[], now: Date): Shift | null {
  const { weekday, minutes } = toLocalParts(now);
  return (
    shiftsOn(shifts, weekday).find(
      (s) => minutes >= parseHHmm(s.opensAt) && minutes < parseHHmm(s.closesAt),
    ) ?? null
  );
}

export function isOpenAt(shifts: Shift[], now: Date): boolean {
  return currentShift(shifts, now) !== null;
}

/** Texto da próxima abertura, ex.: "hoje às 19:00". */
export function nextOpening(shifts: Shift[], now: Date): string | null {
  const { weekday, minutes } = toLocalParts(now);
  for (let ahead = 0; ahead <= 7; ahead++) {
    const day = (weekday + ahead) % 7;
    const next = shiftsOn(shifts, day).find(
      (s) => ahead > 0 || parseHHmm(s.opensAt) > minutes,
    );
    if (!next) continue;
    const label =
      ahead === 0 ? "hoje" : ahead === 1 ? "amanhã" : DAY_NAMES[day];
    return `${label} às ${next.opensAt}`;
  }
  return null;
}
