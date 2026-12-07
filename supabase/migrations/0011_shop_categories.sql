-- Shop categories, bundles and free samples (Conor, voice note 4 Dec 2026).
--
-- The shop becomes three categories with one product per episode in each:
-- colouring books, activity books and offline learning experiences. A bundle
-- is its own product with its own price: per episode (that episode's items)
-- or the whole series (episode null). A bundle sells no file of its own; it
-- unlocks the files of the products it includes, and the webhook snapshots
-- which products those were onto the order, so a later catalogue change never
-- changes what a buyer got.
--
-- Additive only and safe to run twice. No policy changes: the new product
-- columns ride "public read active" and "admin all" from 0001, and the new
-- order column rides "admin read" (orders stay unreadable to the public and
-- are written only by the webhook through the service role).

-- ── products ───────────────────────────────────────────────────────────────
alter table public.products
  add column if not exists category     text not null default 'activity',
  add column if not exists episode      int,
  add column if not exists sample_path  text,
  add column if not exists sample_label text;

alter table public.products drop constraint if exists products_category_check;
alter table public.products
  add constraint products_category_check
  check (category in ('colouring', 'activity', 'learning', 'bundle'));

alter table public.products drop constraint if exists products_episode_check;
alter table public.products
  add constraint products_episode_check
  check (episode is null or episode > 0);

create index if not exists products_category_episode_idx on public.products (category, episode);

-- The six existing products are the activity books, episode 1 to 6. The
-- episode comes from the number in the title ("Episode 3: Chicken Vision");
-- failing that, from an episode title the product title contains.
update public.products
set episode = substring(title from '(?i)episode\s*0*([0-9]+)')::int
where episode is null
  and category = 'activity'
  and title ~* 'episode\s*0*[0-9]+';

update public.products p
set episode = e.number
from public.episodes e
where p.episode is null
  and p.category = 'activity'
  and position(lower(e.title) in lower(p.title)) > 0;

-- ── orders ─────────────────────────────────────────────────────────────────
-- For a bundle order, the product ids it unlocks, as they were at purchase.
-- Null for an ordinary order, which unlocks its own product_id only.
alter table public.orders
  add column if not exists includes uuid[];

-- ── storage ────────────────────────────────────────────────────────────────
-- Free samples are PDFs in the PUBLIC bucket (under samples/), opened by
-- anyone with no sign-up. 0008 let public-media hold images only; this adds
-- PDF and nothing else. Writes are still admin only (0002).
update storage.buckets
set allowed_mime_types = array_append(allowed_mime_types, 'application/pdf')
where id = 'public-media'
  and allowed_mime_types is not null
  and not ('application/pdf' = any (allowed_mime_types));
