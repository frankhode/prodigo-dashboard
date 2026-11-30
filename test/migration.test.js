import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {JSDOM} from 'jsdom';
import {publicationHref} from '../js/editorial-content.js';
const root=new URL('../',import.meta.url);
test('dashboard opens relocated tools and upgrades saved default addresses',async()=>{
 const html=await readFile(new URL('index.html',root),'utf8');
 const source=await readFile(new URL('app.js',root),'utf8');
 for(const saved of [{},{historias:'https://frankhode.github.io/prodigo-site/editor/index.html',portada:'https://frankhode.github.io/prodigo-site/admin/'},{historias:'https://example.com/custom-editor/'}]){
  const dom=new JSDOM(html,{url:'https://frankhode.github.io/prodigo-dashboard/',runScripts:'outside-only'});
  const win=dom.window;win.matchMedia=()=>({matches:false,addEventListener(){}});
  win.localStorage.setItem('prodigo-hub-urls-v1',JSON.stringify(saved));
  win.localStorage.setItem('prodigo-hub-favorites-v1',JSON.stringify(['historias']));
  win.eval(source);
  const links=[...win.document.querySelectorAll('.open-app')].map(a=>a.href);
  assert.ok(links.includes('https://frankhode.github.io/prodigo-dashboard/admin/'));
  assert.ok(links.includes(saved.historias?.includes('example.com')?saved.historias:'https://frankhode.github.io/prodigo-dashboard/editor/'));
  assert.deepEqual(JSON.parse(win.localStorage.getItem('prodigo-hub-favorites-v1')),['historias']);
  dom.window.close();
 }
});
test('editor assets stay local and published story links return to the public site',async()=>{
 const url='https://frankhode.github.io/prodigo-dashboard/editor/';
 const doc=new JSDOM(await readFile(new URL('editor/index.html',root),'utf8'),{url}).window.document;
 for(const node of doc.querySelectorAll('script[src],link[rel="stylesheet"]')){
  const value=node.getAttribute('src')||node.getAttribute('href');const target=new URL(value,url);
  if(target.origin==='https://frankhode.github.io')await access(new URL(target.pathname.replace('/prodigo-dashboard/',''),root));
 }
 assert.equal(doc.querySelector('.logo').href,'https://frankhode.github.io/prodigo-dashboard/index.html');
 assert.equal(publicationHref('historia-real'),'https://frankhode.github.io/prodigo-site/historias/publicacion.html?slug=historia-real');
});
test('portada loads public data, keeps its local draft and previews on the public site',async()=>{
 const html=await readFile(new URL('admin/index.html',root),'utf8');
 const dom=new JSDOM(html,{url:'https://frankhode.github.io/prodigo-dashboard/admin/',runScripts:'outside-only'});
 const win=dom.window;const frame=win.document.getElementById('frame');
 assert.equal(frame.src,'https://frankhode.github.io/prodigo-site/?preview=portada');
 const original={intro:{text:'Publicada'},hero:{title:'Publicada'},sections:[]};
 const draft={intro:{text:'Borrador'},hero:{title:'Borrador'},sections:[]};
 win.localStorage.setItem('prodigo-admin-home-v1',JSON.stringify(draft));win.confirm=()=>true;win.alert=message=>assert.fail(message);
 const requests=[];const messages=[];
 win.fetch=async url=>{requests.push(String(url));return {ok:true,json:async()=>structuredClone(original)};};
 frame.contentWindow.postMessage=(payload,origin)=>messages.push({payload:structuredClone(payload),origin});
 win.eval(win.document.querySelector('script').textContent);
 await new Promise(resolve=>setImmediate(resolve));
 frame.dispatchEvent(new win.Event('load'));
 assert.deepEqual(requests,['https://frankhode.github.io/prodigo-site/data/home.json']);
 assert.equal(messages.at(-1).payload.payload.hero.title,'Borrador');
 assert.equal(messages.at(-1).origin,'https://frankhode.github.io');
 const title=[...win.document.querySelectorAll('label.field')].find(label=>label.firstChild.textContent==='Título').querySelector('input');
 title.value='Portada corregida';title.dispatchEvent(new win.Event('input'));
 assert.equal(messages.at(-1).payload.payload.hero.title,'Portada corregida');
 win.document.getElementById('save').click();
 assert.equal(JSON.parse(win.localStorage.getItem('prodigo-admin-home-v1')).hero.title,'Portada corregida');
 dom.window.close();
});

test('legacy Gulliver composition stays available only as a dashboard tool',async()=>{
 const html=await readFile(new URL('editor/gulliver.html',root),'utf8');
 const dom=new JSDOM(html,{url:'https://frankhode.github.io/prodigo-dashboard/editor/gulliver.html',runScripts:'outside-only'});
 const win=dom.window;win.alert=()=>{};
 const source=[...win.document.querySelectorAll('script')].find(script=>!script.src).textContent;
 win.eval(source);
 assert.equal(win.document.querySelector('.editor-toggle').textContent,'Editar composición');
 win.document.querySelector('.editor-toggle').click();assert.equal(win.document.body.classList.contains('editing'),true);
 win.document.getElementById('saveCollage').click();assert.ok(win.localStorage.getItem('prodigo-gulliver-collage-v1'));
 const index=new JSDOM(await readFile(new URL('index.html',root),'utf8'),{url:'https://frankhode.github.io/prodigo-dashboard/'}).window.document;
 assert.ok(index.querySelector('a[href="editor/gulliver.html"]'));
 assert.equal(win.document.querySelector('link[href*="site-header"]').href,'https://frankhode.github.io/prodigo-site/css/site-header.css');
 dom.window.close();
});
