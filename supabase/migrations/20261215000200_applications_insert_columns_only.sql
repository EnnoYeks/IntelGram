-- Matches the live database grant limiting applicant-supplied columns on public.applications.
-- Applicants cannot set applications.status on insert.
-- Do not re-apply if the live grant already limits insert columns.

revoke insert on public.applications from authenticated;
grant insert (applicant_id, business_name, phone, what_they_sell, payout_msisdn)
  on public.applications to authenticated;
