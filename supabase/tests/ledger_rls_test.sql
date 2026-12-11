begin;
select plan(20);
insert into auth.users(id,aud,role,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at) values
('10000000-0000-4000-8000-000000000001','authenticated','authenticated','test-a@example.invalid','',now(),'{}','{}',now(),now()),
('20000000-0000-4000-8000-000000000002','authenticated','authenticated','test-b@example.invalid','',now(),'{}','{}',now(),now()) on conflict(id) do nothing;
insert into public.businesses(id,slug,name,payout_msisdn,fulfilment_rule) values
('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','rls-shop-a','RLS Shop A','256700000001','Collect in shop.'),
('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','rls-shop-b','RLS Shop B','256700000002','Collect in shop.');
insert into public.staff(user_id,business_id,role) values
('10000000-0000-4000-8000-000000000001','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','owner'),
('20000000-0000-4000-8000-000000000002','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','owner');
insert into public.people(id,business_id,phone) values
('aaaaaaaa-0000-4000-8000-000000000001','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','+256700000001'),
('bbbbbbbb-0000-4000-8000-000000000002','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','+256700000002');
insert into public.catalog(id,business_id,name,price_ugx,track_stock,stock) values
('aaaaaaaa-0000-4000-8000-000000000011','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','Rice',5000,true,10),
('bbbbbbbb-0000-4000-8000-000000000012','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','Beans',4000,true,12);
insert into public.obligations(id,business_id,person_id,lines,amount_ugx,public_token) values
('aaaaaaaa-0000-4000-8000-000000000021','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','aaaaaaaa-0000-4000-8000-000000000001','[{"name":"Rice","unit_price_ugx":5000,"quantity":1}]',5000,'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa'),
('bbbbbbbb-0000-4000-8000-000000000022','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','bbbbbbbb-0000-4000-8000-000000000002','[{"name":"Beans","unit_price_ugx":4000,"quantity":1}]',4000,'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb');
insert into public.payments(business_id,obligation_id,provider,amount_ugx,provider_ref) values
('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','aaaaaaaa-0000-4000-8000-000000000021','mtn',5000,'rls-payment-a'),
('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','bbbbbbbb-0000-4000-8000-000000000022','mtn',4000,'rls-payment-b');
insert into public.events(business_id,type) values
('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','order_created'),
('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','order_created');
set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true);
select is((select count(*)::int from public.businesses),1,'business A sees only its business');
select is((select count(*)::int from public.staff),1,'business A user sees only own staff row');
select is((select count(*)::int from public.people),1,'business A sees only its people');
select is((select count(*)::int from public.catalog),1,'business A sees only its catalog');
select is((select count(*)::int from public.obligations),1,'business A sees only its obligations');
select is((select count(*)::int from public.payments),1,'business A sees only its payments');
select is((select count(*)::int from public.events),1,'business A sees only its events');
select is((select count(*)::int from public.businesses where id='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'),0,'business A cannot read business B business row');
select is((select count(*)::int from public.staff where business_id='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'),0,'business A cannot read business B staff row');
select is((select count(*)::int from public.people where business_id='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'),0,'business A cannot read business B people');
select is((select count(*)::int from public.catalog where business_id='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'),0,'business A cannot read business B catalog');
select is((select count(*)::int from public.obligations where business_id='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'),0,'business A cannot read business B obligations');
select is((select count(*)::int from public.payments where business_id='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'),0,'business A cannot read business B payments');
select is((select count(*)::int from public.events where business_id='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'),0,'business A cannot read business B events');
select ok(not has_table_privilege('authenticated','public.payments','UPDATE'),'staff cannot update payment status');
select ok(not has_table_privilege('authenticated','public.payments','INSERT'),'staff cannot insert payment rows');
select ok(not has_table_privilege('authenticated','public.obligations','INSERT'),'staff cannot create obligations directly');
select ok(not has_column_privilege('authenticated','public.obligations','amount_ugx','UPDATE'),'staff cannot alter an obligation amount');
select ok(has_column_privilege('authenticated','public.obligations','status','UPDATE'),'staff can use the limited fulfilment status update');
select ok(not has_table_privilege('anon','public.catalog','SELECT'),'public buyers have no direct catalog table access');
select * from finish();
rollback;