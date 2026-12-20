import { existsSync } from "node:fs";

if (existsSync(".env")) process.loadEnvFile(".env");

// update: {} em tudo — rodar o seed de novo nunca sobrescreve edições do admin.
async function main() {
  const { prisma } = await import("../src/server/db");

  await prisma.businessSettings.upsert({
    where: { id: "singleton" },
    update: {},
    create: {
      name: "Brasa Nobre",
      phone: "(00) 0000-0000",
      address: "Endereço demonstrativo",
      isDemo: true,
      reservationSlotMinutes: 30,
      reservationCapacityPerSlot: 40,
      reservationMaxPartySize: 12,
      reservationMaxDaysAhead: 30,
      reservationMinLeadMinutes: 60,
      reservationLastSlotBeforeCloseMinutes: 90,
      pickupPrepMinutes: 30,
      orderMinTotalCents: 3000,
    },
  });

  if ((await prisma.openingHours.count()) === 0) {
    await prisma.openingHours.createMany({
      data: [2, 3, 4, 5, 6, 0].flatMap((weekday) => [
        { weekday, opensAt: "11:30", closesAt: "15:00" },
        { weekday, opensAt: "19:00", closesAt: "23:00" },
      ]),
    });
  }

  const openDays = [2, 3, 4, 5, 6, 0];
  const availability = openDays.flatMap((weekday) => [
    { weekday, startsAt: "11:30", endsAt: "15:00" },
    { weekday, startsAt: "19:00", endsAt: "23:00" },
  ]);
  const plans = [
    {
      slug: "tradicional",
      name: "Rodízio Tradicional",
      description:
        "[DEMO] Os cortes clássicos da brasa, servidos no espeto à mesa.",
      includes:
        "Picanha, maminha, fraldinha, costela, linguiça, frango, buffet de saladas e acompanhamentos.",
      conditions: "Valor por pessoa. Bebidas e sobremesas à parte.",
      adult: 8990,
      child: 4490,
    },
    {
      slug: "premium",
      name: "Rodízio Premium",
      description: "[DEMO] O tradicional acrescido de cortes nobres.",
      includes:
        "Tudo do Tradicional mais ancho, chorizo, carré de cordeiro e sobremesa da casa.",
      conditions:
        "Valor por pessoa. Toda a mesa deve optar pelo mesmo plano. Bebidas à parte.",
      adult: 12990,
      child: 6490,
    },
  ];
  for (const [sortOrder, { adult, child, ...plan }] of plans.entries()) {
    await prisma.rodizioPlan.upsert({
      where: { slug: plan.slug },
      update: {},
      create: {
        ...plan,
        sortOrder,
        prices: {
          create: [
            { label: "Adulto", priceCents: adult, sortOrder: 0 },
            { label: "Criança 5–10 anos", priceCents: child, sortOrder: 1 },
          ],
        },
        availability: { create: availability },
      },
    });
  }

  type Item = {
    slug: string;
    name: string;
    description: string;
    pricingUnit: "UNIT" | "PORTION" | "WEIGHT_KG";
    priceCents: number;
    portionGrams?: number;
    serves?: string;
    imagePath?: string;
  };
  // Fotos só onde o corte da imagem corresponde ao prato.
  const menu: { slug: string; name: string; items: Item[] }[] = [
    {
      slug: "cortes-na-brasa",
      name: "Cortes na brasa",
      items: [
        {
          slug: "picanha",
          name: "Picanha",
          description: "Fatiada, com capa de gordura tostada e sal grosso.",
          pricingUnit: "WEIGHT_KG",
          priceCents: 18990,
          portionGrams: 400,
          serves: "serve 2",
          imagePath: "/images/picanha-fatiada.jpeg",
        },
        {
          slug: "contrafile",
          name: "Contrafilé",
          description: "Peça alta grelhada em fogo forte.",
          pricingUnit: "WEIGHT_KG",
          priceCents: 14990,
          portionGrams: 400,
          serves: "serve 2",
          imagePath: "/images/picanha-na-chama.jpeg",
        },
        {
          slug: "costela",
          name: "Costela no fogo de chão",
          description: "Assada lentamente por horas.",
          pricingUnit: "PORTION",
          priceCents: 8900,
          serves: "serve 2",
          imagePath: "/images/pratos/costela.jpeg",
        },
        {
          slug: "linguica-artesanal",
          name: "Linguiça artesanal",
          description: "Pernil suíno e ervas, grelhada na hora.",
          pricingUnit: "PORTION",
          priceCents: 4200,
          imagePath: "/images/pratos/linguica-artesanal.jpeg",
        },
        {
          slug: "frango-na-brasa",
          name: "Sobrecoxa na brasa",
          description: "Marinada em limão e alho.",
          pricingUnit: "PORTION",
          priceCents: 4600,
          imagePath: "/images/pratos/frango-na-brasa.jpeg",
        },
      ],
    },
    {
      slug: "acompanhamentos",
      name: "Acompanhamentos",
      items: [
        {
          slug: "farofa-da-casa",
          name: "Farofa da casa",
          description: "Crocante, com bacon e cebola.",
          pricingUnit: "PORTION",
          priceCents: 1800,
          imagePath: "/images/pratos/farofa-da-casa.jpeg",
        },
        {
          slug: "arroz-biro-biro",
          name: "Arroz biro-biro",
          description: "Com ovos, bacon e batata palha.",
          pricingUnit: "PORTION",
          priceCents: 2600,
          imagePath: "/images/pratos/arroz-biro-biro.jpeg",
        },
        {
          slug: "mandioca-frita",
          name: "Mandioca frita",
          description: "Sequinha por fora, macia por dentro.",
          pricingUnit: "PORTION",
          priceCents: 2400,
          imagePath: "/images/pratos/mandioca-frita.jpeg",
        },
      ],
    },
    {
      slug: "entradas",
      name: "Entradas",
      items: [
        {
          slug: "pao-de-alho",
          name: "Pão de alho",
          description: "Na brasa, 4 unidades.",
          pricingUnit: "PORTION",
          priceCents: 2200,
          imagePath: "/images/pratos/pao-de-alho.jpeg",
        },
        {
          slug: "queijo-coalho",
          name: "Queijo coalho",
          description: "Grelhado, com melaço de cana.",
          pricingUnit: "PORTION",
          priceCents: 2800,
          imagePath: "/images/pratos/queijo-coalho.jpeg",
        },
      ],
    },
    {
      slug: "saladas",
      name: "Saladas",
      items: [
        {
          slug: "salada-da-casa",
          name: "Salada da casa",
          description: "Folhas, tomate, cebola roxa e molho cítrico.",
          pricingUnit: "PORTION",
          priceCents: 2400,
          imagePath: "/images/pratos/salada-verde.jpeg",
        },
        {
          slug: "vinagrete",
          name: "Vinagrete",
          description: "Tomate, cebola, pimentão e cheiro-verde.",
          pricingUnit: "PORTION",
          priceCents: 1200,
          imagePath: "/images/pratos/vinagrete.jpeg",
        },
      ],
    },
    {
      slug: "sobremesas",
      name: "Sobremesas",
      items: [
        {
          slug: "pudim",
          name: "Pudim de leite",
          description: "Fatia com calda de caramelo.",
          pricingUnit: "UNIT",
          priceCents: 1600,
          imagePath: "/images/pratos/pudim.jpeg",
        },
        {
          slug: "abacaxi-na-brasa",
          name: "Abacaxi na brasa",
          description: "Com canela e açúcar.",
          pricingUnit: "PORTION",
          priceCents: 1900,
          imagePath: "/images/pratos/abacaxi-na-brasa.jpeg",
        },
      ],
    },
    {
      slug: "bebidas",
      name: "Bebidas",
      items: [
        {
          slug: "refrigerante",
          name: "Refrigerante",
          description: "Lata 350 ml.",
          pricingUnit: "UNIT",
          priceCents: 900,
          imagePath: "/images/pratos/refrigerante.jpeg",
        },
        {
          slug: "suco-natural",
          name: "Suco natural",
          description: "Copo 400 ml.",
          pricingUnit: "UNIT",
          priceCents: 1400,
          imagePath: "/images/pratos/suco-natural.jpeg",
        },
        {
          slug: "agua",
          name: "Água mineral",
          description: "500 ml, com ou sem gás.",
          pricingUnit: "UNIT",
          priceCents: 600,
          imagePath: "/images/pratos/agua.jpeg",
        },
      ],
    },
  ];
  for (const [categoryOrder, { items, ...category }] of menu.entries()) {
    const saved = await prisma.menuCategory.upsert({
      where: { slug: category.slug },
      update: {},
      create: { ...category, sortOrder: categoryOrder },
    });
    for (const [sortOrder, item] of items.entries()) {
      await prisma.product.upsert({
        where: { slug: item.slug },
        update: {},
        create: { ...item, sortOrder, categoryId: saved.id },
      });
    }
  }

  const areas = [
    { name: "Centro", feeCents: 800, estimatedMinutes: 40 },
    { name: "Jardim das Flores", feeCents: 1000, estimatedMinutes: 50 },
    { name: "Vila Nova", feeCents: 1200, estimatedMinutes: 55 },
    { name: "Alto da Serra", feeCents: 1500, estimatedMinutes: 65 },
  ];
  for (const area of areas) {
    await prisma.deliveryArea.upsert({
      where: { name: area.name },
      update: {},
      create: area,
    });
  }

  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (ADMIN_EMAIL && ADMIN_PASSWORD) {
    const { ensureAdmin } = await import("./seed-admin");
    await ensureAdmin(prisma, ADMIN_EMAIL, ADMIN_PASSWORD);
  } else {
    console.warn("ADMIN_EMAIL/ADMIN_PASSWORD ausentes: admin não criado.");
  }

  await prisma.$disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
