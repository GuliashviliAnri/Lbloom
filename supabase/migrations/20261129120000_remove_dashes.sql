-- Remove the long dash (U+2014) and en dash (U+2013) from site content (owner's rule).
-- Same rules as lib/no-dashes.ts:
--   1. ranges between numbers get a normal hyphen:  "70–80 სმ" -> "70-80 სმ", "10:00–19:00" -> "10:00-19:00"
--   2. a dash that starts a line or paragraph (interview turns) is dropped
--   3. a dash right after a quotation becomes a space: ",“ — ამბობს" -> ",“ ამბობს"
--   4. any other dash: ": " in names/titles, ", " in running text
-- Only text changes; no rows or columns are deleted.

create or replace function pg_temp.no_dashes(t text, is_title boolean default false)
returns text language sql immutable as $$
  select case when t is null or t !~ '[–—]' then t else
    regexp_replace(
      regexp_replace(
        regexp_replace(
          regexp_replace(t, '(\d)\s*[–—]\s*(\d)', '\1-\2', 'g'),
          '(^|\n|>)[ \t]*[–—][ \t]*', '\1', 'g'),
        '([,.!?]["“”])\s*[–—]\s*', '\1 ', 'g'),
      '\s*[–—]\s*', case when is_title then ': ' else ', ' end, 'g')
  end
$$;

update public.products set
  name = pg_temp.no_dashes(name, true),
  description = pg_temp.no_dashes(description),
  height = pg_temp.no_dashes(height),
  watering_note = pg_temp.no_dashes(watering_note),
  soil = pg_temp.no_dashes(soil),
  planting_tip = pg_temp.no_dashes(planting_tip),
  variants = pg_temp.no_dashes(variants::text)::jsonb
where concat_ws(' ', name, description, height, watering_note, soil, planting_tip, variants::text) ~ '[–—]';

update public.furniture set
  name = pg_temp.no_dashes(name, true),
  description = pg_temp.no_dashes(description),
  dimensions_or_set_details = pg_temp.no_dashes(dimensions_or_set_details),
  material = pg_temp.no_dashes(material),
  care_note = pg_temp.no_dashes(care_note)
where concat_ws(' ', name, description, dimensions_or_set_details, material, care_note) ~ '[–—]';

update public.garden_stories set
  title = pg_temp.no_dashes(title, true),
  excerpt = pg_temp.no_dashes(excerpt),
  body = pg_temp.no_dashes(body)
where concat_ws(' ', title, excerpt, body) ~ '[–—]';

update public.services set
  title = pg_temp.no_dashes(title, true),
  description = pg_temp.no_dashes(description),
  price_label = pg_temp.no_dashes(price_label),
  includes = (select array_agg(pg_temp.no_dashes(item)) from unnest(includes) as item)
where concat_ws(' ', title, description, price_label, array_to_string(includes, ' ')) ~ '[–—]';

update public.categories set name = pg_temp.no_dashes(name, true) where name ~ '[–—]';

update public.site_settings set
  address = pg_temp.no_dashes(address),
  working_hours = pg_temp.no_dashes(working_hours)
where concat_ws(' ', address, working_hours) ~ '[–—]';
