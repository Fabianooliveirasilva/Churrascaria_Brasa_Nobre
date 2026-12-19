/** Relógio da aplicação. FAKE_NOW só vale nos testes E2E (ALLOW_FAKE_NOW=1). */
export function getNow(): Date {
  const { ALLOW_FAKE_NOW, FAKE_NOW } = process.env;
  return ALLOW_FAKE_NOW === "1" && FAKE_NOW ? new Date(FAKE_NOW) : new Date();
}
