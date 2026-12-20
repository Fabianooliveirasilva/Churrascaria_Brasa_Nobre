import { DomainError } from "./errors";

export const TZ = "America/Sao_Paulo";

const parts = new Intl.DateTimeFormat("en-US", {
  timeZone: TZ,
  hourCycle: "h23",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

function read(instant: Date) {
  const map = Object.fromEntries(
    parts.formatToParts(instant).map((p) => [p.type, p.value]),
  );
  return {
    date: `${map.year}-${map.month}-${map.day}`,
    minutes: Number(map.hour) * 60 + Number(map.minute),
  };
}

export function weekdayOf(date: string): number {
  return new Date(`${date}T00:00:00Z`).getUTCDay();
}

/** Data, dia da semana (0 = domingo) e minutos do dia no fuso do restaurante. */
export function toLocalParts(instant: Date): {
  date: string;
  weekday: number;
  minutes: number;
} {
  const { date, minutes } = read(instant);
  return { date, weekday: weekdayOf(date), minutes };
}

export function parseHHmm(value: string): number {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);
  if (!match) throw new DomainError("VALIDATION", `Horário inválido: ${value}`);
  return Number(match[1]) * 60 + Number(match[2]);
}

export function formatHHmm(minutes: number): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
}

export function localDateTimeToInstant(date: string, hhmm: string): Date {
  const asUtc = new Date(`${date}T${hhmm}:00Z`);
  const local = read(asUtc);
  const localAsUtc = new Date(`${local.date}T${formatHHmm(local.minutes)}:00Z`);
  return new Date(asUtc.getTime() - (localAsUtc.getTime() - asUtc.getTime()));
}

export function addDays(date: string, days: number): string {
  const value = new Date(`${date}T00:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}
