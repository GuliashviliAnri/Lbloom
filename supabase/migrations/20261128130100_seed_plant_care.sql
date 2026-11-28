-- Care data for four plants (the owner will double-check the varieties).
-- Rows are matched by name; nothing is deleted and only empty care fields are filled in.
update public.products set
  latin_name = 'Picea pungens', foliage = 'evergreen', light = array['sun'], watering = 'medium',
  watering_note = 'პირველ 2 წელს კვირაში ერთხელ, უხვად. მერე გვალვას უძლებს',
  mature_height_min = 10, mature_height_max = 15, mature_height_unit = 'm',
  growth_rate = 'slow', hardiness = 'hardy', planting_seasons = array['autumn','spring']
where name = 'ცისფერი ნაძვი' and latin_name is null;

update public.products set
  latin_name = 'Liquidambar styraciflua', foliage = 'deciduous', light = array['sun','part_shade'], watering = 'high',
  watering_note = 'ტენიანი ნიადაგი უყვარს, ახალგაზრდას რეგულარულად მორწყე',
  mature_height_min = 15, mature_height_max = 25, mature_height_unit = 'm',
  growth_rate = 'medium', hardiness = 'hardy', planting_seasons = array['autumn','spring']
where name = 'ამბრის ხე' and latin_name is null;

update public.products set
  latin_name = 'Euonymus japonicus', foliage = 'evergreen', light = array['sun','part_shade'], watering = 'medium',
  watering_note = 'დაფესვიანების შემდეგ გვალვას უძლებს',
  mature_height_min = 1, mature_height_max = 2, mature_height_unit = 'm',
  growth_rate = 'medium', hardiness = 'moderate', planting_seasons = array['autumn','spring']
where name = 'ევონიმუსი' and latin_name is null;

update public.products set
  latin_name = 'Aucuba japonica', foliage = 'evergreen', light = array['part_shade','shade'], watering = 'medium',
  watering_note = 'ჭაობიანობას ვერ იტანს',
  mature_height_min = 1.5, mature_height_max = 3, mature_height_unit = 'm',
  growth_rate = 'slow', hardiness = 'moderate', planting_seasons = array['autumn','spring']
where name = 'აუკუბა' and latin_name is null;
