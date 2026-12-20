import { expect, test } from "vitest";
import { reservationInputSchema } from "@/schemas/reservation";

const valid = {
  name: " Ana ",
  phone: "(11) 98765-4321",
  date: "2026-12-20",
  time: "19:00",
  partySize: "4",
  modality: "RODIZIO",
};

test("normaliza nome, telefone e quantidade", () => {
  expect(reservationInputSchema.parse(valid)).toMatchObject({
    name: "Ana",
    phone: "11987654321",
    partySize: 4,
  });
});

test("aponta cada campo inválido", () => {
  const result = reservationInputSchema.safeParse({
    ...valid,
    name: "A",
    phone: "123",
    time: "",
    partySize: "",
    notes: "x".repeat(501),
  });
  expect(result.success).toBe(false);
  expect(new Set(result.error!.issues.map((i) => i.path[0]))).toEqual(
    new Set(["name", "phone", "time", "partySize", "notes"]),
  );
});
