import type { Metadata } from "next";
import Image from "next/image";
import { RodizioPlanCard } from "@/components/site/RodizioPlanCard";
import { LinkButton } from "@/components/ui/Button";
import { Container } from "@/components/ui/layout";
import { findImage } from "@/lib/images";
import { getActiveRodizioPlans } from "@/server/services/catalog";

export const metadata: Metadata = {
  title: "Rodízio",
  description:
    "Planos de rodízio, preços por pessoa, dias e horários. Somente no salão.",
};

export default async function RodizioPage() {
  const plans = await getActiveRodizioPlans();
  const image = findImage("/images/espetos-na-brasa.jpeg")!;
  return (
    <Container className="pt-12">
      <h1 className="text-4xl sm:text-6xl">Rodízio</h1>
      <p className="text-cream-300 mt-4 max-w-[60ch]">
        Servido somente no salão, por pessoa. Para escolher pratos individuais,
        veja o cardápio à la carte.
      </p>
      <Image
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        preload
        sizes="(min-width: 1280px) 1200px, 100vw"
        className="mt-8 h-56 w-full rounded-sm object-cover sm:h-80"
      />
      {plans.length === 0 ? (
        <p className="mt-8">No momento não há rodízio disponível.</p>
      ) : null}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {plans.map((plan) => (
          <RodizioPlanCard key={plan.id} plan={plan} />
        ))}
      </div>
      <LinkButton href="/reservas" className="mt-8">
        Reservar mesa
      </LinkButton>
    </Container>
  );
}
