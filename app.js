const icons={grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',archive:'<path d="M4 8h16v12H4zM3 4h18v4H3zM9 12h6"/>',edit:'<path d="m15 4 5 5M4 20l5-1L21 7a2 2 0 0 0-5-5L4 14z"/>',star:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z"/>',settings:'<path d="m9 3-1 3-3 1-2 3 2 2-1 3 2 3 3-1 3 2 3-1 2-3-1-3 2-2-2-3-3-1-1-3z"/><circle cx="10.5" cy="11" r="3"/>',layers:'<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',keyboard:'<rect x="2" y="6" width="20" height="13" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M6 13h.01M10 13h.01M14 13h.01M18 13h.01M7 16h10"/>',photo:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="1.5"/><path d="m3 16 5-5 5 5 3-3 5 5"/>',home:'<path d="m3 10 9-7 9 7v11H3zM9 21v-8h6v8"/>',book:'<path d="M12 5v16M12 5C8 2 3 3 3 3v16s5-1 9 2c4-3 9-2 9-2V3s-5-1-9 2"/>',shop:'<path d="M4 8h16l-2-5H6zM4 8v13h16V8M9 21v-8h6v8M3 8v3h18V8"/>',globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>'};
function icon(name){return `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name]||icons.grid}</svg>`;}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const base='https://frankhode.github.io/';
const defaults=[
 {id:'inventario',title:'Inventario general',description:'Registrar/editar/gestionar objetos y sus campos básicos',group:'colecciones',icon:'archive',kind:'Registro patrimonial',url:base+'Prodigo_inventario/',color:'#edf2ee',ink:'#4a6d56',keywords:'objetos carga masiva etiquetas barcode'},
 {id:'maquinas',title:'Máquinas de escribir',description:'Catalogar las máquinas en detalle y sus documentos relacionados.',group:'colecciones',icon:'keyboard',kind:'Catalogación',url:base+'prodigo-catalogador-maquinas/',color:'#edf0f5',ink:'#526782',keywords:'catalogador serie modelo ejemplares documentos'},
 {id:'fotografias',title:'Fotografías',description:'Catalogar imágenes, autores y colecciones fotográficas.',group:'colecciones',icon:'photo',kind:'Catalogación',url:base+'prodigo-catalogador/',color:'#f5efeb',ink:'#94644c',keywords:'catalogador bixio castiglioni rodin firmas reversos'},
 {id:'investigaciones',title:'Biblioteca de investigaciones',description:'Crear textos, documentar fuentes y relacionar objetos de la colección.',group:'colecciones',icon:'book',kind:'Investigación',url:base+'prodigo-dashboard/wiki/',color:'#edf2ee',ink:'#4a6d56',keywords:'wiki textos TX fuentes investigación'},
 {id:'pizarras',title:'Pizarras de investigación',description:'Explorar relaciones, organizar objetos y construir cronologías.',group:'colecciones',icon:'layers',kind:'Pizarra · Solo lectura',url:base+'prodigo-dashboard/lab/relations/?view=board',color:'#edf2ee',ink:'#4a6d56',keywords:'grafos nodos vínculos líneas de tiempo investigación'},
 {id:'portada',title:'Portada del museo',description:'Editar imágenes, secciones y contenidos de la página principal.',group:'contenidos',icon:'home',kind:'Edición de portada',url:base+'prodigo-dashboard/admin/',color:'#edf1f1',ink:'#4f7373',keywords:'sitio web administracion inicio'},
 {id:'exposiciones',title:'Exposiciones',description:'Gestionar proyectos curatoriales, cronologías y muestras temáticas.',group:'contenidos',icon:'layers',kind:'Estudio curatorial · Beta',url:base+'prodigo-dashboard/exposiciones/',color:'#f3eee5',ink:'#806c4e',keywords:'bixio muestras exposiciones historia moda cronologia'},
 {id:'cubo',title:'Cubo de visualización',description:'Crear cubos de seis caras con textos, imágenes, fechas y objetos de la colección.',group:'contenidos',icon:'layers',kind:'Visualizador curatorial',url:base+'prodigo-dashboard/cubo/',color:'#f3eee5',ink:'#806c4e',keywords:'cubo visualizacion underwood exposición museografía visualizador'},
 {id:'underwood-paneles',title:'Underwood · Paneles',description:'Explorar la colección por firma y tipo de contenido en dos mazos interactivos.',group:'contenidos',icon:'layers',kind:'Visualizador experimental',url:base+'prodigo-dashboard/underwood/',color:'#f3eee5',ink:'#806c4e',keywords:'underwood firma mazo paneles visualizacion historia'},
 {id:'underwood-gestor',title:'Gestor Underwood',description:'Seleccionar contenidos, configurar cada tarjeta y ordenar la muestra.',group:'contenidos',icon:'edit',kind:'Gestión curatorial',url:base+'prodigo-dashboard/underwood/?gestor=1',color:'#f3eee5',ink:'#806c4e',keywords:'underwood gestor diseño curaduria orden manual tarjetas'},
 {id:'historias',title:'Historias',description:'Componer artículos con textos, imágenes y diseños propios.',group:'contenidos',icon:'book',kind:'Estudio editorial',url:base+'prodigo-dashboard/editor/',color:'#f2eef4',ink:'#786383',keywords:'editor articulo textos redes'},
 {id:'tienda',title:'Tienda',description:'Gestión de piezas y del catálogo de venta.',group:'contenidos',icon:'shop',kind:'Tienda',status:'pending',url:'',color:'#f5f0e8',ink:'#8a7147',keywords:'ventas abm precios productos pendiente'},
 {id:'visor',title:'Colecciones fotográficas',description:'Consultar las fotografías publicadas en el visualizador.',group:'contenidos',icon:'layers',kind:'Visualizador',url:base+'prodigo_colecciones_fotograficas/',color:'#edf1f5',ink:'#5c7285',keywords:'visor consulta bixio castiglioni rodin'}
].map(app=>({status:'active',...app}));
const publicLinks=[{title:'Sitio del museo',url:base+'prodigo-site/',icon:'globe'},{title:'Colecciones',url:base+'prodigo-site/#colecciones',icon:'layers'},{title:'Fotografías',url:base+'prodigo_colecciones_fotograficas/',icon:'photo'}];
const views={todas:['Todas las aplicaciones','Un lugar para trabajar con las colecciones de Pródigo.'],colecciones:['Colecciones','Inventario, catalogación y consulta del patrimonio.'],contenidos:['Contenidos y tienda','La web del museo, las historias y el catálogo de venta.'],favoritos:['Tus favoritos','Los accesos que elegiste tener a mano.']};
function read(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}}
function save(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{toast('El navegador no pudo guardar tus preferencias.');return false;}}
function validURL(value){try{const u=new URL(value);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password;}catch{return false;}}
const stored=read('prodigo-hub-urls-v1',{});let urls=stored&&typeof stored==='object'&&!Array.isArray(stored)?stored:{};
// Upgrade old default locations without changing custom destinations or favorites.
function appPath(path){return path.split('/').filter(part=>part&&part!=='index.html').join('/');}
for(const [id,from,to] of [
 ['portada',base+'prodigo-site/admin/',base+'prodigo-dashboard/admin/'],
 ['historias',base+'prodigo-site/editor/',base+'prodigo-dashboard/editor/']
]){
 try{const previous=new URL(urls[id]);if(previous.origin===new URL(from).origin&&appPath(previous.pathname)===appPath(new URL(from).pathname))urls[id]=to;}catch{}
}
try{localStorage.setItem('prodigo-hub-urls-v1',JSON.stringify(urls));}catch{}
const configKey='prodigo-hub-apps-v2';
const textLimits={title:160,description:500,kind:80};
function cleanSettings(value){
 const result={};if(!value||typeof value!=='object'||Array.isArray(value))return result;
 for(const app of defaults){const item=value[app.id];if(!item||typeof item!=='object'||Array.isArray(item))continue;const clean={};
  for(const [key,max] of Object.entries(textLimits)){if(typeof item[key]==='string'&&item[key].trim()&&item[key].length<=max)clean[key]=item[key].trim();}
  if(['colecciones','contenidos'].includes(item.group))clean.group=item.group;
  if(['active','pending'].includes(item.status))clean.status=item.status;
  if(typeof item.url==='string'&&item.url.length<=2000&&(item.url===''||validURL(item.url)))clean.url=item.url;
  result[app.id]=clean;
 }return result;
}
const savedConfig=read(configKey,{});
let settings=cleanSettings(savedConfig);
function cleanCustomApps(value){
 if(!Array.isArray(value))return [];const result=[];const seen=new Set(defaults.map(app=>app.id));
 for(const item of value){
  if(!item||typeof item!=='object'||typeof item.id!=='string'||!/^custom-[a-z0-9-]{1,80}$/.test(item.id)||seen.has(item.id))continue;
  if(typeof item.title!=='string'||!item.title.trim()||item.title.length>textLimits.title)continue;
  const app={id:item.id,title:item.title.trim(),description:'',kind:'Aplicación',group:'colecciones',status:'pending',url:'',icon:'grid',color:'#edf1f1',ink:'#4f7373',keywords:'',custom:true};
  for(const key of ['description','kind'])if(typeof item[key]==='string'&&item[key].length<=textLimits[key])app[key]=item[key].trim();
  if(['colecciones','contenidos'].includes(item.group))app.group=item.group;
  if(['active','pending'].includes(item.status))app.status=item.status;
  if(typeof item.url==='string'&&item.url.length<=2000&&(item.url===''||validURL(item.url)))app.url=item.url;
  seen.add(app.id);result.push(app);
 }return result;
}
let customApps=cleanCustomApps(savedConfig?.customApps);
// Preserve existing custom links; the unimplemented store starts without its old local URL.
for(const app of defaults){if(app.id!=='tienda'&&validURL(urls[app.id])&&!Object.hasOwn(settings[app.id]||{},'url'))settings[app.id]={...settings[app.id],url:urls[app.id]};}
let apps=[...defaults.map(app=>({...app,...settings[app.id]})),...customApps];
let savedFavorites=read('prodigo-hub-favorites-v1',[]);let favorites=new Set(Array.isArray(savedFavorites)?savedFavorites.filter(id=>apps.some(a=>a.id===id)):[]);
const $=id=>document.getElementById(id);let view='todas';let toastTimer;
function destination(app){return app.status==='pending'?'':app.url;}
function norm(text){return text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();}
function toast(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,3500);}
function makeCard(app){
 const article=document.createElement('article');article.className='card';
 article.innerHTML=`<div class="card-top"><span class="app-icon" style="--tile-bg:${app.color};--tile-ink:${app.ink}">${icon(app.icon)}</span><button class="favorite" type="button">${icon('star')}</button></div><h3></h3><p></p><div class="card-bottom"><span class="card-kind"></span></div>`;
 article.querySelector('h3').textContent=app.title;article.querySelector('p').textContent=app.description;
 article.querySelector('.card-kind').textContent=app.kind;
 const favorite=article.querySelector('.favorite');favorite.classList.toggle('selected',favorites.has(app.id));favorite.setAttribute('aria-pressed',String(favorites.has(app.id)));favorite.setAttribute('aria-label',`${favorites.has(app.id)?'Quitar de':'Agregar a'} favoritos: ${app.title}`);favorite.title=favorite.getAttribute('aria-label');
 favorite.onclick=()=>{const next=new Set(favorites);next.has(app.id)?next.delete(app.id):next.add(app.id);if(save('prodigo-hub-favorites-v1',[...next])){favorites=next;render();}};
 const url=destination(app);const pending=app.status==='pending';const launch=document.createElement(pending?'span':url?'a':'button');launch.className=pending?'pending-status':'open-app';launch.textContent=pending?'Pendiente de implementación':url?'Abrir aplicación':'Configurar acceso';
 article.classList.toggle('card-pending',pending);
 if(url){launch.href=url;launch.target='_blank';launch.rel='noopener noreferrer';launch.setAttribute('aria-label',`Abrir ${app.title} en una nueva pestaña`);}else if(!pending){launch.type='button';launch.onclick=()=>openConfig(app.id);}
 article.querySelector('.card-bottom').append(launch);return article;
}
function render(){
 document.querySelector('.nav-count').textContent=String(apps.length);
 const query=norm($('search').value.trim());const visible=apps.filter(app=>(view==='todas'||app.group===view||(view==='favoritos'&&favorites.has(app.id)))&&norm(app.title+' '+app.description+' '+app.keywords).includes(query));
 $('view-title').textContent=views[view][0];$('view-description').textContent=views[view][1];$('result-count').textContent=`${visible.length} ${visible.length===1?'aplicación':'aplicaciones'}`;
 $('apps').replaceChildren();for(const group of ['colecciones','contenidos']){const filtered=visible.filter(app=>app.group===group);if(!filtered.length)continue;const section=document.createElement('section');section.className='app-group';const heading=document.createElement('div');heading.className='section-heading';const h2=document.createElement('h2');h2.textContent=group==='colecciones'?'Colecciones y patrimonio':'Contenidos y tienda';heading.append(h2);const grid=document.createElement('div');grid.className='cards';filtered.forEach(app=>grid.append(makeCard(app)));section.append(heading,grid);$('apps').append(section);}
 $('empty').hidden=visible.length>0;const noFavorites=view==='favoritos'&&!favorites.size;
 $('empty-title').textContent=noFavorites?'Tus accesos favoritos, acá':'No encontramos aplicaciones';$('empty-text').textContent=noFavorites?'Marcá la estrella de una aplicación para agregarla a esta vista.':'Probá con otro nombre o área de trabajo.';$('clear-search').hidden=!query;
 document.querySelectorAll('[data-view]').forEach(button=>{button.classList.toggle('active',button.dataset.view===view);if(button.dataset.view===view)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');});
}
function navigate(){const requested=location.hash.slice(1);view=Object.hasOwn(views,requested)?requested:'todas';$('search').value='';render();closeMenu();}
document.querySelectorAll('[data-view]').forEach(button=>button.onclick=()=>{if(location.hash==='#'+button.dataset.view)navigate();else location.hash=button.dataset.view;});window.addEventListener('hashchange',navigate);$('search').addEventListener('input',render);$('clear-search').onclick=()=>{$('search').value='';render();$('search').focus();};
for(const link of publicLinks){const a=document.createElement('a');a.className='public-link';a.href=link.url;a.target='_blank';a.rel='noopener noreferrer';a.innerHTML=icon(link.icon);a.append(document.createTextNode(link.title));$('public-links').append(a);}
const mobile=window.matchMedia('(max-width:760px)');
function syncSidebar(){$('sidebar').inert=mobile.matches&&!$('sidebar').classList.contains('open');if(!mobile.matches)closeMenu();}
function closeMenu(){$('sidebar').classList.remove('open');$('sidebar').inert=mobile.matches;$('menu').setAttribute('aria-expanded','false');$('menu').setAttribute('aria-label','Abrir menú');$('backdrop').hidden=true;}
$('menu').onclick=()=>{const open=$('sidebar').classList.toggle('open');$('sidebar').inert=!open&&mobile.matches;$('menu').setAttribute('aria-expanded',String(open));$('menu').setAttribute('aria-label',open?'Cerrar menú':'Abrir menú');$('backdrop').hidden=!open;if(open)$('sidebar').querySelector('.active').focus();};$('backdrop').onclick=()=>{closeMenu();$('menu').focus();};mobile.addEventListener('change',syncSidebar);syncSidebar();
function configField(app,key,labelText,options){
 const label=document.createElement('label');label.textContent=labelText;
 const input=document.createElement(options?'select':key==='description'?'textarea':'input');input.id=key+'-'+app.id;input.name=key+'-'+app.id;
 if(options){for(const [value,text] of options){const option=document.createElement('option');option.value=value;option.textContent=text;input.append(option);}}
 else if(key==='description'){input.rows=3;input.maxLength=textLimits.description;}
 else{input.type=key==='url'?'url':'text';input.maxLength=textLimits[key]||2000;input.autocomplete='off';if(key==='url'){input.placeholder='https://';input.spellcheck=false;}}
 input.value=app[key];if(key==='title'||(!app.custom&&['description','kind'].includes(key)))input.required=true;label.append(input);return label;
}
let configDraft=[];
function readDraft(){return configDraft.map(app=>{const item={...app};for(const key of ['title','description','group','status','kind','url'])item[key]=$(key+'-'+app.id).value.trim();return item;});}
function fillConfig(values,focusId){
 configDraft=values.map(app=>({...app}));
 $('config-fields').replaceChildren();for(const app of values){
  const details=document.createElement('details');details.className='config-app';details.dataset.app=app.id;details.open=app.id===focusId;
  const summary=document.createElement('summary');summary.textContent=app.title||'Nueva aplicación';details.append(summary);
  const fields=document.createElement('div');fields.className='config-app-fields';
  fields.append(configField(app,'title','Nombre'),configField(app,'description','Bajada'));
  const row=document.createElement('div');row.className='config-row';row.append(configField(app,'group','Sección',[['colecciones','Colecciones y patrimonio'],['contenidos','Contenidos y tienda']]),configField(app,'status','Estado',[['active','Disponible'],['pending','Pendiente de implementación']]));
  fields.append(row,configField(app,'kind','Etiqueta'),configField(app,'url','Enlace'));
  const url=fields.querySelector('[name="url-'+app.id+'"]');const status=fields.querySelector('[name="status-'+app.id+'"]');
  const sync=()=>{url.disabled=status.value==='pending';};status.onchange=sync;sync();
  fields.querySelector('[name="title-'+app.id+'"]').addEventListener('input',event=>{summary.textContent=event.target.value.trim()||'Nueva aplicación';});
  if(app.custom){const remove=document.createElement('button');remove.type='button';remove.className='remove-app text-button';remove.textContent='Quitar aplicación';remove.setAttribute('aria-label',`Quitar ${app.title||'nueva aplicación'} del dashboard`);remove.onclick=()=>{fillConfig(readDraft().filter(item=>item.id!==app.id));$('add-app').focus();};fields.append(remove);}
  details.append(fields);$('config-fields').append(details);
 }
}
function openConfig(focusId){$('config-error').textContent='';fillConfig(apps,focusId);$('config').showModal();if(focusId)$('title-'+focusId).focus();}
$('settings').onclick=()=>openConfig();$('close-config').onclick=()=>$('config').close();
$('add-app').onclick=()=>{
 const id='custom-'+(typeof crypto.randomUUID==='function'?crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));
 const draft=readDraft();draft.push({id,title:'',description:'',kind:'Aplicación',group:'colecciones',status:'pending',url:'',icon:'grid',color:'#edf1f1',ink:'#4f7373',keywords:'',custom:true});
 fillConfig(draft,id);$('config-error').textContent='';$('title-'+id).focus();
};
$('restore').onclick=()=>{fillConfig([...defaults,...readDraft().filter(app=>app.custom)]);$('config-error').textContent='';};
// Expand collapsed editors before native validation focuses an invalid field.
$('config-form').addEventListener('invalid',event=>{const details=event.target.closest('details');if(details)details.open=true;},true);
$('config-form').onsubmit=event=>{
 event.preventDefault();const next={};const draft=readDraft();for(const item of draft){
  if(!item.title){$('config-error').textContent='Completá el nombre de la nueva aplicación.';$('title-'+item.id).closest('details').open=true;$('title-'+item.id).focus();return;}
  if(item.url&&!validURL(item.url)){$('config-error').textContent=`Revisá el enlace de ${item.title}: usá http:// o https:// sin credenciales.`;$('url-'+item.id).closest('details').open=true;$('url-'+item.id).focus();return;}
  const app=defaults.find(app=>app.id===item.id);if(!app)continue;
  next[app.id]={};for(const key of ['title','description','group','status','kind','url']){if(item[key]!==app[key])next[app.id][key]=item[key];}
 }
 next.customApps=cleanCustomApps(draft.filter(app=>app.custom));
 if(save(configKey,next)){
  settings=cleanSettings(next);customApps=next.customApps;apps=[...defaults.map(app=>({...app,...settings[app.id]})),...customApps];
  favorites=new Set([...favorites].filter(id=>apps.some(app=>app.id===id)));
  try{localStorage.setItem('prodigo-hub-favorites-v1',JSON.stringify([...favorites]));}catch{}
  // The v2 save supersedes old URL-only preferences, including after restoring defaults.
  try{localStorage.removeItem('prodigo-hub-urls-v1');}catch{}
  $('config').close();render();toast('Personalización guardada.');
 }
};
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&$('sidebar').classList.contains('open')){closeMenu();$('menu').focus();}if(event.key==='/'&&!event.ctrlKey&&!event.metaKey&&!$('config').open&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)){event.preventDefault();$('search').focus();}});
navigate();

