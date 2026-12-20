import { describe, expect, test } from "vitest";
import { canTransitionOrder, pickupTimeOptions } from "@/domain/orders";

const sat = [
  { weekday: 6, opensAt: "11:30", closesAt: "15:00" },
  { weekday: 6, opensAt: "19:00", closesAt: "23:00" },
];

describe("pedidos", () => {
  test("fluxo por tipo", () => {
    expect(canTransitionOrder("PICKUP", "PREPARING", "READY")).toBe(true);
    expect(canTransitionOrder("PICKUP", "PREPARING", "OUT_FOR_DELIVERY")).toBe(
      false,
    );
    expect(
      canTransitionOrder("DELIVERY", "PREPARING", "OUT_FOR_DELIVERY"),
    ).toBe(true);
    expect(canTransitionOrder("DELIVERY", "RECEIVED", "PREPARING")).toBe(false);
  });

  test("cancelar só de estado não final", () => {
    expect(canTransitionOrder("DELIVERY", "RECEIVED", "CANCELLED")).toBe(true);
    expect(canTransitionOrder("DELIVERY", "COMPLETED", "CANCELLED")).toBe(
      false,
    );
    expect(canTransitionOrder("PICKUP", "CANCELLED", "CONFIRMED")).toBe(false);
  });

  test("horários de retirada a partir de agora + preparo", () => {
    const options = pickupTimeOptions(
      sat,
      new Date("2026-12-19T15:07:00Z"),
      30,
    );
    expect(options[0]).toBe("12:45");
    expect(options).toContain("14:45");
    expect(options).not.toContain("15:00");
    expect(options).toContain("19:00");
    expect(options.at(-1)).toBe("22:45");
  });

  test("sem horário possível depois do último turno", () => {
    expect(
      pickupTimeOptions(sat, new Date("2026-12-20T01:50:00Z"), 30),
    ).toEqual([]);
  });
});
