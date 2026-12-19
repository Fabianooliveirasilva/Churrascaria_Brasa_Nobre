# Brasa Nobre — Plano de Implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Plataforma full-stack de churrascaria premium (site público, reservas, pedidos retirada/delivery, admin protegido) conforme o design.

**Architecture:** Monolito Next.js (App Router). Regras puras em `src/domain` (sem I/O), casos de uso em `src/server/services` (Prisma), mutações via Server Actions finas (Zod → auth → service). Postgres em Docker; Better Auth só para admin.

**Tech Stack:** Next 16, React 19, TypeScript strict, Tailwind 4, Prisma 7.10.1, PostgreSQL 17, Zod 4, Better Auth 1.x, Vitest 5, Playwright 1.66 + axe, GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-12-19-brasa-nobre-design.md` (ler antes de qualquer task; seções citadas como §N).

## Global Constraints

- Idioma da interface, mensagens de erro e textos: pt-BR. Código (identificadores) em inglês.
- Fuso: `America/Sao_Paulo` em toda regra de horário; o servidor pode rodar em UTC (nunca usar `getDay()`/`getHours()` locais do processo).
- Dinheiro em centavos inteiros (`*Cents`). Exibição via `formatBRL`.
- Prisma fixo em `7.10.1` (prisma e @prisma/client). Demais pacotes: última estável; se TypeScript 7 quebrar Next/ESLint, usar a última 5.x/6.x e registrar no relatório.
- Toda mutação: Server Action → `schema.safeParse` → (`requireAdmin()` se admin) → service. Preço/taxa/disponibilidade nunca vêm do cliente.
- Dados do seed com rótulo `[DEMO]` visível (§3). Nada de pagamento real; textos de pagamento contêm "DEMONSTRAÇÃO — nenhum valor será cobrado".
- Rodízio nunca aparece em carrinho/retirada/delivery (§8).
- Componentes acessíveis: alvos de toque ≥ 44 px, foco visível, `prefers-reduced-motion` respeitado.
- Sem dependências além das listadas no §5 do spec sem justificativa no relatório da fase.
- **Checkpoints:** ao fim de cada Fase, parar, entregar relatório (feito, arquivos, decisões, comandos executados com saída real, pendências) e aguardar aprovação do responsável.

## Review Focus

1. Duas reservas simultâneas disputando as últimas vagas de um slot → só uma é aceita (Task 9, teste de concorrência).
2. Carrinho salvo no navegador com produto depois desativado ou com preço alterado → servidor recusa item indisponível com mensagem nomeando o item e usa sempre o preço atual (Task 14).
3. Servidor em UTC às 00:30Z de domingo = sábado 21:30 em SP → loja considerada aberta no sábado (Task 4, teste com `now` em UTC).
4. Token de acompanhamento inválido ou adivinhado → 404 genérico, sem vazar existência; telefone sempre mascarado (Task 16).
5. Server Action administrativa chamada diretamente sem sessão (fora da UI) → recusada (Task 11, teste de integração).

---

## FASE 2 — Fundação

### Task 1: Repositório, Next.js e ferramentas

**Files:**
- Move: `server.js`, `data.json`, `package.json`, `public/`, `architecture.md` → `_prototipo_antigo/`
- Create: projeto Next na raiz (`package.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `src/app/layout.tsx`, `src/app/(site)/page.tsx` placeholder), `.env.example`, `.nvmrc` (26)
- Create: `vitest.config.ts` (projects `unit` → `tests/unit/**`, `integration` → `tests/integration/**` com `fileParallelism: false`), `playwright.config.ts` (webServer `npm run build && npm run start`, projects chromium/firefox/webkit + `mobile-chromium` Pixel 7)
- Create: `tests/unit/smoke.test.ts`

- [ ] **Step 1:** Mover o protótipo para `_prototipo_antigo/` (`git mv` não se aplica — arquivos não versionados; usar `mv` e depois `git add`). Manter `Fotos/` na raiz.
- [ ] **Step 2:** `npx create-next-app@latest . --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --no-turbopack` (se o CLI recusar diretório não vazio, gerar em pasta temporária e mover). `tsconfig`: `strict: true`, `noUncheckedIndexedAccess: true`.
- [ ] **Step 3:** Instalar dev deps: `vitest @vitest/coverage-v8 @playwright/test @axe-core/playwright prettier prettier-plugin-tailwindcss`. Scripts: `dev`, `build`, `start`, `lint`, `typecheck` (`tsc --noEmit`), `test:unit`, `test:int`, `test:e2e`, `format`.
- [ ] **Step 4:** Smoke test `expect(1 + 1).toBe(2)`; rodar `npm run lint && npm run typecheck && npm run test:unit && npm run build`. Esperado: tudo verde.
- [ ] **Step 5:** Commit `chore: fundação Next.js + ferramentas de teste`.

### Task 2: Banco, Prisma e seed

**Files:**
- Create: `docker-compose.yml` (serviço `db`: `postgres:17`, porta 5432, volume, script `docker/init.sql` criando `brasa` e `brasa_test`)
- Create: `prisma/schema.prisma`, `prisma/seed.ts`, `src/server/db.ts`
- Create: `tests/integration/setup.ts` (globalSetup: `DATABASE_URL=$DATABASE_URL_TEST`, `prisma migrate reset --force --skip-seed`), `tests/integration/helpers.ts` (`resetDb(): Promise<void>` com `TRUNCATE ... CASCADE` em todas as tabelas de negócio; `seedBasics(): Promise<SeedRefs>` cria settings + turnos + 1 categoria + 2 produtos + 1 área + 1 plano de rodízio mínimos)
- Test: `tests/integration/db.test.ts`

**Interfaces:**
- Produces: `prisma` (singleton em `src/server/db.ts`); modelos e enums exatamente como §7 do spec: `BusinessSettings, OpeningHours, RodizioPlan, RodizioPrice, RodizioAvailability, MenuCategory, Product, DeliveryArea, Reservation, Order, OrderItem, OrderStatusEvent, RateLimitBucket`; enums `PricingUnit {UNIT PORTION WEIGHT_KG}`, `ReservationModality {RODIZIO A_LA_CARTE UNDECIDED}`, `ReservationStatus {PENDING CONFIRMED CANCELLED COMPLETED}`, `OrderType {PICKUP DELIVERY}`, `OrderStatus {RECEIVED CONFIRMED PREPARING READY OUT_FOR_DELIVERY COMPLETED CANCELLED}`, `PaymentMethod {PIX CARD_ONLINE PAY_ON_PICKUP PAY_ON_DELIVERY}`, `PaymentStatus {PENDING SIMULATED_PAID}`.
- Datas: `Reservation.date` `@db.Date`; `time` string "HH:mm". `Order.scheduledFor` `DateTime?` (timestamptz).
- Índices: `Reservation(date, time, status)`, `Order(status, createdAt)`, `Order.trackingToken @unique`, `Reservation.code @unique`, `Order.code @unique`, `RateLimitBucket(key, windowStart) @@unique`, `Product.slug @unique`, `MenuCategory.slug @unique`, `RodizioPlan.slug @unique`.

- [ ] **Step 1:** Teste de integração `db.test.ts`: após `seedBasics()`, `prisma.product.count()` = 2 e criar `Product` com `categoryId` inexistente rejeita (integridade referencial).
- [ ] **Step 2:** `docker compose up -d db`; rodar `npm run test:int` → FAIL (schema inexistente).
- [ ] **Step 3:** Escrever `schema.prisma` (§7), `npx prisma migrate dev --name init`.
- [ ] **Step 4:** `prisma/seed.ts` (idempotente, `upsert` por slug): settings `[DEMO]` (nome "Brasa Nobre", telefone "(00) 0000-0000", endereço "Endereço demonstrativo", capacidade por slot 40, slot 30 min, última reserva 90 min antes do fechamento, máx. 12 pessoas, 30 dias, antecedência 60 min, prep retirada 30 min, pedido mínimo 3000); turnos ter–dom 11:30–15:00 e 19:00–23:00; 2 planos de rodízio (Tradicional, Premium) com preços Adulto/Criança 5–10 anos; categorias Cortes na brasa, Acompanhamentos, Entradas, Saladas, Sobremesas, Bebidas com ~16 produtos (incluir ao menos 2 `WEIGHT_KG` com `portionGrams` 400); 4 bairros. Imagens só nos cortes, usando os arquivos da Task 6. Admin criado pela Task 3.
- [ ] **Step 5:** `npm run test:int` → PASS; `npx prisma db seed` roda duas vezes sem erro.
- [ ] **Step 6:** Commit `feat(db): schema, migrations e seed demo`.

### Task 3: Autenticação do admin

**Files:**
- Create: `src/server/auth.ts`, `src/app/api/auth/[...all]/route.ts`, `src/lib/auth-client.ts`, `src/server/require-admin.ts`, `prisma/seed-admin.ts` (chamado pelo seed)
- Modify: `prisma/schema.prisma` (tabelas do Better Auth via `npx @better-auth/cli generate`, campo `role String @default("ADMIN")`)
- Test: `tests/integration/auth.test.ts`

**Interfaces:**
- Produces: `auth` (instância Better Auth, `emailAndPassword: { enabled: true, disableSignUp: true }`, adapter Prisma, cookies httpOnly/secure em produção/sameSite lax); `requireAdmin(): Promise<{ userId: string }>` — lê sessão de `headers()`, lança `redirect('/admin/login')` em páginas; variante `assertAdmin(headers: Headers): Promise<{ userId: string }>` lança `DomainError('UNAUTHORIZED')` para actions/testes.
- Admin seed: `ADMIN_EMAIL`, `ADMIN_PASSWORD` do `.env`; criar usuário + `account` com `providerId: 'credential'` e senha via hash do Better Auth (conferir na doc oficial a função de hash exportada pela versão instalada).

- [ ] **Step 1:** Testes: `assertAdmin(new Headers())` rejeita com `UNAUTHORIZED`; login via `auth.api.signInEmail` com credenciais do seed retorna sessão e `assertAdmin` com o cookie resultante devolve `userId`; senha errada falha; `auth.api.signUpEmail` é recusado.
- [ ] **Step 2:** Rodar → FAIL. Implementar. Rodar → PASS.
- [ ] **Step 3:** Commit `feat(auth): login administrativo com Better Auth`.

### Task 4: Domínio — erros, dinheiro e tempo

**Files:**
- Create: `src/domain/errors.ts`, `src/domain/money.ts`, `src/domain/time.ts`, `src/domain/opening-hours.ts`
- Test: `tests/unit/money.test.ts`, `tests/unit/time.test.ts`, `tests/unit/opening-hours.test.ts`

**Interfaces:**
- `class DomainError extends Error { constructor(readonly code: DomainErrorCode, message: string) }`; `type DomainErrorCode = 'UNAUTHORIZED' | 'VALIDATION' | 'NOT_FOUND' | 'INVALID_SHIFT' | 'STORE_CLOSED' | 'DATE_OUT_OF_RANGE' | 'SLOT_UNAVAILABLE' | 'TOO_SOON' | 'PARTY_SIZE_INVALID' | 'NO_CAPACITY' | 'RODIZIO_UNAVAILABLE' | 'PRODUCT_UNAVAILABLE' | 'INVALID_QUANTITY' | 'WEIGHT_WITHOUT_PORTION' | 'BELOW_MINIMUM' | 'AREA_UNAVAILABLE' | 'PICKUP_TIME_INVALID' | 'SERVICE_DISABLED' | 'INVALID_TRANSITION' | 'RATE_LIMITED'`.
- `formatBRL(cents: number): string`.
- `const TZ = 'America/Sao_Paulo'`; `toLocalParts(instant: Date): { date: string /*YYYY-MM-DD*/; weekday: number /*0=dom*/; minutes: number }`; `parseHHmm(s: string): number`; `formatHHmm(minutes: number): string`; `localDateTimeToInstant(date: string, hhmm: string): Date` (via `Intl.DateTimeFormat` offset, sem dependência nova); `addDays(date: string, n: number): string`.
- `src/lib/now.ts`: `getNow(): Date` — devolve `new Date(process.env.FAKE_NOW)` somente se `ALLOW_FAKE_NOW === '1'` (definido apenas no `webServer` do Playwright), senão `new Date()`. Services usam `now = getNow()` como padrão.
- `type Shift = { weekday: number; opensAt: string; closesAt: string }`; `validateShift(s: Shift): void` (lança `INVALID_SHIFT` se `closesAt <= opensAt` ou formato inválido); `shiftsOn(shifts: Shift[], weekday: number): Shift[]` (ordenados); `currentShift(shifts: Shift[], now: Date): Shift | null` (início inclusivo, fim exclusivo); `isOpenAt(shifts, now): boolean`.

- [ ] **Step 1: Testes**
```ts
expect(formatBRL(123456)).toBe('R$\u00a01.234,56');
expect(toLocalParts(new Date('2026-12-20T00:30:00Z'))).toEqual({ date: '2026-12-19', weekday: 6, minutes: 21 * 60 + 30 });
expect(localDateTimeToInstant('2026-12-19', '20:00').toISOString()).toBe('2026-12-19T23:00:00.000Z');
expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
const sat = [{ weekday: 6, opensAt: '11:30', closesAt: '15:00' }, { weekday: 6, opensAt: '19:00', closesAt: '23:00' }];
expect(isOpenAt(sat, new Date('2026-12-20T00:30:00Z'))).toBe(true);   // sáb 21:30 SP
expect(isOpenAt(sat, new Date('2026-12-19T19:00:00Z'))).toBe(false);  // sáb 16:00 SP
expect(isOpenAt(sat, new Date('2026-12-20T02:00:00Z'))).toBe(false);  // sáb 23:00 SP (fim exclusivo)
expect(() => validateShift({ weekday: 1, opensAt: '23:00', closesAt: '01:00' })).toThrow(DomainError);
```
- [ ] **Step 2:** Rodar `npm run test:unit` → FAIL. Implementar. Rodar → PASS.
- [ ] **Step 3:** Commit `feat(domain): dinheiro, fuso e horários de funcionamento`.

### Task 5: Domínio — preços, reservas e status

**Files:**
- Create: `src/domain/pricing.ts`, `src/domain/reservations.ts`, `src/domain/orders.ts`
- Test: `tests/unit/pricing.test.ts`, `tests/unit/reservations.test.ts`, `tests/unit/orders.test.ts`

**Interfaces:**
- `type PricedProduct = { id: string; name: string; pricingUnit: 'UNIT' | 'PORTION' | 'WEIGHT_KG'; priceCents: number; portionGrams: number | null }`
- `unitPriceCents(p: PricedProduct): number` — `WEIGHT_KG` = `Math.round(priceCents * portionGrams / 1000)`; sem `portionGrams` → `WEIGHT_WITHOUT_PORTION`.
- `calculateTotals(lines: { product: PricedProduct; quantity: number }[], deliveryFeeCents: number): { lines: { productId: string; unitPriceCents: number; lineTotalCents: number; quantity: number }[]; subtotalCents: number; deliveryFeeCents: number; totalCents: number }` — quantidade inteira 1–50 senão `INVALID_QUANTITY`; lista vazia → `VALIDATION`.
- `type ReservationRules = { slotMinutes: number; lastSlotBeforeCloseMinutes: number; maxPartySize: number; maxDaysAhead: number; minLeadMinutes: number; capacityPerSlot: number }`
- `generateSlots(shifts: Shift[], weekday: number, rules: ReservationRules): string[]`
- `validateReservationRequest(req: { date: string; time: string; partySize: number }, ctx: { now: Date; shifts: Shift[]; rules: ReservationRules }): void` — ordem das checagens: `PARTY_SIZE_INVALID`, `DATE_OUT_OF_RANGE`, `SLOT_UNAVAILABLE`, `TOO_SOON`.
- `remainingCapacity(bookedPartySizes: number[], capacityPerSlot: number): number`
- `canTransitionReservation(from: ReservationStatus, to: ReservationStatus): boolean` (tabela §8).
- `ORDER_FLOW: Record<OrderType, OrderStatus[]>`; `canTransitionOrder(type: OrderType, from: OrderStatus, to: OrderStatus): boolean` — só o próximo da sequência, ou `CANCELLED` de não final.
- `pickupTimeOptions(shifts: Shift[], now: Date, prepMinutes: number, stepMinutes = 15): string[]` — horários de hoje (SP) ≥ now + prep arredondado para cima ao múltiplo de `step`, dentro de turnos, `< closesAt`.

- [ ] **Step 1: Testes (valores exatos)**
```ts
const picanha = { id: 'p', name: 'Picanha', pricingUnit: 'WEIGHT_KG', priceCents: 18990, portionGrams: 400 } as const;
expect(unitPriceCents(picanha)).toBe(7596);
expect(calculateTotals([{ product: picanha, quantity: 2 }, { product: { id: 'r', name: 'Refri', pricingUnit: 'UNIT', priceCents: 900, portionGrams: null }, quantity: 3 }], 800))
  .toMatchObject({ subtotalCents: 17892, deliveryFeeCents: 800, totalCents: 18692 });
expect(() => calculateTotals([{ product: picanha, quantity: 0 }], 0)).toThrow(/INVALID_QUANTITY|quantidade/i);
const rules = { slotMinutes: 30, lastSlotBeforeCloseMinutes: 90, maxPartySize: 12, maxDaysAhead: 30, minLeadMinutes: 60, capacityPerSlot: 40 };
expect(generateSlots(sat, 6, rules)).toEqual(['11:30','12:00','12:30','13:00','13:30','19:00','19:30','20:00','20:30','21:00','21:30']);
// now = sáb 2026-12-19 12:00 SP
const now = new Date('2026-12-19T15:00:00Z');
expect(() => validateReservationRequest({ date: '2026-12-19', time: '12:30', partySize: 2 }, { now, shifts: sat, rules })).toThrow(/TOO_SOON|antecedência/i);
expect(() => validateReservationRequest({ date: '2026-12-19', time: '19:00', partySize: 13 }, { now, shifts: sat, rules })).toThrow(/PARTY_SIZE/);
expect(() => validateReservationRequest({ date: '2027-01-30', time: '19:00', partySize: 2 }, { now, shifts: sat, rules })).toThrow(/DATE_OUT_OF_RANGE/);
expect(() => validateReservationRequest({ date: '2026-12-19', time: '16:00', partySize: 2 }, { now, shifts: sat, rules })).toThrow(/SLOT_UNAVAILABLE/);
expect(remainingCapacity([10, 20], 40)).toBe(10);
expect(canTransitionReservation('COMPLETED', 'PENDING')).toBe(false);
expect(canTransitionOrder('PICKUP', 'PREPARING', 'OUT_FOR_DELIVERY')).toBe(false);
expect(canTransitionOrder('DELIVERY', 'PREPARING', 'OUT_FOR_DELIVERY')).toBe(true);
expect(canTransitionOrder('DELIVERY', 'COMPLETED', 'CANCELLED')).toBe(false);
// sáb 12:07 SP, prep 30
const opts = pickupTimeOptions(sat, new Date('2026-12-19T15:07:00Z'), 30);
expect(opts[0]).toBe('12:45'); expect(opts).toContain('14:45'); expect(opts).not.toContain('15:00'); expect(opts).toContain('19:00');
```
(Tipos de status/enums do domínio são uniões de string idênticas aos enums Prisma, sem importar Prisma.)
- [ ] **Step 2:** FAIL → implementar → PASS (`npm run test:unit`).
- [ ] **Step 3:** Commit `feat(domain): preços, reservas e fluxos de status`.

### Task 6: CI e imagens

**Files:**
- Create: `.github/workflows/ci.yml` (jobs: `lint+typecheck+unit`; `integration` com service `postgres:17`; `build`; `e2e` Chromium dependente de build)
- Create: `public/images/` com cópias renomeadas: `picanha-na-chama.jpeg` (1), `picanha-fatiada.jpeg` (3), `espetos-na-brasa.jpeg` (6), `picanha-no-espeto.jpeg` (10), `espetos-sobre-brasas.jpeg` (16); salão: `salao-01.jpeg` … `salao-13.jpeg` (2,4,5,7,8,9,11,12,13,14,15,17,18 nessa ordem). Original `Fotos/` permanece.
- Create: `src/lib/images.ts` exportando `FOOD_IMAGES` e `ROOM_IMAGES` (`{ src, alt, width, height }[]` com dimensões reais e `alt` descritivo em pt-BR) — fonte única usada pelo seed e pelo admin (seleção de foto, §13 decisão 9).

- [ ] **Step 1:** Push não é feito pelo agente; validar o workflow com `npx action-validator .github/workflows/ci.yml` se disponível, senão revisão manual, e rodar localmente os mesmos comandos dos jobs → verdes.
- [ ] **Step 2:** Commit `chore: CI e biblioteca de imagens`.

**CHECKPOINT FASE 2** — relatório + aprovação. (Aqui o responsável pode trocar o modelo para Sonnet.)

---

## FASE 3 — Interface e experiência

### Task 7: Direção visual e design system

**Files:**
- Create: `src/app/globals.css` (tokens Tailwind 4 `@theme`: `--color-charcoal-950/900/800/700`, `--color-copper-300/400/500/600`, `--color-ember-500/600`, `--color-cream-50/100/300`, raios, sombras, `--font-display`, `--font-sans`), `src/app/fonts.ts` (`next/font/google`)
- Create: `src/components/ui/{Button,LinkButton,Input,Textarea,Select,Field,Card,Badge,Price,Dialog,Toast,Container,SectionHeading,Skeleton,DemoBanner}.tsx`
- Create: `src/app/(dev)/design/page.tsx` (vitrine dos componentes; `notFound()` em produção)

- [ ] **Step 1:** Montar 3 propostas de direção (par tipográfico + tratamento de hero + card de produto) e mostrar ao responsável lado a lado (visual companion / screenshots). **Aguardar escolha.**
- [ ] **Step 2:** Implementar tokens e componentes na direção escolhida. Contraste: texto creme sobre charcoal ≥ 7:1, cobre sobre charcoal ≥ 4.5:1 para texto (verificar e registrar valores).
- [ ] **Step 3:** E2E `tests/e2e/design.spec.ts`: página `/design` em dev sem violações axe `serious|critical`.
- [ ] **Step 4:** Commit `feat(ui): design system`.

### Task 8: Layout público, home, rodízio e cardápio

**Files:**
- Create: `src/app/(site)/layout.tsx` (Header com menu mobile acessível, Footer completo com endereço/telefone/horários do banco, aviso `[DEMO]` e "imagens ilustrativas"), `src/app/(site)/page.tsx`, `src/app/(site)/rodizio/page.tsx`, `src/app/(site)/cardapio/page.tsx`
- Create: `src/server/services/catalog.ts`, `src/server/services/settings.ts`
- Create: `src/components/site/*` (Hero, ModalitiesCompare, FeaturedCuts, Differentials, ExperienceGallery, LocationHours, MenuCategoryNav, ProductCard, TypographicProductCard, RodizioPlanCard)
- Test: `tests/integration/catalog.test.ts`, `tests/e2e/public.spec.ts`

**Interfaces:**
- `getSettings(): Promise<BusinessSettings>`; `getOpeningHours(): Promise<Shift[]>`
- `getPublicMenu(): Promise<{ id: string; name: string; slug: string; products: PublicProduct[] }[]>` — só categorias e produtos `active`; `PublicProduct = PricedProduct & { slug; description; imagePath: string | null; available: boolean; availableOnline: boolean; serves: string | null }`; indisponíveis aparecem marcados "Indisponível hoje", não somem.
- `getActiveRodizioPlans(): Promise<(RodizioPlan & { prices: RodizioPrice[]; availability: RodizioAvailability[] })[]>`
- Exibição de preço: `UNIT` "R$ 9,00", `PORTION` "R$ 24,00 · porção", `WEIGHT_KG` "R$ 189,90/kg · porção de 400 g R$ 75,96".

- [ ] **Step 1:** Integração: `getPublicMenu` exclui categoria inativa e produto inativo, mantém produto `available=false`.
- [ ] **Step 2:** E2E: home mostra hero, comparação rodízio × à la carte, horários vindos do seed; `/cardapio` filtra por categoria via âncoras; `/rodizio` não tem botão "adicionar ao carrinho"; menu mobile abre/fecha com teclado (viewport 390). axe sem `serious|critical` nas 3 páginas.
- [ ] **Step 3:** FAIL → implementar → PASS. Screenshots em 360/768/1440/2560 salvos em `test-results/` e anexados ao relatório.
- [ ] **Step 4:** Commit `feat(site): home, rodízio e cardápio`.

**CHECKPOINT FASE 3**

---

## FASE 4 — Reservas

### Task 9: Serviço e tela de reservas

**Files:**
- Create: `src/schemas/reservation.ts`, `src/server/services/reservations.ts`, `src/server/rate-limit.ts`, `src/server/actions/reservations.ts`, `src/app/(site)/reservas/page.tsx`, `src/components/site/ReservationForm.tsx`
- Test: `tests/integration/reservations.test.ts`, `tests/integration/rate-limit.test.ts`, `tests/e2e/reservation.spec.ts`

**Interfaces:**
- `reservationInputSchema` (Zod): `name` 2–80, `phone` BR (10–11 dígitos após remover máscara), `date` YYYY-MM-DD, `time` HH:mm, `partySize` int, `modality` enum, `rodizioPlanId` opcional (mesmo com `RODIZIO`: cliente pode não ter escolhido o plano), `notes` ≤ 500.
- `getAvailableSlots(date: string, now?: Date): Promise<{ time: string; remaining: number }[]>`
- `createReservation(input: ReservationInput, now?: Date): Promise<{ code: string }>` — em `prisma.$transaction`: `SELECT pg_advisory_xact_lock(hashtext(date||time))`, soma `PENDING+CONFIRMED`, `NO_CAPACITY` se exceder; valida plano de rodízio ativo e com disponibilidade cobrindo dia/horário (`RODIZIO_UNAVAILABLE`); `code` 6 caracteres sem ambíguos (`A-Z2-9` sem `O,I,0,1`).
- `rateLimit(key: string, limit: number, windowSeconds: number): Promise<void>` — lança `RATE_LIMITED`.
- Action `createReservationAction(prev, formData): Promise<{ ok: true; code: string } | { ok: false; error: string; fieldErrors?: Record<string, string> }>`; chave de rate limit `reservation:${ip}` 10/3600.

- [ ] **Step 1:** Integração: cria reserva válida (status `PENDING`); capacidade 40 com 38 ocupados recusa grupo de 4 (`NO_CAPACITY`); **concorrência**: com 36 ocupados, `Promise.all` de duas reservas de 4 → exatamente uma resolve e uma rejeita `NO_CAPACITY`; `RODIZIO` com plano indisponível no dia → `RODIZIO_UNAVAILABLE`; reservas `CANCELLED` não contam. Rate limit: 11ª chamada na janela lança `RATE_LIMITED`.
- [ ] **Step 2:** E2E: escolher data → slots carregam com vagas → enviar → tela "Solicitação recebida — aguarde a confirmação" com código; campos inválidos mostram erro por campo e foco no primeiro erro; grupo > 12 mostra orientação de contato por telefone.
- [ ] **Step 3:** FAIL → implementar → PASS.
- [ ] **Step 4:** Commit `feat(reservas): reservas com controle de capacidade`.

**CHECKPOINT FASE 4**

---

## FASE 5 — Administração

### Task 10: Login, layout e dashboard do admin

**Files:**
- Create: `src/app/admin/login/page.tsx`, `src/app/admin/(panel)/layout.tsx` (chama `requireAdmin()`, sidebar → bottom nav no mobile, rótulo `[DEMO]`, logout), `src/app/admin/(panel)/page.tsx` (dashboard §13 decisão 10), `src/server/services/dashboard.ts`
- Test: `tests/e2e/admin-auth.spec.ts`

**Interfaces:**
- `getDashboard(now?: Date): Promise<{ reservationsToday: Reservation[]; ordersInProgress: Record<OrderStatus, number>; nextSlots: { time: string; remaining: number }[]; pickupEnabled: boolean; deliveryEnabled: boolean }>`
- Login com rate limit `login:${ip}:${email}` 5/900.

- [ ] **Step 1:** E2E: `/admin` sem sessão → redireciona para `/admin/login`; credencial errada mostra erro genérico; login correto → dashboard; logout → volta ao login e `/admin` bloqueado de novo.
- [ ] **Step 2:** FAIL → implementar → PASS. Commit `feat(admin): login e dashboard`.

### Task 11: CRUDs administrativos

**Files:**
- Create: `src/schemas/admin.ts`, `src/server/services/admin-catalog.ts`, `src/server/actions/admin.ts`
- Create páginas em `src/app/admin/(panel)/`: `cardapio/` (categorias + produtos, toggle disponível/online, seletor de foto de `FOOD_IMAGES` ou "sem foto"), `rodizio/` (plano com preços e disponibilidade editáveis em lista), `horarios/`, `entrega/` (bairros), `configuracoes/`, `reservas/` (lista por data, filtros de status, botões só com transições válidas)
- Test: `tests/integration/admin.test.ts`, `tests/e2e/admin-crud.spec.ts`

**Interfaces:**
- `upsertCategory(input)`, `upsertProduct(input)`, `setProductFlags(id, { available?, availableOnline?, active? })`, `upsertRodizioPlan(input: { id?; name; description; includes; conditions; active; prices: { label; priceCents }[]; availability: Shift-like[] })` (substitui filhos em transação), `upsertDeliveryArea(input)`, `replaceOpeningHours(shifts: Shift[])` (valida cada com `validateShift` e sobreposição no mesmo dia → `INVALID_SHIFT`), `updateSettings(input)`, `updateReservationStatus(id, to)` (usa `canTransitionReservation`, `INVALID_TRANSITION`).
- Cada action admin começa com `await assertAdmin(await headers())`. Preços no formulário digitados em reais ("189,90") e convertidos para centavos no schema Zod.
- Regra: `WEIGHT_KG` com `availableOnline=true` exige `portionGrams` (Zod refine).

- [ ] **Step 1:** Integração: cada service rejeita sem sessão (**Review Focus 5**: chamar action exportada diretamente com headers vazios → `UNAUTHORIZED`, nada gravado); `upsertProduct` `WEIGHT_KG` online sem porção → erro; turnos sobrepostos → `INVALID_SHIFT`; reserva `COMPLETED→PENDING` → `INVALID_TRANSITION`; `upsertRodizioPlan` troca preços sem deixar órfãos.
- [ ] **Step 2:** E2E: admin altera preço de um produto → `/cardapio` mostra novo preço; desativa plano de rodízio → some de `/rodizio`; confirma uma reserva pendente.
- [ ] **Step 3:** Tabelas viram cards abaixo de 768 px (verificar screenshot 390).
- [ ] **Step 4:** FAIL → implementar → PASS. Commit `feat(admin): gestão de cardápio, rodízio, horários, entrega, configurações e reservas`.

**CHECKPOINT FASE 5**

---

## FASE 6 — Pedidos online

### Task 12: Carrinho

**Files:**
- Create: `src/components/site/cart/{CartProvider,CartButton,CartDrawer,AddToCart}.tsx`
- Modify: `ProductCard` (botão "Adicionar" só se `available && availableOnline` e serviço habilitado), header (contador)
- Test: `tests/e2e/cart.spec.ts`

**Interfaces:**
- `useCart(): { items: { productId: string; quantity: number }[]; add(id: string): void; setQuantity(id: string, q: number): void; remove(id: string): void; clear(): void }` — persistido em `localStorage` chave `brasa:cart:v1`; só ids e quantidades. O drawer busca preços atuais por `getCartPreview(items)` (Task 13).

- [ ] **Step 1:** E2E: adicionar 2 itens, alterar quantidade, recarregar página mantém carrinho; produto de rodízio não tem botão de adicionar.
- [ ] **Step 2:** FAIL → implementar → PASS. Commit `feat(pedidos): carrinho`.

### Task 13: Serviço de pedidos

**Files:**
- Create: `src/schemas/order.ts`, `src/server/services/orders.ts`, `src/server/payments/{provider.ts,simulated.ts}`, `src/server/actions/orders.ts`
- Test: `tests/integration/orders.test.ts`

**Interfaces:**
- `getCartPreview(items): Promise<{ lines: {...}[]; subtotalCents: number; unavailable: { productId: string; name: string }[] }>`
- `getOrderingStatus(now?): Promise<{ pickup: { enabled: boolean; times: string[] }; delivery: { enabled: boolean; open: boolean; areas: { id; name; feeCents; estimatedMinutes }[] } }>`
- `createOrder(input: OrderInput, now?: Date): Promise<{ trackingToken: string }>` — `OrderInput = { type: 'PICKUP' | 'DELIVERY'; items: { productId; quantity }[]; name; phone; pickupTime?: string; deliveryAreaId?: string; address?: { street; number; complement?; reference? }; paymentMethod; notes? }`. Validações em ordem: serviço habilitado (`SERVICE_DISABLED`); PICKUP: `pickupTime ∈ pickupTimeOptions(...)` (`PICKUP_TIME_INVALID`); DELIVERY: `isOpenAt` (`STORE_CLOSED`), área ativa (`AREA_UNAVAILABLE`); métodos permitidos (PICKUP: PIX, CARD_ONLINE, PAY_ON_PICKUP; DELIVERY: PIX, CARD_ONLINE, PAY_ON_DELIVERY); produtos carregados do banco — qualquer inativo/indisponível/não online → `PRODUCT_UNAVAILABLE` com nomes na mensagem; `calculateTotals`; `BELOW_MINIMUM`. Grava `Order` + `OrderItem` (snapshots) + `OrderStatusEvent(RECEIVED)` em transação. `trackingToken = randomBytes(24).toString('base64url')`; `code` 6 chars como reservas.
- `interface PaymentProvider { startPayment(order: { id: string; totalCents: number; method: PaymentMethod }): Promise<PaymentInstructions>; confirmSimulated(orderId: string): Promise<void> }`; `PaymentInstructions = { kind: 'PIX_DEMO'; copyPaste: string } | { kind: 'CARD_DEMO' } | { kind: 'PAY_LATER' }`.
- `updateOrderStatus(id, to)` (admin; `canTransitionOrder`, grava evento); `simulatePayment(token)` (só PIX/CARD_ONLINE, marca `SIMULATED_PAID`).

- [ ] **Step 1:** Integração (Review Focus 2): item com `available=false` → `PRODUCT_UNAVAILABLE` contendo o nome; preço alterado no banco após montar carrinho → pedido usa preço novo; `totalCents` enviado pelo cliente é ignorado (schema não aceita o campo); delivery com loja fechada → `STORE_CLOSED`; área inativa → `AREA_UNAVAILABLE`; retirada em horário fora das opções → `PICKUP_TIME_INVALID`; subtotal abaixo de 3000 → `BELOW_MINIMUM`; `PAY_ON_DELIVERY` em retirada → `VALIDATION`; pedido válido grava 1 evento `RECEIVED` e snapshots; transição `RECEIVED→READY` → `INVALID_TRANSITION`.
- [ ] **Step 2:** FAIL → implementar → PASS. Commit `feat(pedidos): criação de pedidos com validação no servidor`.

### Task 14: Checkout, pagamento simulado e acompanhamento

**Files:**
- Create: `src/app/(site)/pedido/page.tsx` (checkout: escolha retirada × delivery, dados, horário/bairro, pagamento, resumo com preços do servidor), `src/app/(site)/pedido/[token]/page.tsx` (linha do tempo, polling 20 s via `router.refresh()`, telefone mascarado `(11) *****-1234`, instruções de pagamento demo), `src/components/site/checkout/*`
- Test: `tests/e2e/order.spec.ts`

- [ ] **Step 1:** E2E com relógio controlado (`page.clock.install` no navegador + `FAKE_NOW`/`ALLOW_FAKE_NOW=1` no servidor, ver `getNow` na Task 4): fluxo retirada PIX → página de acompanhamento mostra "Recebido" e caixa "DEMONSTRAÇÃO — nenhum valor será cobrado"; fluxo delivery escolhendo bairro mostra taxa e total corretos; com carrinho contendo produto desativado pelo admin, checkout mostra aviso nomeando o item e oferece removê-lo (**Review Focus 2**); fora do horário, delivery aparece desabilitado com o próximo horário de abertura.
- [ ] **Step 2:** FAIL → implementar → PASS. Commit `feat(pedidos): checkout e acompanhamento`.

### Task 15: Admin de pedidos

**Files:**
- Create: `src/app/admin/(panel)/pedidos/page.tsx` (abas Retirada / Delivery, cards por status, botão só para a próxima transição válida + cancelar, atualização por polling 20 s), toggles de retirada/delivery no dashboard
- Test: `tests/e2e/admin-orders.spec.ts`

- [ ] **Step 1:** E2E: pedido criado no site aparece no admin; admin avança até `READY`; página do cliente reflete após refresh; botão de transição inválida não existe.
- [ ] **Step 2:** FAIL → implementar → PASS. Commit `feat(admin): gestão de pedidos`.

### Task 16: Endurecimento das rotas públicas

**Files:**
- Modify: `next.config.ts` (headers: CSP com `script-src 'self'` + nonce se necessário, `frame-ancestors 'none'`, `Referrer-Policy strict-origin-when-cross-origin`, `Permissions-Policy` restritiva, `X-Content-Type-Options nosniff`)
- Modify: `src/server/services/orders.ts` (`getOrderByToken(token): Promise<PublicOrderView | null>` — valida formato do token antes da consulta; rate limit `track:${ip}` 60/3600)
- Create: `src/lib/logger.ts` (`log(level, event, data)` removendo `phone`, `address`, `name`)
- Test: `tests/integration/tracking.test.ts`, `tests/e2e/security.spec.ts`

- [ ] **Step 1:** Integração (**Review Focus 4**): token inexistente e token malformado → `null`; view não contém telefone completo nem endereço completo. E2E: `/pedido/xyz` → 404 padrão; headers de segurança presentes na home; `robots.txt` bloqueia `/admin` e `/pedido`.
- [ ] **Step 2:** `npm audit --omit=dev` sem vulnerabilidades altas/críticas (registrar saída).
- [ ] **Step 3:** FAIL → implementar → PASS. Commit `feat(seguranca): cabeçalhos, acompanhamento seguro e logs`.

**CHECKPOINT FASE 6**

---

## FASE 7 — SEO, qualidade e entrega

### Task 17: SEO

**Files:**
- Create: `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/opengraph-image.tsx`, `src/components/site/RestaurantJsonLd.tsx`; `generateMetadata` em cada página pública
- Test: `tests/e2e/seo.spec.ts`

- [ ] **Step 1:** E2E: cada página pública tem `<title>` único e `meta description`; `/sitemap.xml` lista `/`, `/rodizio`, `/cardapio`, `/reservas`, `/pedido` e não lista admin; JSON-LD `Restaurant` com nome, telefone, endereço e `openingHoursSpecification` vindos do banco.
- [ ] **Step 2:** FAIL → implementar → PASS. Commit `feat(seo): metadata, sitemap, robots e dados estruturados`.

### Task 18: Auditoria final e documentação

**Files:**
- Create: `tests/e2e/a11y.spec.ts` (axe em todas as páginas públicas e admin logado), `tests/e2e/responsive.spec.ts` (sem scroll horizontal em 360/390/768/1024/1440/2560 nas páginas principais)
- Create: `README.md` (pré-requisitos, `.env`, `docker compose up -d`, migrate/seed, dev, todos os testes, credenciais demo do admin via `.env`, limitações), `docs/RELATORIO-FINAL.md`

- [ ] **Step 1:** Rodar suíte completa: `npm run lint && npm run typecheck && npm run test:unit && npm run test:int && npm run build && npx playwright test` (3 navegadores + mobile). Corrigir falhas sem adicionar escopo.
- [ ] **Step 2:** Lighthouse mobile (`npx lighthouse http://localhost:3000/<página> --preset=perf --form-factor=mobile` e categorias a11y/SEO/best-practices) em `/`, `/cardapio`, `/reservas`; meta ≥ 90 cada; registrar números reais.
- [ ] **Step 3:** `RELATORIO-FINAL.md` com saídas reais, metas atingidas/não atingidas, limitações (pagamento simulado, imagens ilustrativas/licença, sem notificações, sem feriados).
- [ ] **Step 4:** Commit `docs: README e relatório final`.

**CHECKPOINT FINAL**
