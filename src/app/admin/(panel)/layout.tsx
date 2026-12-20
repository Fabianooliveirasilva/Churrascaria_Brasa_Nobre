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
  ["/admin/pedidos", "Pedidos"],
  ["/admin/cardapio", "Cardápio"],
  ["/admin/rodizio", "Rodízio"],
  ["/admin/horarios", "Horários"],
  ["/admin/entrega", "Entrega"],
  ["/admin/configuracoes", "Ajustes"],
] as const;

export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  await requireAdmin();
  const settings = await getSettings();
  return (
    <>
      <header className="border-charcoal-700 bg-charcoal-900 border-b">
        <Container className="flex flex-wrap items-center justify-between gap-3 py-3">
          <p className="font-display text-copper-400 text-xl">
            {settings.name}{" "}
            {settings.isDemo ? (
              <span className="text-cream-300 font-sans text-sm">[DEMO]</span>
            ) : null}
          </p>
          <LogoutButton />
          <nav aria-label="Painel" className="flex w-full flex-wrap gap-x-5">
            {LINKS.map(([href, label]) => (
              <Link
                key={href}
                href={href}
                className="hover:text-copper-300 inline-flex min-h-11 items-center"
              >
                {label}
              </Link>
            ))}
          </nav>
        </Container>
      </header>
      <main>
        {/* Nomes e observações digitados por clientes podem não ter espaços. */}
        <Container className="max-w-4xl py-10 wrap-anywhere">
          {children}
        </Container>
      </main>
    </>
  );
}
