-- IntelGram M1: shared ledger and tenant isolation.
-- Public buyers never receive direct table grants; public access is server-route only.

create table public.businesses (
 id uuid primary key default gen_random_uuid(),
 slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
 name text not null check (length(trim(name)) between 1 and 120),
 payout_msisdn text not null check (payout_msisdn ~ '^[0-9]{8,15}$'),
 fulfilment_rule text not null,
 currency text not null default 'UGX' check (currency = 'UGX'),
 created_at timestamptz not null default now()
);

create table public.staff (
 user_id uuid not null references auth.users(id) on delete cascade,
 business_id uuid not null references public.businesses(id) on delete cascade,
 role text not null check (role in ('owner','cashier')),
 created_at timestamptz not null default now(),
 primary key (user_id,business_id)
);

create table public.people (
 id uuid primary key default gen_random_uuid(),
 business_id uuid not null references public.businesses(id) on delete cascade,
 phone text not null check (phone ~ '^\\+[1-9][0-9]{7,14}$'),
 name text,
 created_at timestamptz not null default now(),
 unique (business_id,phone),
 unique (id,business_id)
);

create table public.catalog (
 id uuid primary key default gen_random_uuid(),
 business_id uuid not null references public.businesses(id) on delete cascade,
 name text not null check (length(trim(name)) between 1 and 160),
 price_ugx integer not null check (price_ugx > 0),
 photo_key text,
 track_stock boolean not null default false,
 stock integer,
 active boolean not null default true,
 created_at timestamptz not null default now(),
 check (not track_stock or (stock is not null and stock >= 0)),
 unique (id,business_id)
);

create table public.obligations (
 id uuid primary key default gen_random_uuid(),
 business_id uuid not null references public.businesses(id) on delete restrict,
 person_id uuid not null,
 kind text not null default 'sale',
 lines jsonb not null check (jsonb_typeof(lines) = 'array' and jsonb_array_length(lines) > 0),
 amount_ugx integer not null check (amount_ugx > 0),
 status text not null default 'open' check (status in ('open','paid','cancelled','fulfilled')),
 public_token text not null unique check (length(public_token) >= 32),
 created_at timestamptz not null default now(),
 foreign key (person_id,business_id) references public.people(id,business_id),
 unique (id,business_id)
);

create table public.payments (
 id uuid primary key default gen_random_uuid(),
 business_id uuid not null references public.businesses(id) on delete restrict,
 obligation_id uuid not null,
 provider text not null check (provider in ('mtn','airtel')),
 amount_ugx integer not null check (amount_ugx > 0),
 provider_ref text not null unique,
 status text not null default 'pending' check (status in ('pending','confirmed','failed')),
 failure_reason text,
 created_at timestamptz not null default now(),
 confirmed_at timestamptz,
 foreign key (obligation_id,business_id) references public.obligations(id,business_id),
 check (status <> 'confirmed' or confirmed_at is not null)
);

create table public.events (
 id uuid primary key default gen_random_uuid(),
 business_id uuid not null references public.businesses(id) on delete restrict,
 type text not null check (type in ('stock_change','webhook_received','receipt_opened','payment_requested','order_created','needs_owner_attention','fulfilment_updated')),
 payload jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now()
);

create index staff_business_id_idx on public.staff(business_id);
create index people_business_id_idx on public.people(business_id);
create index catalog_business_active_idx on public.catalog(business_id,active);
create index obligations_business_created_idx on public.obligations(business_id,created_at desc);
create index obligations_person_id_idx on public.obligations(person_id);
create index payments_business_created_idx on public.payments(business_id,created_at desc);
create index payments_obligation_id_idx on public.payments(obligation_id);
create index events_business_created_idx on public.events(business_id,created_at desc);

alter table public.businesses enable row level security;
alter table public.staff enable row level security;
alter table public.people enable row level security;
alter table public.catalog enable row level security;
alter table public.obligations enable row level security;
alter table public.payments enable row level security;
alter table public.events enable row level security;

revoke all on public.businesses,public.staff,public.people,public.catalog,public.obligations,public.payments,public.events from anon,authenticated;
grant select,update on public.businesses to authenticated;
grant select on public.staff to authenticated;
grant select,insert,update,delete on public.people,public.catalog,public.obligations to authenticated;
grant select on public.payments,public.events to authenticated;

create policy staff_read_self on public.staff for select to authenticated using (user_id = (select auth.uid()));

create policy businesses_read_member on public.businesses for select to authenticated using (
 exists(select 1 from public.staff s where s.user_id=(select auth.uid()) and s.business_id=businesses.id)
);
create policy businesses_update_member on public.businesses for update to authenticated
 using (exists(select 1 from public.staff s where s.user_id=(select auth.uid()) and s.business_id=businesses.id))
 with check (exists(select 1 from public.staff s where s.user_id=(select auth.uid()) and s.business_id=businesses.id));

create policy people_select_member on public.people for select to authenticated using (exists(select 1 from public.staff s where s.user_id=(select auth.uid()) and s.business_id=people.business_id));
create policy people_insert_member on public.people for insert to authenticated with check (exists(select 1 from public.staff s where s.user_id=(select auth.uid()) and s.business_id=people.business_id));
create policy people_update_member on public.people for update to authenticated using (exists(select 1 from public.staff s where s.user_id=(select auth.uid()) and s.business_id=people.business_id)) with check (exists(select 1 from public.staff s where s.user_id=(select auth.uid()) and s.business_id=people.business_id));
create policy people_delete_member on public.people for delete to authenticated using (exists(select 1 from public.staff s where s.user_id=(select auth.uid()) and s.business_id=people.business_id));

create policy catalog_select_member on public.catalog for select to authenticated using (exists(select 1 from public.staff s where s.user_id=(select auth.uid()) and s.business_id=catalog.business_id));
create policy catalog_insert_member on public.catalog for insert to authenticated with check (exists(select 1 from public.staff s where s.user_id=(select auth.uid()) and s.business_id=catalog.business_id));
create policy catalog_update_member on public.catalog for update to authenticated using (exists(select 1 from public.staff s where s.user_id=(select auth.uid()) and s.business_id=catalog.business_id)) with check (exists(select 1 from public.staff s where s.user_id=(select auth.uid()) and s.business_id=catalog.business_id));
create policy catalog_delete_member on public.catalog for delete to authenticated using (exists(select 1 from public.staff s where s.user_id=(select auth.uid()) and s.business_id=catalog.business_id));

create policy obligations_select_member on public.obligations for select to authenticated using (exists(select 1 from public.staff s where s.user_id=(select auth.uid()) and s.business_id=obligations.business_id));
create policy obligations_insert_member on public.obligations for insert to authenticated with check (exists(select 1 from public.staff s where s.user_id=(select auth.uid()) and s.business_id=obligations.business_id));
create policy obligations_update_member on public.obligations for update to authenticated using (exists(select 1 from public.staff s where s.user_id=(select auth.uid()) and s.business_id=obligations.business_id)) with check (exists(select 1 from public.staff s where s.user_id=(select auth.uid()) and s.business_id=obligations.business_id));
create policy obligations_delete_member on public.obligations for delete to authenticated using (exists(select 1 from public.staff s where s.user_id=(select auth.uid()) and s.business_id=obligations.business_id));

create policy payments_select_member on public.payments for select to authenticated using (exists(select 1 from public.staff s where s.user_id=(select auth.uid()) and s.business_id=payments.business_id));
create policy events_select_member on public.events for select to authenticated using (exists(select 1 from public.staff s where s.user_id=(select auth.uid()) and s.business_id=events.business_id));

-- No client write policies for payments/events. Server routes own verified payment transitions and audit writes.