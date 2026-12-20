import type { Metadata } from "next";
import Link from "next/link";
import { LogoutButton } from "@/components/admin/actions";
import { Container } from "@/components/ui/layout";
import { requireAdmin } from "@/server/require-admin";
import { getSettings } from "@/server/services/settings";

export const metadata: Metadata = { robots: { index: false } };
export const dynamic = "force-dynamic";

const LINKS = [
  ["/admin", "Hoje"],
  ["/admin/reservas", "Reservas"],
  ["/admin/cardapio", "Cardápio"],
  ["/admin/rodizio", "Rodízio"],
  ["/admin/horarios", "Horários"],
  ["/admin/entrega", "Entrega"],
  ["/admin/configuracoes", "Ajustes"],
] as const;

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await requireAdmin();
  const settings = await getSettings();
  return (
    <>
      <header className="border-b border-charcoal-700 bg-charcoal-900">
        <Container className="flex flex-wrap items-center justify-between gap-3 py-3">
          <p className="font-display text-xl text-copper-400">
            {settings.name} {settings.isDemo ? <span className="font-sans text-sm text-cream-300">[DEMO]</span> : null}
          </p>
          <LogoutButton />
          <nav aria-label="Painel" className="flex w-full flex-wrap gap-x-5">
            {LINKS.map(([href, label]) => (
              <Link key={href} href={href} className="inline-flex min-h-11 items-center hover:text-copper-300">
                {label}
              </Link>
            ))}
          </nav>
        </Container>
      </header>
      <main>
        <Container className="max-w-4xl py-10">{children}</Container>
      </main>
    </>
  );
}
