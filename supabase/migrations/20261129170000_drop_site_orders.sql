-- Owner approved (2026-11-29): orders come only through WhatsApp, so the old site-order storage is
-- removed for good. Contents at removal time: lbloom_orders 0 rows; lbloom_site_orders 1 test order
-- (No. 1004, source "site_test"); the two gateway tables 1 technical row each. No other object
-- (foreign key, view or trigger) depends on them; only the functions below used them.
drop function if exists public.lbloom_submit_order(text, text, text, jsonb);
drop function if exists public.lbloom_submit_site_order(text, text, text, jsonb);
drop function if exists private.lbloom_submit_order(text, text, text, jsonb);
drop function if exists private.lbloom_submit_site_order(text, text, text, jsonb);

drop table if exists public.lbloom_orders;
drop table if exists public.lbloom_site_orders;
drop table if exists private.lbloom_orders_gateway;
drop table if exists private.lbloom_production_orders_gateway;
