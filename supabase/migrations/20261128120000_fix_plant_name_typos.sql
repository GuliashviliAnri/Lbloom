-- Fix two plant name typos. Only these two rows change; nothing is deleted.
-- ემონიმუსი → ევონიმუსი (the slug changes too; the site 301-redirects the old slug)
update public.products
   set name = 'ევონიმუსი',
       slug = 'evonimusi-2ba345ba-3477-4c72-8416-a92f0d88555f'
 where id = '9154dd06-b3a3-4b5d-a6d9-a2b8fe810138'
   and name = 'ემონიმუსი';

-- ხამეცეპარისი → ხამეციპარისი (slug unchanged)
update public.products
   set name = 'ხამეციპარისი'
 where id = '93490b38-8aaf-40ed-8edf-adc0ceb5b6fa'
   and name = 'ხამეცეპარისი';
