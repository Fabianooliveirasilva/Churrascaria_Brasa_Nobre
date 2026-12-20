import { afterAll, beforeEach, expect, test } from "vitest";
import { prisma } from "@/server/db";
import { rateLimit } from "@/server/rate-limit";
import { resetDb } from "./helpers";

beforeEach(resetDb);
afterAll(() => prisma.$disconnect());

const now = new Date("2026-12-19T15:00:00Z");

test("bloqueia a 11ª chamada da janela e libera na seguinte", async () => {
  for (let i = 0; i < 10; i++) await rateLimit("reserva:1", 10, 3600, now);
  await expect(rateLimit("reserva:1", 10, 3600, now)).rejects.toMatchObject({
    code: "RATE_LIMITED",
  });
  await expect(rateLimit("reserva:2", 10, 3600, now)).resolves.toBeUndefined();
  await expect(
    rateLimit("reserva:1", 10, 3600, new Date("2026-12-19T16:00:00Z")),
  ).resolves.toBeUndefined();
});

test("conta certo com chamadas simultâneas", async () => {
  const results = await Promise.allSettled(
    Array.from({ length: 8 }, () => rateLimit("k", 5, 60, now)),
  );
  expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(5);
});
