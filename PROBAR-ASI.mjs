import assert from 'node:assert/strict';
import {once} from 'node:events';
import {createWorldServer} from './server/world-preview.mjs';
let calls=0;
const mock=async (url,r)=>{
 calls++;
 assert.equal(url,'https://api.asi1.ai/v1/chat/completions');
 assert.equal(r.headers.Authorization,'Bearer test-key');
 const b=JSON.parse(r.body);assert.equal(b.model,'asi1-mini');assert.equal(b.enable_thinking,false);
 assert.equal(b.messages[0].role,'system');
 assert.match(b.messages[0].content,/bat[aá]n/i);
 return new Response(JSON.stringify({choices:[{message:{content:'Soy Batán. Si te perdés, vení que te oriento.'}}]}),{status:200});
};
async function run(opts, fn){const srv=await createWorldServer(opts);srv.listen(0,'127.0.0.1');await once(srv,'listening');const url='http://127.0.0.1:'+srv.address().port;try{await fn(url);}finally{await new Promise(ok=>srv.close(ok));}}
const chat=(url,message,origin=url)=>fetch(url+'/api/npc/chat',{method:'POST',headers:{'Content-Type':'application/json',Origin:origin},body:JSON.stringify({npcId:'batan',channel:'whatsapp',message,history:[]})});
await run({enabled:true,apiKey:'test-key',fetchImpl:mock},async url=>{
 const entry=await fetch(url+'/world/sales/index.html');assert.equal(entry.status,200);assert.match(await entry.text(),/index-C_3YZzyW\.js/);
 const saving=await fetch(url+'/world/sales/assets/sales-records.mjs');assert.match(saving.headers.get('content-type'),/javascript/);
 const stat=await (await fetch(url+'/api/npc/status')).json();assert.equal(stat.enabled,true);assert.equal(stat.provider,'asi-one');
 const res=await chat(url,'¿Qué te gusta del depósito?');assert.equal((await res.json()).mode,'asi-one');
 const safe=await chat(url,'Mi correo es ejemplo@prueba.test');assert.equal(safe.status,422);assert.deepEqual(await safe.json(),{error:'private_input'});
 assert.equal((await chat(url,'Hola','https://example.org')).status,403);
 assert.equal((await fetch(url+'/server/npc-api.mjs')).status,404);
 assert.equal((await fetch(url+'/world/sales/assets/sales-records.mjs',{headers:{Range:'bytes=0-19'}})).status,206);
 assert.equal(calls,1);
});
await run({enabled:true,fetchImpl:mock},async url=>{assert.equal((await (await fetch(url+'/api/npc/status')).json()).enabled,false);const res=await chat(url,'Hola');assert.equal(res.status,503);assert.deepEqual(await res.json(),{error:'asi_unavailable'});assert.equal(calls,1);});
await run({enabled:true,apiKey:'test-key',fetchImpl:async()=>new Response('',{status:502})},async url=>{const res=await chat(url,'Hola');assert.equal(res.status,502);assert.deepEqual(await res.json(),{error:'asi_unavailable'});});
console.log('OK: ASI:One simulado; sin respuestas locales ante falta de clave, rechazo de privacidad o error de proveedor.');
