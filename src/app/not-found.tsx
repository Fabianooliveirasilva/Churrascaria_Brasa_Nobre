import { connection } from "next/server";
import { LinkButton } from "@/components/ui/Button";
import { Container } from "@/components/ui/layout";

export default async function NotFound() {
  // Renderizada a cada pedido para os scripts receberem o nonce da CSP.
  await connection();
  return (
    <main>
      <Container className="grid max-w-xl justify-items-start gap-4 py-24">
        <h1 className="text-4xl">Página não encontrada</h1>
        <p className="text-cream-300">
          O endereço não existe ou o pedido não foi encontrado.
        </p>
        <LinkButton href="/">Voltar ao início</LinkButton>
      </Container>
    </main>
  );
}
