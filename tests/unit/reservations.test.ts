import { describe, expect, test } from "vitest";
import {
  canTransitionReservation,
  generateSlots,
  remainingCapacity,
  validateReservationRequest,
} from "@/domain/reservations";

const sat = [
  { weekday: 6, opensAt: "11:30", closesAt: "15:00" },
  { weekday: 6, opensAt: "19:00", closesAt: "23:00" },
];
const rules = {
  slotMinutes: 30,
  lastSlotBeforeCloseMinutes: 90,
  maxPartySize: 12,
  maxDaysAhead: 30,
  minLeadMinutes: 60,
  capacityPerSlot: 40,
};
// sábado 2026-12-19 12:00 em SP
const now = new Date("2026-12-19T15:00:00Z");
const check = (date: string, time: string, partySize: number) => () =>
  validateReservationRequest(
    { date, time, partySize },
    { now, shifts: sat, rules },
  );
const code = (value: string) => expect.objectContaining({ code: value });

describe("reservas", () => {
  test("gera slots até 90 min antes do fechamento", () => {
    expect(generateSlots(sat, 6, rules)).toEqual([
      "11:30",
      "12:00",
      "12:30",
      "13:00",
      "13:30",
      "19:00",
      "19:30",
      "20:00",
      "20:30",
      "21:00",
      "21:30",
    ]);
  });

  test("recusa com o código certo", () => {
    expect(check("2026-12-19", "12:30", 2)).toThrow(code("TOO_SOON"));
    expect(check("2026-12-19", "19:00", 13)).toThrow(
      code("PARTY_SIZE_INVALID"),
    );
    expect(check("2026-12-19", "19:00", 0)).toThrow(code("PARTY_SIZE_INVALID"));
    expect(check("2027-01-30", "19:00", 2)).toThrow(code("DATE_OUT_OF_RANGE"));
    expect(check("2026-12-18", "19:00", 2)).toThrow(code("DATE_OUT_OF_RANGE"));
    expect(check("2026-12-19", "16:00", 2)).toThrow(code("SLOT_UNAVAILABLE"));
    expect(check("2026-02-30", "19:00", 2)).toThrow(code("DATE_OUT_OF_RANGE"));
  });

  test("aceita pedido válido", () => {
    expect(check("2026-12-19", "19:00", 12)).not.toThrow();
    expect(check("2027-01-02", "19:00", 1)).not.toThrow();
  });

  test("vagas restantes nunca negativas", () => {
    expect(remainingCapacity([10, 20], 40)).toBe(10);
    expect(remainingCapacity([30, 30], 40)).toBe(0);
  });

  test("transições de status", () => {
    expect(canTransitionReservation("PENDING", "CONFIRMED")).toBe(true);
    expect(canTransitionReservation("CONFIRMED", "COMPLETED")).toBe(true);
    expect(canTransitionReservation("PENDING", "COMPLETED")).toBe(false);
    expect(canTransitionReservation("COMPLETED", "PENDING")).toBe(false);
    expect(canTransitionReservation("CANCELLED", "CONFIRMED")).toBe(false);
  });
});
