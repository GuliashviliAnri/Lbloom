-- Care data ("მოვლა და ზრდა") for the 9 plants that had none, for Tbilisi conditions.
-- Only rows without care data are filled (latin_name is null); nothing is overwritten or deleted.
-- The owner should check the varieties, especially ძახველი and ხამეციპარისი.

update public.products set
  latin_name = 'Acer palmatum ''Sango-kaku''', foliage = 'deciduous', light = array['part_shade'], watering = 'medium',
  watering_note = 'ზაფხულის სიცხეში რეგულარულად, ფესვი არ უნდა გაშრეს',
  mature_height_min = 4, mature_height_max = 6, mature_height_unit = 'm',
  growth_rate = 'medium', hardiness = 'hardy', planting_seasons = array['autumn','spring']
where name = 'მარჯნსიფერი ნეკერჩხალი' and latin_name is null;

update public.products set
  latin_name = 'Acer palmatum ''Atropurpureum''', foliage = 'deciduous', light = array['sun','part_shade'], watering = 'medium',
  watering_note = 'ზომიერად ტენიანი ნიადაგი უყვარს; შუადღის მწველ მზეს ნახევარჩრდილი სჯობს',
  mature_height_min = 4, mature_height_max = 6, mature_height_unit = 'm',
  growth_rate = 'slow', hardiness = 'hardy', planting_seasons = array['autumn','spring']
where name = 'წითელი ნეკერჩხალი' and latin_name is null;

update public.products set
  latin_name = 'Viburnum', light = array['sun','part_shade'], watering = 'medium',
  watering_note = 'რეგულარულად, განსაკუთრებით ზაფხულში და პირველ წლებში',
  mature_height_min = 2, mature_height_max = 3, mature_height_unit = 'm',
  growth_rate = 'medium', hardiness = 'hardy', planting_seasons = array['autumn','spring']
where name = 'ძახველი' and latin_name is null;

update public.products set
  latin_name = 'Loropetalum chinense var. rubrum', foliage = 'evergreen', light = array['sun','part_shade'], watering = 'medium',
  watering_note = 'ზომიერად; მჟავე, კარგად დრენირებული ნიადაგი უყვარს',
  mature_height_min = 1, mature_height_max = 2, mature_height_unit = 'm',
  growth_rate = 'medium', hardiness = 'moderate', planting_seasons = array['autumn','spring']
where name = 'ლორეპეტალუმი' and latin_name is null;

update public.products set
  latin_name = 'Buxus sempervirens', foliage = 'evergreen', light = array['sun','part_shade','shade'], watering = 'medium',
  watering_note = 'ზაფხულში რეგულარულად, ჭარბ წყალს ვერ იტანს',
  mature_height_min = 1, mature_height_max = 3, mature_height_unit = 'm',
  growth_rate = 'slow', hardiness = 'hardy', planting_seasons = array['autumn','spring']
where name = 'ბზა' and latin_name is null;

update public.products set
  latin_name = 'Salvia rosmarinus', foliage = 'evergreen', light = array['sun'], watering = 'low',
  watering_note = 'გვალვას კარგად უძლებს, ჭარბი მორწყვა აზიანებს',
  mature_height_min = 0.5, mature_height_max = 1.5, mature_height_unit = 'm',
  growth_rate = 'medium', hardiness = 'moderate', planting_seasons = array['spring']
where name = 'როზმარინი' and latin_name is null;

update public.products set
  latin_name = 'Chamaecyparis lawsoniana', foliage = 'evergreen', light = array['sun','part_shade'], watering = 'medium',
  watering_note = 'ფესვი არ უნდა გაშრეს, განსაკუთრებით პირველ წლებში',
  mature_height_min = 3, mature_height_max = 6, mature_height_unit = 'm',
  growth_rate = 'medium', hardiness = 'hardy', planting_seasons = array['autumn','spring']
where name = 'ხამეციპარისი' and latin_name is null;

update public.products set
  latin_name = 'Photinia × fraseri ''Red Robin''', foliage = 'evergreen', light = array['sun','part_shade'], watering = 'medium',
  watering_note = 'დაფესვიანების შემდეგ ზომიერად, ჭაობიანობას ვერ იტანს',
  mature_height_min = 3, mature_height_max = 5, mature_height_unit = 'm',
  growth_rate = 'fast', hardiness = 'moderate', planting_seasons = array['autumn','spring']
where name = 'ფოტინია' and latin_name is null;

update public.products set
  latin_name = 'Nerium oleander', foliage = 'evergreen', light = array['sun'], watering = 'low',
  watering_note = 'გვალვას უძლებს; ზაფხულში იშვიათად და უხვად',
  mature_height_min = 2, mature_height_max = 4, mature_height_unit = 'm',
  growth_rate = 'medium', hardiness = 'tender', planting_seasons = array['spring'],
  planting_tip = 'ყველა ნაწილი შხამიანია: დარგე ბავშვებისა და შინაური ცხოველებისთვის მიუწვდომელ ადგილას.'
where name = 'ოლეანდრა' and latin_name is null;
