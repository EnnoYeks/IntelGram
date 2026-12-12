# IntelGram architecture

## Product boundary
Service 3 is a fixed-price shop page for one business. Buyers view products, create an order, request MTN MoMo payment for a server-calculated amount, and open a public order-status or receipt link. The owner hands over goods. V1 excludes marketplace, couriers, bargaining, discounts, buyer accounts, reviews, delivery fees, Airtel implementation, WhatsApp agent, EFRIS, booking, school fees and cash pack.

## Shared ledger
- `people` identifies a buyer by E.164 phone number and optional name.
- `obligations` records the amount owed and immutable line-item price snapshot.
- `payments` records provider, provider reference, amount and verified state.
- `events` records operational and audit events.
- `staff` connects authenticated Supabase users to a business.

## Trust boundaries
- Browser clients use only the Supabase publishable key.
- Service-role access is server-only and never appears in a `NEXT_PUBLIC_*` variable.
- Public buyers do not query tables directly; public routes resolve random public tokens server-side.
- Staff RLS is scoped by membership in `staff`.
- Staff can read payment rows but cannot change payment status.
- Payment confirmation requires a provider callback and a successful provider status lookup.
- Stock changes happen only in the same transaction that confirms payment.
- Raw public order tokens are returned only to the buyer at creation; store token hashes and never log raw tokens.

## State model
Payment and fulfilment are separate state machines:
- Payment state is changed only by the trusted server-side reconciliation path after MTN callback plus provider status lookup.
- Fulfilment state is changed by authorized staff through valid transitions: paid → ready → handed_over.
- Cancellation and expiry are handled only from the appropriate unpaid state.
- A confirmed payment remains confirmed even if stock is insufficient; set `needs_attention` and notify the owner.

## Current milestone and environment
- Private repository: `EnnoYeks/IntelGram`.
- Dedicated Supabase project exists and is active: `wyiwsytskmncwufqsgge` in `eu-west-1`.
- Supabase currently has no application tables and no IntelGram migrations applied.
- pgTAP is available but not installed yet.
- The existing M1 migration is a draft and must be reconciled with Playbook v2 before it is applied.
- GitHub Actions currently stop at Node setup because `pnpm-lock.yaml` is missing; application tests have not run.
- Cloudflare R2 and Vercel connections are present, but an IntelGram R2 bucket and Git-linked Vercel project are not verified yet.
- MTN sandbox credentials and production onboarding are not verified.

## Runtime
Next.js App Router targets Vercel. Supabase provides Postgres and Auth. Cloudflare R2 is reserved for product photos in M2. MTN MoMo Collections is reserved for M4. The back office becomes an installable PWA; payment and order data must never enter service-worker caches.

See `docs/m0-account-readiness.md` for exact account setup steps and current blockers.
