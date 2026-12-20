import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const css = readFileSync("src/app/globals.css", "utf8");

function color(name: string): string {
  const match = new RegExp(`--color-${name}:\\s*(#[0-9a-f]{6})`, "i").exec(css);
  if (!match) throw new Error(`token ausente: ${name}`);
  return match[1]!;
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function ratio(a: string, b: string): number {
  const [hi, lo] = [luminance(color(a)), luminance(color(b))].sort(
    (x, y) => y - x,
  );
  return (hi! + 0.05) / (lo! + 0.05);
}

test.each([
  ["cream-100", "charcoal-950", 7],
  ["cream-100", "charcoal-900", 7],
  ["cream-300", "charcoal-950", 4.5],
  ["cream-300", "charcoal-900", 4.5],
  ["copper-400", "charcoal-950", 4.5],
  ["copper-400", "charcoal-900", 4.5],
  ["charcoal-950", "ember-500", 4.5],
  ["charcoal-950", "ember-600", 4.5],
])("contraste %s sobre %s é pelo menos %d:1", (text, background, minimum) => {
  expect(ratio(text, background)).toBeGreaterThanOrEqual(minimum);
});
