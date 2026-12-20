import { expect, test } from "@playwright/test";

const PAGES = ["/", "/rodizio", "/cardapio", "/reservas", "/pedido"];

test("cada página pública tem título e descrição próprios", async ({
  page,
}) => {
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  for (const path of PAGES) {
    await page.goto(path);
    await expect(page).not.toHaveTitle("");
    titles.add(await page.title());
    const description = await page
      .locator('meta[name="description"]')
      .getAttribute("content");
    expect(description, path).toBeTruthy();
    descriptions.add(description!);
  }
  expect(titles.size).toBe(PAGES.length);
  expect(descriptions.size).toBe(PAGES.length);
});

test("sitemap lista só as páginas públicas e robots protege painel e pedidos", async ({
  request,
}) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (m) => new URL(m[1]!).pathname,
  );
  expect(paths.sort()).toEqual([...PAGES].sort());
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /admin");
  expect(robots).toContain("Disallow: /pedido/");
  expect(robots).toMatch(/Sitemap: \S+\/sitemap\.xml/);
});

test("a home descreve o restaurante em dados estruturados vindos do banco", async ({
  page,
}) => {
  await page.goto("/");
  const data = JSON.parse(
    (await page.locator('script[type="application/ld+json"]').textContent())!,
  );
  expect(data).toMatchObject({
    "@type": "Restaurant",
    name: "Brasa Nobre",
    telephone: "(00) 0000-0000",
    address: "Endereço demonstrativo",
  });
  expect(data.openingHoursSpecification).toContainEqual({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: "Tuesday",
    opens: "11:30",
    closes: "15:00",
  });
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    /\/images\/.+\.jpeg$/,
  );
});
