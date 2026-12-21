import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {JSDOM} from 'jsdom';

const inventory=Array.from({length:65},(_,i)=>({
 code:'P'+String(i+1).padStart(6,'0'),category:'Fotografía',
 ...(i===4?{}:{photo_path:`test/${i+1}.jpg`}),
}));
const makeNodes=rows=>rows.map(r=>({id:r.code,kind:'object',title:'Retrato '+r.code,type:r.category}));
const settle=()=>new Promise(resolve=>setTimeout(resolve,10));
function photos(w,calls){
 w.URL.createObjectURL=blob=>'blob:test/'+blob.path;
 w.URL.revokeObjectURL=()=>{};
 return async path=>{calls.push(path);return {path}};
}
function checkRows(rows,selector){
 for(const row of rows){
  const code=row.textContent.match(/P\d{6}/)[0];
  const item=inventory.find(r=>r.code===code),image=row.querySelector(selector);
  if(item.photo_path)assert.equal(image?.getAttribute('src'),'blob:test/'+item.photo_path,code);
  else assert.equal(image,null,code+' has no photo');
 }
}

test('wiki related search loads every displayed photo, including result 40 and later searches',async()=>{
 const html=await readFile(new URL('../wiki/index.html',import.meta.url),'utf8');
 const source=await readFile(new URL('../wiki/app.js',import.meta.url),'utf8'),objectSearch=await readFile(new URL('../js/object-search.js',import.meta.url),'utf8');
 const dom=new JSDOM(html,{url:'https://lab.example/wiki/',runScripts:'outside-only'}),w=dom.window,calls=[];
 w.ProdigoWiki={makeNodes,create:()=>({
  login:async()=>({user_id:'test',display_name:'Test'}),inventory:async()=>inventory,
  texts:async()=>[],links:async()=>[],thumbnail:photos(w,calls),close(){},
 })};
 try{
  w.eval(objectSearch);w.eval(source);const get=id=>w.document.getElementById(id);
  get('login').dispatchEvent(new w.Event('submit',{cancelable:true}));await settle();get('new').click();
  get('query').value='Retrato';get('query').dispatchEvent(new w.Event('input'));await settle();
  const rows=get('results').querySelectorAll('.searchresult');assert.equal(rows.length,40);checkRows(rows,'img');
  assert.equal(calls.length,39);
  get('query').value='P000065';get('query').dispatchEvent(new w.Event('input'));await settle();
  checkRows(get('results').querySelectorAll('.searchresult'),'img');
  get('query').value='Retrato';get('query').dispatchEvent(new w.Event('input'));await settle();
  checkRows(get('results').querySelectorAll('.searchresult'),'img');assert.equal(calls.length,40,'cached photos are reused');
 }finally{w.close()}
});

test('board related search loads every displayed live photo through result 60',async()=>{
 const html=await readFile(new URL('../lab/relations/index.html',import.meta.url),'utf8'),calls=[];
 const dom=new JSDOM(html,{url:'https://lab.example/',runScripts:'dangerously',beforeParse(w){
  w.ProdigoLabLive={makeNodes,create:()=>({
   login:async()=>({user_id:'test',display_name:'Test'}),inventory:async()=>inventory,
   texts:async()=>[],links:async()=>[],itemRelations:async()=>[],machineDocuments:async()=>[],thumbnail:photos(w,calls),close(){},
  })};
 }});
 const w=dom.window,get=id=>w.document.getElementById(id);
 try{
  get('loginShow').click();await get('liveLogin').onsubmit({preventDefault(){}});
  get('graphQuery').value='Retrato';get('graphQuery').dispatchEvent(new w.Event('input'));await settle();
  const rows=get('graphResults').querySelectorAll('.graphresult');assert.equal(rows.length,60);checkRows(rows,'img');
  assert.ok(calls.includes('test/60.jpg'));
  get('graphQuery').value='P000065';get('graphQuery').dispatchEvent(new w.Event('input'));await settle();
  checkRows(get('graphResults').querySelectorAll('.graphresult'),'img');
  assert.equal(new Set(calls).size,calls.length,'cached photos are reused');
 }finally{w.close()}
});

