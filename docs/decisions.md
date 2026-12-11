# Decisions

## 2026-12-12: M1 defaults
- Repository is private: `EnnoYeks/IntelGram`.
- Use the specified Next.js App Router, React, strict TypeScript, Tailwind, Supabase, Zod, Vitest, ESLint and Prettier stack.
- UGX is the only supported currency in v1.
- Demo seed attaches an existing Supabase Auth user; it does not create or print passwords.
- Business and staff provisioning is server-role-only. Staff cannot add themselves to a business.
- Staff can read payment rows but cannot insert, update or delete payments.
- Payment and event writes are server-only to preserve ledger integrity.
- Public buyers receive no direct Supabase table grants.
- Do not reuse the HSHS Gallery Supabase project for IntelGram. A dedicated project must be selected before migration execution.
- Demo payout MSISDN is fake placeholder data and must be replaced with the shop's own merchant number before payment integration.
- Obligation status remains within the specified enum in M1. Do not overload payment status to represent fulfilment.