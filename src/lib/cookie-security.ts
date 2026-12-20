/**
 * Cookie Secure em produção. Única exceção: http://localhost, onde o WebKit
 * descarta cookies Secure (testes locais e CI).
 */
export function shouldUseSecureCookie(
  nodeEnv: string | undefined,
  url: string | undefined,
): boolean {
  return (
    nodeEnv === "production" &&
    !/^http:\/\/localhost(:\d+)?(\/|$)/.test(url ?? "")
  );
}
