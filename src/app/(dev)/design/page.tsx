import { notFound } from "next/navigation";
import { Button, LinkButton } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { Badge, Container, SectionHeading } from "@/components/ui/layout";
import { Price } from "@/components/ui/Price";

export const dynamic = "force-dynamic";

export default function DesignPage() {
  if (
    process.env.NODE_ENV === "production" &&
    process.env.ENABLE_DESIGN_PAGE !== "1"
  )
    notFound();
  return (
    <main>
      <Container className="grid gap-12 py-12">
        <h1 className="text-5xl">Design system</h1>
        <section>
          <SectionHeading
            title="Ações"
            lead="Brasa só na ação principal; cobre nas secundárias."
          />
          <div className="flex flex-wrap gap-3">
            <Button>Reservar mesa</Button>
            <Button variant="secondary">Ver cardápio</Button>
            <Button disabled>Indisponível</Button>
            <LinkButton href="/design">Link como botão</LinkButton>
          </div>
        </section>
        <section>
          <SectionHeading title="Preço e selo" />
          <Price main="R$ 189,90/kg" detail="porção de 400 g R$ 75,96" />
          <Badge>Indisponível hoje</Badge>
        </section>
        <section className="grid max-w-md gap-4">
          <SectionHeading title="Formulário" />
          <Field id="nome" label="Nome">
            <Input id="nome" />
          </Field>
          <Field
            id="telefone"
            label="Telefone"
            error="Informe o DDD e o número."
          >
            <Input
              id="telefone"
              aria-invalid
              aria-describedby="telefone-error"
            />
          </Field>
          <Field id="pessoas" label="Pessoas">
            <Select id="pessoas">
              <option>2</option>
            </Select>
          </Field>
          <Field id="obs" label="Observações">
            <Textarea id="obs" />
          </Field>
        </section>
      </Container>
    </main>
  );
}
