**Português** · [English](README.en.md) · [Español](README.es.md)

# Brasa Nobre — plataforma web para churrascaria

Projeto de portfólio: site público, reservas, pedidos para retirada e delivery e painel administrativo.
**Todos os dados comerciais são fictícios e os pagamentos são simulados** — nenhum valor é cobrado.

## O que faz

- **Site:** home, rodízio, cardápio à la carte, créditos das imagens.
- **Reservas:** vagas por horário, sem ultrapassar a capacidade; ficam pendentes até a casa confirmar.
- **Pedidos:** carrinho, retirada com horário, delivery por bairro, Pix/cartão simulados e acompanhamento por link.
- **Painel (`/admin`):** reservas, pedidos, cardápio, rodízio, horários, bairros e configurações.

Stack: Next.js 16, React 19, TypeScript, Tailwind CSS 4, PostgreSQL 17, Prisma 7, Zod, Better Auth, Vitest e Playwright.

## Rodar no seu computador

Precisa de Node 26 e Docker.

```bash
npm install
cp .env.example .env        # preencha os valores (abaixo)
docker compose up -d        # PostgreSQL local, cria os bancos brasa e brasa_test
npx prisma migrate deploy
npx prisma db seed          # dados de demonstração e o usuário admin
npm run dev                 # http://localhost:3000
```

Para o banco do `docker-compose.yml`:

| Variável | Valor |
|---|---|
| `DATABASE_URL` | `postgresql://brasa:brasa_local@localhost:5432/brasa` |
| `DATABASE_URL_TEST` | `postgresql://brasa:brasa_local@localhost:5432/brasa_test` |
| `BETTER_AUTH_SECRET` | um valor aleatório: `openssl rand -base64 32` |
| `BETTER_AUTH_URL` | o endereço do site, ex.: `http://localhost:3000` |
| `SITE_URL` | o mesmo endereço (usado no sitemap e no compartilhamento) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | o login do painel, criado pelo seed |

O seed pode ser rodado de novo: ele não sobrescreve o que foi editado no painel nem troca a senha de um admin existente.

## Testes

```bash
npm run lint
npm run typecheck
npm run test:unit                 # regras de negócio, sem banco
npm run test:int                  # usa DATABASE_URL_TEST (o nome precisa terminar em _test)
npx playwright install            # uma vez
npm run test:e2e                  # build + Chromium, Firefox, WebKit e celular
```

Os testes de navegador usam o banco de `DATABASE_URL` já com o seed (criam registros `E2E ...` e os apagam), sobem o
site na porta 3100 e fixam o relógio do servidor ao meio-dia de um dia aberto (`ALLOW_FAKE_NOW`, só nos testes).
**Não rode contra um banco de produção.**

## Organização

```text
src/domain      regras puras (preço, horários, reservas, status)
src/server      banco, serviços, actions, autenticação, pagamento simulado
src/app         páginas: (site) público, admin
src/components  interface
prisma          schema, migrations e seed
tests           unit, integration, e2e
```

Regra principal: preço, taxa, disponibilidade, horário e capacidade são sempre decididos no servidor.

## Publicação (ainda não feita)

O projeto foi pensado para Vercel + Neon. Antes de publicar:

- definir `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` (com `https`) e `SITE_URL`;
- rodar `npx prisma migrate deploy` e o seed com uma senha de admin forte;
- **não** definir `ALLOW_FAKE_NOW` nem `ENABLE_DESIGN_PAGE`;
- os limites contra abuso usam o cabeçalho `x-forwarded-for`, confiável atrás da Vercel; em outro servidor, o proxy
  precisa sobrescrever esse cabeçalho;
- trocar as fotos e os dados fictícios, e desligar o aviso de demonstração em **Ajustes**.

## Limitações

- Pagamento é só simulação; não há gateway, e-mail, SMS nem WhatsApp.
- Sem feriados/fechamentos especiais e sem turnos que passam da meia-noite.
- Um único perfil (administrador); não há troca de senha pela tela.
- O admin escolhe fotos entre as que já estão no projeto; não há envio de arquivos.
- Imagens ilustrativas. As fotos em `public/images/pratos/` têm licença livre (Wikimedia Commons e Flickr, créditos em `/creditos`);
  a licença das demais deve ser confirmada antes de uso comercial.

Documentos: [design](docs/superpowers/specs/2026-12-19-brasa-nobre-design.md),
[plano](docs/superpowers/plans/2026-12-19-brasa-nobre.md) e [relatório final](docs/RELATORIO-FINAL.md).
