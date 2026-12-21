-- Pródigo · Cubos de visualización. Agrega una única tabla privada.
create table public.visualizer_cubes (
 id uuid primary key default gen_random_uuid(),
 name text not null unique check (length(btrim(name)) between 1 and 100),
 faces jsonb not null check (
   jsonb_typeof(faces) = 'object'
   and faces ?& array['front','right','back','left','top','bottom']
   and faces - array['front','right','back','left','top','bottom'] = '{}'::jsonb
   and jsonb_typeof(faces->'front') = 'object' and jsonb_typeof(faces->'right') = 'object'
   and jsonb_typeof(faces->'back') = 'object' and jsonb_typeof(faces->'left') = 'object'
   and jsonb_typeof(faces->'top') = 'object' and jsonb_typeof(faces->'bottom') = 'object'
   and octet_length(faces::text) <= 2000000
 ),
 revision integer not null default 1 check(revision > 0),
 updated_at timestamptz not null default now(),
 updated_by uuid default auth.uid() references auth.users(id) on delete set null
);
alter table public.visualizer_cubes enable row level security;
revoke all on public.visualizer_cubes from public, anon, authenticated;
grant select, insert, update on public.visualizer_cubes to authenticated;
create policy visualizer_member_read on public.visualizer_cubes for select to authenticated using ((select public.inventory_is_member()));
create policy visualizer_member_insert on public.visualizer_cubes for insert to authenticated with check ((select public.inventory_is_member()) and updated_by = (select auth.uid()));
create policy visualizer_member_update on public.visualizer_cubes for update to authenticated using ((select public.inventory_is_member())) with check ((select public.inventory_is_member()) and updated_by = (select auth.uid()));
insert into public.visualizer_cubes(name,faces) values ('Underwood',jsonb_build_object(
 'front',jsonb_build_object('kind','cover','title','UNDERWOOD','body','Typewriter Company','note','Colección Pródigo'),
 'right',jsonb_build_object('kind','items','title','Primeros ejemplares','items',(select coalesce(jsonb_agg(id order by case code when 'P000015' then 1 when 'P000020' then 2 else 3 end),'[]'::jsonb) from public.inventory_items where code in ('P000015','P000020','P000014'))),
 'back',jsonb_build_object('kind','image','title','Imagen de la colección','image',''),
 'left',jsonb_build_object('kind','text','title','Historia de Underwood','textId',(select id from public.research_texts where code='TX000003'),'body',''),
 'top',jsonb_build_object('kind','dates','title','Cronología','dates',jsonb_build_array(jsonb_build_array('1910','Underwood N.º 3'),jsonb_build_array('1913','Underwood 5'),jsonb_build_array('1916','Underwood 5 az diamantes'),jsonb_build_array('1922','Underwood 3 bank Lee Burridge'))),
 'bottom',jsonb_build_object('kind','blank','title','')
));
notify pgrst,'reload schema';
