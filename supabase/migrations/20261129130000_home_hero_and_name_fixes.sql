-- 1. Home page photo slot (admin → საიტის ინფორმაცია → "მთავარი გვერდის ფოტო"). Empty = default photo.
--    Nullable; the existing site_settings RLS policies (public read, admin write) apply.
alter table public.site_settings add column if not exists hero_image_url text;
alter table public.site_settings add constraint site_settings_hero_image_url_check
  check (hero_image_url is null or hero_image_url = '' or (char_length(hero_image_url) <= 500 and hero_image_url ~ '^(https://|/)'));

-- 2. Typo: the product name had been saved back as "ემონიმუსი"; the slug is already "evonimusi-…"
--    and the old slug 301-redirects in next.config.ts.
update public.products set name = 'ევონიმუსი'
 where id = '9154dd06-b3a3-4b5d-a6d9-a2b8fe810138' and name = 'ემონიმუსი';

-- 3. Article titles wrapped in quotation marks lose the outer quotes: „რატომ არ კმარა…“ → რატომ არ კმარა…
update public.garden_stories
   set title = btrim(substr(title, 2, char_length(title) - 2))
 where title ~ '^[„"“”«'']' and title ~ '[„"“”»'']$' and char_length(title) > 2;
