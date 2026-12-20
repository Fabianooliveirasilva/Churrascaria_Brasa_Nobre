import { SITE_URL } from "@/lib/site";

const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export function RestaurantJsonLd({
  settings,
  shifts,
}: {
  settings: { name: string; phone: string; address: string };
  shifts: { weekday: number; opensAt: string; closesAt: string }[];
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: settings.name,
    telephone: settings.phone,
    address: settings.address,
    url: SITE_URL,
    servesCuisine: "Churrasco brasileiro",
    acceptsReservations: true,
    openingHoursSpecification: shifts.map((s) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: DAYS[s.weekday],
      opens: s.opensAt,
      closes: s.closesAt,
    })),
  };
  // "<" escapado: um texto vindo do painel não consegue fechar a tag.
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
