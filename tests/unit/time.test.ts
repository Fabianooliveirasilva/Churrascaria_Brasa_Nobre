import { afterEach, describe, expect, test, vi } from "vitest";
import { getNow } from "@/lib/now";
import {
  addDays,
  formatHHmm,
  localDateTimeToInstant,
  parseHHmm,
  toLocalParts,
} from "@/domain/time";

describe("fuso America/Sao_Paulo", () => {
  test("00:30Z de domingo é sábado 21:30 em SP", () => {
    expect(toLocalParts(new Date("2026-12-20T00:30:00Z"))).toEqual({
      date: "2026-12-19",
      weekday: 6,
      minutes: 21 * 60 + 30,
    });
  });

  test("meia-noite local é minuto 0", () => {
    expect(toLocalParts(new Date("2026-12-19T03:00:00Z")).minutes).toBe(0);
  });

  test("converte data e hora local em instante", () => {
    expect(localDateTimeToInstant("2026-12-19", "20:00").toISOString()).toBe(
      "2026-12-19T23:00:00.000Z",
    );
  });

  test("soma dias atravessando o ano", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });

  test("converte HH:mm", () => {
    expect(parseHHmm("11:30")).toBe(690);
    expect(formatHHmm(690)).toBe("11:30");
    expect(() => parseHHmm("24:00")).toThrow();
    expect(() => parseHHmm("9h")).toThrow();
  });
});

describe("getNow", () => {
  afterEach(() => vi.unstubAllEnvs());

  test("ignora FAKE_NOW sem ALLOW_FAKE_NOW", () => {
    vi.stubEnv("FAKE_NOW", "2000-01-01T00:00:00Z");
    vi.stubEnv("ALLOW_FAKE_NOW", "");
    expect(getNow().getUTCFullYear()).toBeGreaterThan(2000);
  });

  test("usa FAKE_NOW quando permitido", () => {
    vi.stubEnv("FAKE_NOW", "2000-01-01T00:00:00Z");
    vi.stubEnv("ALLOW_FAKE_NOW", "1");
    expect(getNow().toISOString()).toBe("2000-01-01T00:00:00.000Z");
  });
});
