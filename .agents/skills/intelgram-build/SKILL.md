---
name: intelgram-build
description: "Build IntelGram, the Eastern Uganda trade app. Use for any code, SQL, auth, photos, feed, map, messages, or payments in EnnoYeks/IntelGram. Not for other repos, Canva, sheets, or general business advice."
type: workflow
lifecycle: active
---

# IntelGram Build

Follow this on every change in `EnnoYeks/IntelGram`. Read `references/build-rules.md` before schema, auth, map, payments, or a new screen. For what to ship, follow `.agents/skills/one-town-ship/SKILL.md`. For SQL and login, follow `.agents/skills/intelgram-supabase/SKILL.md`. For a page, follow `.agents/skills/intelgram-screen/SKILL.md`. If they conflict, this skill wins on order.

## Before editing

1. Confirm the repo is `EnnoYeks/IntelGram` on `main` unless the user named a branch.
2. Read the files you will change. Minimum for app work: `app/login/page.tsx`, `app/publish/page.tsx`, `app/page.tsx`, `middleware.ts`, `lib/supabase/client.ts`, `lib/supabase/server.ts`.
3. Do not rewrite `supabase/migrations/20261212000100_m1_shared_ledger_and_rls.sql`.
4. New SQL is a new file under `supabase/migrations/`. Never edit an applied migration.
5. If a live database change already exists, commit the matching SQL and do not run it again.

## Build order

Stop at the first unfinished step. Do not skip ahead.

1. Commit `supabase/migrations/20261215000200_applications_insert_columns_only.sql` if missing. Do not re-apply it if the live grant already limits insert columns.
2. Trader sign-up that works without Africa's Talking. Email and password is allowed for the first market walk.
3. Fix publish so a logged-out submit goes to `/login` and does not leave the button on "Publishing…".
4. Required photo on publish. Compress on the client. Store in R2. Reject the insert if `photo_key` is empty.
5. Home feed: boutique block first, then available listings with photo, price, and area.
6. Stop for the market walk if 2–5 work. Then continue.
7. Live pin with a hard 12-hour cap. "Close" sets `closed_at`. Map shows only open, unexpired pins.
8. Thread with a private meeting point. "I'll take it" is a security-definer function, not a client update.
9. SMS via Africa's Talking: "a buyer messaged you." Not a login provider until a real send works.
10. Shop approval as a server step you run. It creates `businesses` and `staff`.
11. Boutique catalog and MoMo checkout on the existing ledger.

## Hard rules

- UGX integers only. A listing without a price does not publish.
- Do not mark a shop payment paid from the client. Only a verified MTN callback confirms `payments`.
- Staff cannot insert, update, or delete `payments`.
- Meeting points stay in `messages`. They are readable only by the two participants.
- A live pin is one open session per seller: stall or landmark, not a home, not a trail.
- Applicants cannot set `applications.status`.
- Do not grant `anon` access to messages, presence history, payments, obligations, or applications.
- Do not add Airtel, couriers, bargaining, fees, WhatsApp API, Stripe, HubSpot, Slack, or a second app.
- Do not invent the town, the market, or the ten boutique goods. Ask only when a screen cannot ship without them. Sign-up, photo, and the feed do not need them.
- If GitHub write returns 403, write the files and say the push failed. Do not claim a commit that did not land.

## How to build, taken from how Google ships products

These do not change the build order. They stop extra work.

- One job per screen. Publish is photo, price, and area. Do not put the map on that page.
- Simplest version first. Add a control only after the simpler one fails in a real hand.
- Fast on a cheap phone. Compress the photo. Do not add a library the first market walk does not need.
- Use it yourself before strangers do. Step 6 is that test. A screen nobody used is not done.
- Count behavior, not features. Lives, messages, and confirmed MoMo orders. Not downloads.
- If the walk shows traders will not be photographed, stop. Do not build the map to rescue a no.
- Do not think 10x. One town. Not a national site.

## Check before you finish

Run, in the repo:

```bash
pnpm typecheck
pnpm lint
pnpm test
```

Say what you ran and what failed. Do not claim the market walk is done. That is the user's job.
