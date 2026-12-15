# IntelGram

IntelGram is a trade app for the Eastern Region of Uganda. It starts in one town that can be walked every week, then expands to other Eastern towns.

Three ways to sell live on one feed:

- **Community traders** publish a photo, a UGX price, and a public area, then go live on a map. Buyers message them and share a meeting point inside the private thread. Posts are free.
- **The boutique** is IntelGram’s own shop: fixed catalog, fixed prices, server-calculated totals, and verified MTN MoMo payment.
- **Registered businesses** apply and, once approved, get their own shop, staff login, catalog, and fixed pin. Same tools as the boutique. No separate app per business.

Community meetup payments can be cash or MoMo. Shop and boutique payments are confirmed only by a verified MTN callback. Staff cannot mark a payment paid.

## Current status

Milestone 1 ledger (businesses, staff, people, catalog, obligations, payments, events, RLS) is in the repository. The trade slice adds listings, threads, messages, presence, and applications beside that ledger.

M1 is not complete until the migrations have been applied to the dedicated IntelGram Supabase project.

## Stack

- Next.js App Router, React, strict TypeScript and Tailwind
- Supabase Postgres, Auth and Row Level Security
- Cloudflare R2 for post and product photos
- MTN MoMo Collections sandbox first (boutique and registered shops)
- Vercel hosting target
- Zod, Vitest, ESLint and Prettier

Map tiles and Africa’s Talking (SMS and phone login) are the next connectors. They are not wired yet.

## Local setup

1. Install Node.js 22 and pnpm 10.
2. Clone this private repository.
3. Run `pnpm install`.
4. Copy `.env.example` to `.env.local`.
5. Set the Supabase URL and publishable key for the dedicated IntelGram project.
6. Run `pnpm dev`.
7. Create the owner in Supabase Auth, then set the server-only service role key and `DEMO_OWNER_EMAIL`.
8. Apply migrations, then run `pnpm seed:demo`.

## Database checks

- `pnpm exec supabase start`
- `pnpm exec supabase db reset`
- `pnpm test:db`

## Security and compliance

- Never expose `SUPABASE_SERVICE_ROLE_KEY`, MTN credentials, or R2 secret keys in browser code.
- Public buyers do not query tables directly.
- Shop payment is confirmed only after a provider callback and a successful provider status lookup.
- Live pins are opt-in selling spots (stall or landmark), not home addresses, and they drop when the session ends.
- Meeting points stay inside the buyer–seller thread.
- IntelGram must register with Uganda’s Personal Data Protection Office before going live.
- Receipt wording must say: “This is the business’s sales record issued through IntelGram.” It is not a URA fiscal receipt.

See [architecture](docs/architecture.md), [decisions](docs/decisions.md), and [privacy](docs/privacy.md).
