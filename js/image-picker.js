import {api} from './editorial-api.js';
import {safeURL} from './editorial-content.js';
import {compressImage,validateImage} from './image-processing.js';
import {createMediaLibrary,mediaSources,searchable} from './media-library.js';
export function createImagePicker({service=api,library=createMediaLibrary(service),compress=compressImage}={}){
 const dialog=document.createElement('dialog');dialog.className='media-picker';dialog.setAttribute('aria-labelledby','media-title');
 dialog.innerHTML=`<header><h2 id="media-title">Insertar imagen</h2><button type="button" data-close aria-label="Cerrar selector de imágenes">Cerrar</button></header>
 <div class="media-tabs" role="tablist" aria-label="Origen de la imagen"><button type="button" id="media-tab-url" data-mode="url" role="tab" aria-controls="media-panel-url">URL</button><button type="button" id="media-tab-library" data-mode="library" role="tab" aria-controls="media-panel-library">Biblioteca Pródigo</button><button type="button" id="media-tab-upload" data-mode="upload" role="tab" aria-controls="media-panel-upload">Subir imagen</button></div>
 <p class="media-error" role="alert" hidden></p>
 <section id="media-panel-url" role="tabpanel" aria-labelledby="media-tab-url"><label>URL de la imagen<input type="url" id="media-url" placeholder="https://…"></label></section>
 <section id="media-panel-upload" role="tabpanel" aria-labelledby="media-tab-upload" hidden><label>Imagen del equipo<input type="file" id="media-file" accept="image/jpeg,image/png,image/webp"></label><p class="media-note">Se ajusta automáticamente a un máximo de 1200 px y 150 KB, conservando las proporciones.</p></section>
 <section id="media-panel-library" role="tabpanel" aria-labelledby="media-tab-library" hidden>
 <form class="media-login" hidden><p>Ingresá con tu cuenta de Pródigo para consultar las imágenes.</p><label>Usuario o correo<input name="username" autocomplete="username" required></label><label>Contraseña<input name="password" type="password" autocomplete="current-password" required></label><button type="submit">Ingresar</button></form>
 <div class="media-browser"><div class="media-filters"><label>Fuente<select id="media-source"></select></label><label>Buscar<input type="search" id="media-search" placeholder="Inventario, marca, autor, número…"></label><button type="button" id="media-refresh">Actualizar</button></div><p class="media-results" role="status"></p><div class="media-grid"></div><button type="button" id="media-more" hidden>Mostrar más</button></div>
 <p class="media-note">Se creará una copia editorial reducida. El original se conserva.</p></section>
 <div class="media-detail"><img class="media-preview" alt="Vista previa" hidden referrerpolicy="no-referrer"><div><label>Descripción de la imagen<input id="media-alt" maxlength="500"></label><label>Epígrafe<textarea id="media-caption" rows="2" maxlength="2000"></textarea></label></div></div>
 <footer><span class="media-progress" role="status"></span><button type="button" id="media-remove">Quitar imagen</button><span class="media-grow"></span><button type="button" data-close>Cancelar</button><button type="button" id="media-insert" class="media-primary">Usar imagen</button></footer>`;
 document.body.append(dialog);
 const find=selector=>dialog.querySelector(selector),byId=id=>find('#media-'+id);
 for(const [key,label]of mediaSources){const option=document.createElement('option');option.value=key;option.textContent=label;byId('source').append(option);}
 let resolveChoice=null,mode='url',selected=null,file=null,objectURL='',entries=[],limit=24,request=0,busy=false,options={};
 const error=message=>{find('.media-error').textContent=message;find('.media-error').hidden=!message;};
 function preview(url){const img=find('.media-preview');img.hidden=!url;img.removeAttribute('src');if(url){img.src=url;img.onerror=()=>{img.hidden=true;};}}
 function release(){if(objectURL){URL.revokeObjectURL(objectURL);objectURL='';}}
 function processing(value){busy=value;for(const el of dialog.querySelectorAll('button,input,select,textarea'))el.disabled=value;find('.media-progress').textContent=value?'Preparando imagen…':'';}
 function close(value=null){if(busy)return;const resolve=resolveChoice;resolveChoice=null;request++;release();dialog.close();resolve?.(value);}
 dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
 dialog.addEventListener('close',()=>{if(resolveChoice){const resolve=resolveChoice;resolveChoice=null;request++;release();resolve(null);}});
 dialog.querySelectorAll('[data-close]').forEach(button=>button.onclick=()=>close());
 async function setMode(value){
  mode=value;selected=null;file=null;byId('file').value='';release();error('');
  for(const tab of dialog.querySelectorAll('[data-mode]')){const on=tab.dataset.mode===mode;tab.setAttribute('aria-selected',String(on));tab.tabIndex=on?0:-1;}
  for(const panel of dialog.querySelectorAll('[role=tabpanel]'))panel.hidden=panel.id!=='media-panel-'+mode;
  preview(mode==='url'?safeURL(byId('url').value):'');
  if(mode==='library')await load();
 }
 dialog.querySelectorAll('[data-mode]').forEach(tab=>{
  tab.onclick=()=>setMode(tab.dataset.mode);
  tab.onkeydown=event=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();const tabs=[...dialog.querySelectorAll('[data-mode]')];let index=tabs.indexOf(tab);index=event.key==='Home'?0:event.key==='End'?tabs.length-1:(index+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;tabs[index].focus();setMode(tabs[index].dataset.mode);};
 });
 byId('url').oninput=()=>{error('');preview(safeURL(byId('url').value));};
 byId('file').onchange=()=>{error('');release();file=null;const next=byId('file').files?.[0];if(!next){preview('');return;}try{validateImage(next);file=next;objectURL=URL.createObjectURL(file);preview(objectURL);if(!byId('alt').value)byId('alt').value=file.name.replace(/\.[^.]+$/,'');}catch(err){preview('');error(err.message);}};
 async function load(refresh=false){
  const token=++request;selected=null;entries=[];byId('search').value='';limit=24;find('.media-grid').replaceChildren();byId('more').hidden=true;
  find('.media-login').hidden=service.signedIn;find('.media-browser').hidden=!service.signedIn;
  if(!service.signedIn)return;
  find('.media-results').textContent='Cargando imágenes…';
  try{const result=await library.load(byId('source').value,{refresh});if(token!==request||!dialog.open)return;entries=result;render();}
  catch(err){if(token!==request||!dialog.open)return;find('.media-results').textContent='';error(err.message);}
 }
 function render(){
  const token=++request,query=searchable(byId('search').value).trim().split(/\s+/).filter(Boolean);
  const matches=entries.filter(entry=>query.every(word=>(entry.search+' '+searchable([entry.title,entry.detail])).includes(word)));
  find('.media-results').textContent=matches.length+' '+(matches.length===1?'imagen':'imágenes');byId('more').hidden=matches.length<=limit;
  const grid=find('.media-grid');grid.replaceChildren();
  for(const entry of matches.slice(0,limit)){
   const button=document.createElement('button');button.type='button';button.className='media-card';button.setAttribute('aria-label',[entry.title,entry.detail].filter(Boolean).join(' · '));button.setAttribute('aria-pressed',String(entry.id===selected?.id));
   const img=document.createElement('img');img.alt='';img.loading='lazy';const title=document.createElement('strong');title.textContent=entry.title;const detail=document.createElement('span');detail.textContent=entry.detail;button.append(img,title,detail);grid.append(button);
   library.preview(entry).then(url=>{if(token===request&&dialog.open)img.src=url;}).catch(()=>{if(token===request)img.alt='Imagen no disponible';});
   button.onclick=async()=>{selected=entry;byId('alt').value=entry.alt||'';byId('caption').value=entry.caption||'';error('');grid.querySelectorAll('button').forEach(other=>other.setAttribute('aria-pressed',String(other===button)));try{const url=await library.preview(entry);if(selected===entry&&dialog.open)preview(url);}catch(err){error(err.message);}};
  }
 }
 byId('source').onchange=()=>{error('');preview('');load();};byId('refresh').onclick=()=>{error('');library.clear();load(true);};byId('search').oninput=()=>{limit=24;render();};byId('more').onclick=()=>{limit+=24;render();};
 find('.media-login').onsubmit=async event=>{event.preventDefault();if(busy)return;processing(true);error('');const form=event.currentTarget;try{await service.login(form.elements.username.value,form.elements.password.value);form.elements.password.value='';await load();}catch(err){error(err.message);}finally{processing(false);}};
 byId('remove').onclick=()=>close({url:'',alt:'',caption:''});
 byId('insert').onclick=async()=>{
  if(busy)return;error('');
  try{
   let url;
   if(mode==='url'){url=safeURL(byId('url').value);if(!url)throw Error('Ingresá una URL válida que comience con https:// o http://.');}
   else{
    if(mode==='upload'&&!file)throw Error('Elegí una imagen del equipo.');if(mode==='library'&&!selected)throw Error('Seleccioná una imagen de la biblioteca.');
    processing(true);const blob=mode==='upload'?await compress(file):await library.prepare(selected);
    const upload=options.upload||((value)=>service.upload(value));url=await upload(blob);
   }
   const result={url,alt:byId('alt').value.trim(),caption:byId('caption').value.trim()};processing(false);close(result);
  }catch(err){error(err.message);processing(false);}
 };
 return {element:dialog,open(initial={},config={}){
  if(resolveChoice)throw Error('Ya hay un selector de imágenes abierto.');options=config;selected=null;entries=[];file=null;error('');processing(false);
  byId('url').value=safeURL(initial.url);byId('alt').value=initial.alt||'';byId('caption').value=initial.caption||'';byId('remove').hidden=!initial.url;
  find('.media-detail label:has(textarea)').hidden=config.caption===false;
  dialog.showModal();setMode(config.mode||'url');
  return new Promise(resolve=>{resolveChoice=resolve;});
 }};
}
let sharedPicker;
export function pickImage(initial,options){if(!sharedPicker||sharedPicker.element.ownerDocument!==document)sharedPicker=createImagePicker();return sharedPicker.open(initial,options);}
