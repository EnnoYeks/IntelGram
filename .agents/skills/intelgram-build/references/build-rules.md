# IntelGram build rules

Read this before schema, auth, map, payments, or a new screen.

## Product

One town in the Eastern Region of Uganda. Three sellers on one feed:

| Seller | What they get | Payment |
|---|---|---|
| Community trader | Photo, UGX price, public area, opt-in live pin | Cash or MoMo at the meetup. Not forced. |
| Boutique | Fixed catalog, fixed prices, permanent pin, top of feed | Verified MTN MoMo only |
| Registered shop | Same tools as the boutique, after you approve them | Verified MTN MoMo only |

Two Paid states, never one button:

- Sales Paid: the business is allowed on the platform. Tracked outside the app. First shops may open free.
- Shop Paid: the buyer paid the boutique or a shop. Only a verified MTN callback.

Public listing shows photo, price, and area. Meeting point stays in the thread.

## Current code (main `59bc86b`)

| Path | State |
|---|---|
| `app/page.tsx` | Static landing. No feed. |
| `app/login/page.tsx` | Owner email and password. No sign-up. No phone OTP. |
| `app/publish/page.tsx` | Title, price, area. No photo. Logged-out submit can stick on "Publishing…". |
| `app/dashboard/page.tsx` | Shop name and role only. |
| `app/api` | Does not exist. |
| Map, R2 client, SMS | Not installed. |

## Schema already applied

Do not re-run these. Supabase history timestamps may differ from the filenames.

- `20261212000100_m1_shared_ledger_and_rls.sql` — `businesses`, `staff`, `people`, `catalog`, `obligations`, `payments`, `events`.
- `20261215000100_trade_listings_threads_presence.sql` — `listings`, `threads`, `messages`, `presence`, `applications`.

Live database only, missing from the repo until committed:

```sql
revoke insert on public.applications from authenticated;
grant insert (applicant_id, business_name, phone, what_they_sell, payout_msisdn)
  on public.applications to authenticated;
```

Save that as `supabase/migrations/20261215000200_applications_insert_columns_only.sql`.

## Gaps still open

- `listings.photo_key` is nullable. Reject empty photos in the app. Add `NOT NULL` only when no empty rows exist.
- Buyers cannot update `listings`. "I'll take it" must be `security definer`, seller excluded, `available` to `reserved` only.
- `presence.expires_at` has no maximum. Cap at 12 hours: `least(requested, now() + interval '12 hours')`. "Close" sets `closed_at`. Map reads `closed_at is null and expires_at > now()`.
- Authenticated users can read open presence. `anon` cannot read the feed. Anonymous read of available listings with a photo is a later decision. Never expose messages, payments, or applications to `anon`.
- Supabase Auth does not send Africa's Talking login codes. Do not claim it does.

## Outside the repo

Sheets, Canva, Calendar, and the sales pipeline stay outside. Skip them until ten traders have been posted. Register with Uganda's Personal Data Protection Office before collecting live location from people other than the founder standing at the phone.

Env names already in `.env.example`: `R2_*`, `MTN_*`, `NEXT_PUBLIC_MAP_STYLE_URL`, `AFRICAS_TALKING_API_KEY`, `AFRICAS_TALKING_USERNAME`. Never put secrets in `NEXT_PUBLIC_*` except the map style URL and the Supabase publishable key.
