/** Registra erros inesperados sem dados do cliente (só o tipo e o código). */
export function logError(event: string, error: unknown): void {
  const info = error as { name?: string; code?: string };
  console.error(
    JSON.stringify({
      level: "error",
      event,
      name: info?.name,
      code: info?.code,
    }),
  );
}
