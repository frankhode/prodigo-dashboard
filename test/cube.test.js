import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

const apiSource=await readFile(new URL('../cubo/api.js',import.meta.url),'utf8');
const appSource=await readFile(new URL('../cubo/app.js',import.meta.url),'utf8');
const html=await readFile(new URL('../cubo/index.html',import.meta.url),'utf8');
const id='10000000-0000-4000-8000-000000000001';
const uid='10000000-0000-4000-8000-000000000002';
const item='10000000-0000-4000-8000-000000000003';
const tx='10000000-0000-4000-8000-000000000004';
const blankFaces=()=>Object.fromEntries(['front','right','back','left','top','bottom'].map(p=>[p,{kind:'blank',title:''}]));

test('private cube API uses shared session and optimistic revision, never writes inventory or TX',async()=>{
 const calls=[];let conflict=false;
 const session={resume:async()=>({user_id:uid}),session:async()=>({user:{id:uid},access_token:'member-token'})};
 const context=vm.createContext({URLSearchParams,Date,ProdigoSession:session});
 vm.runInContext(apiSource,context);
 const service=context.ProdigoCubes.create(async(url,options)=>{
  calls.push({url,options});
  return{ok:true,json:async()=>conflict?[]:[{id,name:'Underwood',revision:2,faces:blankFaces()}]};
 },session);
 await service.resume();
 await service.list();
 assert.match(calls.at(-1).url,/\/visualizer_cubes\?/);
 assert.equal(calls.at(-1).options.headers.Authorization,'Bearer member-token');
 await service.save({id,revision:1},blankFaces());
 const saved=calls.at(-1);
 assert.equal(saved.options.method,'PATCH');assert.equal(new URL(saved.url).searchParams.get('revision'),'eq.1');
 assert.equal(JSON.parse(saved.options.body).updated_by,uid);assert.equal(JSON.parse(saved.options.body).revision,2);
 assert.equal(saved.options.headers.Prefer,'return=representation');
 conflict=true;await assert.rejects(service.save({id,revision:1},blankFaces()),/Otra persona modificó/);
 assert.ok(calls.every(c=>c.url.includes('/visualizer_cubes?')));
});

test('six faces navigate in both directions and editor saves the current face',async()=>{
 const els={},style=()=>({setProperty(k,v){this[k]=v}});
 for(const [,key] of html.matchAll(/id="pv-([^"]+)"/g)){
  els[key]={value:'',hidden:false,innerHTML:'',textContent:'',style:style(),events:{},clientWidth:310,clientHeight:450,classList:{add(){},remove(){}},addEventListener(n,fn){this.events[n]=fn},setAttribute(){},querySelectorAll(){return this.faces=Array.from({length:6},()=>({style:style(),dataset:{},setAttribute(){}}))},querySelector(s){const position=s.match(/data-pos=([^\]]+)/)?.[1];return this.faces?.find(f=>f.dataset.pos===position)},getBoundingClientRect(){return{}},setPointerCapture(){},hasPointerCapture(){return false},showModal(){this.open=true},close(){this.open=false}};
 }
 const dirs=['left','right','up','down'].map(dir=>({dataset:{dir},addEventListener(n,fn){this.click=fn}}));
 const root={querySelector(sel){return els[sel.slice(4)]},querySelectorAll(){return dirs},addEventListener(){}};
 let current={id,name:'Underwood',revision:1,faces:{...blankFaces(),front:{kind:'cover',title:'UNDERWOOD'},right:{kind:'items',title:'Ejemplares',items:[item]},left:{kind:'text',title:'Historia',textId:tx},top:{kind:'dates',title:'Cronología',dates:[['1910','Modelo 3']]}}};
 const service={resume:async()=>({user_id:uid}),list:async()=>[{id,name:current.name}],cube:async()=>structuredClone(current),inventory:async()=>[{id:item,code:'P000015',brand:'Underwood',model:'N 3',manufacture_date:'1910',category:'Máquina de escribir'}],texts:async()=>[{id:tx,code:'TX000003',title:'Historia'}],text:async()=>({id:tx,code:'TX000003',title:'Historia',body:'Historia de Underwood.'}),save:async(c,faces)=>{assert.equal(c.revision,current.revision);current={...current,faces,revision:current.revision+1};return structuredClone(current)}};
 const sandbox={document:{getElementById(){return root},fullscreenEnabled:false},window:{matchMedia:()=>({matches:true}),addEventListener(){}},ProdigoCubes:{create:()=>service,blankFaces},ProdigoObjectSearch:{makeNodes:rows=>rows.map(r=>({id:r.code,title:r.brand+' '+r.model,catalogSearch:'Underwood'})),matches:(value,q)=>value.toLowerCase().includes(q.toLowerCase())},ProdigoSession:{storageKey:'session'},performance:{now:()=>0},URL,location:{}};
 vm.runInNewContext(appSource,sandbox);await new Promise(resolve=>setImmediate(resolve));
 assert.equal(els.status.textContent,'Frontal · Portada');
 assert.equal(els.rig.faces.length,6);assert.match(els.camera.style.transform,/rotateX\(-6deg\) rotateY\(-7deg\)/);
 dirs.find(d=>d.dataset.dir==='left').click();assert.equal(els.status.textContent,'Derecha · Ítems');assert.match(els.rig.innerHTML,/P000015/);
 for(let i=0;i<3;i++)dirs.find(d=>d.dataset.dir==='left').click();assert.equal(els.status.textContent,'Frontal · Portada');
 dirs.find(d=>d.dataset.dir==='down').click();assert.equal(els.status.textContent,'Superior · Fechas');
 for(let i=0;i<3;i++)dirs.find(d=>d.dataset.dir==='down').click();assert.equal(els.status.textContent,'Frontal · Portada');
 await els.edit.events.click();els.kind.value='text';els.title.value='Texto curatorial';els.body.value='Texto guardado';els.textref.value='';
 await els.save.events.click();assert.equal(current.faces.front.title,'Texto curatorial');assert.equal(current.faces.front.body,'Texto guardado');assert.equal(current.revision,2);
 assert.equal(els.status.textContent,'Frontal · Texto');
});
