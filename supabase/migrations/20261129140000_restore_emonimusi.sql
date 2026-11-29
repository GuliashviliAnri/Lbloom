-- Owner's request: the product keeps its original name "ემონიმუსი" and slug "emonimusi-…".
-- The "evonimusi-…" URL 301-redirects to it in next.config.ts. Only this one row changes.
update public.products
   set name = 'ემონიმუსი',
       slug = 'emonimusi-2ba345ba-3477-4c72-8416-a92f0d88555f'
 where id = '9154dd06-b3a3-4b5d-a6d9-a2b8fe810138';
