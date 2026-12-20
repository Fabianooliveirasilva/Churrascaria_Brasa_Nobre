import { expect, test } from "vitest";
import { shouldUseSecureCookie } from "@/lib/cookie-security";

test.each([
  ["production", "https://brasanobre.example", true],
  ["production", "http://brasanobre.example", true],
  ["production", undefined, true],
  ["production", "http://localhost.atacante.example", true],
  ["production", "http://localhost:3100", false],
  ["production", "http://localhost", false],
  ["development", "http://localhost:3000", false],
])("%s com %s → Secure=%s", (nodeEnv, url, secure) => {
  expect(shouldUseSecureCookie(nodeEnv, url)).toBe(secure);
});
