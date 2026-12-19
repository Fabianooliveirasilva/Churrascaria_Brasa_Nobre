# Brasa Nobre — Documento de Design

Data: 2026-12-19 · Status: aprovado pelo responsável (abordagem e design resumido)

## 1. Intenção

Plataforma web full-stack para uma churrascaria brasileira de alto padrão ("Brasa Nobre" — nome provisório). Objetivo: peça de portfólio que demonstre capacidade real full-stack — não uma landing page. Precisa parecer um produto profissional (visual premium, regras de negócio protegidas no servidor, testes reais).

A tentativa anterior (HTML/JS puro + `data.json`, sem auth nem testes) foi descartada por ser rasa. Este projeto recomeça do zero; o protótipo antigo é movido para `_prototipo_antigo/` (não apagado).

## 2. Objetivos, não-objetivos e anti-objetivos

**Objetivos**
- Site público premium: home, rodízio, cardápio à la carte, reservas, pedidos online (retirada e delivery) e acompanhamento de pedido.
- Painel administrativo protegido onde tudo que é comercial (preços, horários, rodízio, cardápio, áreas de entrega, capacidade) é editável sem código.
- Regras de negócio validadas no servidor; testes unitários, de integração e E2E executados de verdade.

**Não-objetivos (MVP)**
- Pagamento real, gateways, WhatsApp, notificações automáticas (e-mail/SMS/push), fidelidade, cupons, estoque, gestão de mesas, relatórios avançados, contas de cliente, múltiplos papéis de staff, feriados/fechamentos especiais.

**Anti-objetivos (seria fracasso mesmo "funcionando")**
- Visual de template genérico de restaurante.
- Muitos módulos rasos em vez de poucos completos.
- Dados fictícios apresentados como reais; pagamento simulado que pareça real.
- Fotos de salão usadas para ilustrar comida, ou fotos geradas apresentadas como "nosso ambiente" sem aviso.
- Resultados de teste declarados sem execução.

## 3. Restrições e premissas

- Portfólio, não cliente real: todo dado comercial do seed é marcado `[DEMO]` na interface (faixa discreta no rodapé + rótulo no admin). Nome, endereço, telefone, preços e horários são placeholders editáveis.
- Fuso horário único: `America/Sao_Paulo` em todas as regras de horário.
- Dinheiro sempre em centavos (inteiro). Nunca float.
- Ambiente local: Node 26, Docker (Postgres em container). Sem `psql` local.
- Deploy futuro: Vercel + Neon (fora do escopo de implementação agora; a arquitetura não deve impedir — ex.: nada de estado em memória para regras críticas).
- Fotos: 18 JPEGs em `Fotos/`, aparentemente geradas por IA. Comida: 1, 3, 6, 10, 16 (todas carne na brasa). Salão: 2, 4, 5, 7, 8, 9, 11, 12, 13, 14, 15, 17, 18. Não há fotos de acompanhamentos, bebidas ou sobremesas.

## 4. Abordagens consideradas

| Abordagem | Prós | Contras | Decisão |
|---|---|---|---|
| **A. Next.js monolito** (App Router, Server Actions + Route Handlers, Prisma) | Uma base, tipos compartilhados, deploy simples, é a stack de referência do briefing | Backend acoplado ao framework | **Escolhida** |
| B. Front Next + API separada (Fastify/Nest) | Separação explícita de camadas | Dobra deploy, auth e tipos; complexidade desproporcional | Rejeitada |
| C. Evoluir o protótipo vanilla | Já existe | Sem base para auth, banco, testes; tudo seria reescrito | Rejeitada |

## 5. Stack (versões estáveis verificadas no npm em 2026-12-19)

| Tecnologia | Versão | Por quê |
|---|---|---|
| Next.js (App Router) | 16.x | Monolito SSR/RSC, `next/image`, metadata/SEO nativo |
| React | 19.x | Exigido pelo Next |
| TypeScript (strict) | 7.x (fallback 6.x/5.x se houver incompatibilidade de tooling) | Tipagem ponta a ponta |
| Tailwind CSS | 4.x | Design tokens via `@theme`, sem CSS ad hoc |
| PostgreSQL | 17 (Docker) | Banco transacional |
| Prisma | **7.10.1** (fixa; `latest` do npm aponta para 8.0 RC) | ORM, migrations versionadas |
| Zod | 4.x | Schemas compartilhados cliente/servidor |
| Better Auth | 1.x | Login e sessão do admin (e-mail + senha, cookie httpOnly) |
| Vitest | 5.x | Unitários e integração |
| Playwright + @axe-core/playwright | 1.6x / 4.x | E2E, responsividade, acessibilidade |
| GitHub Actions | — | CI: lint, typecheck, testes, build |

Nenhuma biblioteca de UI pronta (shadcn etc.) é obrigatória; componentes próprios com Tailwind para garantir identidade visual. Se um componente acessível complexo for necessário (dialog, select), usar primitivas Radix pontualmente com justificativa.

## 6. Arquitetura

```
src/
  app/
    (site)/            páginas públicas: /, /rodizio, /cardapio, /reservas, /pedido, /pedido/[token]
    admin/             /admin/login e área protegida (layout com verificação de sessão)
    api/auth/[...all]/ handler do Better Auth
    sitemap.ts, robots.ts, opengraph-image
  domain/              regras puras, sem I/O (preço, horários, slots, capacidade, status) — 100% testadas
  server/
    db.ts              cliente Prisma
    services/          casos de uso (reservas, pedidos, cardápio, rodízio, config) — usam domain + db
    actions/           Server Actions finas: validam com Zod, checam auth, chamam services
    auth.ts            config Better Auth + helper requireAdmin()
    rate-limit.ts      limitador baseado em Postgres
  components/
    ui/                design system (Button, Input, Card, Badge, Dialog, Price, ...)
    site/ admin/       componentes de cada área
  lib/                 utilitários (formatação BRL, datas em America/Sao_Paulo)
  schemas/             schemas Zod compartilhados
prisma/  schema.prisma, migrations/, seed.ts
tests/   unit/ integration/ e2e/
```

Regras de camada:
- `domain/` não importa Prisma nem Next. Recebe dados, devolve decisões.
- Toda mutação passa por Server Action → Zod → (auth) → service. Nada de lógica comercial no cliente.
- Leituras públicas em Server Components direto pelos services.
- Estado no cliente: apenas o carrinho (React context + `localStorage`, só ids e quantidades; preços sempre recalculados no servidor).
- Erros: services lançam `DomainError(code, mensagem pt-BR)`; actions convertem em `{ ok: false, error }`; erros inesperados vão para log sem dados pessoais e mostram mensagem genérica.

## 7. Modelo de dados (Prisma, resumo)

Todas as tabelas com `id` (cuid), `createdAt`, `updatedAt`. Desativação por `active=false` em vez de exclusão para registros referenciados.

- **Auth** (tabelas do Better Auth: `user`, `session`, `account`, `verification`) + `user.role` (`ADMIN`). Sem cadastro público; admin criado pelo seed a partir de `ADMIN_EMAIL`/`ADMIN_PASSWORD` do `.env`.
- **BusinessSettings** (linha única): nome, telefone, endereço, link de mapa, Instagram, `isDemo`, `reservationSlotMinutes` (padrão 30), `reservationCapacityPerSlot`, `reservationMaxPartySize`, `reservationMaxDaysAhead`, `reservationMinLeadMinutes`, `reservationLastSlotBeforeCloseMinutes`, `pickupEnabled`, `deliveryEnabled`, `pickupPrepMinutes`, `orderMinTotalCents`.
- **OpeningHours**: `weekday` (0–6), `opensAt`, `closesAt` ("HH:mm"), `active`. Vários turnos por dia permitidos. Fechamento após meia-noite **não** suportado no MVP (validação impede `closesAt <= opensAt`).
- **RodizioPlan**: nome, slug, descrição, `includes` (texto), `conditions` (texto), `active`, `sortOrder`.
  - **RodizioPrice**: `planId`, rótulo (ex.: "Adulto", "Criança 5–10 anos"), `priceCents`, `sortOrder`.
  - **RodizioAvailability**: `planId`, `weekday`, `startsAt`, `endsAt`.
- **MenuCategory**: nome, slug, `sortOrder`, `active`.
- **Product**: `categoryId`, nome, slug, descrição, `imagePath?`, `pricingUnit` (`UNIT` | `PORTION` | `WEIGHT_KG`), `priceCents` (por unidade, por porção ou por kg), `portionGrams?` (obrigatório para `WEIGHT_KG` se vendido online), `serves?` (ex.: "serve 2"), `available`, `availableOnline`, `sortOrder`, `active`.
- **DeliveryArea**: nome do bairro, `feeCents`, `estimatedMinutes`, `active`.
- **Reservation**: `code` (curto, legível), nome, telefone, `date` (date), `time` ("HH:mm"), `partySize`, `modality` (`RODIZIO` | `A_LA_CARTE` | `UNDECIDED`), `rodizioPlanId?`, `notes?`, `status` (`PENDING` | `CONFIRMED` | `CANCELLED` | `COMPLETED`). Índice em (`date`, `time`, `status`).
- **Order**: `trackingToken` (aleatório, ≥128 bits, usado na URL), `code` (curto para exibir), `type` (`PICKUP` | `DELIVERY`), `status`, nome, telefone, `scheduledFor?` (retirada), `deliveryAreaId?`, endereço (rua, número, complemento, referência), `subtotalCents`, `deliveryFeeCents`, `totalCents`, `estimatedMinutes`, `paymentMethod` (`PIX` | `CARD_ONLINE` | `PAY_ON_PICKUP` | `PAY_ON_DELIVERY`), `paymentStatus` (`PENDING` | `SIMULATED_PAID`), `notes?`.
  - **OrderItem**: `productId`, snapshot de nome, `pricingUnit`, `unitPriceCents`, `portionGrams?`, `quantity`, `lineTotalCents`.
  - **OrderStatusEvent**: `orderId`, `status`, `createdAt` (histórico para a página de acompanhamento).
- **RateLimitBucket**: `key`, `windowStart`, `count` (índice único em `key`+`windowStart`).

## 8. Regras de negócio

**Separação de modalidades**
- Rodízio é só presencial. Nunca aparece no carrinho, retirada ou delivery.
- Cardápio à la carte é a única fonte de itens para pedidos online.
- Reservas e pedidos são entidades, telas e áreas de admin distintas.

**Preço à la carte**
- `UNIT`/`PORTION`: linha = `priceCents × quantity`.
- `WEIGHT_KG`: exibido como "R$ X/kg"; online vendido em porções fixas de `portionGrams`; linha = `round(priceCents × portionGrams / 1000) × quantity`. Item `WEIGHT_KG` sem `portionGrams` não pode ter `availableOnline=true` (validação no admin).
- Total = soma das linhas + taxa da área (delivery). Recalculado no servidor a partir do banco; valores enviados pelo cliente são ignorados.

**Horários**
- "Aberto agora" = existe turno ativo do dia da semana contendo o horário atual (America/Sao_Paulo).
- Delivery: só aceito com a loja aberta e `deliveryEnabled`; entrega "o quanto antes", estimativa = `estimatedMinutes` da área.
- Retirada: cliente escolhe horário de hoje em intervalos de 15 min, dentro de um turno, ≥ agora + `pickupPrepMinutes`, e antes do fechamento do turno. Se não houver horário possível hoje, retirada indisponível com mensagem clara.
- Pedido abaixo de `orderMinTotalCents` é recusado.

**Reservas**
- Slots gerados a partir dos turnos: de `opensAt` até `closesAt − reservationLastSlotBeforeCloseMinutes`, a cada `reservationSlotMinutes`.
- Data entre hoje e hoje + `reservationMaxDaysAhead`; horário ≥ agora + `reservationMinLeadMinutes`.
- `partySize` entre 1 e `reservationMaxPartySize`; acima disso, a tela orienta contato por telefone.
- Capacidade: soma de `partySize` das reservas `PENDING` + `CONFIRMED` no mesmo `date`+`time` + nova reserva ≤ `reservationCapacityPerSlot`. Checagem e inserção na mesma transação com lock (`pg_advisory_xact_lock` por data+horário) para impedir overbooking concorrente.
- Se modalidade = `RODIZIO` com plano escolhido, o plano precisa estar ativo e disponível naquele dia/horário.
- Toda reserva nasce `PENDING`. A tela de sucesso diz explicitamente "solicitação recebida — aguarde confirmação". Admin muda status; transições permitidas: `PENDING→CONFIRMED|CANCELLED`, `CONFIRMED→COMPLETED|CANCELLED`.

**Status de pedido**
- Retirada: `RECEIVED → CONFIRMED → PREPARING → READY → COMPLETED`.
- Delivery: `RECEIVED → CONFIRMED → PREPARING → OUT_FOR_DELIVERY → COMPLETED`.
- `CANCELLED` permitido de qualquer estado não final. Transições fora da tabela são recusadas no servidor. Cada mudança grava `OrderStatusEvent`.
- Página `/pedido/[token]` mostra linha do tempo e atualiza por polling a cada 20 s (sem websockets).

**Pagamento (simulado)**
- Interface `PaymentProvider` com uma implementação `SimulatedPaymentProvider`. Pix mostra QR/código fictício claramente rotulado "DEMONSTRAÇÃO — nenhum valor será cobrado"; cartão online mostra formulário sem coletar dados reais de cartão (apenas botão "simular pagamento"). Pagar na retirada/entrega fica `PENDING` até o admin concluir.
- Nenhum campo de cartão real é coletado ou armazenado.

## 9. Segurança

- Validação Zod em toda action/rota; Prisma (consultas parametrizadas) contra SQL injection; React escapa saída (sem `dangerouslySetInnerHTML` exceto JSON-LD serializado).
- Admin: sessão Better Auth em cookie httpOnly/secure/sameSite=lax; `requireAdmin()` no layout **e** em cada action administrativa (defesa em profundidade). Server Actions do Next já checam Origin (CSRF).
- Rate limit (Postgres) em: login (5/15 min por IP+e-mail), criar reserva e criar pedido (10/hora por IP), consulta de acompanhamento.
- Rotas públicas nunca retornam dados de outros clientes; acompanhamento só por token não adivinhável, exibindo telefone mascarado.
- Cabeçalhos de segurança via `next.config` (CSP, X-Frame-Options/frame-ancestors, Referrer-Policy, Permissions-Policy).
- Segredos só em `.env` (`.env.example` versionado sem valores). Logs sem telefone/endereço completos.
- `npm audit` no CI.

## 10. Identidade visual e UX

- Paleta: fundo carvão quase preto (quente, não azulado), superfícies em carvão um tom acima, **cobre** como cor de marca (bordas, detalhes, links), **laranja-brasa** só em CTAs principais e estados de foco, texto creme (contraste AA mínimo, AAA no corpo).
- Tipografia: serifada de display marcante para títulos + sem-serifa muito legível para texto/UI, via `next/font` (self-hosted). Escolha final na fase de interface, com 2–3 propostas mostradas lado a lado para o responsável escolher.
- Textura: sutil (grão/madeira) apenas em áreas de destaque; sem gradientes gratuitos; animações curtas e respeitando `prefers-reduced-motion`.
- Fotos: comida (1, 3, 6, 10, 16) em hero, rodízio e destaques; salão em "Experiência" e galeria. Produtos sem foto adequada usam **card tipográfico** (sem foto). Nenhuma foto de salão ilustra comida. Imagens renomeadas descritivamente em `public/images/` e servidas por `next/image` (AVIF/WebP, `sizes`, lazy, prioridade só no hero). Aviso no rodapé: imagens ilustrativas.
- Home: header, hero, apresentação, rodízio x à la carte (comparação clara das modalidades), cortes em destaque, diferenciais, experiência/galeria, localização + horários (vindos do banco), contato, CTA reservas/pedido, footer completo.
- Responsividade validada em 360, 390, 768, 1024, 1440 e 2560 px (alvos de toque ≥ 44 px, menu mobile, tabelas do admin viram cards no mobile).

## 11. SEO e performance

Metadata por página, Open Graph (imagem gerada), `sitemap.ts`, `robots.ts` (bloqueando `/admin` e `/pedido/*`), JSON-LD `Restaurant` com dados das configurações, URLs em português, fontes self-hosted, páginas públicas majoritariamente Server Components. Metas: Lighthouse ≥ 90 em Performance, Acessibilidade, Boas práticas e SEO nas páginas públicas (mobile).

## 12. Estratégia de QA

- **Unitários (Vitest)**: tudo em `domain/` — cálculo de preço (incl. peso), geração de slots, regra "aberto agora", janela de retirada, capacidade, transições de status, formatação BRL/datas.
- **Integração (Vitest + Postgres de teste em Docker)**: services e actions — criar reserva (capacidade, concorrência com chamadas paralelas), criar pedido (preço recalculado, item indisponível, fora do horário, área inativa), CRUD admin, `requireAdmin` recusando sem sessão, rate limit.
- **E2E (Playwright)**: navegação; cardápio; reserva completa; validação de formulários; pedido retirada e delivery até a página de acompanhamento; login/logout admin; admin edita produto e o site reflete; acesso a `/admin` sem login redireciona; viewports mobile/desktop.
- **Não funcionais**: axe em todas as páginas públicas e admin (zero violações sérias/críticas); Lighthouse manual registrado no relatório; Chromium + Firefox + WebKit no Playwright.
- CI (GitHub Actions): lint, typecheck, unit, integração (service container Postgres), build, E2E Chromium.
- Relatório de cada fase com saída real dos comandos.

## 13. Decisões tomadas pelo assistente (para conferência)

1. Portfólio com dados `[DEMO]`; delivery por bairro; pedido sem conta (token); deploy Vercel + Neon depois.
2. Prisma fixo em 7.10.1 (8.x ainda RC).
3. Itens vendidos por peso vão online em porções fixas definidas no admin.
4. Delivery somente "o quanto antes" com loja aberta; retirada agendada apenas para hoje.
5. Acompanhamento por polling de 20 s.
6. Sem fechamentos especiais/feriados e sem turnos que cruzam meia-noite no MVP.
7. Rate limit em Postgres (funciona em serverless).
8. Protótipo antigo movido para `_prototipo_antigo/`, não apagado.
9. Sem upload de imagens no MVP (exigiria storage externo): o admin escolhe a foto do produto numa lista das imagens existentes em `public/images/` ou deixa sem foto (card tipográfico).
10. Dashboard do admin: reservas de hoje (por status e horário), pedidos em andamento por status, ocupação dos próximos slots, atalhos para alternar retirada/delivery. Sem gráficos/relatórios.

## 14. Ordem de entrega

1. Fundação (repo, Next, Tailwind tokens, Prisma + Docker, Better Auth, Vitest/Playwright, CI).
2. Domínio puro + testes.
3. Site público: layout, home, rodízio, cardápio.
4. Reservas.
5. Admin (login, dashboard, CRUDs, reservas).
6. Pedidos retirada → delivery → acompanhamento → pagamento simulado; admin de pedidos e áreas.
7. SEO, acessibilidade, performance, QA final e README.

Cada fase termina com relatório (o que foi feito, arquivos, decisões, testes executados com resultados reais, pendências) e espera aprovação antes da próxima, conforme o briefing original.
