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
