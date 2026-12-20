import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { DomainError } from "@/domain/errors";
import { auth } from "./auth";

async function findAdmin(requestHeaders: Headers) {
  const session = await auth.api.getSession({ headers: requestHeaders });
  return session?.user.role === "ADMIN" ? { userId: session.user.id } : null;
}

/** Para actions: lança DomainError se não houver sessão de admin. */
export async function assertAdmin(
  requestHeaders: Headers,
): Promise<{ userId: string }> {
  const admin = await findAdmin(requestHeaders);
  if (!admin) throw new DomainError("UNAUTHORIZED", "Acesso não autorizado.");
  return admin;
}

/** Para páginas: redireciona ao login. */
export async function requireAdmin(): Promise<{ userId: string }> {
  const admin = await findAdmin(await headers());
  if (!admin) redirect("/admin/login");
  return admin;
}
