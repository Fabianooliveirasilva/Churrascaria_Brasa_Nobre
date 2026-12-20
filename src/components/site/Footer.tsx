import Link from "next/link";
import { Container } from "@/components/ui/layout";
import { weeklyHours } from "@/lib/weekly-hours";
import { getOpeningHours, getSettings } from "@/server/services/settings";

export async function Footer() {
  const [settings, shifts] = await Promise.all([
    getSettings(),
    getOpeningHours(),
  ]);
  return (
    <footer className="border-charcoal-700 bg-charcoal-900 mt-24 border-t">
      <Container className="grid gap-8 py-12 md:grid-cols-3">
        <div>
          <p className="font-display text-copper-400 text-2xl">
            {settings.name}
          </p>
          <p className="text-cream-300 mt-3">{settings.address}</p>
          <p className="text-cream-300">{settings.phone}</p>
        </div>
        <div>
          <h2 className="text-xl">Horários</h2>
          <dl className="text-cream-300 mt-3">
            {weeklyHours(shifts).map((row) => (
              <div key={row.days} className="mb-2">
                <dt className="text-cream-100 font-semibold">{row.days}</dt>
                <dd>{row.hours}</dd>
              </div>
            ))}
          </dl>
        </div>
        <nav aria-label="Rodapé" className="flex flex-col items-start">
          {[
            ["/rodizio", "Rodízio"],
            ["/cardapio", "Cardápio à la carte"],
            ["/reservas", "Reservas"],
          ].map(([href, label]) => (
            <Link
              key={href}
              href={href!}
              className="hover:text-copper-300 inline-flex min-h-11 items-center"
            >
              {label}
            </Link>
          ))}
        </nav>
      </Container>
      <Container className="border-charcoal-700 text-cream-300 border-t py-4 text-sm">
        {settings.isDemo ? (
          <p>
            Demonstração: nome, endereço, telefone, preços e horários são
            fictícios.
          </p>
        ) : null}
        <p>Imagens ilustrativas.</p>
        <Link
          href="/creditos"
          className="inline-flex min-h-11 items-center underline"
        >
          Créditos das imagens
        </Link>
      </Container>
    </footer>
  );
}
