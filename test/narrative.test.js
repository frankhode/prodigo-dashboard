import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {JSDOM} from 'jsdom';
const source=await readFile(new URL('../exposiciones/narrative.js',import.meta.url),'utf8');
test('narrative renders real selected image references, edits scenes and preserves existing show fields',()=>{
 const dom=new JSDOM('<header></header><main><div id="view"><h2>Casamientos</h2></div></main>',{runScripts:'outside-only',url:'https://example.com/'});
 const w=dom.window,d=w.document;w.matchMedia=()=>({matches:true});w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false};
 const m={id:'bixio::1',src:'https://example.com/full.webp',thumb:'https://example.com/thumb.webp',record:{date:'1900'},year:1900};
 const show={title:'Casamientos',type:'gallery',intro:'',terms:'Casamiento',include:[],exclude:[]},project={title:'Bixio',shows:[show]};
 let saves=0;const mount=w.eval(source.replace('export function','function')+'\nmountNarrative');const n=mount({getProject:()=>project,getShow:()=>show,getSelection:()=>[m],getPool:()=>[m],getItem:id=>id===m.id?m:null,save:()=>saves++,render:()=>{},title:()=> 'Florencio Bixio'});
 n.attach();d.getElementById('n-launch').click();assert.equal(d.getElementById('narrative-stage').hidden,false);assert.match(d.getElementById('n-content').textContent,/Ante la cámara/);d.getElementById('n-next').click();assert.equal(d.querySelector('#n-content img').src,m.thumb);d.getElementById('n-close').click();assert.equal(d.getElementById('narrative-stage').hidden,true);
 d.getElementById('n-edit').click();assert.ok(show.narrative.length>=5);assert.equal(show.terms,'Casamiento');assert.ok(saves);d.querySelector('[data-n-action="edit"]').click();const form=d.getElementById('n-form');form.elements.heading.value='Introducción';form.dispatchEvent(new w.Event('submit',{cancelable:true,bubbles:true}));assert.equal(show.narrative[0].heading,'Introducción');dom.window.close();
});
