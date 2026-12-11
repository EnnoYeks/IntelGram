# Local development runbook

1. Install Node.js 22 and pnpm 10.
2. Clone the private repository.
3. Run `pnpm install`.
4. Copy `.env.example` to `.env.local`.
5. Set the Supabase URL and publishable key for a dedicated IntelGram project.
6. Start the app with `pnpm dev`.
7. Create an owner in Supabase Auth, then set the server-only service-role key and `DEMO_OWNER_EMAIL`.
8. Apply migrations and run `pnpm seed:demo`.

## Database checks

- Start local Supabase with `pnpm exec supabase start`.
- Apply migrations with `pnpm exec supabase db reset`.
- Run database tests with `pnpm test:db`.

Do not use the HSHS Gallery Supabase project for IntelGram. Never commit secrets or place them in browser environment variables. The demo payout MSISDN is fake and cannot receive payments.