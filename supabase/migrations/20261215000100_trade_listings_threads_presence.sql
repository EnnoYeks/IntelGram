-- Trade slice: community listings, threads, live presence, shop applications.
-- Sits beside the M1 ledger. Does not replace businesses, catalog, obligations, or payments.
-- Meeting-point messages are readable only by the two participants.
-- Live pins are session rows, not a location history.

create table public.listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (length(trim(title)) between 1 and 120),
  price_ugx integer not null check (price_ugx > 0),
  area text not null check (length(trim(area)) between 1 and 80),
  photo_key text,
  status text not null default 'available' check (status in ('available','reserved','closed')),
  created_at timestamptz not null default now()
);

create table public.threads (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  buyer_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (listing_id, buyer_id)
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.threads(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  body text,
  meeting_label text,
  meeting_lat double precision,
  meeting_lng double precision,
  created_at timestamptz not null default now(),
  check (body is not null or meeting_label is not null)
);

create table public.presence (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references auth.users(id) on delete cascade,
  label text not null check (length(trim(label)) between 1 and 80),
  lat double precision not null,
  lng double precision not null,
  started_at timestamptz not null default now(),
  expires_at timestamptz not null,
  closed_at timestamptz,
  check (expires_at > started_at)
);

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  applicant_id uuid not null references auth.users(id) on delete cascade,
  business_name text not null check (length(trim(business_name)) between 1 and 120),
  phone text not null check (phone ~ '^\+[1-9][0-9]{7,14}$'),
  what_they_sell text not null check (length(trim(what_they_sell)) between 1 and 200),
  payout_msisdn text not null check (payout_msisdn ~ '^[0-9]{8,15}$'),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);

create index listings_status_created_idx on public.listings(status, created_at desc);
create index listings_seller_id_idx on public.listings(seller_id);
create index threads_listing_id_idx on public.threads(listing_id);
create index threads_buyer_id_idx on public.threads(buyer_id);
create index messages_thread_created_idx on public.messages(thread_id, created_at);
create index presence_open_idx on public.presence(seller_id) where closed_at is null;
create index applications_status_idx on public.applications(status, created_at desc);

alter table public.listings enable row level security;
alter table public.threads enable row level security;
alter table public.messages enable row level security;
alter table public.presence enable row level security;
alter table public.applications enable row level security;

revoke all on public.listings, public.threads, public.messages, public.presence, public.applications from anon, authenticated;

grant select, insert, update on public.listings to authenticated;
grant select, insert on public.threads to authenticated;
grant select, insert on public.messages to authenticated;
grant select, insert, update on public.presence to authenticated;
grant select, insert on public.applications to authenticated;

create policy listings_read on public.listings
  for select to authenticated
  using (status <> 'closed' or seller_id = (select auth.uid()));

create policy listings_insert_own on public.listings
  for insert to authenticated
  with check (seller_id = (select auth.uid()));

create policy listings_update_own on public.listings
  for update to authenticated
  using (seller_id = (select auth.uid()))
  with check (seller_id = (select auth.uid()));

create policy threads_read_participant on public.threads
  for select to authenticated
  using (
    buyer_id = (select auth.uid())
    or exists (
      select 1 from public.listings l
      where l.id = threads.listing_id and l.seller_id = (select auth.uid())
    )
  );

create policy threads_insert_buyer on public.threads
  for insert to authenticated
  with check (
    buyer_id = (select auth.uid())
    and exists (
      select 1 from public.listings l
      where l.id = listing_id and l.seller_id <> (select auth.uid()) and l.status = 'available'
    )
  );

create policy messages_read_participant on public.messages
  for select to authenticated
  using (
    exists (
      select 1 from public.threads t
      join public.listings l on l.id = t.listing_id
      where t.id = messages.thread_id
        and (t.buyer_id = (select auth.uid()) or l.seller_id = (select auth.uid()))
    )
  );

create policy messages_insert_participant on public.messages
  for insert to authenticated
  with check (
    sender_id = (select auth.uid())
    and exists (
      select 1 from public.threads t
      join public.listings l on l.id = t.listing_id
      where t.id = thread_id
        and (t.buyer_id = (select auth.uid()) or l.seller_id = (select auth.uid()))
    )
  );

create policy presence_read_open on public.presence
  for select to authenticated
  using (closed_at is null and expires_at > now());

create policy presence_insert_own on public.presence
  for insert to authenticated
  with check (seller_id = (select auth.uid()));

create policy presence_update_own on public.presence
  for update to authenticated
  using (seller_id = (select auth.uid()))
  with check (seller_id = (select auth.uid()));

create policy applications_read_own on public.applications
  for select to authenticated
  using (applicant_id = (select auth.uid()));

create policy applications_insert_own on public.applications
  for insert to authenticated
  with check (applicant_id = (select auth.uid()));
