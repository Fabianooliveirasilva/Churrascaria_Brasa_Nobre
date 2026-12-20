import type { Metadata } from "next";
import { ReservationForm } from "@/components/site/ReservationForm";
import { Container } from "@/components/ui/layout";
import { addDays, toLocalParts } from "@/domain/time";
import { getNow } from "@/lib/now";
import { getActiveRodizioPlans } from "@/server/services/catalog";
import { getSettings } from "@/server/services/settings";

export const metadata: Metadata = {
  title: "Reservas",
  description:
    "Solicite sua mesa: escolha data, horário com vagas e a modalidade.",
};

export default async function ReservationsPage() {
  const [settings, plans] = await Promise.all([
    getSettings(),
    getActiveRodizioPlans(),
  ]);
  const today = toLocalParts(getNow()).date;
  return (
    <Container className="max-w-3xl pt-12">
      <h1 className="text-4xl sm:text-6xl">Reservas</h1>
      <p className="text-cream-300 mt-4 mb-10 max-w-[60ch]">
        Sua solicitação fica pendente até a casa confirmar. Não há cobrança
        antecipada.
      </p>
      <ReservationForm
        phone={settings.phone}
        maxPartySize={settings.reservationMaxPartySize}
        minDate={today}
        maxDate={addDays(today, settings.reservationMaxDaysAhead)}
        plans={plans.map((plan) => ({ id: plan.id, name: plan.name }))}
      />
    </Container>
  );
}
