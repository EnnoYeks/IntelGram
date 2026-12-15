# IntelGram architecture

## Product boundary

IntelGram is a trade app for one town in Uganda’s Eastern Region, then other Eastern towns.

Three seller types share one feed:

- Community trader: one photo, a UGX price, a public area, and an opt-in live pin while they are selling.
- Boutique: IntelGram’s own shop. Fixed catalog, fixed prices, verified MoMo.
- Registered business: approved shop with the same ledger tools as the boutique.

A buyer messages from a post or a pin. The meeting point stays in that thread. Shop and boutique orders use the shared ledger. Community posts can be agreed in chat and paid at the meetup.

Out of scope until the first town has weekly live pins and messages: Airtel, couriers, bargaining, discounts, reviews, delivery fees, a WhatsApp agent, EFRIS, booking, school fees, cash pack, paid listing bumps, and a second region.

## Shared ledger

Unchanged. Used by the boutique and by registered shops.

- `people` identifies a buyer by E.164 phone number and optional name.
- `obligations` records the amount owed and an immutable line-item price snapshot.
- `payments` records provider, provider reference, amount, and verified state.
- `events` records operational and audit events.
- `staff` connects authenticated Supabase users to a business.

## Trade records

Sit beside the ledger. They do not replace it.

- `listings` is a community post: photo, title, price, public area, seller, available or reserved.
- `threads` is one buyer plus one listing.
- `messages` is text or a meeting point visible only in that thread.
- `presence` is a live selling session: confirmed stall pin, label, start, expiry.
- `applications` is a business waiting for approval. Approval creates a `businesses` row.

## Trust boundaries

- Browser clients use only the Supabase publishable key.
- Service-role access is server-only and never appears in a `NEXT_PUBLIC_*` variable.
- Staff RLS is scoped by membership in `staff`.
- Staff can read shop payment rows but cannot change payment status.
- Shop payment confirmation requires a provider callback and a successful provider status lookup.
- A public listing shows photo, price, and area only. The live pin is a selling spot the trader confirms, not a home address, and it ends with the session.
- A meeting point is readable only by the two people in that thread.

## Two kinds of Paid

- Sales Paid: a business is approved onto the platform. Tracked outside the app until volume requires otherwise.
- Shop Paid: a buyer pays the boutique or a registered shop. Only a verified provider callback sets this.

## Current milestone

Ledger schema and owner sign-in exist. Trade tables and the publish screen are the next slice. Apply migrations on the dedicated IntelGram Supabase project before calling the foundation complete.

## Runtime

Next.js App Router targets Vercel. Supabase provides Postgres, Auth, and realtime for live pins. Cloudflare R2 stores post and product photos. MTN MoMo Collections is for boutique and registered-shop payments. Map tiles and Africa’s Talking are connectors, not part of the ledger.
