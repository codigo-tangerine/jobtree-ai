import assert from 'node:assert/strict';
import {once} from 'node:events';
import {createWorldServer} from './server/world-preview.mjs';
import {worldConversation} from './server/world-asi-policy.mjs';
const seen=[];let blockedNarration=false;
const mock=async (url,req)=>{
 const b=JSON.parse(req.body);seen.push(b);
 assert.equal(url,'https://api.asi1.ai/v1/chat/completions');
 assert.equal(b.model,'asi1-mini');
 let out;
 switch(b.response_format?.json_schema?.name){
 case 'entrevista_inicio':
  assert.ok(b.messages[1].content.includes('Power Query'));
  out={skills:['Power Query','Power BI'],specialty:'Analista de datos',examples:[{topic:'la automatización de reportes',scope:'ejecuto',anchor:'Automaticé reportes en Power Query'}],question:'¿Qué reporte automatizaste y qué parte hiciste vos?'};
  break;
 case 'entrevista_intencion_y_tono':
  out={intent:'aporta',move:'profundizar_suave',tone:'calido',focus:'situación ficticia',evidence:'por_verificar',evidenceQuote:''};
  break;
 case 'entrevista_pregunta':{
  const d=JSON.parse(b.messages[1].content);
  assert.ok(!('extracto' in d));
  if(d.turnos.at(-1).answer==='claro'){out={spoken:'Claro, te sigo.',question:''};break;}
  if(!blockedNarration){blockedNarration=true;out={spoken:'Me pedís detalles concretos sobre la implementación técnica.',question:'¿Qué tarea hiciste?'};break;}
  out={spoken:"Entiendo, estamos hablando del trabajo concreto.",question:d.turnos.length===1?"Dale, elegí una. ¿Qué estaba pasando con esas rutas?":"¿Qué verificaste en esa tarea del ejemplo "+d.turnos.length+"?"};
  break;
 }
 case 'entrevista_evidencia':{
  const d=JSON.parse(b.messages[1].content);
  if(d.turnos[2]?.support==='con_pista'){
   out={spoken:'Con el ejemplo pudimos avanzar.',findings:[{skill:'Power Query',level:'demostrado',reason:'Encontró una forma de comparar registros.',quote:'comparé claves únicas',turn:2},{skill:'Power BI',level:'no_comprobado',reason:'No vimos evidencia para esta habilidad.',quote:'',turn:-1}]};
   break;
  }
  if(d.turnos[2]?.answer.includes('Medí el resultado con')){
   out={spoken:'Quedó claro lo que hiciste en cada caso.',findings:[{skill:'Power Query',level:'demostrado',reason:'Explicó cómo contrastó las claves.',quote:'comparé claves únicas',turn:1},{skill:'Power BI',level:'demostrado',reason:'Explicó cómo midió el resultado.',quote:'Medí el resultado con',turn:2}]};
   break;
  }
  out={spoken:"Gracias por contarme cómo lo encaraste.",findings:[{skill:'Power Query',level:'demostrado',reason:'Explicó cómo detectar duplicados y verificar el total.',quote:'comparé claves únicas',turn:1},{skill:'Power BI',level:'demostrado',reason:'Mención sin evidencia real.',quote:'una cita que nunca ocurrió',turn:2}]};
  break;
 }
 default:
  assert.ok(!b.messages.some(m=>m.content.includes('comparé claves únicas')||m.content.includes('modelado Power BI en una empresa ficticia')));
  out='Hola, ¿cómo venís?';
 }
 return new Response(JSON.stringify({choices:[{message:{content:typeof out==='string'?out:JSON.stringify(out)}}]}),{status:200});
};
const server=await createWorldServer({enabled:true,apiKey:'mock-key',fetchImpl:mock});
server.listen(0,'127.0.0.1');await once(server,'listening');
const base='http://127.0.0.1:'+server.address().port;
const post=(route,body,origin=base)=>fetch(base+route,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(body)});
try{
 assert.notEqual(worldConversation('tomas','whatsapp').conversationKey,worldConversation('eva','whatsapp').conversationKey);
 assert.equal(worldConversation('batan','whatsapp').conversationKey,worldConversation('batan','teams').conversationKey);
 assert.equal(worldConversation('batan','deposito').conversationKey,'batan:world');
 assert.equal(worldConversation('eva','teams'),null);
 const excerpt='Automaticé reportes en Power Query y trabajé en modelado Power BI en una empresa ficticia.';
 assert.equal((await post('/api/interview/start',{excerpt,consent:false})).status,400);
 assert.equal((await post('/api/interview/start',{excerpt:excerpt+' mail@ejemplo.test',consent:true})).status,422);
 assert.equal((await post('/api/interview/start',{excerpt,consent:true},'https://otro.test')).status,403);
 const allow=await post('/api/interview/start',{excerpt,consent:true});
 assert.equal(allow.status,200);
 const first=await allow.json(), id=first.sessionId;
 assert.equal(first.step,'charla');assert.equal(first.maxAnswers,30);assert.match(first.question,/automatización de reportes/);
 const npc=(npcId,channel,history=[])=>post('/api/npc/chat',{npcId,channel,message:'Hola',history});
 assert.equal((await npc('eva','teams')).status,403);
 assert.equal((await npc('tomas','deposito')).status,403);
 assert.equal((await npc('batan','entrevista')).status,403);
 assert.equal((await npc('tomas','whatsapp',[{role:'user',content:'Tema exclusivo de Tomás.'}])).status,200);
 assert.ok(seen.at(-1).messages[1].content.includes('Tomás'));
 assert.equal((await npc('eva','whatsapp')).status,200);
 assert.ok(!JSON.stringify(seen.at(-1)).includes('Tema exclusivo'));
 for(const ch of ['whatsapp','teams','deposito'])assert.equal((await npc('batan',ch)).status,200);
 const answer=(turn,answer)=>post('/api/interview/answer',{sessionId:id,turn,answer});
 assert.equal((await answer(2,'No debería avanzar.')).status,409);
 const second=await (await answer(0,'en varias')).json();
 assert.equal(second.step,'charla');assert.match(second.question,/elegí una/);assert.ok(!second.spokenLine.includes('Me pedís'));assert.equal(seen.filter(x=>x.response_format?.json_schema?.name==='entrevista_pregunta').length,2);
 const third=await (await answer(1,'Primero comparé claves únicas entre orígenes y concilié el total.')).json();
 assert.equal(third.step,'charla');
 assert.equal((await (await answer(2,'Agruparía por clave y rastrearía la unión que multiplicó las filas.')).json()).step,'charla');
 for(let i=3;i<29;i++){
  const v=await (await answer(i,i===3?'no me acuerdo xd':i===4?'es que no me acuerdo de nada':i===5?'es que no me acuerdo de nad':i===6?'claro':'Conversación y situación de práctica, turno '+i)).json();
  assert.equal(v.step,'charla'); assert.equal(v.turn,i+1);
  if(i===4){assert.equal(v.question,'');assert.match(v.spokenLine,/caso inventado/);}
  if(i===5){assert.equal(v.question,'');assert.match(v.spokenLine,/dejarlo acá/);}
  if(i===6){assert.equal(v.question,'');assert.equal(v.spokenLine,'Claro, te sigo.');}
  if(i===3){assert.match(v.spokenLine,/No pasa nada/);assert.ok(!('pauta_privada' in v));
   const req=seen.filter(x=>x.response_format?.json_schema?.name==='entrevista_pregunta').at(-1);
   assert.equal(JSON.parse(req.messages[1].content).pauta_privada.intent,'no_recuerda');}
 }
 const last='Termino con la conciliación del archivo.';
 const done=await (await answer(29,last)).json();
 assert.deepEqual(await (await answer(29,last)).json(),done);
 assert.equal((await answer(30,'Excede el límite.')).status,409);
 assert.equal(done.scope,'practica_formativa');
 assert.equal(done.findings[0].level,'demostrado');
 assert.equal(done.findings[1].level,'no_comprobado');
 assert.equal((await answer(2,'Ya se cerró.')).status,409);
 const early=(await (await post('/api/interview/start',{excerpt,consent:true})).json()).sessionId;
 assert.equal((await post('/api/interview/answer',{sessionId:early,turn:0,answer:'En varias.'})).status,200);
 const endEarly=await post('/api/interview/finish',{sessionId:early,turn:1});
 assert.equal(endEarly.status,200);assert.equal((await endEarly.json()).step,'resultado');
 assert.equal((await post('/api/interview/finish',{sessionId:early,turn:1})).status,200);
 const next=(await (await post('/api/interview/start',{excerpt,consent:true})).json()).sessionId;
 assert.equal((await post('/api/interview/close',{sessionId:next})).status,200);
 assert.equal((await post('/api/interview/answer',{sessionId:next,turn:0,answer:'Intento tras el cierre.'})).status,404);
 const guided=(await (await post('/api/interview/start',{excerpt,consent:true})).json()).sessionId;
 let v=await (await post('/api/interview/answer',{sessionId:guided,turn:0,answer:'nose'})).json();assert.match(v.spokenLine,/otra manera/);
 v=await (await post('/api/interview/answer',{sessionId:guided,turn:1,answer:'es que no sé'})).json();assert.match(v.spokenLine,/Una pista/);
 v=await (await post('/api/interview/answer',{sessionId:guided,turn:2,answer:'Primero comparé claves únicas para encontrar duplicados.'})).json();assert.equal(v.step,'charla');
 v=await (await post('/api/interview/finish',{sessionId:guided,turn:3})).json();assert.equal(v.findings[0].support,'con_pista');assert.equal(v.signal,'evidencia_por_ampliar');
 const independent=(await (await post('/api/interview/start',{excerpt,consent:true})).json()).sessionId;
 for(const [turn,answerText] of ['Preparé un reporte con información de dos orígenes.','Primero comparé claves únicas para encontrar duplicados.','Medí el resultado con una comparación de totales.'].entries()){
  const w=await post('/api/interview/answer',{sessionId:independent,turn,answer:answerText});assert.equal(w.status,200);
 }
 v=await (await post('/api/interview/finish',{sessionId:independent,turn:3})).json();
 assert.equal(v.signal,'posible_candidato');assert.ok(v.findings.every(f=>f.support==='sin_ayuda'));
 console.log('OK: CV anclado, 30 respuestas, privacidad, pistas graduadas, evidencia guiada vs. autónoma y señal formativa.');
}finally{await new Promise(ok=>server.close(ok));}
