-- Services page (lb-Services.png): a "რას მოიცავს" checklist and a price line per service,
-- both editable in the admin. Nullable; the existing RLS policies (public read, admin write) apply.
-- CHECK constraints are the server-side validation for whatever client writes them.
alter table public.services
  add column if not exists includes text[],
  add column if not exists price_label text;

-- True when every item is non-empty and at most max_length characters long.
create or replace function private.text_items_ok(items text[], max_length integer)
returns boolean language sql immutable set search_path = '' as $$
  select coalesce(bool_and(item is not null and char_length(item) between 1 and max_length), true)
  from unnest(items) as item
$$;

alter table public.services
  add constraint services_includes_size check (includes is null or (cardinality(includes) <= 8 and private.text_items_ok(includes, 80))),
  add constraint services_price_label_length check (price_label is null or char_length(price_label) <= 60);

update public.services set includes = array['ადგილის მიხედვით შერჩევა','ბიუჯეტის მიხედვით ვარიანტები','რჩევა დარგვასა და მოვლაზე'], price_label = 'უფასოდ ბაზრობაზე'
 where slug = 'consultation' and includes is null;
update public.services set includes = array['გასხვლა და ფორმირება','განოყიერება','ზამთრისთვის მომზადება'], price_label = 'შეთანხმებით'
 where slug = 'care' and includes is null;
update public.services set includes = array['გეგმა და მცენარეების შერჩევა','მიტანა და დარგვა','პირველი მოვლის რჩევები'], price_label = 'შეთანხმებით'
 where slug = 'greening' and includes is null;

-- Contact page: the address in Georgian, and Google's own embed URL for the "Lbloom" place pin
-- (upper entrance). The old maps.google.com/?output=embed link went through a redirect and
-- could show an empty frame.
update public.site_settings set
  address = 'რაფიელ აგლაძის 16ა, ელიავას ბაზრობა',
  google_maps_embed_url = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d500!2d44.7826003!3d41.7285178!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x404473b246af2a71%3A0x4dc30a091207767f!2sLbloom!5e0!3m2!1ska!2sge'
 where id = 1;
