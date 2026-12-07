-- A note on a product for whoever runs the shop: what still needs their
-- check before it goes on sale (e.g. a placeholder sample or price set up
-- for them). Shown in the admin only; cleared with "Mark as checked".
alter table public.products add column if not exists setup_note text;
