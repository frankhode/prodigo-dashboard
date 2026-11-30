const icons={grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',archive:'<path d="M4 8h16v12H4zM3 4h18v4H3zM9 12h6"/>',edit:'<path d="m15 4 5 5M4 20l5-1L21 7a2 2 0 0 0-5-5L4 14z"/>',star:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z"/>',settings:'<path d="m9 3-1 3-3 1-2 3 2 2-1 3 2 3 3-1 3 2 3-1 2-3-1-3 2-2-2-3-3-1-1-3z"/><circle cx="10.5" cy="11" r="3"/>',layers:'<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',keyboard:'<rect x="2" y="6" width="20" height="13" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M6 13h.01M10 13h.01M14 13h.01M18 13h.01M7 16h10"/>',photo:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="1.5"/><path d="m3 16 5-5 5 5 3-3 5 5"/>',home:'<path d="m3 10 9-7 9 7v11H3zM9 21v-8h6v8"/>',book:'<path d="M12 5v16M12 5C8 2 3 3 3 3v16s5-1 9 2c4-3 9-2 9-2V3s-5-1-9 2"/>',shop:'<path d="M4 8h16l-2-5H6zM4 8v13h16V8M9 21v-8h6v8M3 8v3h18V8"/>',globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>'};
function icon(name){return `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name]||icons.grid}</svg>`;}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const base='https://frankhode.github.io/';
const apps=[
 {id:'inventario',title:'Inventario',description:'Registrar objetos, cargar fotografías y gestionar el patrimonio.',group:'colecciones',icon:'archive',kind:'Registro patrimonial',url:base+'Prodigo_inventario/',color:'#edf2ee',ink:'#4a6d56',keywords:'objetos carga masiva etiquetas barcode'},
 {id:'maquinas',title:'Máquinas de escribir',description:'Catalogar las máquinas y sus documentos relacionados.',group:'colecciones',icon:'keyboard',kind:'Catalogación',url:base+'prodigo-catalogador-maquinas/',color:'#edf0f5',ink:'#526782',keywords:'catalogador serie modelo ejemplares documentos'},
 {id:'fotografias',title:'Fotografías',description:'Catalogar imágenes, autores y colecciones fotográficas.',group:'colecciones',icon:'photo',kind:'Catalogación',url:base+'prodigo-catalogador/',color:'#f5efeb',ink:'#94644c',keywords:'catalogador bixio castiglioni rodin firmas reversos'},
 {id:'portada',title:'Portada del museo',description:'Editar imágenes, secciones y contenidos de la página principal.',group:'contenidos',icon:'home',kind:'Edición de portada',url:base+'prodigo-dashboard/admin/',color:'#edf1f1',ink:'#4f7373',keywords:'sitio web administracion inicio'},
 {id:'historias',title:'Historias',description:'Componer artículos con textos, imágenes y diseños propios.',group:'contenidos',icon:'book',kind:'Estudio editorial',url:base+'prodigo-dashboard/editor/',color:'#f2eef4',ink:'#786383',keywords:'editor articulo textos redes'},
 {id:'tienda',title:'Tienda',description:'Administrar las piezas y las imágenes del catálogo de venta.',group:'contenidos',icon:'shop',kind:'Panel en XAMPP',url:'',color:'#f5f0e8',ink:'#8a7147',keywords:'ventas abm precios productos php local'},
 {id:'visor',title:'Colecciones fotográficas',description:'Consultar las fotografías publicadas en el visualizador.',group:'colecciones',icon:'layers',kind:'Visualizador',url:base+'prodigo_colecciones_fotograficas/',color:'#edf1f5',ink:'#5c7285',keywords:'visor consulta bixio castiglioni rodin'}
];
const publicLinks=[{title:'Sitio del museo',url:base+'prodigo-site/',icon:'globe'},{title:'Colecciones',url:base+'prodigo-site/#colecciones',icon:'layers'},{title:'Fotografías',url:base+'prodigo_colecciones_fotograficas/',icon:'photo'},{title:'Tienda · Demo',url:base+'tienda-prodigo/',icon:'shop'}];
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
let savedFavorites=read('prodigo-hub-favorites-v1',[]);let favorites=new Set(Array.isArray(savedFavorites)?savedFavorites.filter(id=>apps.some(a=>a.id===id)):[]);
const $=id=>document.getElementById(id);let view='todas';let toastTimer;
function destination(app){return validURL(urls[app.id])?urls[app.id]:app.url;}
function norm(text){return text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();}
function toast(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,3500);}
function makeCard(app){
 const article=document.createElement('article');article.className='card';
 article.innerHTML=`<div class="card-top"><span class="app-icon" style="--tile-bg:${app.color};--tile-ink:${app.ink}">${icon(app.icon)}</span><button class="favorite" type="button">${icon('star')}</button></div><h3></h3><p></p><div class="card-bottom"><span class="card-kind"></span></div>`;
 article.querySelector('h3').textContent=app.title;article.querySelector('p').textContent=app.description;
 article.querySelector('.card-kind').textContent=app.kind;
 const favorite=article.querySelector('.favorite');favorite.classList.toggle('selected',favorites.has(app.id));favorite.setAttribute('aria-pressed',String(favorites.has(app.id)));favorite.setAttribute('aria-label',`${favorites.has(app.id)?'Quitar de':'Agregar a'} favoritos: ${app.title}`);favorite.title=favorite.getAttribute('aria-label');
 favorite.onclick=()=>{const next=new Set(favorites);next.has(app.id)?next.delete(app.id):next.add(app.id);if(save('prodigo-hub-favorites-v1',[...next])){favorites=next;render();}};
 const url=destination(app);const launch=document.createElement(url?'a':'button');launch.className='open-app';launch.textContent=url?'Abrir aplicación':'Configurar acceso';
 if(url){launch.href=url;launch.target='_blank';launch.rel='noopener noreferrer';launch.setAttribute('aria-label',`Abrir ${app.title} en una nueva pestaña`);}else{launch.type='button';launch.onclick=()=>openConfig(app.id);}
 article.querySelector('.card-bottom').append(launch);return article;
}
function render(){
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
function openConfig(focusId){$('config-error').textContent='';$('config-fields').replaceChildren();for(const app of apps){const label=document.createElement('label');label.textContent=app.title;const input=document.createElement('input');input.type='url';input.id='url-'+app.id;input.name=app.id;input.value=destination(app);input.placeholder=app.id==='tienda'?'http://localhost/tu-carpeta/index.php?page=list':'https://';input.autocomplete='off';input.spellcheck=false;label.append(input);$('config-fields').append(label);}$('config').showModal();if(focusId)$('url-'+focusId).focus();}
$('settings').onclick=()=>openConfig();$('close-config').onclick=()=>$('config').close();
$('restore').onclick=()=>{for(const app of apps)$('url-'+app.id).value=app.url;$('config-error').textContent='';};
$('config-form').onsubmit=event=>{event.preventDefault();const next={};for(const app of apps){const value=$('url-'+app.id).value.trim();if(value&&!validURL(value)){$('config-error').textContent=`Revisá la dirección de ${app.title}: usá http:// o https:// sin credenciales.`;$('url-'+app.id).focus();return;}if(value)next[app.id]=value;}if(save('prodigo-hub-urls-v1',next)){urls=next;$('config').close();render();toast('Accesos guardados.');}};
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&$('sidebar').classList.contains('open')){closeMenu();$('menu').focus();}if(event.key==='/'&&!event.ctrlKey&&!event.metaKey&&!$('config').open&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)){event.preventDefault();$('search').focus();}});
navigate();
