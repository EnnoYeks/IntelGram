# Milestone 0: account and readiness checklist

This document records setup instructions and the current verified state for IntelGram. Never paste passwords, API keys, service-role keys, or R2 secrets into GitHub issues, commits, or ChatGPT.

## 1. GitHub

- [x] Private repository exists: https://github.com/EnnoYeks/IntelGram
- [x] Default branch: `main`
- [ ] Confirm branch protection / pull-request checks before production work.

No environment variables are required for GitHub itself. CI should use the repository's built-in `GITHUB_TOKEN` with minimum permissions.

## 2. Supabase

**Verified project**
- Name: IntelGram
- Project ref: `wyiwsytskmncwufqsgge`
- Region: `eu-west-1`
- Status: `ACTIVE_HEALTHY`
- Project URL: `https://wyiwsytskmncwufqsgge.supabase.co`

**Founder setup**
1. Open the IntelGram project in the Supabase dashboard.
2. Open Project Settings → API Keys.
3. Copy the Project URL and the publishable key into the local `.env.local`.
4. Keep the service-role key server-side only. Put it only in local `.env.local` for trusted server scripts and later in Vercel's encrypted environment variables.
5. Create the founder's owner account under Authentication → Users.
6. Do not apply the current M1 migration until it has been reconciled with Playbook v2 and reviewed.

**Current database verification**
- [x] Project is active and reachable.
- [x] PostgreSQL 17.12.
- [x] Public schema currently has zero application tables.
- [ ] No IntelGram migrations applied yet.
- [ ] pgTAP is available but not installed.
- [ ] Apply reviewed migrations and run pgTAP tests in M1.

**Environment variables**
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server only)
- `DEMO_OWNER_EMAIL` (seed script only)

## 3. Cloudflare R2

**Founder setup**
1. Open Cloudflare Dashboard → R2 Object Storage.
2. Create a dedicated bucket named `intelgram-product-media` (or confirm the chosen name before creation).
3. Create an R2 API token scoped only to this bucket, with the minimum object read/write permissions required.
4. Save the access key ID and secret access key in a password manager.
5. Configure a public custom domain for product images, or explicitly decide on another safe delivery method. Do not assume an `r2.dev` URL is the final production setup.
6. Do not reuse the HSHS Gallery media bucket for IntelGram without an explicit isolation decision.

**Environment variables**
- `R2_ACCOUNT_ID`
- `R2_ACCESS_KEY_ID`
- `R2_SECRET_ACCESS_KEY` (server only)
- `R2_BUCKET_NAME`
- `R2_ENDPOINT`
- `R2_PUBLIC_BASE_URL`

**Status:** Cloudflare account connection is present, but an IntelGram-specific R2 bucket has not been verified.

## 4. Vercel

**Founder setup**
1. Open Vercel → Add New → Project.
2. Import `EnnoYeks/IntelGram` from GitHub.
3. Set the project root to the repository root.
4. Keep production deployments tied to `main`; use preview deployments for feature branches.
5. Add environment variables separately for Preview and Production.
6. Do not deploy a public production release until security and payment checks are verified.

**Environment variables**
- Public: `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- Server only: `SUPABASE_SERVICE_ROLE_KEY`, `PUBLIC_TOKEN_HASH_SECRET`, `CRON_SECRET`, all R2 credentials, and all MTN credentials.

**Status:** Vercel account connection is present, but no Git-linked IntelGram project is currently listed in the connected team.

## 5. MTN MoMo Collections

**Founder setup**
1. Register/sign in to the MTN MoMo developer portal.
2. Create an application for Uganda and subscribe to Collections / RequestToPay in the sandbox.
3. Record the sandbox subscription key, API user and API key in a password manager.
4. Confirm the exact sandbox target-environment value and callback requirements from the current MTN documentation.
5. Run a tiny sandbox-only token + RequestToPay + status lookup test before M4.
6. Separately contact MTN Uganda Business / merchant support to confirm the current live Collections onboarding, business registration/KYC documents, merchant account requirements, fees, settlement and approval timeline.
7. Do not accept live customer payments until MTN has approved production access and IntelGram's security checks are verified.

**Environment variables**
- `MTN_ENV`
- `MTN_BASE_URL`
- `MTN_SUBSCRIPTION_KEY`
- `MTN_API_USER`
- `MTN_API_KEY`
- `MTN_TARGET_ENVIRONMENT`
- `MTN_CALLBACK_URL`
- `MTN_CALLBACK_SECRET`

**Status:** Sandbox credentials and live-access requirements are not yet verified.

## 6. Domain

1. Choose and register the IntelGram domain.
2. Add it to the Vercel project.
3. Configure the DNS records Vercel provides.
4. Verify HTTPS and the production domain before launch.

**Status:** Domain not confirmed. This does not block the repository audit or local development.

## 7. Founder decisions

- **Pricing model:** BLOCKED. Compare monthly subscription, per-confirmed-order fee, and a hybrid. Include MTN fees and support/hosting costs. Record the chosen model in `docs/decisions.md`.
- **Pilot shop:** BLOCKED. Identify one friendly shop owner willing to test with sandbox payments and provide feedback.
- **MTN live access:** BLOCKED. Ask MTN Uganda for current requirements and timeline.

## 8. Current M0 exit criteria

- [x] Private GitHub repository exists.
- [x] Dedicated Supabase project exists and is active.
- [ ] Cloudflare R2 bucket created and verified.
- [ ] Vercel project linked to GitHub.
- [ ] MTN sandbox credentials tested with a tiny script.
- [ ] MTN Uganda live-access requirements and status documented.
- [ ] Pricing model decided.
- [ ] Pilot shop identified.
- [ ] Existing schema and CI issues recorded for M1.

M0 is not complete until the remaining blockers are resolved or explicitly accepted as non-blocking for the next phase. Do not apply migrations or start M1 database work before the schema review is complete.
