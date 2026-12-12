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
5. Have the authorized adult/business owner create the appropriate owner account in Supabase Auth.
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

**Setup checklist for the account owner**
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

**Setup checklist for the account owner**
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

**Important account-holder requirement:** MTN's developer terms require the person accepting the terms to be legally able to enter a binding contract. An adult legal representative or registered business owner must handle any contractual application, KYC submission, merchant account and live-payment approval. Do not misstate age or business authority. The founder can continue the software and sandbox design with appropriate adult oversight.

**What MTN's published guidance confirms**
- MTN Uganda describes Open API access and sandbox experimentation; Collections supports receiving payments for goods and services. The developer portal itself is free, but transaction fees apply to commercialized services. [MTN Uganda Open API](https://www.mtn.co.ug/helppersonal/mtn-open-api/) and [MTN Uganda payment-system rules](https://www.mtn.co.ug/mtn-mobile-money-payment-system-rules/)
- MTN's published onboarding guidance says the go-live application requires KYC documents proving business ownership and existence; requirements vary by country, and MTN may request clarifications and contracts. [MTN MoMo developer onboarding guidance](https://momodevelopercommunity.mtn.com/getting-started-in-the-community-2/open-a-business-account-with-momo-232)
- MTN Uganda's payment-system rules say payment processors, integrators and aggregators must submit KYC documents for contracting. [MTN Uganda payment-system rules](https://www.mtn.co.ug/mtn-mobile-money-payment-system-rules/)
- MTN Uganda advertises an approximate 10-day go-live integration period after development and testing, but this is not a guaranteed approval SLA. [MTN Uganda Open API](https://www.mtn.co.ug/helppersonal/mtn-open-api/)

**Questions the adult account holder must confirm directly with MTN**
1. Whether IntelGram's intended business structure is eligible for direct Collections integration, or whether each shop must use its own merchant arrangement.
2. Exact business registration, owner/director identification, settlement-bank and signed-contract requirements.
3. Current transaction fees, settlement timing, transaction limits, refunds and dispute handling.
4. Whether the intended RequestToPay product and merchant model are approved for the pilot shop.
5. The actual go-live approval timeline and production credential process.

**Technical preparation**
1. The adult account holder may arrange sandbox access under the applicable MTN terms.
2. Subscribe to Collections in the sandbox and use the documented sandbox provisioning flow.
3. Test token creation, RequestToPay, callback delivery and status lookup with test data only.
4. Keep all credentials in a password manager and server-side environment variables.
5. Do not test with real customer money. Live payments require the relevant adult/business approvals and completed security verification.

**Environment variables**
- `MTN_ENV`
- `MTN_BASE_URL`
- `MTN_SUBSCRIPTION_KEY`
- `MTN_API_USER`
- `MTN_API_KEY`
- `MTN_TARGET_ENVIRONMENT`
- `MTN_CALLBACK_URL`
- `MTN_CALLBACK_SECRET`

**Status:** Sandbox credentials and live-access approval are not verified. Published fee amounts and exact Uganda-specific KYC documents must be confirmed with MTN; do not assume a universal fee or approval period.

## 6. Domain

1. Choose and register the IntelGram domain with the authorized account holder.
2. Add it to the Vercel project.
3. Configure the DNS records Vercel provides.
4. Verify HTTPS and the production domain before launch.

**Status:** Domain not confirmed. This does not block the repository audit or local development.

## 7. Founder decisions

- **Pricing model:** BLOCKED. Compare monthly subscription, per-confirmed-order fee, and a hybrid. Include MTN fees and support/hosting costs. Record the chosen model in `docs/decisions.md`.
- **Fee treatment:** BLOCKED. Confirm whether the shop or buyer bears MTN transaction fees and how any fee is disclosed.
- **Pilot shop:** BLOCKED. Identify one friendly shop owner willing to test with sandbox payments and provide feedback.
- **MTN live access:** BLOCKED. Adult business owner must obtain current Uganda-specific KYC, merchant, fee and approval details directly from MTN.

## 8. Current M0 exit criteria

- [x] Private GitHub repository exists.
- [x] Dedicated Supabase project exists and is active.
- [ ] Cloudflare R2 bucket created and verified.
- [ ] Vercel project linked to GitHub.
- [ ] MTN sandbox access arranged under applicable terms and tested with a tiny script.
- [ ] MTN Uganda live-access requirements and status documented by the adult/business account holder.
- [ ] Pricing model decided.
- [ ] Pilot shop identified.
- [ ] Existing schema and CI issues recorded for M1.

M0 is not complete until the remaining blockers are resolved or explicitly accepted as non-blocking for the next phase. Do not apply migrations or start M1 database work before the schema review is complete.
