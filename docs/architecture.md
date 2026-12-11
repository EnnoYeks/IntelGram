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

## Current milestone
M1 contains schema, tenant RLS policies, owner sign-in foundation and demo seed. A dedicated IntelGram Supabase project has not yet been selected or provisioned; apply the migration and run pgTAP tests there before M1 is complete.

## Runtime
Next.js App Router targets Vercel. Supabase provides Postgres and Auth. Cloudflare R2 is reserved for product photos in M2. MTN MoMo Collections is reserved for M4. The back office becomes an installable PWA; payment and order data must never enter service-worker caches.