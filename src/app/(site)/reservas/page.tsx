import type { Metadata } from "next";
import { Container } from "@/components/ui/layout";
import { getSettings } from "@/server/services/settings";

export const metadata: Metadata = { title: "Reservas" };

export default async function ReservationsPage() {
  const settings = await getSettings();
  return (
    <Container className="pt-12">
      <h1 className="text-4xl sm:text-6xl">Reservas</h1>
      <p className="mt-4 max-w-[60ch] text-cream-300">
        A reserva pelo site ainda não está disponível. Por enquanto, ligue para {settings.phone}.
      </p>
    </Container>
  );
}
