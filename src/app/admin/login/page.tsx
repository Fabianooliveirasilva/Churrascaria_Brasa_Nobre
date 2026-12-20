import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/actions";
import { Container } from "@/components/ui/layout";
import { assertAdmin } from "@/server/require-admin";

export const metadata: Metadata = {
  title: "Entrar no painel",
  robots: { index: false },
};
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const logged = await assertAdmin(await headers()).then(
    () => true,
    () => false,
  );
  if (logged) redirect("/admin");
  return (
    <main>
      <Container className="max-w-md py-20">
        <h1 className="mb-8 text-4xl">Painel da casa</h1>
        <LoginForm />
      </Container>
    </main>
  );
}
