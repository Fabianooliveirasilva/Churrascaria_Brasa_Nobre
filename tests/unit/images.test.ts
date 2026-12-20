import { existsSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { FOOD_IMAGES, ROOM_IMAGES, findImage } from "@/lib/images";

test("toda imagem catalogada existe no disco", () => {
  for (const image of [...FOOD_IMAGES, ...ROOM_IMAGES])
    expect(existsSync(`public${image.src}`), image.src).toBe(true);
});

test("toda foto usada no seed está no catálogo", () => {
  const used = [
    ...readFileSync("prisma/seed.ts", "utf8").matchAll(/imagePath: "([^"]+)"/g),
  ].map((m) => m[1]!);
  expect(used.length).toBeGreaterThanOrEqual(11);
  for (const src of used) expect(findImage(src), src).toBeDefined();
});

test("toda foto de terceiros tem autor, licença e origem", () => {
  const external = FOOD_IMAGES.filter((i) =>
    i.src.startsWith("/images/pratos/"),
  );
  expect(external).toHaveLength(9);
  for (const { credit, src } of external) {
    expect(credit?.author, src).toBeTruthy();
    expect(credit?.license, src).toMatch(/CC|Public domain/i);
    expect(credit?.source, src).toMatch(/^https:\/\/commons\.wikimedia\.org\//);
  }
});
