[Português](README.md) · [English](README.en.md) · **Español**

# Brasa Nobre — plataforma web para una churrasquería

Proyecto de portafolio: sitio público, reservas, pedidos para recoger y delivery, y panel administrativo.
**Todos los datos comerciales son ficticios y los pagos son simulados** — nunca se cobra ningún valor.

## Qué hace

- **Sitio:** inicio, rodizio (todo lo que pueda comer), carta à la carte, créditos de las imágenes.
- **Reservas:** cupos por horario, sin superar la capacidad; quedan pendientes hasta que el local las confirme.
- **Pedidos:** carrito, retiro con horario, delivery por barrio, Pix/tarjeta simulados y seguimiento por enlace.
- **Panel (`/admin`):** reservas, pedidos, carta, rodizio, horarios, barrios y ajustes.

Stack: Next.js 16, React 19, TypeScript, Tailwind CSS 4, PostgreSQL 17, Prisma 7, Zod, Better Auth, Vitest y Playwright.

## Ejecutar en tu computadora

Requiere Node 26 y Docker.

```bash
npm install
cp .env.example .env        # completa los valores (abajo)
docker compose up -d        # PostgreSQL local, crea las bases brasa y brasa_test
npx prisma migrate deploy
npx prisma db seed          # datos de demostración y el usuario admin
npm run dev                 # http://localhost:3000
```

Para la base del `docker-compose.yml`:

| Variable | Valor |
|---|---|
| `DATABASE_URL` | `postgresql://brasa:brasa_local@localhost:5432/brasa` |
| `DATABASE_URL_TEST` | `postgresql://brasa:brasa_local@localhost:5432/brasa_test` |
| `BETTER_AUTH_SECRET` | un valor aleatorio: `openssl rand -base64 32` |
| `BETTER_AUTH_URL` | la dirección del sitio, p. ej. `http://localhost:3000` |
| `SITE_URL` | la misma dirección (usada en el sitemap y al compartir) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | el acceso al panel, creado por el seed |

El seed puede ejecutarse de nuevo: no sobrescribe lo editado en el panel ni cambia la contraseña de un admin existente.

## Pruebas

```bash
npm run lint
npm run typecheck
npm run test:unit                 # reglas de negocio, sin base de datos
npm run test:int                  # usa DATABASE_URL_TEST (el nombre debe terminar en _test)
npx playwright install            # una vez
npm run test:e2e                  # build + Chromium, Firefox, WebKit y móvil
```

Las pruebas de navegador usan la base de `DATABASE_URL` ya con el seed (crean registros `E2E ...` y los borran), levantan el
sitio en el puerto 3100 y fijan el reloj del servidor al mediodía de un día abierto (`ALLOW_FAKE_NOW`, solo en pruebas).
**No las ejecutes contra una base de producción.**

## Organización

```text
src/domain      reglas puras (precio, horarios, reservas, estados)
src/server      base de datos, servicios, actions, autenticación, pago simulado
src/app         páginas: (site) público y admin
src/components  interfaz
prisma          schema, migraciones y seed
tests           unit, integration, e2e
```

Regla principal: precio, tarifa, disponibilidad, horario y capacidad siempre se deciden en el servidor.

## Publicación (aún no realizada)

Pensado para Vercel + Neon. Antes de publicar:

- definir `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` (con `https`) y `SITE_URL`;
- ejecutar `npx prisma migrate deploy` y el seed con una contraseña de admin fuerte;
- **no** definir `ALLOW_FAKE_NOW` ni `ENABLE_DESIGN_PAGE`;
- los límites contra abuso usan la cabecera `x-forwarded-for`, confiable detrás de Vercel; en otro servidor el proxy debe sobrescribirla;
- cambiar las fotos y los datos ficticios, y desactivar el aviso de demostración en **Ajustes**.

## Limitaciones

- El pago es solo simulación; no hay pasarela, correo, SMS ni WhatsApp.
- Sin feriados/cierres especiales y sin turnos que pasen de la medianoche.
- Un único perfil (administrador); no hay cambio de contraseña desde la pantalla.
- El admin elige fotos entre las que ya están en el proyecto; no hay subida de archivos.
- Imágenes ilustrativas. Las fotos de `public/images/pratos/` tienen licencia libre (Wikimedia Commons y Flickr, créditos en `/creditos`);
  la licencia de las demás debe confirmarse antes de un uso comercial.

Documentos (en portugués): [diseño](docs/superpowers/specs/2026-12-19-brasa-nobre-design.md),
[plan](docs/superpowers/plans/2026-12-19-brasa-nobre.md) e [informe final](docs/RELATORIO-FINAL.md).
