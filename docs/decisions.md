# Decisions

## 2026-12-12: M1 defaults

- Repository is private: `EnnoYeks/IntelGram`.
- Use the specified Next.js App Router, React, strict TypeScript, Tailwind, Supabase, Zod, Vitest, ESLint and Prettier stack.
- UGX is the only supported currency in v1.
- Demo seed attaches an existing Supabase Auth user; it does not create or print passwords.
- Business and staff provisioning is server-role-only. Staff cannot add themselves to a business.
- Staff can read payment rows but cannot insert, update or delete payments.
- Payment and event writes are server-only to preserve ledger integrity.
- Public buyers receive no direct Supabase table grants on the ledger.
- Do not reuse the HSHS Gallery Supabase project for IntelGram. A dedicated project must be selected before migration execution.
- Demo payout MSISDN is fake placeholder data and must be replaced with the shop’s own merchant number before payment integration.
- Obligation status remains within the specified enum in M1. Do not overload payment status to represent fulfilment.

## 2026-12-15: Product boundary

- IntelGram is the Eastern Region trade app, not a shop page only and not a Kampala-first app.
- Start in one town that can be walked every week. Expand only after that town has weekly live pins and buyer messages.
- Community posts are free. No paid bumps.
- A listing requires a photo, a title, a UGX price, and a public area. No “DM for price.”
- Live presence is opt-in, session-based, and a stall or landmark. No home pins. No buyer pins on the public map. No location history.
- Meeting points stay inside the thread.
- The existing ledger remains the trusted path for the boutique and for registered shops. New trade tables sit beside it.
- Shop payment is still confirmed only by a verified provider callback.
- Airtel, couriers, bargaining, a WhatsApp agent, and platform fees stay out until the first town is in weekly use.
- Sales, marketing, and finance operating tools (sheet, Canva, SMS) stay outside this repository.

## 2026-12-21: Green brand

- The brand color is bright green `#22C55E` on a near-black green `#06140C`. Do not use cyan or blue as the accent.
- Wordmarks and small labels use `#86EFAC`. Buttons use `#22C55E` with near-black text `#052E16` so the label stays readable.
- Surfaces are `#0C1F14` and borders are `#14532D`. Body copy stays off-white `#F4FBF6`; secondary text is `#B7D4C2`.
- Tokens live in `app/globals.css` as `--brand`, `--brand-soft`, `--ink`, `--surface`, `--line`, and `--muted`.
