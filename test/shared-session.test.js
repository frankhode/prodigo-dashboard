import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script,createContext} from 'node:vm';
const objectSearch=readFileSync(new URL('../js/object-search.js',import.meta.url),'utf8');
const sharedSource=readFileSync(new URL('../js/shared-session.js',import.meta.url),'utf8'),wikiSource=readFileSync(new URL('../wiki/api.js',import.meta.url),'utf8'),boardSource=readFileSync(new URL('../lab/relations/live.js',import.meta.url),'utf8');
test('dashboard session accepts username-only token response and reuses it in both modules without a second password',async()=>{
 const storage=new Map(),calls=[],user={id:'11111111-1111-4111-8111-111111111111',email:'test@example.invalid'},sessionKey='sb-wgtircsltokentekqgdq-auth-token';let counter=0;
 const mock=async(url,o)=>{calls.push([url,o]);let payload;if(url.includes('/functions/v1/super-responder')){counter++;payload={access_token:'test-token',refresh_token:'test-refresh'}}else if(url.endsWith('/auth/v1/user'))payload=user;else if(url.includes('/inventory_members?'))payload=[{user_id:user.id,display_name:'Test'}];else if(url.includes('/inventory_items?'))payload=[{code:'P000001'}];else if(url.includes('/research_texts?'))payload=[{code:'TX000001'}];else if(url.includes('/auth/v1/logout'))payload={};else throw Error('Unexpected '+url);return Response.json(payload)};
 const context=()=>createContext({URLSearchParams,fetch:mock,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)}});
 const dashboard=context();new Script(sharedSource).runInContext(dashboard);assert.equal((await dashboard.ProdigoSession.login('test','dummy')).user_id,user.id);
 assert.equal(JSON.parse(storage.get(sessionKey)).user.id,user.id);
 const wiki=context();new Script(sharedSource+'\n'+objectSearch+'\n'+wikiSource).runInContext(wiki);const w=wiki.ProdigoWiki.create(mock);assert.equal((await w.resume()).user_id,user.id);assert.equal((await w.texts())[0].code,'TX000001');
 const board=context();new Script(sharedSource+'\n'+objectSearch+'\n'+boardSource).runInContext(board);const b=board.ProdigoLabLive.create(mock);assert.equal((await b.resume()).user_id,user.id);assert.equal((await b.inventory())[0].code,'P000001');assert.equal((await b.texts())[0].code,'TX000001');assert.equal(counter,1);
 await dashboard.ProdigoSession.logout();assert.equal(storage.has(sessionKey),false);await assert.rejects(()=>w.texts(),/sesión cambió/);await assert.rejects(()=>b.inventory(),/sesión cambió/);
 assert.ok(calls.filter(([u])=>u.includes('/rest/')).every(([,o])=>o.method==='GET'));
});

