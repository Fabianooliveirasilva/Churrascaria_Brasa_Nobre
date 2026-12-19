import Image from "next/image";
import { LinkButton } from "@/components/ui/Button";
import { Container, SectionHeading } from "@/components/ui/layout";
import { formatBRL } from "@/domain/money";
import { FOOD_IMAGES, ROOM_IMAGES, findImage } from "@/lib/images";
import { weeklyHours } from "@/lib/weekly-hours";
import type { PublicProduct } from "@/server/services/catalog";
import type { getOpeningHours, getSettings } from "@/server/services/settings";
import { ProductCard } from "./ProductCard";

export function Hero() {
  const image = findImage("/images/espetos-sobre-brasas.jpeg")!;
  return (
    <section className="relative isolate flex flex-col justify-end md:min-h-[38rem]">
      <div className="relative h-72 md:absolute md:inset-0 md:-z-10 md:h-auto">
        <Image src={image.src} alt={image.alt} fill preload sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-linear-to-t from-charcoal-950 to-transparent md:bg-linear-to-r md:from-charcoal-950/95 md:from-0% md:via-charcoal-950/70 md:via-35% md:to-transparent md:to-70%" />
      </div>
      <Container className="relative -mt-10 pb-4 md:mt-0 md:py-16">
        <h1 className="max-w-[11ch] text-5xl sm:text-6xl lg:text-7xl">Picanha no espeto, fogo de verdade</h1>
        <p className="mt-5 max-w-[46ch] text-lg text-cream-300">
          Rodízio e à la carte no salão, com o sal grosso e o tempo da brasa.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <LinkButton href="/reservas">Reservar mesa</LinkButton>
          <LinkButton href="/cardapio" variant="secondary">
            Ver cardápio
          </LinkButton>
        </div>
      </Container>
    </section>
  );
}

export function About({ name }: { name: string }) {
  return (
    <Container className="pt-20">
      <p className="max-w-[40ch] font-display text-2xl leading-snug sm:text-3xl">
        Na {name}, o churrasco é o centro da mesa: cortes assados no espeto, servidos quentes, sem pressa.
      </p>
    </Container>
  );
}

export function Modalities({ rodizioFromCents }: { rodizioFromCents: number | null }) {
  const options = [
    {
      title: "Rodízio",
      text: "Os cortes passam à mesa no espeto, à vontade, com buffet e acompanhamentos. Preço por pessoa, somente no salão.",
      note: rodizioFromCents === null ? "Consulte a casa." : `A partir de ${formatBRL(rodizioFromCents)} por adulto.`,
      href: "/rodizio",
      action: "Conhecer o rodízio",
    },
    {
      title: "À la carte",
      text: "Você escolhe os pratos e as porções. Cada item tem o seu preço, por unidade, porção ou peso.",
      note: "Bebidas e sobremesas no mesmo cardápio.",
      href: "/cardapio",
      action: "Abrir o cardápio",
    },
  ];
  return (
    <section aria-labelledby="modalidades" className="pt-20">
      <Container>
        <SectionHeading id="modalidades" title="Duas formas de aproveitar" />
        <div className="grid gap-6 md:grid-cols-2">
          {options.map((option) => (
            <div key={option.title} className="flex flex-col items-start gap-4 border-t-2 border-copper-400 pt-6">
              <h3 className="text-3xl">{option.title}</h3>
              <p className="max-w-[48ch] text-cream-300">{option.text}</p>
              <p className="font-semibold">{option.note}</p>
              <LinkButton href={option.href} variant="secondary" className="mt-auto">
                {option.action}
              </LinkButton>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function FeaturedCuts({ products }: { products: PublicProduct[] }) {
  if (products.length === 0) return null;
  return (
    <section aria-labelledby="cortes" className="pt-20">
      <Container>
        <SectionHeading id="cortes" title="Da brasa para a mesa" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </Container>
    </section>
  );
}

export function Differentials() {
  const image = FOOD_IMAGES.find((i) => i.src === "/images/picanha-no-espeto.jpeg")!;
  const items = [
    ["Fogo e espeto", "Os cortes assam sobre carvão e chegam à mesa direto da brasa."],
    ["Rodízio ou à la carte", "Cada modalidade tem o próprio cardápio e preço, sem letras miúdas."],
    ["Reserva com vagas reais", "O horário só é oferecido quando ainda há lugares, e a casa confirma."],
  ];
  return (
    <section aria-labelledby="diferenciais" className="pt-20">
      <Container className="grid items-center gap-10 md:grid-cols-[1fr_1.2fr]">
        <Image
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          sizes="(min-width: 768px) 45vw, 100vw"
          className="w-full rounded-sm"
        />
        <div>
          <SectionHeading id="diferenciais" title="O que esperar da casa" />
          <dl className="grid gap-6">
            {items.map(([title, text]) => (
              <div key={title}>
                <dt className="font-display text-2xl text-copper-400">{title}</dt>
                <dd className="max-w-[52ch] text-cream-300">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Container>
    </section>
  );
}

export function Gallery() {
  const rooms = [1, 4, 13, 5, 7, 12].map((n) => ROOM_IMAGES[n - 1]!);
  return (
    <section aria-labelledby="experiencia" className="pt-20">
      <Container>
        <SectionHeading
          id="experiencia"
          title="A experiência no salão"
          lead="Luz baixa, madeira e couro para um almoço demorado ou um jantar de comemoração."
        />
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {rooms.map((room) => (
            <li key={room.src}>
              <Image
                src={room.src}
                alt={room.alt}
                width={room.width}
                height={room.height}
                sizes="(min-width: 768px) 33vw, 50vw"
                className="aspect-4/3 w-full rounded-sm object-cover"
              />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

export function Visit({
  settings,
  shifts,
}: {
  settings: Awaited<ReturnType<typeof getSettings>>;
  shifts: Awaited<ReturnType<typeof getOpeningHours>>;
}) {
  return (
    <section aria-labelledby="visite" className="pt-20">
      <Container>
        <SectionHeading id="visite" title="Visite a casa" />
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <h3 className="text-2xl">Onde</h3>
            <address className="mt-2 text-cream-300 not-italic">{settings.address}</address>
            {settings.mapUrl ? (
              <a href={settings.mapUrl} className="inline-flex min-h-11 items-center text-copper-300 underline">
                Abrir no mapa
              </a>
            ) : null}
          </div>
          <div>
            <h3 className="text-2xl">Quando</h3>
            <dl className="mt-2 text-cream-300">
              {weeklyHours(shifts).map((row) => (
                <div key={row.days} className="mb-2">
                  <dt className="font-semibold text-cream-100">{row.days}</dt>
                  <dd>{row.hours}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <h3 className="text-2xl">Contato</h3>
            <p className="mt-2 text-cream-300">{settings.phone}</p>
            {settings.instagram ? <p className="text-cream-300">{settings.instagram}</p> : null}
            <LinkButton href="/reservas" className="mt-4">
              Reservar mesa
            </LinkButton>
          </div>
        </div>
      </Container>
    </section>
  );
}
