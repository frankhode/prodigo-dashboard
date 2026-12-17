alter table public.research_texts add column if not exists pdf jsonb;
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types) values ('research-pdfs','research-pdfs',false,10485760,array['application/pdf']) on conflict (id) do nothing;
drop policy if exists research_pdf_insert on storage.objects;
create policy research_pdf_insert on storage.objects for insert to authenticated with check (bucket_id='research-pdfs' and (select public.inventory_is_member()) and (storage.foldername(name))[1]=(select auth.uid())::text and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}[.]pdf$');
drop policy if exists research_pdf_read on storage.objects;
create policy research_pdf_read on storage.objects for select to authenticated using (bucket_id='research-pdfs' and (select public.inventory_is_member()));
CREATE OR REPLACE FUNCTION public.save_research_text(p_id uuid, p_revision integer, p_document jsonb, p_links jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 actor uuid:=auth.uid(); previous public.research_texts; saved public.research_texts;
 entry jsonb; pdf_doc jsonb; pdf_path text; pdf_name text; imgs jsonb:='[]'; path text; caption text; target uuid; obj text; rel text; memo text;
begin
 if actor is null or not public.inventory_is_member() then raise exception 'No tenés acceso a Investigaciones.' using errcode='42501'; end if;
 if p_id is null or p_revision is null or p_revision<0 or jsonb_typeof(p_document) is distinct from 'object' or jsonb_typeof(p_links) is distinct from 'array' or octet_length(p_document::text)>3000000 or jsonb_array_length(p_links)>500 then raise exception 'Documento o relaciones inválidos.' using errcode='22023'; end if;
 if coalesce(btrim(p_document->>'title'),'')='' or jsonb_typeof(p_document->'images') is distinct from 'array' or jsonb_array_length(p_document->'images')>100 then raise exception 'Ingresá un título. Máximo 100 imágenes.' using errcode='22023'; end if;
 perform pg_advisory_xact_lock(hashtextextended(p_id::text,0));
 select * into previous from public.research_texts where id=p_id for update;
 if (previous.id is null and p_revision<>0) or (previous.id is not null and previous.revision<>p_revision) then raise exception 'Otra persona modificó este texto. Exportá tus cambios y volvé a abrirlo.' using errcode='40001'; end if;
 pdf_doc:=previous.pdf;
 if p_document ? 'pdf' and p_document->'pdf' is distinct from 'null'::jsonb then
  pdf_path:=p_document->'pdf'->>'path'; pdf_name:=p_document->'pdf'->>'name';
  if jsonb_typeof(p_document->'pdf') is distinct from 'object' or pdf_path is null or pdf_name is null or length(btrim(pdf_name))=0 or length(pdf_name)>255 or pdf_path !~ '^[0-9a-f-]{36}/[0-9a-f-]{36}[.]pdf$' then raise exception 'PDF inválido.' using errcode='22023'; end if;
  if previous.pdf is not null and pdf_path is distinct from previous.pdf->>'path' then raise exception 'No se puede reemplazar el PDF original.' using errcode='22023'; end if;
  if previous.pdf is null and pdf_path is distinct from actor::text||'/'||p_id::text||'.pdf' then raise exception 'Ruta PDF inválida.' using errcode='22023'; end if;
  if not exists(select 1 from storage.objects where bucket_id='research-pdfs' and name=pdf_path) then raise exception 'PDF inexistente.' using errcode='22023'; end if;
  pdf_doc:=jsonb_build_object('path',pdf_path,'name',pdf_name);
 end if;
 for entry in select value from jsonb_array_elements(p_document->'images') loop
  path:=entry->>'path'; caption:=coalesce(entry->>'caption','');
  if path is null or path !~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.(webp|jpg|png)$' or length(caption)>2000 or not exists(select 1 from storage.objects where bucket_id='research-media' and name=path) then raise exception 'Imagen inválida o inexistente.' using errcode='22023'; end if;
  imgs:=imgs||jsonb_build_array(jsonb_build_object('path',path,'caption',caption));
 end loop;
 if previous.id is null then
  insert into public.research_texts(id,title,kind,author,body,sources,historical_date,images,pdf,created_by,updated_by)
  values(p_id,btrim(p_document->>'title'),coalesce(nullif(btrim(p_document->>'kind'),''),'Nota de investigación'),coalesce(p_document->>'author',''),coalesce(p_document->>'body',''),coalesce(p_document->>'sources',''),coalesce(p_document->>'historical_date',''),imgs,pdf_doc,actor,actor) returning * into saved;
 else
  update public.research_texts set title=btrim(p_document->>'title'),kind=coalesce(nullif(btrim(p_document->>'kind'),''),'Nota de investigación'),author=coalesce(p_document->>'author',''),body=coalesce(p_document->>'body',''),sources=coalesce(p_document->>'sources',''),historical_date=coalesce(p_document->>'historical_date',''),images=imgs,pdf=pdf_doc,revision=revision+1,updated_at=clock_timestamp(),updated_by=actor where id=p_id returning * into saved;
 end if;
 delete from public.research_links where text_id=p_id;
 for entry in select value from jsonb_array_elements(p_links) loop
  obj:=nullif(entry->>'object_code','');target:=nullif(entry->>'related_text_id','')::uuid;
  rel:=coalesce(nullif(btrim(entry->>'relation'),''),'Relacionado con');memo:=coalesce(entry->>'note','');
  insert into public.research_links(text_id,object_code,related_text_id,relation,note) values(p_id,obj,target,rel,memo);
 end loop;
 return to_jsonb(saved);
end$function$
;
