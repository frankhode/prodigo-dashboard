import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
import {JSDOM} from 'jsdom';
const uid='11111111-1111-4111-8111-111111111111',outsider='22222222-2222-4222-8222-222222222222',a='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',b='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',image=uid+'/'+a+'.jpg';
const sql=await readFile(new URL('../supabase/migrations/202612090001_research_wiki.sql',import.meta.url),'utf8');
test('wiki: private schema, shared texts, TX allocation, reverse links, images and conflict safety',async()=>{
 const db=new PGlite();
 try{
 await db.exec("create role anon;create role authenticated;create schema auth;create schema storage;create table auth.users(id uuid primary key);insert into auth.users values('"+uid+"'),('"+outsider+"');create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;create function public.inventory_is_member() returns boolean language sql stable as $$select auth.uid()='"+uid+"'::uuid$$;create table public.inventory_items(code text primary key);insert into public.inventory_items values('P000001');create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);create table storage.objects(bucket_id text,name text);alter table storage.objects enable row level security;grant usage on schema auth,storage to anon,authenticated;grant select,insert on storage.objects to authenticated;create function storage.foldername(text) returns text[] language sql immutable as $$select string_to_array($1,'/')$$;");
 await db.exec(sql);await db.exec(sql);const pdfSql=await readFile(new URL('../supabase/migrations/202612170001_research_pdf_import.sql',import.meta.url),'utf8');await db.exec(pdfSql);await db.exec(pdfSql);
 const role=async(name,id='')=>db.exec("reset role;set role "+name+";select set_config('request.jwt.claim.sub','"+id+"',false)");
 const rpc=async(id,rev,d,l=[])=>(await db.query('select public.save_research_text($1,$2,$3::jsonb,$4::jsonb) as row',[id,rev,JSON.stringify(d),JSON.stringify(l)])).rows[0].row;
 const d={title:'Investigación',kind:'Nota',body:'Contenido',images:[]};
 await role('anon');await assert.rejects(()=>db.query('select * from public.research_texts'),{code:'42501'});await assert.rejects(()=>rpc(a,0,d),{code:'42501'});
 await role('authenticated',outsider);assert.equal((await db.query('select * from public.research_texts')).rows.length,0);await assert.rejects(()=>rpc(a,0,d),{code:'42501'});
 await role('authenticated',uid);await db.query('insert into storage.objects values($1,$2)',['research-media',image]);await assert.rejects(()=>db.query('insert into storage.objects values($1,$2)',['research-media',outsider+'/'+a+'.jpg']),{code:'42501'});
 const one=await rpc(a,0,{...d,images:[{path:image,caption:'Fuente'}]},[{object_code:'P000001',relation:'Analiza'}]);assert.equal(one.code,'TX000001');assert.equal(one.images[0].path,image);
 const two=await rpc(b,0,d,[{related_text_id:a,relation:'Cita'}]);assert.equal(two.code,'TX000002');
 const pdfPath=uid+'/'+b+'.pdf';
 await assert.rejects(()=>rpc(b,1,{...d,pdf:{path:pdfPath,name:'Estudio.pdf'}},[{related_text_id:a}]),{code:'22023'});
 await db.query('insert into storage.objects values($1,$2)',['research-pdfs',pdfPath]);
 await assert.rejects(()=>db.query('insert into storage.objects values($1,$2)',['research-pdfs',outsider+'/'+a+'.pdf']),{code:'42501'});
 const pdfSaved=await rpc(b,1,{...d,pdf:{path:pdfPath,name:'Estudio.pdf'}},[{related_text_id:a}]);assert.equal(pdfSaved.code,'TX000002');assert.equal(pdfSaved.pdf.path,pdfPath);
 const pdfEdited=await rpc(b,2,d,[{related_text_id:a}]);assert.equal(pdfEdited.pdf.path,pdfPath);
 await assert.rejects(()=>rpc(a,1,{...d,pdf:{path:pdfPath,name:'Otro.pdf'}}),{code:'22023'});
 assert.equal((await db.query('select * from public.research_links where related_text_id=$1',[a])).rows.length,1);assert.equal((await db.query("select * from public.research_links where object_code='P000001'")).rows.length,1);
 await assert.rejects(()=>rpc(a,1,d,[{related_text_id:b}]),{code:'23505'});
 await assert.rejects(()=>rpc(a,0,d),{code:'40001'});
 await assert.rejects(()=>rpc(a,1,d,[{object_code:'P999999'}]),{code:'23503'});
 await assert.rejects(()=>rpc(a,1,{...d,images:[{path:uid+'/'+b+'.jpg'}]}),{code:'22023'});
 assert.equal((await db.query('select revision from public.research_texts where id=$1',[a])).rows[0].revision,1);
 const edited=await rpc(a,1,{...d,title:'Nueva versión'},[{object_code:'P000001'}]);assert.equal(edited.revision,2);
 await role('authenticated',outsider);assert.equal((await db.query('select * from public.research_links')).rows.length,0);assert.equal((await db.query('select * from storage.objects')).rows.length,0);
 await db.exec('reset role');assert.equal((await db.query("select public from storage.buckets where id='research-pdfs'")).rows[0].public,false);
 }finally{await db.close()}
});
test('wiki UI: create text, search inventory, link, save and reopen',async()=>{
 const html=await readFile(new URL('../wiki/index.html',import.meta.url),'utf8'),source=await readFile(new URL('../wiki/app.js',import.meta.url),'utf8');
 const dom=new JSDOM(html,{url:'https://lab.example/wiki/',runScripts:'outside-only'}),w=dom.window;
 let texts=[],links=[],savedArgs;
 w.ProdigoWiki={create:()=>({login:async()=>({user_id:uid,display_name:'Test'}),texts:async()=>texts,links:async()=>links,inventory:async()=>[{code:'P000001',category:'Máquina'}],save:async(id,revision,d,l)=>{savedArgs={d,l};const row={...d,id,revision:1,code:'TX000001'};texts=[row];links=l.map(x=>({...x,text_id:id}));return row},close(){}}),makeNodes:()=>[{id:'P000001',title:'Underwood Nº 5',catalogSearch:'máquina de escribir'}]};
 w.eval(await readFile(new URL('../js/object-search.js',import.meta.url),'utf8'));w.eval(source);const $=id=>w.document.getElementById(id),settle=()=>new Promise(r=>setTimeout(r,10));
 try{$('username').value='test';$('password').value='x';$('login').dispatchEvent(new w.Event('submit',{cancelable:true}));await settle();assert.equal($('workspace').hidden,false);
 $('new').click();$('title').value='Estudio de Underwood';$('body').value='Texto de prueba';$('query').value='underwood';$('query').dispatchEvent(new w.Event('input'));$('results').querySelector('button').click();
 assert.match($('links').textContent,/P000001/);$('document').dispatchEvent(new w.Event('submit',{cancelable:true}));await settle();
 assert.equal(savedArgs.d.title,'Estudio de Underwood');assert.equal(savedArgs.l[0].object_code,'P000001');assert.equal($('code').textContent,'TX000001');assert.match($('library').textContent,/Estudio de Underwood/);assert.match($('links').textContent,/P000001/);
 }finally{w.close()}
});

