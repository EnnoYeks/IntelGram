---
name: intelgram-supabase
description: "Write IntelGram Supabase auth, RLS, and migrations the way the official Supabase skill requires. Use for SQL, login, cookies, or grants in EnnoYeks/IntelGram. Not for other databases."
type: workflow
lifecycle: active
---

# IntelGram Supabase

Taken from Supabase's own agent skill. Scoped to this app. `intelgram-build` still decides when a table is allowed.

## Rules

1. New SQL is a new file in `supabase/migrations/`. Never edit a migration that has been applied.
2. Enable RLS on every table in `public`. Revoke from `anon` unless `intelgram-build` explicitly allows that read.
3. Write policies with `(select auth.uid())`, not a bare `auth.uid()` call.
4. An update policy needs both `using` and `with check`, so a user cannot reassign `seller_id` or `status`.
5. Grant insert only on the columns a user may set. `applications.status` is not one of them.
6. A buyer must not update another person's row. "I'll take it" is a `security definer` function that checks the caller is not the seller and the row is `available`.
7. The browser uses the publishable key only. `SUPABASE_SERVICE_ROLE_KEY` stays in server code. Never prefix it with `NEXT_PUBLIC_`.
8. Authorize with `getUser()`, not `getSession()`, and never with `user_metadata`.
9. Sign-up for the first walk is email and password through the existing `@supabase/ssr` clients. Do not claim Africa's Talking can send Supabase login codes.
10. Do not re-run SQL that is already applied on the live project. Commit the file so the repo matches.

## Check

After a policy change, say who can select, insert, and update the table, and who cannot.
