# M1 foundation audit against Build Playbook v2

This is a review of the existing draft on `main`. It is not a claim that the database migration or tests have been run. The Supabase project is still empty; do not apply this draft until the following items are resolved.

## Existing files inspected

- `package.json`
- `lib/env.ts`
- `supabase/migrations/20261212000100_m1_shared_ledger_and_rls.sql`
- `supabase/tests/ledger_rls_test.sql`
- `scripts/seed-demo.ts`
- `.github/workflows/ci.yml`
- `.github/workflows/secret-scan.yml`

## Blockers and mismatches to fix before M1 can be VERIFIED

1. **Schema does not match v2.** The draft omits business profile fields, catalog description and updated timestamp, order reference, expiry, attention fields, payment provider payload and expired status, and the richer event structure.
2. **Payment and fulfilment states are mixed.** The draft uses `obligations.status` for open/paid/cancelled/fulfilled. V2 needs buyer order states including ready and handed_over. Add a separate `fulfilment_status` (or a normalized fulfilment table) and keep payment/obligation status separate. Only the trusted confirmation path may set payment paid; staff may transition fulfilment paid → ready → handed_over.
3. **Public tokens are stored in plaintext.** Replace this with a high-entropy URL-safe token returned once and a unique token hash stored in the database. Server routes should hash the presented token before lookup. Never log raw tokens.
4. **Role naming differs.** Draft uses cashier; v2 says staff. Decide whether to retain owner/staff exactly or document a deliberate extension.
5. **Payment provider constraint differs.** V2 only supports MTN in v1; Airtel is an extension point, not an enabled provider.
6. **RLS test coverage is incomplete.** Current 20 assertions prove scoped reads and some grants, but do not prove cross-tenant UPDATE and DELETE denial for every business-owned table. Add tests for A attempting to update/delete B rows across all seven tables, plus anonymous table access and payment/obligation write restrictions.
7. **The test harness is not yet verified.** The SQL test inserts directly into `auth.users`; validate this against Supabase's local test stack and pgTAP before relying on it. pgTAP is not installed in the hosted project yet.
8. **Seed safety and demo data.** The seed script uses a clearly fake payout number, which must never be used for a real payment. Review output newline escaping and ensure no real customer records are created.
9. **Money and phone helpers are missing.** The expected `lib/money.ts` and `lib/phone.ts` files are not present on `main`, despite M1 requiring them and unit tests for both. Implement the helpers and tests during M1 after M0 is accepted.
10. **Environment validation is partial.** `lib/env.ts` currently validates only the two public Supabase variables when called; add separate public and server schemas, and ensure the server schema is not imported into client modules. Required variables should be validated at the relevant server entry point without making static builds require production secrets.
11. **Missing reproducible dependency lock.** There is no `pnpm-lock.yaml`. CI previously failed before dependency install because setup-node's pnpm cache requires a lockfile. The M0 branch removes that cache dependency as a temporary bootstrap fix. Generate and commit a real pnpm lockfile before treating CI as reproducible.
12. **Business and staff authorization.** Review whether every staff role may edit catalog and business payout details. Restrict sensitive business profile and payout changes to owners. Staff must never self-enroll or grant themselves a role.
13. **Atomic payment confirmation is not implemented.** No confirmation function exists yet. Do not expose payment writes to authenticated clients. Later function must row-lock, verify provider amount/reference, be idempotent, and commit payment, obligation, stock and event changes atomically.

## Suggested corrected v2 data model

- `businesses`: profile identity and fulfilment instructions, with unique slug.
- `staff`: business membership and owner/staff role.
- `people`: business-scoped E.164 phone, optional name.
- `catalog`: business-scoped product, positive integer UGX price, photo key, active flag, optional tracked stock.
- `obligations`: buyer/order identity, hashed public token, short order_ref, immutable line_items snapshot, total_ugx, payment obligation status, expiry and needs_attention fields.
- `payments`: MTN provider reference, amount, pending/confirmed/failed/expired status, redacted provider payload and confirmation timestamp.
- `events`: append-only business-scoped audit events with entity type/id, actor and metadata without personal data.
- Separate fulfilment state from payment state. Use constraints or a trusted transition function to enforce valid order transitions.

## CI bootstrap change on this branch

The two GitHub workflows no longer ask setup-node to cache pnpm before a lockfile exists. They still run `pnpm install --no-frozen-lockfile`. This is a temporary way to let the initial checks reach install; it is not a substitute for committing `pnpm-lock.yaml`.

## Verification status

- **VERIFIED:** File contents above were inspected in GitHub.
- **IMPLEMENTED BUT UNTESTED:** CI bootstrap change is committed to this branch.
- **BLOCKED:** No local runtime, typecheck, lint, unit test, production build, pgTAP run or Supabase migration has been executed in this audit.
- **NOT IMPLEMENTED:** Corrected v2 migration, fulfilment state model, hashed public tokens, complete RLS mutation tests, and atomic payment confirmation.
