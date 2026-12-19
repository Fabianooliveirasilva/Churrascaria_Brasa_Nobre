import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import type { PrismaClient } from "../src/generated/prisma/client";

/** Cria o admin se ainda não existir; nunca troca a senha de um existente. */
export async function ensureAdmin(prisma: PrismaClient, email: string, password: string) {
  const normalized = email.trim().toLowerCase();
  if (await prisma.user.findUnique({ where: { email: normalized } })) return;
  const userId = randomUUID();
  await prisma.user.create({
    data: {
      id: userId,
      name: "Administrador",
      email: normalized,
      emailVerified: true,
      role: "ADMIN",
      accounts: {
        create: {
          id: randomUUID(),
          accountId: userId,
          providerId: "credential",
          password: await hashPassword(password),
        },
      },
    },
  });
}
