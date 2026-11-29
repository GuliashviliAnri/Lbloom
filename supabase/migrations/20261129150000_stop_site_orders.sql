-- Orders now arrive only through WhatsApp; the website no longer stores them.
-- The site wrote orders through these SECURITY DEFINER functions (there is no INSERT policy on the
-- order tables). Visitors (anon) and signed-in users (authenticated) can no longer call them.
-- Nothing is dropped: the tables lbloom_orders and lbloom_site_orders and the old orders stay as they are,
-- and the functions remain for the database owner only.
revoke execute on function public.lbloom_submit_order(text, text, text, jsonb) from public, anon, authenticated;
revoke execute on function public.lbloom_submit_site_order(text, text, text, jsonb) from public, anon, authenticated;
revoke execute on function private.lbloom_submit_order(text, text, text, jsonb) from public, anon, authenticated;
revoke execute on function private.lbloom_submit_site_order(text, text, text, jsonb) from public, anon, authenticated;
