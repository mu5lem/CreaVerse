-- The limit checker is now called only by the ai-mentor Edge Function (service role),
-- so nobody can call it directly through the public API.
revoke execute on function public.consume_ai_quota(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_ai_quota(text, integer, integer) to service_role;
