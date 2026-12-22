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

## M2 — Trader sign-up and publish reliability

**Goal:** let a trader join and publish a valid listing without needing an unbuilt integration.

Tasks:
- Add email/password trader sign-up through the existing Supabase SSR clients.
- Do not make Africa's Talking a login dependency.
- Fix logged-out publish submission so it redirects to login and clears the busy state.
- Validate title, whole-number UGX price and public area.
- Keep publish as one focused job; do not add the map, chat or checkout to this screen.

Acceptance:
- A new trader can create an account and sign in.
- A logged-out publish attempt does not leave the UI stuck.
- Invalid prices and missing required fields are rejected.

## M3 — Required product photo and R2 upload

**Goal:** make the listing genuinely useful and meet the first-market product requirement.

Tasks:
- Require a product photo before publishing.
- Compress images in the browser to JPEG or WebP.
- Upload through a secure Cloudflare R2 flow.
- Validate file type, size and ownership.
- Reject listing creation when photo_key is empty.
- Do not make photo upload dependent on a map library.

Acceptance:
- A real photo is stored and rendered.
- A listing cannot publish without a photo.
- A user cannot attach or overwrite another seller's media.

## M4 — Home feed and boutique block

**Goal:** show what is being sold in the first town.

Tasks:
- Build the feed as a server read.
- Show the IntelGram boutique block first.
- Show available community listings with photo, UGX price and area.
- Keep queries bounded and avoid loading full message or presence history.
- Include useful loading, empty and error states.

Acceptance:
- Feed is usable on a 360px-wide phone.
- Listings show the required photo, price and area.
- Feed data is read server-side and does not expose private records.

## M5 — First-town market walk (founder validation gate)

**Goal:** validate the core behaviour before building map, messaging or payment complexity.

Tasks:
- Founder uses publish and feed in the selected town.
- Attempt to onboard and publish with real traders.
- Observe whether traders are willing and able to take product photos.
- Record successful live listings and real usage problems.
- Do not substitute mock data or a merged PR for market evidence.

Acceptance:
- Founder records the market walk outcome.
- If traders refuse photos, pause and reassess the product bet rather than adding features to disguise the problem.
- Continue only when there is evidence the photo-and-price listing behaviour can work.

## M6 — Live selling pins and map

**Goal:** let traders opt into appearing at a public selling spot while they are actively selling.

Tasks:
- Evaluate and select a map/tile provider only when this milestone is reached.
- Add one open presence session per seller.
- Cap each session at 12 hours.
- Require a stall or landmark, never a home address.
- Closing a session sets closed_at.
- Map reads only open, unexpired pins.
- Do not expose buyer pins or location history.
- Keep list/feed discovery available when location permission is denied.

Acceptance:
- Only opt-in, open, unexpired selling spots appear.
- A seller can close their session.
- No home pins, buyer pins or location trails are exposed.
- Map works on low-cost phones and weak data.

## M7 — Private buyer-seller threads

**Goal:** turn a listing or pin into a safe enquiry.

Tasks:
- Build one buyer-plus-listing thread.
- Enforce participant-only reads and writes.
- Keep meeting points inside the private thread.
- Implement "I'll take it" as a security-definer function that excludes the seller and only changes available to reserved.
- Add basic unread and conversation states without exposing private messages publicly.

Acceptance:
- Non-participants cannot read or send messages.
- Meeting-point details are private to the two participants.
- Reservation cannot be forged by direct client updates.

## M8 — SMS notification and registered-shop approval

**Goal:** notify sellers and onboard approved shops.

Tasks:
- Add Africa's Talking SMS only for "a buyer messaged you" after a real send test.
- Do not claim it provides Supabase login codes.
- Keep business approval as an authorised server-side step.
- Approval creates the business and owner staff membership.
- Applicants cannot set their own application status.

Acceptance:
- A real notification send is verified before claiming SMS is live.
- Unapproved applicants cannot create business/staff records themselves.
- Approved businesses receive only their own workspace access.

## M9 — Boutique and registered-shop ledger checkout

**Goal:** enable fixed-price, verified transactions for the IntelGram boutique and approved shops.

Tasks:
- Build the fixed catalogue and permanent boutique pin.
- Build the registered-shop catalogue and owner tools.
- Add single-business cart and server-calculated totals.
- Integrate MTN MoMo Collections in sandbox first.
- Verify payment status directly with MTN.
- Keep payment and fulfilment state separate.
- Make reconciliation idempotent and amount-exact.
- Record the payment, obligation, stock change and event atomically.
- Build buyer tracking and business sales records.

Acceptance:
- Browser redirects and customer claims cannot mark a payment paid.
- Only verified provider status can confirm payment.
- Duplicate callbacks do not duplicate ledger or stock effects.
- Staff cannot insert, update or delete payment rows.
- Receipt text is a business sales record, not a URA fiscal receipt.

## M10 — Hardening and first-town launch

Tasks:
- Accessibility and keyboard review.
- Responsive checks on small phones and tablets.
- Performance and image optimisation.
- Security review of auth, RLS, uploads, presence, messaging and payments.
- End-to-end testing of the actual first-town workflows.
- Configure Vercel and production environment securely.
- Complete applicable privacy and PDPO requirements before live operation.
- Pilot with a small number of traders and registered businesses.
- Measure live pins, messages from pins and confirmed MoMo orders.
- Fix observed problems before expanding the town or product scope.

Acceptance:
- Critical security and payment tests pass.
- Deployment is verified.
- First-town usage evidence is recorded.
- Known limitations and support procedures are documented.

## 11. Wider IntelGram company vision (later, not in this first-town repository scope)

The founder's broader vision includes connected business systems for Sales, Marketing, Finance, IT, Meetings and Delivery, plus industry solutions for hotels, restaurants, bakeries, pharmacies, boutiques and other businesses.

Those ideas remain part of IntelGram's company direction. However, the current repository's governing product instructions explicitly keep sales/marketing/finance operating tools outside this app until the first-town trade product is validated, and prohibit expanding to a second region or adding unrelated modules prematurely.

After the first-town product has real weekly use, decide whether each business system belongs in:
- a separately scoped IntelGram product/repository,
- a future module sharing IntelGram Core services, or
- an integration with an existing external tool.

Do not implement these broader systems inside the current trade app just because they appear in the long-term company vision.

## 12. Technology direction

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

## 13. Current repository observations to verify in M0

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

## 14. Required quality gates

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

## 15. Security and legal boundaries

- Do not commit credentials or paste them into chat.
- Use local `.env.local` and encrypted hosting environment variables.
- Rotate any previously exposed credential if that has not already happened.
- Keep customer location private by default.
- Do not claim stock is current unless the trader has confirmed it recently.
- Do not describe IntelGram sales records as URA fiscal receipts.
- Review Uganda's Data Protection and Privacy Act and applicable PDPO registration requirements before live operation.
- MTN production contracts, KYC and live merchant approvals must be handled by an appropriately authorised adult account holder.

## 16. Working method and reporting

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

## 17. Immediate first work session

The first work session after this plan is committed:
1. Re-read repository instructions and current main documentation.
2. Inspect all current application routes and their dependencies.
3. Inspect both migrations line-by-line and compare them with the agreed product model.
4. Inspect all tests and CI workflows.
5. Re-run available checks or inspect the latest exact workflow run.
6. Produce a concise M0 audit with file paths, concrete defects, verified behaviour and recommended fixes.
7. Start M1 only after the audit identifies a safe, coherent foundation change.

**The first implementation target is not a decorative map mock-up.** It is a secure, real trader listing and location data foundation that the map, search, shop pages and business systems can all use.
