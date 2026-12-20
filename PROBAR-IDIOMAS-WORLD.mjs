import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {once} from 'node:events';
import {runInNewContext} from 'node:vm';
import {createWorldServer} from './server/world-preview.mjs';
const locale=readFileSync('public/js/locale.js','utf8').split('Object.assign(translations')[0];
for(const [stored,path] of [[undefined,'/world/en/predio/calle/index.html?precarga=ventas'],['en','/world/en/predio/calle/index.html?precarga=ventas'],['es','/world/predio/calle/index.html?precarga=ventas']]){
 assert.equal(runInNewContext(locale+'jobTreeWorldEntry()', {localStorage:{getItem:k=>stored}}),path);
}
const seen=[];
const mock=async (url,req)=>{
 const b=JSON.parse(req.body);seen.push(b);
 const out=b.response_format?{language:'es',skills:['Power Query'],specialty:'Data analyst',examples:[{topic:'Reporting automation',scope:'ejecuto',anchor:'automaticé informes en Power Query'}],question:'What was your main responsibility?'}:'Good morning. The morning meeting is about to start.';
 return new Response(JSON.stringify({choices:[{message:{content:typeof out==='string'?out:JSON.stringify(out)}}]}),{status:200});
};
const server=await createWorldServer({enabled:true,apiKey:'mock-key',fetchImpl:mock});
server.listen(0,'127.0.0.1');await once(server,'listening');
const origin='http://127.0.0.1:'+server.address().port;
const post=(route,body)=>fetch(origin+route,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(body)});
try{
 const start=await post('/api/interview/start',{excerpt:'En un ejercicio ficticio automaticé informes en Power Query para el equipo comercial.',consent:true,locale:'en'});
 assert.equal(start.status,200);const j=await start.json();assert.equal(j.language,'en');assert(seen.at(-1).messages.some(x=>x.content.includes('English world session')));
 const chat=await post('/api/npc/chat',{npcId:'batan',channel:'teams',message:'Good morning',history:[],lang:'en'});
 assert.equal(chat.status,200);assert(seen.at(-1).messages[0].content.includes('natural English'));
 const es=await post('/api/npc/chat',{npcId:'batan',channel:'teams',message:'Buen día',history:[]});
 assert.equal(es.status,200);assert(!seen.at(-1).messages[0].content.includes('natural English'));
 assert.equal((await post('/api/npc/chat',{npcId:'batan',channel:'teams',message:'Good morning',history:[],lang:'zz'})).status,400);
 const p=await fetch(origin);assert.equal(p.status,200);
 for(const [path,l] of [['/world/predio/calle/index.html','es'],['/world/en/predio/calle/index.html','en'],['/world/en/sales/index.html','en'],['/world/en/predio/deposito/index.html','en']]){
  const res=await fetch(origin+path);assert.equal(res.status,200,path);
  assert.match(await res.text(),new RegExp('<html[^>]+lang=["\\\']'+l,'i'));console.log('HTTP OK',path);
 }
 console.log('OK: alternate links, language switch, strict backward-compatible mock API.');
}finally{server.close();}
