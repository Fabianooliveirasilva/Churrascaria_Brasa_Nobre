import type { Prisma } from "@/generated/prisma/client";
import { DomainError } from "@/domain/errors";
import {
  generateSlots,
  remainingCapacity,
  validateReservationRequest,
  type ReservationRules,
} from "@/domain/reservations";
import { weekdayOf } from "@/domain/time";
import { newCode } from "@/lib/codes";
import { getNow } from "@/lib/now";
import type { ReservationInput } from "@/schemas/reservation";
import { prisma } from "../db";
import { getOpeningHours, getSettings } from "./settings";

const ACTIVE = ["PENDING", "CONFIRMED"] as const;
const dbDate = (date: string) => new Date(`${date}T00:00:00Z`);

async function loadContext() {
  const [settings, shifts] = await Promise.all([
    getSettings(),
    getOpeningHours(),
  ]);
  const rules: ReservationRules = {
    slotMinutes: settings.reservationSlotMinutes,
    lastSlotBeforeCloseMinutes: settings.reservationLastSlotBeforeCloseMinutes,
    maxPartySize: settings.reservationMaxPartySize,
    maxDaysAhead: settings.reservationMaxDaysAhead,
    minLeadMinutes: settings.reservationMinLeadMinutes,
    capacityPerSlot: settings.reservationCapacityPerSlot,
  };
  return { rules, shifts };
}

/** Horários que ainda aceitam solicitação na data, com as vagas restantes. */
export async function getAvailableSlots(
  date: string,
  now = getNow(),
): Promise<{ time: string; remaining: number }[]> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(dbDate(date).getTime()))
    return [];
  const { rules, shifts } = await loadContext();
  const times = generateSlots(shifts, weekdayOf(date), rules).filter((time) => {
    try {
      validateReservationRequest(
        { date, time, partySize: 1 },
        { now, shifts, rules },
      );
      return true;
    } catch (error) {
      if (error instanceof DomainError) return false;
      throw error;
    }
  });
  if (times.length === 0) return [];
  const booked = await prisma.reservation.findMany({
    where: { date: dbDate(date), status: { in: [...ACTIVE] } },
    select: { time: true, partySize: true },
  });
  return times.map((time) => ({
    time,
    remaining: remainingCapacity(
      booked.filter((r) => r.time === time).map((r) => r.partySize),
      rules.capacityPerSlot,
    ),
  }));
}

async function assertRodizioAvailable(
  tx: Prisma.TransactionClient,
  planId: string,
  date: string,
  time: string,
) {
  const available = await tx.rodizioPlan.count({
    where: {
      id: planId,
      active: true,
      availability: {
        some: {
          weekday: weekdayOf(date),
          startsAt: { lte: time },
          endsAt: { gt: time },
        },
      },
    },
  });
  if (!available) {
    throw new DomainError(
      "RODIZIO_UNAVAILABLE",
      "Esse rodízio não é servido no dia e horário escolhidos.",
    );
  }
}

export async function createReservation(
  input: ReservationInput,
  now = getNow(),
): Promise<{ code: string }> {
  const { date, time, partySize } = input;
  const { rules, shifts } = await loadContext();
  validateReservationRequest({ date, time, partySize }, { now, shifts, rules });
  const rodizioPlanId =
    input.modality === "RODIZIO" ? input.rodizioPlanId || null : null;

  return prisma.$transaction(async (tx) => {
    // Serializa as reservas do mesmo horário até o fim da transação.
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`${date} ${time}`}))`;
    const booked = await tx.reservation.findMany({
      where: { date: dbDate(date), time, status: { in: [...ACTIVE] } },
      select: { partySize: true },
    });
    if (
      partySize >
      remainingCapacity(
        booked.map((r) => r.partySize),
        rules.capacityPerSlot,
      )
    ) {
      throw new DomainError(
        "NO_CAPACITY",
        "Não há mais vagas suficientes nesse horário. Escolha outro.",
      );
    }
    if (rodizioPlanId)
      await assertRodizioAvailable(tx, rodizioPlanId, date, time);
    return tx.reservation.create({
      data: {
        code: newCode(),
        name: input.name,
        phone: input.phone,
        date: dbDate(date),
        time,
        partySize,
        modality: input.modality,
        rodizioPlanId,
        notes: input.notes || null,
      },
      select: { code: true },
    });
  });
}
