import { afterAll, beforeEach, describe, expect, test } from "vitest";
import { auth } from "@/server/auth";
import { prisma } from "@/server/db";
import { assertAdmin } from "@/server/require-admin";
import { ensureAdmin } from "../../prisma/seed-admin";
import { resetDb } from "./helpers";

const EMAIL = "admin@teste.local";
const PASSWORD = "senha-de-teste-123";

async function signInCookie(password: string) {
  const { headers } = await auth.api.signInEmail({
    body: { email: EMAIL, password },
    returnHeaders: true,
  });
  const cookie = headers
    .getSetCookie()
    .map((c) => c.split(";")[0])
    .join("; ");
  return {
    setCookie: headers.getSetCookie(),
    request: new Headers({ cookie }),
  };
}

describe("autenticação do admin", () => {
  beforeEach(async () => {
    await resetDb();
    await ensureAdmin(prisma, EMAIL, PASSWORD);
  });
  afterAll(() => prisma.$disconnect());

  test("sem sessão é recusado com UNAUTHORIZED", async () => {
    await expect(assertAdmin(new Headers())).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
  });

  test("login válido libera o admin com cookie httpOnly e sameSite=lax", async () => {
    const { setCookie, request } = await signInCookie(PASSWORD);
    const user = await prisma.user.findUniqueOrThrow({
      where: { email: EMAIL },
    });
    await expect(assertAdmin(request)).resolves.toEqual({ userId: user.id });
    expect(setCookie.join(" ")).toMatch(/HttpOnly/i);
    expect(setCookie.join(" ")).toMatch(/SameSite=Lax/i);
  });

  test("usuário sem papel ADMIN é recusado", async () => {
    await prisma.user.update({
      where: { email: EMAIL },
      data: { role: "OUTRO" },
    });
    const { request } = await signInCookie(PASSWORD);
    await expect(assertAdmin(request)).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
  });

  test("senha errada falha", async () => {
    await expect(signInCookie("senha-errada-000")).rejects.toThrow();
  });

  test("cadastro público é recusado", async () => {
    await expect(
      auth.api.signUpEmail({
        body: { email: "x@teste.local", password: PASSWORD, name: "X" },
      }),
    ).rejects.toThrow();
    expect(await prisma.user.count()).toBe(1);
  });

  test("ensureAdmin é idempotente", async () => {
    await ensureAdmin(prisma, EMAIL, PASSWORD);
    expect(await prisma.user.count()).toBe(1);
    expect(await prisma.account.count()).toBe(1);
  });
});
