import {test} from 'node:test';
import assert from 'node:assert/strict';
import {compressFrame,PHOTO_LIMIT,validateImage} from '../js/image-processing.js';
test('editorial reduction preserves proportions, does not enlarge and stays within inventory limit',async()=>{
 const calls=[];let attempts=0;
 const canvas={width:0,height:0,getContext(){return{fillRect(){},drawImage(...args){calls.push({width:canvas.width,height:canvas.height,args});}}},toBlob(done,type,quality){attempts++;done(new Blob(['x'.repeat(attempts<=3?PHOTO_LIMIT+1:PHOTO_LIMIT)],{type}));}};
 globalThis.document={createElement:()=>canvas};
 const blob=await compressFrame({},4000,2000);
 assert.equal(blob.type,'image/webp');assert.ok(blob.size<=150*1024);
 assert.deepEqual(calls.map(({width,height})=>[width,height]),[[1200,600],[936,468]]);
 assert.equal(canvas.width,0);assert.equal(canvas.height,0);
 calls.length=0;await compressFrame({},320,200);assert.deepEqual([calls[0].width,calls[0].height],[320,200]);
});
test('rejects unsupported or oversized files and releases canvas even when compression fails',async()=>{
 assert.throws(()=>validateImage({type:'image/svg+xml',size:20}));assert.throws(()=>validateImage({type:'image/jpeg',size:41*1024*1024}));validateImage({type:'image/jpeg',size:100});
 const canvas={width:0,height:0,getContext:()=>null};globalThis.document={createElement:()=>canvas};await assert.rejects(()=>compressFrame({},400,300),/memoria/);assert.equal(canvas.width,0);assert.equal(canvas.height,0);
});
