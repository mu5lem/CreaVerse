-- Only signed-in people need this check; an anonymous visitor must not be able to probe class codes.
revoke execute on function public.class_is_open(text) from public, anon;
grant execute on function public.class_is_open(text) to authenticated;
