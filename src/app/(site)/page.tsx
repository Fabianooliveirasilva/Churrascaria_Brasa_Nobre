import type { Metadata } from "next";
import { RestaurantJsonLd } from "@/components/site/RestaurantJsonLd";
import {
  About,
  Differentials,
  FeaturedCuts,
  Gallery,
  Hero,
  Modalities,
  Visit,
} from "@/components/site/home";
import {
  getActiveRodizioPlans,
  getPublicMenu,
} from "@/server/services/catalog";
import { getOpeningHours, getSettings } from "@/server/services/settings";

export const metadata: Metadata = {
  description:
    "Churrascaria com rodízio e à la carte: picanha no espeto, reservas online e pedidos para retirada ou entrega.",
};

export default async function HomePage() {
  const [settings, shifts, menu, plans] = await Promise.all([
    getSettings(),
    getOpeningHours(),
    getPublicMenu(),
    getActiveRodizioPlans(),
  ]);
  // O primeiro preço de cada plano é o de adulto.
  const adultPrices = plans.flatMap((plan) =>
    plan.prices.slice(0, 1).map((p) => p.priceCents),
  );
  return (
    <>
      <RestaurantJsonLd settings={settings} shifts={shifts} />
      <Hero />
      <About name={settings.name} />
      <Modalities
        rodizioFromCents={adultPrices.length ? Math.min(...adultPrices) : null}
      />
      <FeaturedCuts
        products={menu[0]?.products.slice(0, 3) ?? []}
        ordering={settings.pickupEnabled || settings.deliveryEnabled}
      />
      <Differentials />
      <Gallery />
      <Visit settings={settings} shifts={shifts} />
    </>
  );
}
