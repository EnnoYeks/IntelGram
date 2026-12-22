# IntelGram Master Execution Plan

**Repository:** `EnnoYeks/IntelGram`  
**Planning branch:** `roadmap/master-execution-plan`  
**Plan status:** Working execution baseline  
**Prepared:** 22 December 2026

## 1. Product destination

IntelGram is a connected business technology platform with two major sides:

1. **Commerce discovery network:** customers discover nearby traders on a map, browse real product photographs and prices, search by product or category, contact sellers, and transact with eligible businesses.
2. **Business operating systems:** businesses use connected modules for sales, marketing, finance, IT, meetings, delivery and industry-specific operations.

The shared platform should support both sides without duplicating business, staff, catalogue, order, payment or location data.

### Product packaging

**Recommended architecture:** one shared IntelGram Core with independently usable modules and industry-specific bundles. A business should be able to start with one product (for example, a shop page) and add more systems later.

## 2. Product sequencing

The first release should prove the local trader discovery and retail workflow. The full company vision remains the long-term destination, but building every department system before validating the discovery network would spread the first release too thin.

### Initial release focus

- Trader/business profiles and public listings.
- Product photos, fixed UGX prices and availability.
- Public business location and map pins, with trader-controlled visibility.
- Nearby map discovery and searchable list results.
- Product and category search with useful filters.
- Public shop pages.
- Buyer-to-trader enquiries/messages.
- Registered-business catalogue and order workflow.
- Secure MTN MoMo payment flow for eligible registered-shop orders, sandbox first.
- Basic owner dashboard and sales records.

### Explicitly separate workflows

- **Community trader listing:** discovery, product information and private buyer-seller coordination. Do not imply that every community listing has platform-managed checkout or verified stock.
- **Registered business shop:** approved business identity, staff access, managed catalogue, order workflow and supported payment reconciliation.
- **IntelGram-operated shop:** IntelGram's own first-party catalogue and sales operation, kept clearly distinct from independent sellers.

## 3. Execution principles

1. Inspect the current implementation before changing it.
2. Preserve working behaviour and existing repository conventions.
3. Do not apply an unsafe or incomplete database migration.
4. Do not treat a successful build as proof of a working integration.
5. Every milestone must have acceptance criteria and recorded test evidence.
6. Never put secrets in source control, chat, client bundles or documentation.
7. Keep payment truth server-side and verify it with the payment provider.
8. Keep customer location private by default; use customer-initiated nearby search rather than continuous tracking.
9. Build accessible, mobile-first interfaces with loading, empty, error and success states.
10. Keep `main` protected from unreviewed changes; use short-lived feature branches and pull requests.

## 4. Milestones

## M0 — Repository audit and stable baseline

**Goal:** establish exactly what exists, what works, what is incomplete and what should be preserved.

Tasks:
- Review repository instructions, README, architecture, decisions, privacy and runbook.
- Inspect every route, component, library module, migration, test and workflow.
- Review branch history, open pull requests and current CI.
- Run dependency install, typecheck, lint, unit tests and production build where the available environment permits.
- Record route-by-route behaviour and missing integrations.
- Review environment-variable names without requesting or exposing secret values.
- Produce a gap register and a safe implementation sequence.
- Reconcile stale branches and pull requests only after checking their differences against current `main`.

Acceptance:
- A current repository inventory and gap report exists.
- Every check is marked VERIFIED, FAILED or NOT RUN with evidence.
- No unreviewed migration is applied.
- A clean feature branch is based on current `main`.

## M1 — Data model, security and shared Core

**Goal:** establish trustworthy business and commerce foundations.

Tasks:
- Reconcile the existing migrations with the current product model.
- Define businesses, staff, people, catalogue, listings, locations, obligations/orders, payments, conversations/messages and append-only events as needed.
- Keep payment state separate from fulfilment state.
- Define trader types and approval/verification status.
- Define location visibility and public-location precision.
- Add business-scoped RLS and least-privilege policies.
- Store public access tokens as high-entropy values with hashes at rest.
- Add atomic server-side operations for sensitive state changes.
- Add tests proving cross-business read, update and delete isolation.
- Implement and test money and phone utilities.

Acceptance:
- Migration reviewed before application.
- RLS tests cover cross-business access for all business-owned tables.
- Payment state cannot be changed by browser or ordinary staff actions.
- Typecheck, lint, unit tests and database tests pass.

## M2 — Identity, onboarding and business profiles

**Goal:** give each seller and business a reliable identity.

Tasks:
- Build registration and sign-in flows.
- Build trader onboarding and registered-business application.
- Define approval and verification workflow.
- Build business profile editing.
- Add business category, contact methods and public description.
- Add location selection and visibility controls.
- Add staff invitations, membership and roles for registered businesses.
- Add moderation/reporting and account suspension foundations.

Acceptance:
- Users can sign in and access only authorised business workspaces.
- Public profiles expose only approved fields.
- A business can request changes to its public pin/location.
- Staff access is scoped to the correct business.

## M3 — Catalogue, photographs and media

**Goal:** make product listings useful and trustworthy.

Tasks:
- Build product create/edit/archive flows.
- Support product name, description, category, fixed UGX price and availability.
- Build real photo upload, preview, reorder and removal.
- Configure Cloudflare R2 with safe upload permissions and content validation.
- Generate appropriate image sizes/thumbnails.
- Associate each media item with its business and product.
- Add image moderation/reporting and clear ownership rules.
- Record when availability was last confirmed.

Acceptance:
- Real images can be uploaded and displayed.
- Users cannot overwrite another business's media.
- Invalid file types and oversized uploads are rejected.
- Product price and availability display consistently.

## M4 — Discovery network and map

**Goal:** let customers find nearby traders and products.

Tasks:
- Select and document a map provider and tile/licensing approach.
- Implement map view and accessible list view.
- Render business pins with sensible clustering at dense zoom levels.
- Support trader-selected public locations and location precision.
- Build nearby search using customer permission or a manually selected area.
- Build product/business search.
- Add category, price and availability filters.
- Show product-photo previews and business details from pins.
- Add directions using an appropriate maps handoff.
- Handle denied location permission, empty results, poor connectivity and map-provider errors.
- Add abuse controls and moderation for false locations/listings.

Acceptance:
- A customer can discover businesses without granting continuous location access.
- Search results are usable without the map.
- Pins open the correct business and product information.
- Location privacy settings are enforced.
- Map performance remains usable on common mobile devices.

## M5 — Messaging, enquiries and sales workflow

**Goal:** connect discovery to meaningful customer conversations and sales.

Tasks:
- Build buyer-to-trader conversation threads.
- Enforce participant-only access.
- Add enquiry status and unread indicators.
- Support safe coordination without publishing private phone numbers or live location by default.
- Build lead pipeline stages: new lead, reply sent, call booked, proposal sent, paid.
- Add follow-up reminders and activity history.
- Connect business enquiries to the sales module.

Acceptance:
- Only conversation participants can read or send messages.
- A trader can respond to an enquiry and track its status.
- Customer contact details are not exposed publicly by default.

## M6 — Orders, checkout and payment

**Goal:** support reliable transactions for eligible registered businesses.

Tasks:
- Build single-business cart and checkout.
- Show exact total before payment.
- Normalise phone numbers to E.164.
- Create obligations/orders and payment requests server-side.
- Integrate MTN MoMo Collections in sandbox first.
- Verify provider status directly on the server.
- Make reconciliation idempotent and amount-exact.
- Use a single database transaction for payment, obligation, stock and event updates.
- Add pending-payment polling, expiry and operational recovery.
- Build buyer tracking and business sales records.
- Clearly distinguish IntelGram sales records from URA fiscal receipts.

Acceptance:
- Browser redirects and customer claims cannot confirm payment.
- Only verified provider status can mark a payment successful.
- Duplicate callbacks do not duplicate payment or stock effects.
- Unknown references cannot create paid orders.
- Sandbox tests cover success, failure, pending, timeout and duplicate notification cases.

## M7 — Owner dashboard and operations

**Goal:** help registered businesses run daily work.

Tasks:
- Build dashboard overview and daily summary.
- Manage products, stock labels and photos.
- Manage orders and fulfilment states.
- Show payment records as read-only verified data to staff.
- Add staff and role management.
- Add basic reports and exportable business sales records.
- Add notification preferences and audit history.

Acceptance:
- Owners and staff see only permitted business data.
- Order state transitions are enforced.
- Sales summaries reconcile with the underlying ledger.

## M8 — Connected business systems

**Goal:** expand from the first retail workflow into the wider IntelGram platform.

Build modules incrementally:
- **Sales:** leads, enquiries, calls, proposals, follow-ups and conversion.
- **Marketing:** content planning, post editor, campaign tracking, newsletters and lead attribution.
- **Finance:** income, expenses, budgets and summaries; define accounting scope before implementation.
- **IT:** staff accounts, access, devices, support and technical operations.
- **Meetings:** calendar, agendas, signed documents, kickoff checklists, tasks and updates.
- **Delivery:** service/order preparation, assignment, progress, completion and handover.

Shared module requirements:
- Common business identity and permission model.
- Shared activity/event history.
- Clear module boundaries and configurable permissions.
- Useful standalone operation with cross-module links.
- No duplicate customer, order or payment source of truth.

## M9 — Industry solutions

**Goal:** package the shared platform for different business types.

Potential bundles:
- Retail, boutiques and general shops.
- Restaurants and bakeries.
- Hotels and hospitality, including the Eastern Palace use case.
- Pharmacies.
- Agro-input shops.
- Other small and medium businesses.

Each bundle requires discovery with the actual business, documented workflows, accurate business facts and a defined acceptance test. Do not assume every industry needs every module.

## M10 — Hardening, deployment and pilot

Tasks:
- Accessibility review and keyboard/screen-reader checks.
- Responsive testing on small phones, tablets and desktop.
- Performance, image optimisation and caching review.
- Security review of auth, RLS, uploads, messaging, map/location and payments.
- End-to-end testing of core user journeys.
- Configure Vercel and production environment securely.
- Configure domain and DNS after domain decision.
- Complete required privacy and data-protection preparation.
- Complete applicable Uganda PDPO registration before live operation.
- Pilot with approximately 3–5 businesses.
- Measure onboarding completion, listing quality, discovery-to-enquiry conversion, sales, support load and operating costs.
- Refine pricing based on evidence.

Acceptance:
- Critical security and payment tests pass.
- Production deployment is verified.
- Pilot businesses can complete the intended workflows.
- Known limitations and incident/support procedures are documented.

## 5. Technology direction

Current intended stack:
- Next.js App Router, React and strict TypeScript.
- Tailwind CSS and mobile-first responsive UI.
- Supabase PostgreSQL, Auth and RLS.
- Cloudflare R2 for product/business media.
- MTN MoMo Collections RequestToPay, sandbox first.
- Vercel hosting.
- Zod validation.
- Vitest, pgTAP and end-to-end tests.
- ESLint, Prettier and GitHub Actions.

Technical conventions:
- UGX amounts stored as integers.
- Ugandan phone numbers normalised to E.164 (+256).
- UUID database identifiers.
- High-entropy public tokens, hashed at rest.
- UTC storage and Africa/Kampala display.
- No sensitive personal data or tokens in logs.
- Service-role credentials server-side only.
- PWA caching limited to the non-sensitive app shell until a reviewed offline-data design exists.

Map provider, geocoding, search engine, messaging delivery provider and image transformation approach remain implementation decisions to evaluate before selection.

## 6. Current repository observations to verify in M0

The last repository inspection found:
- Next.js application routes for home, login, dashboard and publishing.
- Supabase client/server helpers and middleware.
- Two database migrations: shared ledger/RLS and trade listings/threads/presence.
- A money test, seed script and CI/secret-scan workflows.
- Existing documentation for architecture, decisions, privacy, runbook and agent contract.
- Main-branch automated checks were reported successful in the latest inspected run.
- The repository still needs deeper route, migration, RLS and end-to-end verification.

Known concerns from prior audits:
- The first ledger migration does not yet fully match the intended security and state model.
- Payment and fulfilment states need strict separation.
- Public tokens must be hashed.
- Payment reconciliation needs a safe atomic server-side operation.
- RLS tests need full cross-business read/update/delete coverage.
- The actual map, product media upload and payment integrations are not yet complete.
- An older readiness PR/branch diverged significantly from current main and must not be merged blindly.

These are audit leads, not a substitute for inspecting the current files again.

## 7. Required quality gates

Run where the repository supports them:
```bash
pnpm install --frozen-lockfile
pnpm typecheck
pnpm lint
pnpm test
pnpm test:db
pnpm build
```

Also perform manual verification of:
- Sign-in and sign-out.
- Business onboarding and staff access.
- Product creation and image upload.
- Map and list discovery.
- Search and filters.
- Messaging permissions.
- Order lifecycle.
- Payment reconciliation in sandbox.
- Owner dashboard and sales record.

If a command cannot run because credentials, services or environment setup are missing, report it as BLOCKED or NOT RUN, not passed.

## 8. Security and legal boundaries

- Do not commit credentials or paste them into chat.
- Use local `.env.local` and encrypted hosting environment variables.
- Rotate any previously exposed credential if that has not already happened.
- Keep customer location private by default.
- Do not claim stock is current unless the trader has confirmed it recently.
- Do not describe IntelGram sales records as URA fiscal receipts.
- Review Uganda's Data Protection and Privacy Act and applicable PDPO registration requirements before live operation.
- MTN production contracts, KYC and live merchant approvals must be handled by an appropriately authorised adult account holder.

## 9. Working method and reporting

Work in small, reviewable branches. Each feature branch should:
1. State the user problem and scope.
2. Inspect the existing implementation.
3. Make the smallest coherent change.
4. Add or update tests.
5. Run relevant checks.
6. Document what changed and what remains.
7. Open a pull request with evidence.

Every milestone report must use these labels:
- **VERIFIED** — tested with recorded evidence.
- **IMPLEMENTED BUT UNTESTED** — code exists, but verification is incomplete.
- **BLOCKED** — requires an external account, credential, decision or service.
- **NOT IMPLEMENTED** — not yet built.

Do not merge failing or unreviewed security changes. Do not modify `main` directly for feature work.

## 10. Immediate first work session

The first work session after this plan is committed:
1. Re-read repository instructions and current main documentation.
2. Inspect all current application routes and their dependencies.
3. Inspect both migrations line-by-line and compare them with the agreed product model.
4. Inspect all tests and CI workflows.
5. Re-run available checks or inspect the latest exact workflow run.
6. Produce a concise M0 audit with file paths, concrete defects, verified behaviour and recommended fixes.
7. Start M1 only after the audit identifies a safe, coherent foundation change.

**The first implementation target is not a decorative map mock-up.** It is a secure, real trader listing and location data foundation that the map, search, shop pages and business systems can all use.
