import {readFileSync} from 'node:fs';
import {Script,createContext} from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
const html=readFileSync(new URL('../lab/relations/index.html',import.meta.url),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
test('laboratorio: JavaScript sintácticamente válido',()=>assert.doesNotThrow(()=>new Script(script)));
test('laboratorio: demo, validación, navegación bidireccional y profundidad',()=>{
  const declarations=script.slice(0,script.indexOf('let data;'));
  const graph=script.slice(script.indexOf('function neighborhood()'),script.indexOf('function svg('));
  const context=createContext({document:{getElementById:()=>({value:'2'})}});
  new Script(declarations+'\n'+graph+'\nlet data=demo(),focus="P900001";const node=id=>data.nodes.find(n=>n.id===id);globalThis.result={demo:valid(data),neighbors:[...neighborhood()],validate:valid};').runInContext(context);
  const {demo,neighbors,validate}=context.result;
  assert.equal(demo.nodes.length,7);
  assert.ok(neighbors.some(([id,d])=>id==='TX000001'&&d===1));
  assert.ok(neighbors.some(([id,d])=>id==='TX000002'&&d===2));
  assert.throws(()=>validate({...demo,edges:[...demo.edges,{from:'P900001',to:'TX000001',type:'Cita'}]}),/duplicada/);
  assert.throws(()=>validate({...demo,edges:[...demo.edges,{from:'P900001',to:'P999999',type:'Cita'}]}),/inválida/);
});
test('laboratorio: almacenamiento aislado y sin conexiones remotas',()=>{
 assert.match(script,/prodigo-knowledge-graph-experimental-v1/);
 assert.doesNotMatch(script,/\bfetch\s*\(|XMLHttpRequest|createClient\s*\(/);
});


test('laboratorio: buscador en el grafo enlaza sin cambiar el centro y evita duplicados',async()=>{
 const {JSDOM}=await import('jsdom');
 const dom=new JSDOM(html,{url:'https://lab.example/',runScripts:'dangerously'});
 try{
  const d=dom.window.document, get=id=>d.getElementById(id);
  const q=get('graphQuery');
  q.value='estudio de soportes';q.dispatchEvent(new dom.window.Event('input'));
  assert.equal(get('graphResults').hidden,false);
  const add=get('graphResults').querySelector('.addlink');
  assert.ok(add);assert.equal(add.disabled,false);add.click();
  assert.match(get('graphContext').textContent,/TX000001/);
  const stored=JSON.parse(dom.window.localStorage.getItem('prodigo-knowledge-graph-experimental-v1'));
  assert.equal(stored.edges.filter(e=>e.from==='TX000001'&&e.to==='TX000003').length,1);
  assert.equal(get('graphResults').querySelector('.addlink').disabled,true);
  assert.equal(get('graphResults').hidden,false);
  get('graphResults').querySelector('.resultname').click();
  assert.match(get('graphContext').textContent,/TX000003/);
  assert.equal(get('graphResults').hidden,true);
  q.value='TX000001';q.dispatchEvent(new dom.window.Event('input'));
  assert.equal(get('graphResults').querySelector('.addlink').disabled,true);
  get('graphKind').value='object';get('graphKind').dispatchEvent(new dom.window.Event('change'));
  assert.equal(get('graphResults').querySelectorAll('.addlink').length,0);
 }finally{dom.window.close()}
});


test('laboratorio: mesas independientes, incorporación sin relación y conexión libre',async()=>{
 const {JSDOM}=await import('jsdom');
 const dom=new JSDOM(html,{url:'https://lab.example/',runScripts:'dangerously',beforeParse(w){w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false}}});
 try{
 const d=dom.window.document,get=id=>d.getElementById(id), stored=()=>JSON.parse(dom.window.localStorage.getItem('prodigo-knowledge-graph-experimental-v1'));
 get('spaceNew').click();get('fields').querySelector('input').value='Mesa Bixio';get('form').dispatchEvent(new dom.window.Event('submit',{cancelable:true}));
 let a=stored(),id=a.activeSpace;assert.ok(id);assert.equal(a.spaces[0].name,'Mesa Bixio');assert.equal(a.spaces[0].members.length,0);
 get('graphQuery').value='TX000001';get('graphQuery').dispatchEvent(new dom.window.Event('input'));get('graphResults').querySelector('.spaceadd').click();
 const count=a.edges.length;
 get('graphQuery').value='P900003';get('graphQuery').dispatchEvent(new dom.window.Event('input'));
 get('graphResults').querySelector('.spaceadd').click();a=stored();assert.equal(a.edges.length,count);assert.ok(a.spaces[0].members.includes('P900003'));
 get('spaceLink').click();
 const target=get('graph').querySelector('[data-node-id="P900003"]');
 target.dispatchEvent(new dom.window.KeyboardEvent('keydown',{key:'Enter'}));
 a=stored();assert.equal(a.edges.length,count+1);assert.ok(a.edges.some(e=>e.from==='TX000001'&&e.to==='P900003'));
 get('spaceSelect').value='';get('spaceSelect').dispatchEvent(new dom.window.Event('change'));assert.equal(stored().activeSpace,'');
 get('spaceSelect').value=id;get('spaceSelect').dispatchEvent(new dom.window.Event('change'));assert.equal(stored().spaces[0].members.length,2);
 get('graph').querySelector('[data-node-id="P900003"]').dispatchEvent(new dom.window.KeyboardEvent('keydown',{key:'Enter'}));
 get('spaceRemove').click();a=stored();assert.equal(a.spaces[0].members.length,1);assert.equal(a.edges.length,count+1);assert.ok(a.nodes.some(n=>n.id==='P900003'));
 }finally{dom.window.close()}
});


test('laboratorio: fechas históricas y cronologías independientes de la ficha',async()=>{
 const {JSDOM}=await import('jsdom');
 const dom=new JSDOM(html,{url:'https://lab.example/',runScripts:'dangerously',beforeParse(w){w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false}}});
 try{
 const d=dom.window.document,get=id=>d.getElementById(id), stored=()=>JSON.parse(dom.window.localStorage.getItem('prodigo-knowledge-graph-experimental-v1'));
 const submit=()=>get('form').dispatchEvent(new dom.window.Event('submit',{cancelable:true}));
 get('spaceNew').click();get('fields').querySelector('input').value='Cronología de prueba';submit();
 get('timelineNew').click();get('fields').querySelector('input').value='1880–1920';submit();
 let a=stored();assert.equal(a.spaces[0].axes.length,1);assert.equal(a.spaces[0].members.length,0);
 get('graphQuery').value='P900001';get('graphQuery').dispatchEvent(new dom.window.Event('input'));
 [...get('graphResults').querySelectorAll('button')].find(b=>b.textContent==='A línea').click();
 const f=get('fields').querySelector('input');assert.equal(f.value,'ca. 1890');f.value='1891–1893';submit();
 a=stored();assert.equal(a.spaces[0].placements.P900001.date,'1891–1893');
 assert.equal(a.nodes.find(n=>n.id==='P900001').historicalDate,'ca. 1890');
 assert.ok(get('graph').querySelector('.timeline-axis'));
 get('thumbToggle').click();assert.equal(get('thumbToggle').getAttribute('aria-pressed'),'false');
 get('spaceRemove').click();a=stored();assert.equal(a.spaces[0].placements.P900001,undefined);assert.ok(a.nodes.some(n=>n.id==='P900001'));
 }finally{dom.window.close()}
});


test('laboratorio: cliente real solamente lee catálogo y fotos, y autentica',async()=>{
 const live=readFileSync(new URL('../lab/relations/live.js',import.meta.url),'utf8'), calls=[];
 const mock=async(url,options)=>{calls.push([url,options]);let result;
 if(url.includes('/auth/v1/token'))result={access_token:'test-token',refresh_token:'test-refresh',expires_in:3600};
 else if(url.endsWith('/auth/v1/user'))result={id:'user-test'};
 else if(url.includes('/inventory_members?'))result=[{user_id:'user-test',display_name:'Test'}];
 else if(url.includes('/inventory_items?'))result=[{code:'P001234',category:'Fotografía',guided_details:{fields:{'Título':'Retrato','Autor':'Bixio'}},manufacture_date:'ca. 1900',photo_path:'test/photo.jpg'}];
 else if(url.includes('/research_texts?'))result=[{id:'text-id',code:'TX000001',title:'Nota real'}];
 else if(url.includes('/research_links?'))result=[{text_id:'text-id',object_code:'P001234'}];
 else if(url.includes('/storage/v1/object/authenticated/'))return new Response(new Blob(['photo']),{status:200});
 else throw Error('Unexpected request '+url);
 return new Response(JSON.stringify(result),{status:200});
 };
 const context=createContext({URLSearchParams,fetch:mock});new Script(readFileSync(new URL('../js/object-search.js',import.meta.url),'utf8')).runInContext(context);new Script(live).runInContext(context);
 const client=context.ProdigoLabLive.create(mock);
 await client.login('test@example.invalid','dummy');const rows=await client.inventory();await client.photo(rows[0].photo_path);assert.equal((await client.texts())[0].code,'TX000001');assert.equal((await client.links())[0].object_code,'P001234');await client.researchPhoto('11111111-1111-4111-8111-111111111111/22222222-2222-4222-8222-222222222222.jpg');
 assert.equal(context.ProdigoLabLive.makeNodes(rows)[0].title,'Retrato');
 assert.match(context.ProdigoLabLive.makeNodes(rows)[0].catalogSearch,/Bixio/);
 assert.ok(calls.filter(([url])=>url.includes('/rest/')||url.includes('/storage/')).every(([,opts])=>opts.method==='GET'));
 assert.ok(calls.every(([url])=>!url.includes('/rpc/')));
 client.close();await assert.rejects(client.inventory(),/Ingresá/);
});
test('pizarra: lectura de TX definitivos y vínculos oficiales, nuevas relaciones solo locales',async()=>{
 const {JSDOM}=await import('jsdom');
 let currentTitle='Investigación real',queries=0;
 const dom=new JSDOM(html,{url:'http://localhost:3000/',runScripts:'dangerously',beforeParse(w){
  w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false};
  w.confirm=()=>true;
  w.ProdigoLabLive={create:()=>({login:async()=>({user_id:'u1',display_name:'Test'}),inventory:async()=>{queries++;return [{id:'object-a',code:'P001234'},{id:'object-b',code:'P001235'}]},texts:async()=>[{id:'uuid1',code:'TX000001',title:currentTitle,body:'Texto definitivo'}],links:async()=>[{text_id:'uuid1',object_code:'P001234',relation:'Documenta'}],itemRelations:async()=>[{source_id:'object-a',target_id:'object-b',relation:'Es parte de'}],machineDocuments:async()=>[{inventory_code:'P001234',documents:[{targetId:'P001235',relation:'No pertenece al ejemplar'}]}],close(){}}),makeNodes:()=>[{id:'P001234',kind:'object',title:'Objeto real',type:'Fotografía',catalogSearch:'Bixio'},{id:'P001235',kind:'object',title:'Otra máquina'}]};
 }});
 try{
 const d=dom.window.document,get=id=>d.getElementById(id),w=dom.window;
 get('loginShow').click();get('liveUser').value='test';get('livePass').value='dummy';await get('liveLogin').onsubmit({preventDefault(){}});
 assert.match(get('connectionLabel').textContent,/solo lectura/);assert.equal(get('livePass').value,'');assert.equal(get('new').hidden,true);
 assert.match(get('list').textContent,/Investigación real/);assert.match(get('list').textContent,/Objeto real/);
 const pick=code=>[...get('list').querySelectorAll('button')].find(x=>x.textContent.includes(code)).click();
 pick('TX000001');assert.match(get('details').textContent,/Texto definitivo/);assert.match(get('details').textContent,/Objeto real/);
 [...get('details').querySelectorAll('button')].find(x=>x.textContent==='Ver vínculo registrado').click();assert.doesNotMatch(get('details').textContent,/Desvincular|Editar relación/);
 get('graphQuery').value='P001235';get('graphQuery').dispatchEvent(new w.Event('input'));get('graphResults').querySelector('.spaceadd').click();
 const key='prodigo-pizarras-local-v2:u1';let saved=JSON.parse(w.localStorage.getItem(key));assert.ok(saved.spaces[0].members.includes('P001235'));assert.equal(saved.edges.length,0);assert.equal(saved.nodes,undefined);
  const manualId=saved.activeSpace;
  get('spaceSelect').value='__network__';get('spaceSelect').dispatchEvent(new w.Event('change'));
  assert.match(get('graphCount').textContent,/3 nodos · 3 relaciones · 1 grupo/);
  assert.equal(get('graph').querySelectorAll('[data-node-id]').length,3);
  assert.equal(get('graph').querySelectorAll('[data-edge-from]').length,3);
  assert.equal(get('spaceSelect').value,'__network__');
  get('graphQuery').value='P001235';get('graphQuery').dispatchEvent(new w.Event('input'));
  assert.equal(get('graphResults').querySelectorAll('.spaceadd,.addlink').length,0);
  get('graphClose').click();
  assert.deepEqual(JSON.parse(w.localStorage.getItem(key)),saved);
  get('spaceSelect').value=manualId;get('spaceSelect').dispatchEvent(new w.Event('change'));
  assert.ok(JSON.parse(w.localStorage.getItem(key)).spaces[0].members.includes('P001235'));
 currentTitle='Investigación actualizada';await get('liveRefresh').onclick();assert.ok(queries>=2);assert.match(get('list').textContent,/Investigación actualizada/);assert.ok(JSON.parse(w.localStorage.getItem(key)).spaces[0].members.includes('P001235'));
 get('liveClose').click();assert.match(get('connectionLabel').textContent,/ficticios/);assert.doesNotMatch(get('list').textContent,/Objeto real/);
 }finally{dom.window.close()}
});

test('laboratorio: añadir sin enlaces desde explorador y arrastrar con eventos táctiles',async()=>{
 const {JSDOM}=await import('jsdom');
 const dom=new JSDOM(html,{url:'https://lab.example/',runScripts:'dangerously',beforeParse(w){w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false}}});
 try{
 const w=dom.window,d=w.document,get=id=>d.getElementById(id),stored=()=>JSON.parse(w.localStorage.getItem('prodigo-knowledge-graph-experimental-v1'));
 function add(id){get('graphQuery').value=id;get('graphQuery').dispatchEvent(new w.Event('input'));get('graphResults').querySelector('.spaceadd').click()}
 add('TX000001');add('P900003');let a=stored(),mesa=a.spaces[0],count=a.edges.length;assert.equal(mesa.members.length,2);assert.equal(count,7);
 const graph=get('graph'),v=graph.getAttribute('viewBox').split(' ').map(Number);graph.getBoundingClientRect=()=>({width:v[2],height:v[3]});
 const p=mesa.positions.TX000001,q=mesa.positions.P900003;
 function pointer(target,type,x,y){const ev=new w.MouseEvent(type,{bubbles:true,cancelable:true,button:0,clientX:x,clientY:y});Object.defineProperty(ev,'pointerId',{value:7});Object.defineProperty(ev,'pointerType',{value:'touch'});target.dispatchEvent(ev)}
 pointer(graph.querySelector('[data-node-id="TX000001"]'),'pointerdown',100,100);
 pointer(graph,'pointermove',100+q[0]-p[0],100+q[1]-p[1]);
 assert.ok(graph.querySelector('[data-node-id="P900003"].drop-target'));
 pointer(graph,'pointerup',100+q[0]-p[0],100+q[1]-p[1]);
 assert.equal(get('modalTitle').textContent,'Acción entre nodos');assert.equal(stored().edges.length,count);
 get('form').dispatchEvent(new w.Event('submit',{cancelable:true}));
 a=stored();assert.equal(a.edges.length,count+1);assert.ok(a.edges.some(e=>e.from==='TX000001'&&e.to==='P900003'));
 assert.notDeepEqual(a.spaces[0].positions.TX000001,p);
 }finally{dom.window.close()}
});


test('pizarra: miniaturas sin etiquetas, tamaños independientes del zoom y títulos completos en varias líneas',async()=>{
 const {JSDOM}=await import('jsdom');
 const dom=new JSDOM(html,{url:'https://lab.example/',runScripts:'dangerously'});
 try{
 const w=dom.window,d=w.document,get=id=>d.getElementById(id),card=()=>get('graph').querySelector('[data-node-id="TX000001"]');
 const original=card();assert.ok(original.querySelector('.node-placeholder'));assert.equal(original.querySelectorAll('.node-title').length,0);
 assert.equal([...original.querySelectorAll('text')].map(x=>x.textContent).join(''),'i');
 const width=Number(original.querySelector('rect').getAttribute('width')),view=get('graph').getAttribute('viewBox');
 get('nodeSize').value='large';get('nodeSize').dispatchEvent(new w.Event('change'));
 assert.ok(Number(card().querySelector('rect').getAttribute('width'))>width);assert.equal(get('graph').getAttribute('viewBox'),view);
 get('thumbToggle').click();const title=card().querySelector('.node-title');assert.ok(title.querySelectorAll('tspan').length>1);assert.equal([...title.querySelectorAll('tspan')].map(x=>x.textContent).join(' '),card().querySelector('title').textContent.replace(/^TX000001 · /,''));
 assert.equal(JSON.parse(w.localStorage.getItem('prodigo-board-appearance-v1')).size,'large');
 assert.equal(JSON.parse(w.localStorage.getItem('prodigo-board-appearance-v1')).thumbnails,false);
 }finally{dom.window.close()}
});


test('pizarra: selección múltiple, fechas corregibles y ubicación masiva atómica',async()=>{
 const {JSDOM}=await import('jsdom');
 const dom=new JSDOM(html,{url:'https://lab.example/',runScripts:'dangerously',beforeParse(w){w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false}}});
 try{
 const w=dom.window,d=w.document,get=id=>d.getElementById(id),stored=()=>JSON.parse(w.localStorage.getItem('prodigo-knowledge-graph-experimental-v1'));
 const submit=()=>get('form').dispatchEvent(new w.Event('submit',{cancelable:true}));
 get('spaceNew').click();get('fields').querySelector('input').value='Cronología múltiple';submit();
 get('timelineNew').click();get('fields').querySelector('input').value='Primera línea';submit();
 const add=id=>{get('graphQuery').value=id;get('graphQuery').dispatchEvent(new w.Event('input'));get('graphResults').querySelector('.spaceadd').click()};
 for(const id of ['P900001','P900002','TX000001'])add(id);
 const initial=stored(),mesa=initial.spaces[0];
 assert.equal(mesa.members.length,3);assert.equal(get('selectionbar').hidden,true);
 get('multiToggle').click();
 const select=id=>get('graph').querySelector('[data-node-id="'+id+'"]').dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
 select('P900001');select('P900002');assert.equal(get('selectionCount').textContent,'2 seleccionados');
 assert.equal(get('graph').querySelectorAll('.multi-selected').length,2);
 select('P900002');assert.equal(get('selectionCount').textContent,'1 seleccionados');
 get('selectAll').click();assert.equal(get('selectionCount').textContent,'3 seleccionados');
 get('batchPlace').click();assert.equal(get('modal').open,true);
 assert.equal(get('batch-P900001').value,initial.nodes.find(n=>n.id==='P900001').historicalDate);
 get('batch-P900001').value='1891–1893';get('batch-P900002').value='3000';get('batch-TX000001').value='';
 submit();assert.ok(get('error').textContent);assert.deepEqual(stored().spaces[0].placements||{},mesa.placements||{});
 get('batch-P900002').value='ca. 1901';submit();
 const final=stored(),placed=final.spaces[0].placements;assert.equal(placed.P900001.date,'1891–1893');assert.equal(placed.P900002.date,'ca. 1901');assert.equal(placed.TX000001,undefined);
 assert.deepEqual(final.nodes,initial.nodes);assert.deepEqual(final.edges,initial.edges);assert.equal(get('selectionbar').hidden,true);
 get('multiToggle').click();get('selectAll').click();get('selectNone').click();assert.equal(get('batchPlace').disabled,true);get('endSelection').click();assert.equal(get('selectionbar').hidden,true);
 }finally{dom.window.close()}
});


test('cronología editable: estilo, distribución balanceada, preferencias manuales y fechas intactas',async()=>{
 const {JSDOM}=await import('jsdom');
 const dom=new JSDOM(html,{url:'https://lab.example/',runScripts:'dangerously',beforeParse(w){w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false};w.confirm=()=>true}});
 try{
 const w=dom.window,d=w.document,get=id=>d.getElementById(id),stored=()=>JSON.parse(w.localStorage.getItem('prodigo-knowledge-graph-experimental-v1'));
 const submit=()=>get('form').dispatchEvent(new w.Event('submit',{cancelable:true}));
 const fieldBy=label=>get([...get('fields').querySelectorAll('label')].find(l=>l.textContent===label).htmlFor);
 const ids=['P900001','P900002','P900003','P900004'];
 get('spaceNew').click();get('fields').querySelector('input').value='Distribución';submit();
 get('timelineNew').click();fieldBy('Título').value='Cronología';submit();
 for(const id of ids){get('graphQuery').value=id;get('graphQuery').dispatchEvent(new w.Event('input'));get('graphResults').querySelector('.spaceadd').click()}
 get('multiToggle').click();get('selectAll').click();get('batchPlace').click();
 for(const id of ids)get('batch-'+id).value='1900';submit();
 const before=stored(),axis=before.spaces[0].axes[0];
 const point=id=>get('graph').querySelector('[data-node-id="'+id+'"]').getAttribute('transform').match(/translate\(([^ ]+) ([^)]+)\)/).slice(1).map(Number);
 const sides=()=>ids.map(id=>point(id)[1]<axis.y?'above':'below');
 assert.equal(sides().filter(v=>v==='above').length,2);assert.equal(sides().filter(v=>v==='below').length,2);
 const unique=new Set(ids.map(id=>point(id).join(',')));assert.equal(unique.size,4);
 get('graph').querySelector('.timeline-axis').dispatchEvent(new w.MouseEvent('click',{bubbles:true}));assert.equal(get('modalTitle').textContent,'Configurar cronología');
 fieldBy('Desde (año)').value='1890';fieldBy('Hasta (año)').value='1910';fieldBy('Longitud de la línea (unidades del lienzo)').value='2400';fieldBy('Grosor de la línea').value='5';fieldBy('Color de la línea').value='#112233';fieldBy('Tamaño de las etiquetas').value='18';fieldBy('Color de las etiquetas').value='#445566';fieldBy('Subdivisión principal (años; 0 = automática)').value='5';fieldBy('Subdivisión secundaria (años; 0 = ninguna)').value='1';fieldBy('Modo').value='below';submit();
 assert.ok(sides().every(x=>x==='below'));let after=stored();assert.equal(after.spaces[0].axes[0].width,2400);
 const line=get('graph').querySelector('.axisline');assert.equal(line.getAttribute('stroke'),'#112233');assert.equal(line.getAttribute('stroke-width'),'5');assert.equal(get('graph').querySelectorAll('.axis-label').length,21);assert.equal(get('graph').querySelectorAll('.axis-intermediate').length,16);assert.equal(get('graph').querySelectorAll('.axis-minor').length,16);
 get('graph').querySelector('[data-node-info="P900001"]').dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
 [...get('details').querySelectorAll('button')].find(b=>b.textContent==='↑ Arriba').click();
 assert.equal(sides()[0],'above');assert.equal(stored().spaces[0].placements.P900001.side,'above');
 get('sheetClose').click();get('timelineEdit').click();fieldBy('Desde (año)').value='1901';submit();assert.ok(get('error').textContent);assert.equal(stored().spaces[0].axes[0].start,1890);
 fieldBy('Desde (año)').value='1890';fieldBy('Modo').value='above';fieldBy('Restablecer posiciones manuales al aplicar').checked=true;submit();assert.ok(sides().every(x=>x==='above'));assert.equal(stored().spaces[0].placements.P900001.side,undefined);
 get('multiToggle').click();get('selectAll').click();get('batchSide').click();fieldBy('Ubicación').value='below';submit();assert.ok(sides().every(x=>x==='below'));assert.ok(ids.every(id=>stored().spaces[0].placements[id].side==='below'));
 assert.deepEqual(stored().nodes,before.nodes);assert.deepEqual(stored().edges,before.edges);assert.ok(ids.every(id=>stored().spaces[0].placements[id].date==='1900'));
 }finally{dom.window.close()}
});

test('cronología: etiquetas intermedias y color común solo para años repetidos',async()=>{
 const {JSDOM}=await import('jsdom');
 const dom=new JSDOM(html,{url:'https://lab.example/',runScripts:'dangerously',beforeParse(w){w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false}}});
 try{
 const w=dom.window,d=w.document,get=id=>d.getElementById(id),submit=()=>get('form').dispatchEvent(new w.Event('submit',{cancelable:true}));
 const fieldBy=label=>get([...get('fields').querySelectorAll('label')].find(l=>l.textContent===label).htmlFor);
 get('spaceNew').click();get('fields').querySelector('input').value='Grupos';submit();
 get('timelineNew').click();fieldBy('Título').value='Años';fieldBy('Desde (año)').value='1900';fieldBy('Hasta (año)').value='1910';fieldBy('Etiquetas intermedias').value='1';fieldBy('Resaltar años repetidos').value='both';fieldBy('Mostrar cantidad de nodos por año').checked=true;submit();
 for(const id of ['P900001','P900002','P900003','P900004']){get('graphQuery').value=id;get('graphQuery').dispatchEvent(new w.Event('input'));get('graphResults').querySelector('.spaceadd').click()}
 get('multiToggle').click();get('selectAll').click();get('batchPlace').click();
 for(const id of ['P900001','P900002'])get('batch-'+id).value='1904';get('batch-P900003').value='1905';get('batch-P900004').value='1904–1905';submit();
 const g=get('graph'),border=id=>g.querySelector('[data-node-id="'+id+'"] rect').getAttribute('data-year-color');
 assert.equal(g.querySelectorAll('.axis-label').length,11);assert.ok(g.querySelector('.axis-intermediate[data-year="1904"]'));
 assert.ok(border('P900001'));assert.equal(border('P900001'),border('P900002'));assert.equal(border('P900003'),'');assert.equal(border('P900004'),'');
 assert.equal(g.querySelectorAll('.year-band').length,1);assert.equal(g.querySelector('.year-count text').textContent,'2');
 get('timelineEdit').click();fieldBy('Etiquetas intermedias').value='-1';fieldBy('Resaltar años repetidos').value='none';submit();
 assert.equal(g.querySelectorAll('.axis-intermediate').length,0);assert.equal(g.querySelectorAll('.year-band').length,0);assert.equal(border('P900001'),'');
 }finally{dom.window.close()}
});

