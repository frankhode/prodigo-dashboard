-- Pródigo · Biblioteca de investigaciones. Ejecutar en el proyecto del inventario.
-- Solo agrega tablas, función y bucket privado. No modifica las fichas existentes.
begin;
create table if not exists public.research_texts (
 id uuid primary key,
 number bigint generated always as identity (minvalue 1 maxvalue 999999 no cycle) unique,
 code text generated always as ('TX'||lpad(number::text,6,'0')) stored unique,
 title text not null check(length(title) between 1 and 300),
 kind text not null default 'Nota de investigación' check(length(kind) between 1 and 120),
 author text not null default '' check(length(author)<=200),
 body text not null default '' check(length(body)<=500000),
 sources text not null default '' check(length(sources)<=50000),
 historical_date text not null default '' check(length(historical_date)<=80),
 images jsonb not null default '[]' check(jsonb_typeof(images)='array'),
 revision integer not null default 1,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 created_by uuid references auth.users(id) on delete set null,
 updated_by uuid references auth.users(id) on delete set null
);
create table if not exists public.research_links (
 id bigint generated always as identity primary key,
 text_id uuid not null references public.research_texts(id) on delete cascade,
 object_code text references public.inventory_items(code) on delete cascade,
 related_text_id uuid references public.research_texts(id) on delete cascade,
 relation text not null default 'Relacionado con' check(length(relation) between 1 and 120),
 note text not null default '' check(length(note)<=4000),
 check((object_code is not null) <> (related_text_id is not null)),
 check(text_id is distinct from related_text_id)
);
create unique index if not exists research_object_unique on public.research_links(text_id,object_code) where object_code is not null;
create unique index if not exists research_text_pair_unique on public.research_links(least(text_id,related_text_id),greatest(text_id,related_text_id)) where related_text_id is not null;
create index if not exists research_object_reverse on public.research_links(object_code);
create index if not exists research_text_reverse on public.research_links(related_text_id);
alter table public.research_texts enable row level security;
alter table public.research_links enable row level security;
drop policy if exists research_member_read on public.research_texts;
create policy research_member_read on public.research_texts for select to authenticated using ((select public.inventory_is_member()));
drop policy if exists research_member_links on public.research_links;
create policy research_member_links on public.research_links for select to authenticated using ((select public.inventory_is_member()));
revoke all on public.research_texts,public.research_links from public,anon,authenticated;
grant select on public.research_texts,public.research_links to authenticated;
revoke all on sequence public.research_texts_number_seq,public.research_links_id_seq from public,anon,authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('research-media','research-media',false,8388608,array['image/webp','image/jpeg','image/png']) on conflict(id) do nothing;
-- Refuse accidental reuse of a public bucket.
do $$begin if exists(select 1 from storage.buckets where id='research-media' and public) then raise exception 'research-media debe ser privado'; end if; end$$;
drop policy if exists research_media_read on storage.objects;
create policy research_media_read on storage.objects for select to authenticated
 using(bucket_id='research-media' and (select public.inventory_is_member()));
drop policy if exists research_media_insert on storage.objects;
create policy research_media_insert on storage.objects for insert to authenticated
 with check(bucket_id='research-media' and (select public.inventory_is_member()) and (storage.foldername(name))[1]=(select auth.uid())::text and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.(webp|jpg|png)$');

create or replace function public.save_research_text(p_id uuid,p_revision integer,p_document jsonb,p_links jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 actor uuid:=auth.uid(); previous public.research_texts; saved public.research_texts;
 entry jsonb; imgs jsonb:='[]'; path text; caption text; target uuid; obj text; rel text; memo text;
begin
 if actor is null or not public.inventory_is_member() then raise exception 'No tenés acceso a Investigaciones.' using errcode='42501'; end if;
 if p_id is null or p_revision is null or p_revision<0 or jsonb_typeof(p_document) is distinct from 'object' or jsonb_typeof(p_links) is distinct from 'array' or octet_length(p_document::text)>3000000 or jsonb_array_length(p_links)>500 then raise exception 'Documento o relaciones inválidos.' using errcode='22023'; end if;
 if coalesce(btrim(p_document->>'title'),'')='' or jsonb_typeof(p_document->'images') is distinct from 'array' or jsonb_array_length(p_document->'images')>100 then raise exception 'Ingresá un título. Máximo 100 imágenes.' using errcode='22023'; end if;
 perform pg_advisory_xact_lock(hashtextextended(p_id::text,0));
 select * into previous from public.research_texts where id=p_id for update;
 if (previous.id is null and p_revision<>0) or (previous.id is not null and previous.revision<>p_revision) then raise exception 'Otra persona modificó este texto. Exportá tus cambios y volvé a abrirlo.' using errcode='40001'; end if;
 for entry in select value from jsonb_array_elements(p_document->'images') loop
  path:=entry->>'path'; caption:=coalesce(entry->>'caption','');
  if path is null or path !~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.(webp|jpg|png)$' or length(caption)>2000 or not exists(select 1 from storage.objects where bucket_id='research-media' and name=path) then raise exception 'Imagen inválida o inexistente.' using errcode='22023'; end if;
  imgs:=imgs||jsonb_build_array(jsonb_build_object('path',path,'caption',caption));
 end loop;
 if previous.id is null then
  insert into public.research_texts(id,title,kind,author,body,sources,historical_date,images,created_by,updated_by)
  values(p_id,btrim(p_document->>'title'),coalesce(nullif(btrim(p_document->>'kind'),''),'Nota de investigación'),coalesce(p_document->>'author',''),coalesce(p_document->>'body',''),coalesce(p_document->>'sources',''),coalesce(p_document->>'historical_date',''),imgs,actor,actor) returning * into saved;
 else
  update public.research_texts set title=btrim(p_document->>'title'),kind=coalesce(nullif(btrim(p_document->>'kind'),''),'Nota de investigación'),author=coalesce(p_document->>'author',''),body=coalesce(p_document->>'body',''),sources=coalesce(p_document->>'sources',''),historical_date=coalesce(p_document->>'historical_date',''),images=imgs,revision=revision+1,updated_at=clock_timestamp(),updated_by=actor where id=p_id returning * into saved;
 end if;
 delete from public.research_links where text_id=p_id;
 for entry in select value from jsonb_array_elements(p_links) loop
  obj:=nullif(entry->>'object_code','');target:=nullif(entry->>'related_text_id','')::uuid;
  rel:=coalesce(nullif(btrim(entry->>'relation'),''),'Relacionado con');memo:=coalesce(entry->>'note','');
  insert into public.research_links(text_id,object_code,related_text_id,relation,note) values(p_id,obj,target,rel,memo);
 end loop;
 return to_jsonb(saved);
end$$;
revoke all on function public.save_research_text(uuid,integer,jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.save_research_text(uuid,integer,jsonb,jsonb) to authenticated;
notify pgrst,'reload schema';
commit;
