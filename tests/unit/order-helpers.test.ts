import { expect, test } from "vitest";
import { nextOpening } from "@/domain/opening-hours";
import { maskPhone } from "@/lib/mask";

const shifts = [2, 3, 4, 5, 6, 0].flatMap((weekday) => [
  { weekday, opensAt: "11:30", closesAt: "15:00" },
  { weekday, opensAt: "19:00", closesAt: "23:00" },
]);

test("próxima abertura: hoje, amanhã ou o dia da semana", () => {
  expect(nextOpening(shifts, new Date("2026-12-19T19:00:00Z"))).toBe(
    "hoje às 19:00",
  ); // sáb 16:00
  expect(nextOpening(shifts, new Date("2026-12-20T02:30:00Z"))).toBe(
    "amanhã às 11:30",
  ); // sáb 23:30
  expect(nextOpening(shifts, new Date("2026-12-21T12:00:00Z"))).toBe(
    "amanhã às 11:30",
  ); // seg 09:00
  expect(
    nextOpening(
      [{ weekday: 3, opensAt: "10:00", closesAt: "12:00" }],
      new Date("2026-12-19T15:00:00Z"),
    ),
  ).toBe("quarta às 10:00");
  expect(nextOpening([], new Date())).toBeNull();
});

test("telefone mascarado mostra só o DDD e o final", () => {
  expect(maskPhone("11987654321")).toBe("(11) *****-4321");
  expect(maskPhone("1133334444")).toBe("(11) ****-4444");
});
