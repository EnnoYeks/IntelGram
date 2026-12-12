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
- Demo payout MSISDN is fake placeholder data and must be replaced with the shop's own merchant number before payment integration.
- Do not apply the current M1 migration until it is reconciled with Playbook v2.

## 2026-12-12: Milestone 0 account verification
- A dedicated Supabase project named IntelGram exists: project ref `wyiwsytskmncwufqsgge`, region `eu-west-1`, PostgreSQL 17.12, status `ACTIVE_HEALTHY`.
- Its public schema currently has zero application tables and no IntelGram migrations have been applied.
- pgTAP is available in the Supabase extension catalogue but is not installed in the database yet.
- Supabase security, performance and health advisor checks returned no findings during the M0 audit.
- Do not reuse the HSHS Gallery Supabase project or its database for IntelGram.
- Cloudflare account connection is available, but an IntelGram-specific R2 bucket is not yet verified.
- Vercel account connection is available, but no Git-linked IntelGram project is currently listed in the connected team.
- GitHub Actions currently fail before dependency installation because `pnpm-lock.yaml` is missing. This is a CI setup failure; application checks have not run in that workflow.
- Pricing model, pilot shop, MTN sandbox credentials, MTN Uganda production requirements and domain remain founder decisions or external blockers.

## 2026-12-12: Ledger and status model
- Keep payment state separate from fulfilment state. Payment confirmation is controlled only by verified provider reconciliation; staff must never be able to mark a payment paid.
- Use a dedicated fulfilment state for the owner workflow (paid → ready → handed_over), rather than overloading the payment/obligation state.
- Preserve the three-record ledger invariant: person, obligation and payment.
- Public order tokens must be cryptographically random; store only a hash in the database and never log the raw token.
- A genuine successful payment must remain recorded as confirmed even if stock is insufficient; flag the order for owner attention instead of changing the payment result.
- Do not automatically retry an MTN RequestToPay initiation unless the provider's idempotency behaviour has been verified. Status lookups may use bounded retries with backoff.

## Open decisions
- Pricing: monthly subscription, per-confirmed-order fee, or hybrid. Include MTN fees and operating/support costs before choosing.
- Fee treatment: confirm whether the shop or buyer bears MTN transaction fees and how this is disclosed.
- Pilot: identify one friendly shop for sandbox testing.
- Domain: choose and register the production domain.
- MTN production onboarding: obtain current Uganda-specific KYC, merchant-account, fee and approval-time requirements directly from MTN.
