"use server";

import { headers } from "next/headers";
import { DomainError } from "@/domain/errors";
import { logError } from "@/lib/logger";
import { loginSchema } from "@/schemas/admin";
import { auth } from "../auth";
import { rateLimit } from "../rate-limit";
import type { ActionResult } from "./result";

const INVALID = "E-mail ou senha inválidos.";

export async function loginAction(input: unknown): Promise<ActionResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: INVALID };
  try {
    const requestHeaders = await headers();
    const ip =
      requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    await rateLimit(`login:${ip}:${parsed.data.email}`, 5, 900);
    await auth.api.signInEmail({ body: parsed.data, headers: requestHeaders });
    return { ok: true };
  } catch (error) {
    if (error instanceof DomainError)
      return { ok: false, error: error.message };
    if ((error as { status?: string }).status !== "UNAUTHORIZED")
      logError("login_failed", error);
    return { ok: false, error: INVALID };
  }
}

export async function logoutAction(): Promise<void> {
  await auth.api.signOut({ headers: await headers() });
}
