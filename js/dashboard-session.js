'use strict';
(()=>{const $=id=>document.getElementById(id),auth=globalThis.ProdigoSession;if(!auth)return;let member=null,busy=false;
function render(){ $('accountButton').textContent=member?(member.display_name||'Mi cuenta')+' · Salir':'Iniciar sesión';}
async function resume(){try{member=await auth.resume()}catch{member=null}render()}
$('accountButton').onclick=async()=>{if(busy)return;if(member){if(!confirm('¿Cerrar la sesión compartida de Pródigo?'))return;busy=true;try{await auth.logout()}catch(e){alert(e.message)}finally{member=null;busy=false;render()}return}$('accountError').textContent='';$('accountDialog').showModal()};
$('accountCancel').onclick=()=>$('accountDialog').close();
$('accountForm').onsubmit=async e=>{e.preventDefault();if(busy)return;busy=true;const f=$('accountForm');f.inert=true;try{member=await auth.login($('accountIdentity').value,$('accountPassword').value);$('accountDialog').close();render()}catch(error){$('accountError').textContent=error.message}finally{$('accountPassword').value='';f.inert=false;busy=false}};
window.addEventListener('storage',e=>{if(e.key===auth.storageKey)resume()});window.addEventListener('focus',resume);resume();
})();