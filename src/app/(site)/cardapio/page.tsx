import type { Metadata } from "next";
import { ProductCard } from "@/components/site/ProductCard";
import { Container } from "@/components/ui/layout";
import { getPublicMenu } from "@/server/services/catalog";
import { getSettings } from "@/server/services/settings";

export const metadata: Metadata = {
  title: "Cardápio à la carte",
  description:
    "Cortes na brasa, acompanhamentos, entradas, sobremesas e bebidas, com preços.",
};

export default async function MenuPage() {
  const [menu, settings] = await Promise.all([getPublicMenu(), getSettings()]);
  const ordering = settings.pickupEnabled || settings.deliveryEnabled;
  return (
    <>
      <Container className="pt-12">
        <h1 className="text-4xl sm:text-6xl">Cardápio à la carte</h1>
        <p className="text-cream-300 mt-4 max-w-[60ch]">
          Preços por item. O rodízio tem valores e condições próprios.
        </p>
      </Container>
      <nav
        aria-label="Categorias"
        className="border-charcoal-700 bg-charcoal-950 sticky top-0 z-10 mt-8 border-y"
      >
        <Container className="flex gap-6 overflow-x-auto">
          {menu.map((category) => (
            <a
              key={category.id}
              href={`#${category.slug}`}
              className="hover:text-copper-300 inline-flex min-h-12 shrink-0 items-center"
            >
              {category.name}
            </a>
          ))}
        </Container>
      </nav>
      <Container>
        {menu.length === 0 ? (
          <p className="pt-12">
            O cardápio está sendo atualizado. Volte em instantes.
          </p>
        ) : null}
        {menu.map((category) => (
          <section
            key={category.id}
            id={category.slug}
            aria-labelledby={`${category.slug}-titulo`}
            className="scroll-mt-16 pt-12"
          >
            <h2
              id={`${category.slug}-titulo`}
              className="mb-6 text-3xl sm:text-4xl"
            >
              {category.name}
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {category.products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  ordering={ordering}
                />
              ))}
            </div>
          </section>
        ))}
      </Container>
    </>
  );
}
