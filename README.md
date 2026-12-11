# IntelGram

IntelGram Service 3: **Trusted Shop Page** for independent sellers in Uganda.

A buyer sees fixed prices, places an order, receives a mobile-money request for the server-calculated amount, and can open an order status link. The business retains its own MoMo merchant account and hands over the goods.

## Current status

Milestone 0 account audit is underway. The dedicated IntelGram Supabase project exists and is active, but no application migrations have been applied yet. The existing M1 foundation is committed but is not verified. M1 is not complete until the migration and pgTAP suite have been run successfully.

See [Milestone 0 account readiness](docs/m0-account-readiness.md) for exact setup steps and blockers.

## Stack

- Next.js App Router, React, strict TypeScript and Tailwind
- Supabase Postgres, Auth and Row Level Security
- Cloudflare R2 for product photos (M2)
- MTN MoMo Collections sandbox first (M4)
- Vercel hosting target
- Zod, Vitest, ESLint and Prettier

## Local setup

1. Install Node.js 22 and pnpm 10.
2. Clone this private repository.
3. Run `pnpm install`.
4. Copy `.env.example` to `.env.local`.
5. Set the Supabase URL and publishable key for the dedicated IntelGram project.
6. Run `pnpm dev`.
7. Create the owner in Supabase Auth, then set the server-only service role key and `DEMO_OWNER_EMAIL`.
8. Apply reviewed migrations, then run `pnpm seed:demo`.

## Database checks

- `pnpm exec supabase start`
- `pnpm exec supabase db reset`
- `pnpm test:db`

## Security and compliance

- Never expose `SUPABASE_SERVICE_ROLE_KEY`, MTN credentials or R2 secret keys in browser code.
- Public buyers must use server routes; they receive no direct table access.
- Payment is confirmed only after a provider callback and a successful provider status lookup.
- IntelGram must register with Uganda's Personal Data Protection Office before going live.
- Receipt wording must say: “This is the business's sales record issued through IntelGram.” It is not a URA fiscal receipt.

See [architecture](docs/architecture.md), [decisions](docs/decisions.md), [privacy](docs/privacy.md), and [runbook](docs/runbook.md).
