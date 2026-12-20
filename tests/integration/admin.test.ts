import { afterAll, beforeEach, describe, expect, test, vi } from "vitest";

const request = vi.hoisted(() => ({ headers: new Headers() }));
vi.mock("next/headers", () => ({
  headers: async () => request.headers,
  cookies: async () => ({ set: () => {}, get: () => undefined }),
}));
vi.mock("next/cache", () => ({ revalidatePath: () => {} }));

import {
  changeOrderStatus,
  changeReservationStatus,
  saveCategory,
  saveDeliveryArea,
  saveOpeningHours,
  saveProduct,
  saveRodizioPlan,
  saveSettings,
  setProductFlagsAction,
  setServiceEnabled,
} from "@/server/actions/admin";
import { loginAction } from "@/server/actions/auth";
import { auth } from "@/server/auth";
import { prisma } from "@/server/db";
import { getDashboard } from "@/server/services/dashboard";
import { ensureAdmin } from "../../prisma/seed-admin";
import { resetDb, seedBasics, type SeedRefs } from "./helpers";

const EMAIL = "admin@teste.local";
const PASSWORD = "senha-de-teste-123";

async function signIn() {
  const { headers } = await auth.api.signInEmail({
    body: { email: EMAIL, password: PASSWORD },
    returnHeaders: true,
  });
  request.headers = new Headers({
    cookie: headers
      .getSetCookie()
      .map((c) => c.split(";")[0])
      .join("; "),
  });
}

let refs: SeedRefs;
beforeEach(async () => {
  await resetDb();
  refs = await seedBasics();
  await ensureAdmin(prisma, EMAIL, PASSWORD);
  request.headers = new Headers();
});
afterAll(() => prisma.$disconnect());

const category = { name: "Sucos", sortOrder: "1", active: true };
const product = () => ({
  categoryId: refs.categoryId,
  name: "Maminha",
  description: "Na brasa",
  imagePath: "",
  pricingUnit: "PORTION",
  price: "79,00",
  portionGrams: "",
  serves: "",
  sortOrder: "3",
  available: true,
  availableOnline: true,
  active: true,
});
const plan = () => ({
  id: refs.planId,
  name: "Rodízio Tradicional",
  description: "Cortes",
  includes: "Buffet",
  conditions: "Por pessoa",
  sortOrder: "0",
  active: true,
  prices: [{ label: "Adulto", price: "99,90" }],
  availability: [{ weekday: 6, startsAt: "11:30", endsAt: "15:00" }],
});
const area = {
  name: "Bairro Novo",
  fee: "7,50",
  estimatedMinutes: "30",
  active: true,
};
const settings = {
  name: "Outra Casa",
  phone: "(11) 3333-4444",
  address: "Rua A, 1",
  mapUrl: "",
  instagram: "",
  isDemo: true,
  reservationSlotMinutes: "30",
  reservationCapacityPerSlot: "50",
  reservationMaxPartySize: "12",
  reservationMaxDaysAhead: "30",
  reservationMinLeadMinutes: "60",
  reservationLastSlotBeforeCloseMinutes: "90",
  pickupEnabled: true,
  deliveryEnabled: true,
  pickupPrepMinutes: "30",
  orderMinTotal: "30,00",
};

const book = (status: "PENDING" | "COMPLETED" = "PENDING") =>
  prisma.reservation.create({
    data: {
      code: "ABC234",
      name: "Ana",
      phone: "11999998888",
      date: new Date("2026-12-20T00:00:00Z"),
      time: "19:00",
      partySize: 4,
      modality: "UNDECIDED",
      status,
    },
  });

async function snapshot() {
  return JSON.stringify(
    await Promise.all([
      prisma.menuCategory.findMany(),
      prisma.product.findMany(),
      prisma.rodizioPrice.findMany(),
      prisma.deliveryArea.findMany(),
      prisma.openingHours.findMany(),
      prisma.businessSettings.findMany(),
      prisma.reservation.findMany(),
    ]),
  );
}

test("toda action administrativa recusa chamada sem sessão e nada é gravado", async () => {
  const reservation = await book();
  const before = await snapshot();
  const calls = [
    () => saveCategory(category),
    () => saveProduct(product()),
    () => setProductFlagsAction(refs.unitProductId, { active: false }),
    () => saveRodizioPlan(plan()),
    () => saveDeliveryArea(area),
    () => saveOpeningHours([]),
    () => saveSettings(settings),
    () => changeReservationStatus(reservation.id, "CANCELLED"),
    () => setServiceEnabled("delivery", false),
    () => changeOrderStatus("qualquer", "CONFIRMED"),
  ];
  for (const call of calls)
    expect(await call()).toEqual({
      ok: false,
      error: "Acesso não autorizado.",
    });
  expect(await snapshot()).toBe(before);
});

describe("com sessão de admin", () => {
  beforeEach(signIn);

  test("cria categoria com endereço amigável e não colide com nome repetido", async () => {
    expect((await saveCategory(category)).ok).toBe(true);
    expect((await saveCategory(category)).ok).toBe(true);
    const slugs = (
      await prisma.menuCategory.findMany({ where: { name: "Sucos" } })
    )
      .map((c) => c.slug)
      .sort();
    expect(slugs).toEqual(["sucos", "sucos-2"]);
  });

  test("cria e edita produto, mantendo o slug", async () => {
    expect((await saveProduct(product())).ok).toBe(true);
    const created = await prisma.product.findUniqueOrThrow({
      where: { slug: "maminha" },
    });
    expect(created.priceCents).toBe(7900);
    expect(
      (
        await saveProduct({
          ...product(),
          id: created.id,
          name: "Maminha premium",
          price: "89,00",
        })
      ).ok,
    ).toBe(true);
    expect(
      await prisma.product.findUniqueOrThrow({ where: { id: created.id } }),
    ).toMatchObject({
      slug: "maminha",
      priceCents: 8900,
      name: "Maminha premium",
    });
  });

  test("não libera venda online de item por peso sem porção", async () => {
    await prisma.product.update({
      where: { id: refs.weightProductId },
      data: { portionGrams: null, availableOnline: false },
    });
    const result = await setProductFlagsAction(refs.weightProductId, {
      availableOnline: true,
    });
    expect(result).toMatchObject({
      ok: false,
      error: expect.stringMatching(/porção/),
    });
  });

  test("devolve o erro de cada campo", async () => {
    const result = await saveProduct({ ...product(), name: "", price: "x" });
    expect(result.ok).toBe(false);
    expect(Object.keys(result.fieldErrors ?? {}).sort()).toEqual([
      "name",
      "price",
    ]);
  });

  test("troca preços e disponibilidade do rodízio sem deixar órfãos", async () => {
    expect((await saveRodizioPlan(plan())).ok).toBe(true);
    expect(await prisma.rodizioPrice.findMany()).toMatchObject([
      { label: "Adulto", priceCents: 9990 },
    ]);
    expect(await prisma.rodizioAvailability.count()).toBe(1);
  });

  test("recusa turnos sobrepostos ou invertidos e aceita encostados", async () => {
    const shift = (opensAt: string, closesAt: string) => ({
      weekday: 1,
      opensAt,
      closesAt,
    });
    expect(
      (
        await saveOpeningHours([
          shift("11:00", "15:00"),
          shift("14:00", "18:00"),
        ])
      ).ok,
    ).toBe(false);
    expect((await saveOpeningHours([shift("18:00", "17:00")])).ok).toBe(false);
    expect(await prisma.openingHours.count()).toBe(14);
    expect(
      (
        await saveOpeningHours([
          shift("11:00", "15:00"),
          shift("15:00", "18:00"),
        ])
      ).ok,
    ).toBe(true);
    expect(await prisma.openingHours.count()).toBe(2);
  });

  test("reserva concluída não volta para pendente", async () => {
    const reservation = await book("COMPLETED");
    expect(
      await changeReservationStatus(reservation.id, "PENDING"),
    ).toMatchObject({ ok: false });
    expect(
      (
        await prisma.reservation.findUniqueOrThrow({
          where: { id: reservation.id },
        })
      ).status,
    ).toBe("COMPLETED");
  });

  test("confirma reserva pendente", async () => {
    const reservation = await book();
    expect(
      (await changeReservationStatus(reservation.id, "CONFIRMED")).ok,
    ).toBe(true);
  });

  test("salva bairro e configurações; nome de bairro repetido é recusado", async () => {
    expect((await saveDeliveryArea(area)).ok).toBe(true);
    expect(await saveDeliveryArea(area)).toMatchObject({
      ok: false,
      error: expect.stringMatching(/Já existe/),
    });
    expect((await saveSettings(settings)).ok).toBe(true);
    expect(
      await prisma.businessSettings.findUniqueOrThrow({
        where: { id: "singleton" },
      }),
    ).toMatchObject({
      name: "Outra Casa",
      orderMinTotalCents: 3000,
      mapUrl: null,
    });
  });

  test("link de mapa só aceita https", async () => {
    expect(
      (await saveSettings({ ...settings, mapUrl: "javascript:alert(1)" }))
        .fieldErrors,
    ).toHaveProperty("mapUrl");
  });

  test("painel do dia mostra reservas, pedidos e vagas", async () => {
    await book();
    const dashboard = await getDashboard(new Date("2026-12-20T15:00:00Z"));
    expect(dashboard.reservationsToday).toHaveLength(1);
    expect(dashboard.ordersInProgress.RECEIVED).toBe(0);
    expect(dashboard.nextSlots.find((s) => s.time === "19:00")?.remaining).toBe(
      36,
    );
    expect(dashboard).toMatchObject({
      pickupEnabled: true,
      deliveryEnabled: true,
    });
  });
});

test("login bloqueia depois de 5 tentativas", async () => {
  request.headers = new Headers({ "x-forwarded-for": "10.9.9.9" });
  for (let i = 0; i < 5; i++) {
    expect(
      await loginAction({ email: EMAIL, password: "errada-000000" }),
    ).toEqual({ ok: false, error: "E-mail ou senha inválidos." });
  }
  expect(await loginAction({ email: EMAIL, password: PASSWORD })).toMatchObject(
    { ok: false, error: expect.stringMatching(/Muitas tentativas/) },
  );
});
