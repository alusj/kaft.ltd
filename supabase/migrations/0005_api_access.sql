-- Explicit Data API privileges for projects with automatic grants disabled.
grant select on public.news_posts,public.projects,public.services,public.properties,public.courses,public.job_openings to anon, authenticated;
grant insert on public.inquiries,public.newsletter_subscribers to anon,authenticated;
grant select,update on public.inquiries,public.newsletter_subscribers to authenticated;
revoke execute on function public.enforce_inquiry_rate_limit(), public.normalize_subscriber() from public,anon,authenticated;
