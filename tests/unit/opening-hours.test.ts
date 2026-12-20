import { describe, expect, test } from "vitest";
import { DomainError } from "@/domain/errors";
import {
  currentShift,
  isOpenAt,
  shiftsOn,
  validateShift,
} from "@/domain/opening-hours";

const sat = [
  { weekday: 6, opensAt: "19:00", closesAt: "23:00" },
  { weekday: 6, opensAt: "11:30", closesAt: "15:00" },
];

describe("horários de funcionamento", () => {
  test("aberto sábado 21:30 SP mesmo com UTC já no domingo", () => {
    expect(isOpenAt(sat, new Date("2026-12-20T00:30:00Z"))).toBe(true);
  });

  test("fechado no intervalo e no instante de fechamento", () => {
    expect(isOpenAt(sat, new Date("2026-12-19T19:00:00Z"))).toBe(false);
    expect(isOpenAt(sat, new Date("2026-12-20T02:00:00Z"))).toBe(false);
  });

  test("abre no instante de abertura", () => {
    expect(currentShift(sat, new Date("2026-12-19T14:30:00Z"))).toEqual(sat[1]);
  });

  test("turnos do dia vêm ordenados", () => {
    expect(shiftsOn(sat, 6).map((s) => s.opensAt)).toEqual(["11:30", "19:00"]);
    expect(shiftsOn(sat, 1)).toEqual([]);
  });

  test("turno que cruza a meia-noite ou mal formatado é recusado", () => {
    expect(() =>
      validateShift({ weekday: 1, opensAt: "23:00", closesAt: "01:00" }),
    ).toThrow(DomainError);
    expect(() =>
      validateShift({ weekday: 7, opensAt: "10:00", closesAt: "11:00" }),
    ).toThrow(DomainError);
    expect(() =>
      validateShift({ weekday: 1, opensAt: "abc", closesAt: "11:00" }),
    ).toThrow(DomainError);
  });
});
