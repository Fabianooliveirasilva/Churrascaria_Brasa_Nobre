import { afterAll, beforeEach, describe, expect, test } from "vitest";
import { prisma } from "@/server/db";
import {
  createReservation,
  getAvailableSlots,
} from "@/server/services/reservations";
import { resetDb, seedBasics, type SeedRefs } from "./helpers";

// sábado 2026-12-19, 12:00 em SP
const now = new Date("2026-12-19T15:00:00Z");
const DATE = "2026-12-20";

const input = (
  extra: Partial<Parameters<typeof createReservation>[0]> = {},
) => ({
  name: "Ana Souza",
  phone: "11987654321",
  date: DATE,
  time: "19:00",
  partySize: 4,
  modality: "A_LA_CARTE" as const,
  ...extra,
});

const book = (
  partySize: number,
  status: "PENDING" | "CONFIRMED" | "CANCELLED" = "PENDING",
) =>
  prisma.reservation.create({
    data: {
      code: `T${Math.random().toString(36).slice(2, 9)}`,
      name: "Outro",
      phone: "11900000000",
      date: new Date(`${DATE}T00:00:00Z`),
      time: "19:00",
      partySize,
      modality: "UNDECIDED",
      status,
    },
  });

const code = (value: string) => ({ code: value });

describe("reservas", () => {
  let refs: SeedRefs;
  beforeEach(async () => {
    await resetDb();
    refs = await seedBasics();
  });
  afterAll(() => prisma.$disconnect());

  test("reserva válida nasce pendente, com código legível", async () => {
    const { code: reservationCode } = await createReservation(input(), now);
    expect(reservationCode).toMatch(/^[A-HJ-NP-Z2-9]{6}$/);
    const saved = await prisma.reservation.findUniqueOrThrow({
      where: { code: reservationCode },
    });
    expect(saved).toMatchObject({
      status: "PENDING",
      partySize: 4,
      time: "19:00",
      rodizioPlanId: null,
    });
    expect(saved.date.toISOString().slice(0, 10)).toBe(DATE);
  });

  test("recusa acima da capacidade, contando pendentes e confirmadas", async () => {
    await book(20);
    await book(18, "CONFIRMED");
    await expect(createReservation(input(), now)).rejects.toMatchObject(
      code("NO_CAPACITY"),
    );
    await expect(
      createReservation(input({ partySize: 2 }), now),
    ).resolves.toBeDefined();
  });

  test("canceladas não ocupam vaga", async () => {
    await book(40, "CANCELLED");
    await expect(createReservation(input(), now)).resolves.toBeDefined();
  });

  test("duas reservas simultâneas pelas últimas vagas: só uma entra", async () => {
    await book(36);
    for (let round = 0; round < 5; round++) {
      await prisma.reservation.deleteMany({ where: { name: "Ana Souza" } });
      const results = await Promise.allSettled([
        createReservation(input(), now),
        createReservation(input(), now),
      ]);
      expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
      expect(results.find((r) => r.status === "rejected")).toMatchObject({
        reason: code("NO_CAPACITY"),
      });
    }
  });

  test("aplica as regras de horário do domínio", async () => {
    await expect(
      createReservation(input({ time: "16:00" }), now),
    ).rejects.toMatchObject(code("SLOT_UNAVAILABLE"));
    await expect(
      createReservation(input({ date: "2026-12-19", time: "12:30" }), now),
    ).rejects.toMatchObject(code("TOO_SOON"));
    await expect(
      createReservation(input({ partySize: 13 }), now),
    ).rejects.toMatchObject(code("PARTY_SIZE_INVALID"));
  });

  test("rodízio exige plano ativo e disponível no dia e horário", async () => {
    const rodizio = input({ modality: "RODIZIO", rodizioPlanId: refs.planId });
    await expect(createReservation(rodizio, now)).resolves.toBeDefined();
    await prisma.rodizioAvailability.deleteMany({
      where: { planId: refs.planId, weekday: 0 },
    });
    await expect(createReservation(rodizio, now)).rejects.toMatchObject(
      code("RODIZIO_UNAVAILABLE"),
    );
    await prisma.rodizioPlan.update({
      where: { id: refs.planId },
      data: { active: false },
    });
    await expect(
      createReservation({ ...rodizio, date: "2026-12-21" }, now),
    ).rejects.toMatchObject(code("RODIZIO_UNAVAILABLE"));
  });

  test("horários disponíveis mostram vagas e escondem o que já passou", async () => {
    await book(30);
    const tomorrow = await getAvailableSlots(DATE, now);
    expect(tomorrow.find((s) => s.time === "19:00")).toEqual({
      time: "19:00",
      remaining: 10,
    });
    expect(tomorrow.find((s) => s.time === "19:30")).toEqual({
      time: "19:30",
      remaining: 40,
    });
    const today = await getAvailableSlots("2026-12-19", now);
    expect(today.map((s) => s.time)).not.toContain("12:30");
    expect(today[0]!.time).toBe("13:00");
    expect(await getAvailableSlots("2027-06-01", now)).toEqual([]);
    expect(await getAvailableSlots("abc", now)).toEqual([]);
  });
});
