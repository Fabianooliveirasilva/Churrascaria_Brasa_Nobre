[Português](README.md) · **English** · [Español](README.es.md)

# Brasa Nobre — web platform for a steakhouse

Portfolio project: public website, reservations, pickup and delivery orders, and an admin panel.
**All business data is fictional and payments are simulated** — no money is ever charged.

## Features

- **Website:** home, all-you-can-eat (rodízio), à la carte menu, image credits.
- **Reservations:** slots per time window, never exceeding capacity; they stay pending until the restaurant confirms.
- **Orders:** cart, pickup with a time slot, delivery by neighborhood, simulated Pix/card payment, and order tracking by link.
- **Admin panel (`/admin`):** reservations, orders, menu, rodízio, opening hours, neighborhoods and settings.

Stack: Next.js 16, React 19, TypeScript, Tailwind CSS 4, PostgreSQL 17, Prisma 7, Zod, Better Auth, Vitest and Playwright.

## Run locally

Requires Node 26 and Docker.

```bash
npm install
cp .env.example .env        # fill in the values (below)
docker compose up -d        # local PostgreSQL, creates the brasa and brasa_test databases
npx prisma migrate deploy
npx prisma db seed          # demo data and the admin user
npm run dev                 # http://localhost:3000
```

For the database in `docker-compose.yml`:

| Variable | Value |
|---|---|
| `DATABASE_URL` | `postgresql://brasa:brasa_local@localhost:5432/brasa` |
| `DATABASE_URL_TEST` | `postgresql://brasa:brasa_local@localhost:5432/brasa_test` |
| `BETTER_AUTH_SECRET` | a random value: `openssl rand -base64 32` |
| `BETTER_AUTH_URL` | the site address, e.g. `http://localhost:3000` |
| `SITE_URL` | the same address (used by the sitemap and social sharing) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | the panel login, created by the seed |

The seed is safe to re-run: it does not overwrite what was edited in the panel nor change an existing admin's password.

## Tests

```bash
npm run lint
npm run typecheck
npm run test:unit                 # business rules, no database
npm run test:int                  # uses DATABASE_URL_TEST (the name must end in _test)
npx playwright install            # once
npm run test:e2e                  # build + Chromium, Firefox, WebKit and mobile
```

Browser tests use the `DATABASE_URL` database with the seed (they create `E2E ...` records and delete them), start the
site on port 3100 and pin the server clock to noon of an open day (`ALLOW_FAKE_NOW`, tests only).
**Never run them against a production database.**

## Structure

```text
src/domain      pure rules (price, hours, reservations, status)
src/server      database, services, actions, auth, simulated payment
src/app         pages: public (site) and admin
src/components  UI
prisma          schema, migrations and seed
tests           unit, integration, e2e
```

Core rule: price, fees, availability, hours and capacity are always decided on the server.

## Deployment (not done yet)

Designed for Vercel + Neon. Before publishing:

- set `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` (with `https`) and `SITE_URL`;
- run `npx prisma migrate deploy` and the seed with a strong admin password;
- do **not** set `ALLOW_FAKE_NOW` or `ENABLE_DESIGN_PAGE`;
- abuse limits rely on the `x-forwarded-for` header, trustworthy behind Vercel; on other hosts the proxy must overwrite it;
- replace the photos and fictional data, and turn off the demo notice in **Settings**.

## Limitations

- Payment is simulated only; no gateway, email, SMS or WhatsApp.
- No holidays/special closures and no shifts crossing midnight.
- A single role (administrator); no password change screen.
- The admin picks photos from those already in the project; there is no file upload.
- Illustrative images. Photos in `public/images/pratos/` are freely licensed (Wikimedia Commons and Flickr, credits at `/creditos`);
  the license of any others must be confirmed before commercial use.

Documents (in Portuguese): [design](docs/superpowers/specs/2026-12-19-brasa-nobre-design.md),
[plan](docs/superpowers/plans/2026-12-19-brasa-nobre.md) and [final report](docs/RELATORIO-FINAL.md).
