import { DomainError } from "./errors";
import { shiftsOn, type Shift } from "./opening-hours";
import {
  addDays,
  formatHHmm,
  localDateTimeToInstant,
  parseHHmm,
  toLocalParts,
  weekdayOf,
} from "./time";

export type ReservationStatus =
  "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED";

export type ReservationRules = {
  slotMinutes: number;
  lastSlotBeforeCloseMinutes: number;
  maxPartySize: number;
  maxDaysAhead: number;
  minLeadMinutes: number;
  capacityPerSlot: number;
};

export function generateSlots(
  shifts: Shift[],
  weekday: number,
  rules: ReservationRules,
): string[] {
  const slots = new Set<string>();
  for (const shift of shiftsOn(shifts, weekday)) {
    const last = parseHHmm(shift.closesAt) - rules.lastSlotBeforeCloseMinutes;
    for (let t = parseHHmm(shift.opensAt); t <= last; t += rules.slotMinutes) {
      slots.add(formatHHmm(t));
    }
  }
  return [...slots].sort();
}

function isRealDate(date: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && addDays(date, 0) === date;
}

export function validateReservationRequest(
  request: { date: string; time: string; partySize: number },
  context: { now: Date; shifts: Shift[]; rules: ReservationRules },
): void {
  const { date, time, partySize } = request;
  const { now, shifts, rules } = context;

  if (
    !Number.isInteger(partySize) ||
    partySize < 1 ||
    partySize > rules.maxPartySize
  ) {
    throw new DomainError(
      "PARTY_SIZE_INVALID",
      `Reservas online de 1 a ${rules.maxPartySize} pessoas. Para grupos maiores, ligue para nós.`,
    );
  }
  const today = toLocalParts(now).date;
  if (
    !isRealDate(date) ||
    date < today ||
    date > addDays(today, rules.maxDaysAhead)
  ) {
    throw new DomainError(
      "DATE_OUT_OF_RANGE",
      `Escolha uma data nos próximos ${rules.maxDaysAhead} dias.`,
    );
  }
  if (!generateSlots(shifts, weekdayOf(date), rules).includes(time)) {
    throw new DomainError(
      "SLOT_UNAVAILABLE",
      "Esse horário não está disponível para reserva.",
    );
  }
  const leadMs = localDateTimeToInstant(date, time).getTime() - now.getTime();
  if (leadMs < rules.minLeadMinutes * 60_000) {
    throw new DomainError(
      "TOO_SOON",
      `Reserve com pelo menos ${rules.minLeadMinutes} minutos de antecedência.`,
    );
  }
}

export function remainingCapacity(
  bookedPartySizes: number[],
  capacityPerSlot: number,
): number {
  const booked = bookedPartySizes.reduce((sum, size) => sum + size, 0);
  return Math.max(0, capacityPerSlot - booked);
}

const RESERVATION_TRANSITIONS: Record<ReservationStatus, ReservationStatus[]> =
  {
    PENDING: ["CONFIRMED", "CANCELLED"],
    CONFIRMED: ["COMPLETED", "CANCELLED"],
    CANCELLED: [],
    COMPLETED: [],
  };

export function canTransitionReservation(
  from: ReservationStatus,
  to: ReservationStatus,
): boolean {
  return RESERVATION_TRANSITIONS[from].includes(to);
}
