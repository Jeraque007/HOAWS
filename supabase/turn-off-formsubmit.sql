-- Run this once in the Supabase SQL Editor. It is safe to run again.
-- It deletes no enquiries, orders or reviews.
--
-- ---------------------------------------------------------------------------
-- Emails are sent by the website itself (api/_lib/email.js) from the
-- digital@humenera.com mailbox. These lines remove the older FormSubmit
-- notifications so nobody is emailed twice.
-- ---------------------------------------------------------------------------
drop trigger if exists quote_requests_email_admin on public.quote_requests;
drop trigger if exists orders_email_admin_paid on public.orders;
drop trigger if exists reviews_email_admin on public.reviews;
drop function if exists public.email_admin_on_quote_request();
drop function if exists public.email_admin_on_order_paid();
drop function if exists public.email_admin_on_new_review();
drop function if exists public.humenera_items_text(jsonb);
