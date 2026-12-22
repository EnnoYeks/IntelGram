-- Restrict applicant inserts to applicant-controlled fields.
-- Applicants must not choose or modify applications.status.
revoke insert on public.applications from authenticated;

grant insert (
  applicant_id,
  business_name,
  phone,
  what_they_sell,
  payout_msisdn
) on public.applications to authenticated;
