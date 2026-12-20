import { randomUUID } from "node:crypto";
import { DomainError } from "@/domain/errors";
import { getNow } from "@/lib/now";
import { prisma } from "./db";

/** Janela fixa contada no Postgres (funciona com várias instâncias). */
export async function rateLimit(
  key: string,
  limit: number,
  windowSeconds: number,
  now = getNow(),
): Promise<void> {
  const size = windowSeconds * 1000;
  const windowStart = new Date(Math.floor(now.getTime() / size) * size);
  const [row] = await prisma.$queryRaw<{ count: number }[]>`
    INSERT INTO "RateLimitBucket" (id, key, "windowStart", count, "updatedAt")
    VALUES (${randomUUID()}, ${key}, ${windowStart}, 1, now())
    ON CONFLICT (key, "windowStart")
    DO UPDATE SET count = "RateLimitBucket".count + 1, "updatedAt" = now()
    RETURNING count`;
  if (row!.count > limit) {
    throw new DomainError(
      "RATE_LIMITED",
      "Muitas tentativas. Aguarde um pouco ou ligue para a casa.",
    );
  }
}
