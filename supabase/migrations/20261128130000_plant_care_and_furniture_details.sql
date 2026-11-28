-- Plant care ("მოვლა და ზრდა") and furniture details ("დეტალები").
-- Every new column is nullable (except the show_care switch), so existing rows and the current
-- site keep working. The columns live on the existing tables: each product has exactly one set
-- of care data, the existing RLS policies (public read, admin-only insert/update/delete) cover
-- them automatically, and the admin saves them in the same request as the product.
-- The CHECK constraints are the server-side validation: the database rejects wrong types,
-- unknown enum values and over-long text no matter which client sends the data.

do $$ begin
  create type public.plant_foliage as enum ('evergreen', 'deciduous');
exception when duplicate_object then null; end $$;
do $$ begin
  create type public.plant_watering as enum ('low', 'medium', 'high');
exception when duplicate_object then null; end $$;
do $$ begin
  create type public.plant_height_unit as enum ('cm', 'm');
exception when duplicate_object then null; end $$;
do $$ begin
  create type public.plant_growth_rate as enum ('slow', 'medium', 'fast');
exception when duplicate_object then null; end $$;
do $$ begin
  create type public.plant_hardiness as enum ('hardy', 'moderate', 'tender');
exception when duplicate_object then null; end $$;

alter table public.products
  add column if not exists latin_name text,
  add column if not exists foliage public.plant_foliage,
  add column if not exists light text[],
  add column if not exists watering public.plant_watering,
  add column if not exists watering_note text,
  add column if not exists mature_height_min numeric,
  add column if not exists mature_height_max numeric,
  add column if not exists mature_height_unit public.plant_height_unit,
  add column if not exists growth_rate public.plant_growth_rate,
  add column if not exists hardiness public.plant_hardiness,
  add column if not exists planting_seasons text[],
  add column if not exists soil text,
  add column if not exists planting_tip text,
  add column if not exists show_care boolean not null default true;

alter table public.products
  add constraint products_latin_name_length check (latin_name is null or char_length(latin_name) <= 120),
  add constraint products_light_values check (light is null or (light <@ array['sun','part_shade','shade']::text[] and cardinality(light) <= 3)),
  add constraint products_watering_note_length check (watering_note is null or char_length(watering_note) <= 300),
  add constraint products_mature_height_range check (
    (mature_height_min is null or (mature_height_min > 0 and mature_height_min <= 10000))
    and (mature_height_max is null or (mature_height_max > 0 and mature_height_max <= 10000))
    and (mature_height_min is null or mature_height_max is null or mature_height_min <= mature_height_max)),
  add constraint products_planting_seasons_values check (planting_seasons is null or (planting_seasons <@ array['spring','summer','autumn','winter']::text[] and cardinality(planting_seasons) <= 4)),
  add constraint products_soil_length check (soil is null or char_length(soil) <= 200),
  add constraint products_planting_tip_length check (planting_tip is null or char_length(planting_tip) <= 600);

alter table public.furniture
  add column if not exists material text,
  add column if not exists length_cm numeric,
  add column if not exists width_cm numeric,
  add column if not exists height_cm numeric,
  add column if not exists weight_kg numeric,
  add column if not exists max_load_kg numeric,
  add column if not exists care_note text;

alter table public.furniture
  add constraint furniture_material_length check (material is null or char_length(material) <= 120),
  add constraint furniture_size_range check (
    (length_cm is null or (length_cm > 0 and length_cm <= 2000))
    and (width_cm is null or (width_cm > 0 and width_cm <= 2000))
    and (height_cm is null or (height_cm > 0 and height_cm <= 2000))),
  add constraint furniture_weight_range check (weight_kg is null or (weight_kg > 0 and weight_kg <= 2000)),
  add constraint furniture_max_load_range check (max_load_kg is null or (max_load_kg > 0 and max_load_kg <= 5000)),
  add constraint furniture_care_note_length check (care_note is null or char_length(care_note) <= 600);
