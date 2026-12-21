
(function(){
 const root=document.getElementById('pv-cubo');
 const $=id=>root.querySelector('#pv-'+id);
 const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const api=ProdigoCubes.create();
 let cube=null,records=[],byId={},textIndex=[],faces=ProdigoCubes.blankFaces();
 const textCache=new Map(),photoCache=new Map(),photoPending=new Map();
 let saving=false,loading=false,member=null;
 const validImage=v=>typeof v==='string'&&/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v)?v:'';
 const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const imageFor=(id,full=false)=>photoCache.get((full?'full:':'thumb:')+id)||'';
 function setTip(text='Deslizá para girar'){$('tip').textContent=text}
 function refreshScene(){if(cube&&!gesture&&!busy&&!editing&&!loading)show()}
 async function loadPhoto(id,full=false){
  const r=byId[id],key=(full?'full:':'thumb:')+id;
  if(!r?.photo_path||photoCache.has(key))return;
  if(photoPending.has(key))return photoPending.get(key);
  const promise=api.photo(r.photo_path,!full).then(blob=>{
   if(blob.type&&/^image\/(jpeg|png|webp|gif)$/.test(blob.type))photoCache.set(key,URL.createObjectURL(blob));
  }).catch(()=>{}).finally(()=>photoPending.delete(key));
  photoPending.set(key,promise);return promise;
 }
 async function media(){
  const tasks=[];
  for(const face of Object.values(faces)){
   if(face.kind==='text'&&face.textId&&!textCache.has(face.textId))tasks.push(async()=>{try{textCache.set(face.textId,await api.text(face.textId));}catch{}});
   if(face.kind==='image'&&face.imageItem)tasks.push(()=>loadPhoto(face.imageItem,true));
   if(face.kind==='items')for(const id of (face.items||[]))tasks.push(()=>loadPhoto(id));
  }
  for(let i=0;i<tasks.length;i+=4){await Promise.all(tasks.slice(i,i+4).map(fn=>fn()));refreshScene()}
 }
 function textPages(text){
  const cam=$('camera'),chars=Math.max(14,Math.floor((cam.clientWidth-42)/8)),lines=Math.max(4,Math.floor((cam.clientHeight-165)/23)),max=Math.max(150,Math.min(760,chars*lines));
  let v=String(text||'').trim(),out=[];
  while(v.length>max){let cut=v.lastIndexOf(' ',max);if(cut<max*.55)cut=max;out.push(v.slice(0,cut).trim());v=v.slice(cut).trim();}
  out.push(v);return out;
 }
 const names={front:'Frontal',right:'Derecha',back:'Posterior',left:'Izquierda',top:'Superior',bottom:'Inferior'};
 const types={cover:'Portada',text:'Texto',image:'Imagen',dates:'Fechas',items:'Ítems',blank:'Vacía'};
 const vectors={front:[0,0,1],right:[1,0,0],back:[0,0,-1],left:[-1,0,0],top:[0,1,0],bottom:[0,-1,0]};
 const negative=v=>v.map(x=>-x);
 const getId=v=>Object.keys(vectors).find(id=>vectors[id].every((x,i)=>x===v[i]));
 let orientation={f:vectors.front,r:vectors.right,u:vectors.top};
 const next=(dir,o=orientation)=>{const {f,r,u}=o;return dir==='left'?{f:r,r:negative(f),u}:dir==='right'?{f:negative(r),r:f,u}:dir==='up'?{f:negative(u),r,u:f}:{f:u,r,u:negative(f)}};
 let editing=false,draft=null,gesture=null,busy=false,progress=0,transition=null;
 const pages={};
 const faceId=()=>getId(orientation.f);
 function pageButtons(id,current,all){
  return all>1?'<div class="page-buttons"><button type="button" data-page="-1" data-face="'+id+'" aria-label="Página anterior" '+(current===0?'disabled':'')+'>‹</button><span>'+(current+1)+' / '+all+'</span><button type="button" data-page="1" data-face="'+id+'" aria-label="Página siguiente" '+(current===all-1?'disabled':'')+'>›</button></div>':'';
 }
 function faceHTML(id){
  const f=faces[id]||{kind:'blank'},title=e(f.title),body=e(f.body||''),note=e(f.note||'');
  const base='<div class="face-inner">';
  if(f.kind==='cover')return '<div class="face cover">'+base+'<h2>'+title+'</h2>'+(body?'<div class="body">'+body+'</div>':'')+(note?'<div class="line"></div><div class="small">'+note+'</div>':'')+'</div></div>';
  if(f.kind==='text'){
   const tx=f.textId?textCache.get(f.textId):null,meta=f.textId?(tx?.code||textIndex.find(t=>t.id===f.textId)?.code||'TX no disponible'):note;
   const portions=textPages(f.textId?(tx?.body||(textCache.has(f.textId)?'Texto no disponible.':'Cargando texto…')):f.body);
   const p=Math.min(pages[id]||0,portions.length-1);
   return '<div class="face textual">'+base+(meta?'<div class="small">'+e(meta)+'</div>':'')+'<h2>'+e(f.title||tx?.title||'')+'</h2><div class="body">'+e(portions[p])+'</div>'+pageButtons(id,p,portions.length)+'</div></div>';
  }
  if(f.kind==='image'){
   const url=f.imageItem?imageFor(f.imageItem,true):validImage(f.image);
   return url?'<div class="face picture"><img alt="'+title+'" src="'+e(url)+'">'+(title?'<div class="caption">'+title+'</div>':'')+'</div>':'<div class="face placeholder"><div class="frame">Imagen</div>'+(title?'<h2>'+title+'</h2>':'')+'<div class="small">'+(f.imageItem?'Imagen de inventario · '+e(byId[f.imageItem]?.code||'No disponible'):'Asigná una imagen a esta cara')+'</div></div>';
  }
  if(f.kind==='dates'){
   const dates=Array.isArray(f.dates)?f.dates:[],size=$('camera').clientHeight<400?3:5,all=Math.max(1,Math.ceil(dates.length/size)),p=Math.min(pages[id]||0,all-1),slice=dates.slice(p*size,p*size+size);
   return '<div class="face">'+base+(title?'<h2>'+title+'</h2>':'')+'<div class="dates">'+slice.map(d=>'<div class="date-row"><strong>'+e(d[0])+'</strong><span>'+e(d[1])+'</span></div>').join('')+'</div>'+pageButtons(id,p,all)+'</div></div>';
  }
  if(f.kind==='items'){
   const ids=Array.isArray(f.items)?f.items:[],size=$('camera').clientWidth<500||$('camera').clientHeight<400?3:4,all=Math.max(1,Math.ceil(ids.length/size)),p=Math.min(pages[id]||0,all-1),slice=ids.slice(p*size,p*size+size);
   return '<div class="face">'+base+(title?'<h2>'+title+'</h2>':'')+'<div>'+slice.map(itemId=>{const x=byId[itemId],url=imageFor(itemId);return '<div class="item-row">'+(url?'<img class="thumb" alt="" src="'+e(url)+'">':'<span class="thumb none"></span>')+'<div><div class="item-title">'+e(x?.title||'Ítem no disponible')+'</div><div class="item-code">'+e(x?.code||'')+'</div></div><div class="item-year">'+e(x?.manufacture_date||'')+'</div></div>'}).join('')+'</div>'+(!ids.length?'<div class="small">Sin ítems asignados</div>':'')+pageButtons(id,p,all)+'</div></div>';
  }
  return '<div class="face placeholder"><h2>'+(title||'Cara vacía')+'</h2><div class="small">Podés asignarle contenido</div></div>';
 }
 function updateStatus(){const id=faceId();$('status').textContent=names[id]+' · '+(types[faces[id]?.kind]||'Vacía');}
 function scene(length){
  const rig=$('rig'),W=$('camera').clientWidth,H=$('camera').clientHeight,D=length;
  const current=orientation;
  const box=[
   {pos:'front',id:getId(current.f),w:W,h:H,t:'translateZ('+D/2+'px)'},
   {pos:'right',id:getId(current.r),w:D,h:H,t:'rotateY(90deg) translateZ('+W/2+'px)'},
   {pos:'back',id:getId(negative(current.f)),w:W,h:H,t:'rotateY(180deg) translateZ('+D/2+'px)'},
   {pos:'left',id:getId(negative(current.r)),w:D,h:H,t:'rotateY(-90deg) translateZ('+W/2+'px)'},
   {pos:'top',id:getId(current.u),w:W,h:D,t:'rotateX(90deg) translateZ('+H/2+'px)'},
   {pos:'bottom',id:getId(negative(current.u)),w:W,h:D,t:'rotateX(-90deg) translateZ('+H/2+'px)'}
  ];
  rig.style.transition='none';
  rig.innerHTML=box.map(b=>faceHTML(b.id)).join('');
  const elements=rig.querySelectorAll('.face');
  box.forEach((b,i)=>{
   const f=elements[i];
   Object.assign(f.style,{width:b.w+'px',height:b.h+'px',left:(W-b.w)/2+'px',top:(H-b.h)/2+'px',right:'auto',bottom:'auto',transform:b.t});
   f.dataset.pos=b.pos;
   if(b.pos!=='front'){f.setAttribute('aria-hidden','true');f.inert=true}
  });
  rig.style.transform='translateZ('+(-D/2)+'px)';
  $('camera').style.transform='rotateX(-6deg) rotateY(-7deg) scale(1)';
 }
 function show(){
  const camera=$('camera'),w=camera.clientWidth,h=camera.clientHeight;
  if(w>0&&h>0)scene(Math.min(w,h));
  updateStatus();
 }
 function setup(dir){
  const camera=$('camera'),horizontal=dir==='left'||dir==='right',dim=horizontal?camera.clientWidth:camera.clientHeight,depth=dim/2;
  const target=next(dir),axis=horizontal?'Y':'X',sign=(dir==='left'||dir==='down')?-1:1;
  const incoming=dir==='left'?'right':dir==='right'?'left':dir==='up'?'bottom':'top';
  scene(dim);
  transition={dir,target,axis,sign,depth,dim,incoming};
  updateAngle(0);
 }
 function updateAngle(p){
  progress=Math.max(0,Math.min(1,p));const t=transition;
  if(!t)return;
  const rig=$('rig'),camera=$('camera');
  rig.style.transform='translateZ('+(-t.depth)+'px) rotate'+t.axis+'('+(t.sign*progress*90)+'deg)';
  // A small zoom-out at the middle of the turn keeps the corners visible.
  const scale=1-.16*Math.sin(Math.PI*progress);
  camera.style.transform='rotateX(-6deg) rotateY(-7deg) scale('+scale+')';
  const f=rig.querySelector('[data-pos=front]'),n=rig.querySelector('[data-pos='+t.incoming+']');
  if(f)f.style.setProperty('--shading',String(.32*progress));
  if(n)n.style.setProperty('--shading',String((t.incoming==='right'?.65:t.incoming==='top'?.25:.5)*(1-progress)));
 }
 function finish(commit){
  if(!transition)return;
  busy=true;const t=transition,from=progress,to=commit?1:0;
  const reduced=window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  const duration=reduced?0:Math.max(100,Math.round(255*Math.abs(to-from)));
  const start=performance.now();
  function complete(){
   if(commit)orientation=t.target;
   transition=null;progress=0;busy=false;show();
  }
  if(!duration){updateAngle(to);complete();return}
  function animate(now){
   const a=Math.min(1,Math.max(0,(now-start)/duration)),ease=1-Math.pow(1-a,3);
   updateAngle(from+(to-from)*ease);
   if(a<1)requestAnimationFrame(animate);else complete();
  }
  requestAnimationFrame(animate);
 }
 function turn(dir){
  if(editing||busy||gesture||loading||!cube)return;
  setup(dir);$('rig').getBoundingClientRect();finish(true);
 }
 $('stage').addEventListener('pointerdown',ev=>{
  if(editing||busy||gesture||loading||!cube||ev.button!==0||ev.target.closest('button'))return;
  gesture={x:ev.clientX,y:ev.clientY,time:performance.now(),dir:null,id:ev.pointerId};$('stage').setPointerCapture(ev.pointerId);
 });
 $('stage').addEventListener('pointermove',ev=>{
  if(!gesture||gesture.id!==ev.pointerId||busy)return;
  const dx=ev.clientX-gesture.x,dy=ev.clientY-gesture.y;
  if(!gesture.dir&&Math.max(Math.abs(dx),Math.abs(dy))>9){
   gesture.dir=Math.abs(dx)>=Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');
   setup(gesture.dir);$('stage').classList.add('drag');
  }
  if(gesture.dir){
   const t=transition,delta=gesture.dir==='left'?-dx:gesture.dir==='right'?dx:gesture.dir==='up'?-dy:dy;
   updateAngle(delta/t.dim);
  }
 });
 function end(ev,cancel=false){
  if(!gesture||gesture.id!==ev.pointerId)return;
  const g=gesture;gesture=null;$('stage').classList.remove('drag');
  if($('stage').hasPointerCapture(ev.pointerId))$('stage').releasePointerCapture(ev.pointerId);
  if(g.dir){
   const elapsed=Math.max(1,performance.now()-g.time),velocity=(progress*transition.dim)/elapsed;
   finish(!cancel&&(progress>=.16||(progress>.075&&velocity>.42)));
  }
 }
 $('stage').addEventListener('pointerup',ev=>end(ev));
 $('stage').addEventListener('pointercancel',ev=>end(ev,true));
 root.querySelectorAll('[data-dir]').forEach(b=>b.addEventListener('click',()=>turn(b.dataset.dir)));
 root.addEventListener('keydown',ev=>{
  if(editing||ev.target.matches('input,textarea,select,button'))return;
  const dir={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'}[ev.key];
  if(dir){ev.preventDefault();turn(dir)}
 });
 $('stage').addEventListener('click',ev=>{
  const b=ev.target.closest('[data-page]');if(!b||busy||editing)return;
  const id=b.dataset.face;pages[id]=Math.max(0,(pages[id]||0)+Number(b.dataset.page));show();
 });
 function refreshForm(){
  const k=$('kind').value;
  $('fieldtext').hidden=k!=='text'&&k!=='cover';
  $('textref').hidden=k!=='text';
  $('body').disabled=k==='text'&&!!$('textref').value;
  $('fielddates').hidden=k!=='dates';
  $('fieldimage').hidden=k!=='image';
  $('fielditems').hidden=k!=='items';
  if(k==='items')renderRecords();if(k==='image')renderImageOptions();
 }
 function useCube(row){
  cube=row;faces={...ProdigoCubes.blankFaces(),...row.faces};
  Object.keys(pages).forEach(k=>delete pages[k]);
 }
 async function openCube(id){
  if(loading||saving||gesture||busy||editing)return;
  loading=true;setTip('Abriendo cubo…');
  try{useCube(await api.cube(id));orientation={f:vectors.front,r:vectors.right,u:vectors.top};$('cubes').value=cube.id;setTip();show();media()}
  catch(err){setTip(err.message||'No se pudo abrir.');if(cube)$('cubes').value=cube.id}
  finally{loading=false}
 }
 async function listCubes(){
  const list=await api.list();
  $('cubes').innerHTML=list.map(c=>'<option value="'+e(c.id)+'">'+e(c.name)+'</option>').join('');
  return list;
 }
 async function init(){
  $('login').hidden=true;$('accessmessage').textContent='Cargando cubos de Pródigo…';
  const [rows,txs]=await Promise.all([api.inventory(),api.texts()]);
  const activeRows=rows.filter(r=>/^[PE]\d{6}$/.test(r.current_code||r.code));
  const mapped=activeRows.map(r=>({...r,code:r.current_code||r.code}));
  const nodes=ProdigoObjectSearch.makeNodes(mapped,{includeExternal:true});
  const nmap=Object.fromEntries(nodes.map(n=>[n.id,n]));
  records=mapped.map(r=>({...r,title:nmap[r.code]?.title||r.category||r.code,search:nmap[r.code]?.catalogSearch||''}));
  byId=Object.fromEntries(records.map(r=>[r.id,r]));textIndex=txs;
  const list=await listCubes();
  $('access').hidden=true;$('app').hidden=false;
  if(list.length)await openCube(list[0].id);else setTip('Creá tu primer cubo.');
 }
 async function startEdit(){
  if(busy||gesture||loading||!cube)return;
  loading=true;setTip('Actualizando…');
  try{const row=await api.cube(cube.id);cube=row;faces={...ProdigoCubes.blankFaces(),...row.faces};show()}
  catch(err){setTip(err.message);loading=false;return}
  loading=false;setTip();editing=true;draft=JSON.parse(JSON.stringify(faces[faceId()]));
  $('editname').textContent='Cara '+names[faceId()].toLowerCase();
  $('kind').value=draft.kind;$('title').value=draft.title||'';$('body').value=draft.body||'';
  $('textref').innerHTML='<option value="">Texto libre</option>'+textIndex.map(t=>'<option value="'+e(t.id)+'">'+e(t.code+' · '+t.title)+'</option>').join('');
  $('textref').value=draft.textId||'';
  $('dates').value=(draft.dates||[]).map(d=>d.join(' | ')).join('\n');
  $('search').value='';$('file').value='';$('imagesearch').value='';
  $('editorerror').textContent='';
  $('imageinfo').textContent=draft.image?'Imagen cargada. Podés reemplazarla.':'Elegí una imagen o cargá un archivo.';
  $('edit').setAttribute('aria-expanded','true');
  refreshForm();$('editor').showModal();
 }
 function close(){
  if(saving)return;
  editing=false;draft=null;if($('editor').open)$('editor').close();
  $('edit').setAttribute('aria-expanded','false');
 }
 function renderRecords(){
  if(!draft)return;
  const q=norm($('search').value.trim());
  const found=records.filter(x=>!q||ProdigoObjectSearch.matches([x.title,x.code,x.manufacture_date,x.category,x.search].join(' '),q));
  const current=draft.items||[],selected=new Set(current);
  $('count').textContent=current.length+' seleccionados · '+found.length+' coincidencias';
  const list=[...found].sort((a,b)=>Number(selected.has(b.id))-Number(selected.has(a.id))).slice(0,8);
  $('records').innerHTML=list.map(x=>'<label class="choice"><input type="checkbox" value="'+e(x.id)+'" '+(selected.has(x.id)?'checked':'')+'><span>'+e(x.title||x.category)+'<br><small>'+e(x.code)+' · '+e(x.manufacture_date)+'</small></span></label>').join('')+(list.length?'':'<div class="desc">Sin resultados</div>');
 }
 function renderImageOptions(){
  if(!draft)return;
  const q=$('imagesearch').value.trim(),found=records.filter(r=>r.photo_path&&(!q||ProdigoObjectSearch.matches([r.title,r.code,r.search].join(' '),q)));
  const selected=byId[draft.imageItem];
  const list=[...(selected?[selected]:[]),...found.filter(r=>r.id!==selected?.id).slice(0,24)];
  $('imageitem').innerHTML='<option value="">Sin imagen de inventario</option>'+list.map(x=>'<option value="'+e(x.id)+'">'+e(x.code+' · '+x.title)+'</option>').join('');
  $('imageitem').value=draft.imageItem||'';
 }
 $('records').addEventListener('change',ev=>{if(!draft||ev.target.type!=='checkbox')return;const ids=new Set(draft.items||[]);if(ev.target.checked){if(ids.size>=100){ev.target.checked=false;$('editorerror').textContent='Máximo 100 ítems por cara.';return}ids.add(ev.target.value)}else ids.delete(ev.target.value);draft.items=[...ids];$('count').textContent=draft.items.length+' seleccionados';});
 $('search').addEventListener('input',renderRecords);
 $('imagesearch').addEventListener('input',renderImageOptions);
 $('imageitem').addEventListener('change',()=>{if(!draft)return;draft.imageItem=$('imageitem').value;if(draft.imageItem){draft.image='';$('file').value='';$('imageinfo').textContent='Imagen de inventario seleccionada.'}});
 $('kind').addEventListener('change',refreshForm);
 $('textref').addEventListener('change',refreshForm);
 async function compress(file){
  if(!file||file.size>15*1024*1024||!/^image\/(jpeg|png|webp|gif)$/.test(file.type))throw Error('Elegí JPG, PNG, WebP o GIF de hasta 15 MB.');
  const src=URL.createObjectURL(file),img=new Image();
  try{await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(Error('Imagen inválida.'));img.src=src});
   const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d'),scale=Math.min(1,1200/Math.max(img.naturalWidth,img.naturalHeight));canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));ctx.drawImage(img,0,0,canvas.width,canvas.height);
   for(const quality of [.82,.7,.55,.42,.3]){let data=canvas.toDataURL('image/webp',quality);if(!validImage(data))data=canvas.toDataURL('image/jpeg',quality);if(validImage(data)&&data.length<=205000)return data;}
   canvas.width=Math.max(1,Math.round(canvas.width*.7));canvas.height=Math.max(1,Math.round(canvas.height*.7));canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);const data=canvas.toDataURL('image/jpeg',.55);if(validImage(data)&&data.length<=205000)return data;
   throw Error('La imagen es demasiado grande para este visualizador.');
  }finally{URL.revokeObjectURL(src)}
 }
 $('file').addEventListener('change',async ev=>{
  const file=ev.target.files?.[0];if(!file||!draft)return;const current=draft;
  $('save').disabled=true;$('imageinfo').textContent='Preparando imagen…';
  try{const src=await compress(file);if(draft===current){draft.image=src;draft.imageItem='';renderImageOptions();$('imageinfo').textContent=file.name+' · Lista para guardar';}}
  catch(err){if(draft===current)$('imageinfo').textContent=err.message}
  finally{if(draft===current)$('save').disabled=false}
 });
 $('edit').addEventListener('click',startEdit);$('cancel').addEventListener('click',close);
 $('editor').addEventListener('cancel',ev=>{if(saving)ev.preventDefault();else close()});
 $('editor').addEventListener('close',()=>{if(!saving){editing=false;draft=null;$('edit').setAttribute('aria-expanded','false');$('save').disabled=false}});
 $('save').addEventListener('click',async()=>{
  if(!draft||saving||!cube)return;
  const id=faceId(),k=$('kind').value,updated={kind:k,title:$('title').value.trim()};
  if(k==='cover'){updated.body=$('body').value;updated.note=draft.kind==='cover'?draft.note||'':''}
  if(k==='text'){updated.textId=$('textref').value||null;updated.body=updated.textId?'':$('body').value}
  if(k==='dates')updated.dates=$('dates').value.split(/\n/).map(x=>x.trim()).filter(Boolean).map(x=>{const i=x.indexOf('|');return i<0?[x,'']:[x.slice(0,i).trim(),x.slice(i+1).trim()]});
  if(k==='items')updated.items=draft.items||[];
  if(k==='image'){updated.imageItem=draft.imageItem||null;updated.image=updated.imageItem?'':validImage(draft.image)}
  saving=true;$('save').disabled=true;$('cancel').disabled=true;$('editorerror').textContent='Guardando…';
  try{const row=await api.save(cube,{...faces,[id]:updated});cube=row;faces={...ProdigoCubes.blankFaces(),...row.faces};pages[id]=0;saving=false;close();show();setTip('Cara guardada');media()}
  catch(err){$('editorerror').textContent=err.message||'No se pudo guardar.'}
  finally{saving=false;$('save').disabled=false;$('cancel').disabled=false}
 });
 $('cubes').addEventListener('change',()=>openCube($('cubes').value));
 $('new').addEventListener('click',async()=>{
  if(loading||saving||editing||busy||gesture)return;
  const name=window.prompt('Nombre del nuevo cubo:')?.trim();if(!name)return;if(name.length>100){setTip('El nombre puede tener hasta 100 caracteres.');return}
  loading=true;setTip('Creando cubo…');
  try{const row=await api.newCube(name);await listCubes();useCube(row);orientation={f:vectors.front,r:vectors.right,u:vectors.top};$('cubes').value=row.id;show();setTip()}
  catch(err){setTip(err.message)}finally{loading=false}
 });
 $('login').addEventListener('submit',async ev=>{
  ev.preventDefault();const submit=ev.target.querySelector('button[type=submit]');submit.disabled=true;$('accessmessage').textContent='Ingresando…';
  try{member=await api.login($('user').value,$('password').value);$('password').value='';await init()}
  catch(err){$('login').hidden=false;$('accessmessage').textContent=err.message||'No se pudo ingresar.'}
  finally{submit.disabled=false}
 });
 async function boot(){
  try{member=await api.resume();if(member){await init();return}$('accessmessage').textContent='Ingresá con tu cuenta de Pródigo.'}
  catch(err){$('accessmessage').textContent=err.message||'No se pudo conectar.'}
  $('login').hidden=false;
 }
 if(document.fullscreenEnabled&&root.requestFullscreen){
  $('full').hidden=false;
  $('full').addEventListener('click',()=>{const promise=document.fullscreenElement?document.exitFullscreen():root.requestFullscreen();if(promise&&promise.catch)promise.catch(()=>{$('full').hidden=true;});});
 }
 if(typeof ResizeObserver!=='undefined'){const observer=new ResizeObserver(()=>{if(cube&&!busy&&!gesture&&!editing)show()});observer.observe($('camera'));}
 window.addEventListener('pagehide',()=>{for(const url of photoCache.values())URL.revokeObjectURL(url)});
 window.addEventListener('storage',ev=>{if(ev.key===ProdigoSession.storageKey&&(!ProdigoSession.get()||ProdigoSession.get().user?.id!==member?.user_id))location.reload()});
 boot();
})();
