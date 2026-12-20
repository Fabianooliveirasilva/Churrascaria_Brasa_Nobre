import type { Metadata } from "next";
import { Container } from "@/components/ui/layout";
import { FOOD_IMAGES } from "@/lib/images";

export const metadata: Metadata = { title: "Créditos das imagens" };

export default function CreditsPage() {
  return (
    <Container className="max-w-3xl pt-12">
      <h1 className="text-4xl sm:text-5xl">Créditos das imagens</h1>
      <p className="text-cream-300 mt-4">
        Fotos com licença livre, redimensionadas e, em alguns casos, recortadas
        ou ajustadas. São ilustrativas e não mostram os pratos desta casa.
      </p>
      <ul className="mt-8 grid gap-4">
        {FOOD_IMAGES.map(({ src, alt, credit }) =>
          credit ? (
            <li key={src} className="border-charcoal-700 border-b pb-4">
              <p>{alt}</p>
              <p className="text-cream-300 text-sm">
                {credit.author}.{" "}
                <a
                  href={credit.licenseUrl || credit.source}
                  className="underline"
                >
                  {credit.license}
                </a>
                .{" "}
                <a href={credit.source} className="underline">
                  Arquivo original
                </a>
              </p>
            </li>
          ) : null,
        )}
      </ul>
    </Container>
  );
}
