import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {createInterviewApi} from './server/interview-api.mjs';
import {cvCoverage,chooseNextArea} from './server/interview-coverage.mjs';
const cases=[
 {topic:'Migración a la nube',scope:'lidero',anchor:'Lideré la migración a la nube de archivos internos'},
 {topic:'Capacitación de analistas',scope:'enseno',anchor:'Diseñé capacitación práctica para analistas de operaciones'},
 {topic:'Coordinación de obras',scope:'ejecuto',anchor:'Coordiné cuadrillas de obras de conectividad regional'},
 {topic:'Procesos de inventario',scope:'participo',anchor:'Participé en la mejora de procesos de inventario y reposición'}
];
const hist=[];
const interview=createInterviewApi({active:true,async chat(messages,{schema}){
 const d=JSON.parse(messages[1].content);
 switch(schema.name){
 case 'entrevista_inicio':return JSON.stringify({skills:['Migración','Capacitación','Operaciones'],specialty:'Líder de mejora',examples:cases,question:'¿Cuál fue el primer cambio?'});
 case 'entrevista_intencion_y_tono':{
  hist.push(d);
  const text=d.turnos.at(-1).answer;
  return JSON.stringify({intent:text.includes('programa de cocina')?'distension':'aporta',move:'profundizar_suave',tone:'calido',focus:'caso',evidence:'por_verificar',evidenceQuote:'',coverage:text.startsWith('Audité')?'evidencia_suficiente':'seguir'});
 }
 case 'entrevista_pregunta':return JSON.stringify({spoken:'Te sigo.',question:'¿Qué detalle adicional miraste en ese caso número '+d.turnos.length+'?'});
 case 'entrevista_evidencia':return JSON.stringify({spoken:'Gracias por la charla.',findings:d.habilidades.map(skill=>({skill,level:'no_comprobado',reason:'Faltan ejemplos concretos.',quote:'',turn:-1}))});
 }
}});
const server=createServer(interview);
server.listen(0,'127.0.0.1');await once(server,'listening');
const origin='http://127.0.0.1:'+server.address().port;
async function post(route,body){const r=await fetch(origin+'/api/interview/'+route,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(body)});const j=await r.json();assert.equal(r.status,200,JSON.stringify(j));return j}
try{
 const only=cvCoverage(cases,Array.from({length:25},()=>({area:0})));
 assert.deepEqual(only.areas.map(x=>x.percent),[100,0,0,0]);
 assert.equal(chooseNextArea(cases,0,[{area:0},{area:0}],{intent:'aporta',coverage:'evidencia_suficiente'},30),1);
 assert.equal(chooseNextArea(cases,0,[{area:0},{area:0}],{intent:'corrige',coverage:'evidencia_suficiente'},30),null);
 let p=await post('start',{excerpt:cases.map(x=>x.anchor).join('. '),consent:true});
 assert.match(p.question,/Migración a la nube/);
 const id=p.sessionId;
 const answer=(turn,answer)=>post('answer',{sessionId:id,turn,answer});
 p=await answer(0,'Primero migré archivos de prueba, sin tocar los datos críticos.');assert.match(p.question,/detalle adicional/);
 p=await answer(1,'claro');assert.equal(p.question,'');
 p=await answer(2,'Audité que el informe funcionara sin consultar la red anterior.');
 assert.match(p.question,/Capacitación de analistas/);assert.match(p.spokenLine,/entendí/);
 assert.equal(hist[2].turnos.length,3);
 assert.deepEqual(hist[2].cobertura.areas.map(x=>x.turns),[2,0,0,0]);
 for(let i=3;i<=5;i++){p=await answer(i,'Preparé el material y los ejemplos del ejercicio '+i+'.');}
 assert.match(p.question,/Coordinación de obras/);
 p=await answer(6,'Supervisé la asignación y el cierre de cada orden.');
 p=await answer(7,'Audité las órdenes con las actas de entrega.');
 assert.match(p.question,/Procesos de inventario/);
 p=await answer(8,'Revisé los quiebres de stock con el equipo.');
 p=await post('finish',{sessionId:id,turn:9});
 assert.deepEqual(p.coverage.areas.map(a=>a.turns),[2,3,2,1]);
 assert.equal(p.coverage.covered,4);
 assert.equal(p.coverage.topicTurns,8);
 assert.equal(p.coverage.totalReplies,9);
 assert.ok(p.findings.every(x=>x.level==='no_comprobado'));
 const side=await post('start',{excerpt:cases.map(x=>x.anchor).join('. '),consent:true});
 const turn=(i,answer)=>post('answer',{sessionId:side.sessionId,turn:i,answer});
 assert.match((await turn(0,'estoy nervioso')).spokenLine,/Tranqui/);
 const m=await turn(1,'Si te puedo hablar de que Boca ganó un partido el otro día');
 assert.match(m.spokenLine,/Volvamos al CV/);assert.ok(!/arquero/i.test(m.question));
 const n=await turn(2,'y qué te parece ese programa de cocina');
 assert.match(n.spokenLine,/ejemplo de tu CV/);assert.match(n.question,/Capacitación/);
 const end=await post('finish',{sessionId:side.sessionId,turn:3});
 assert.equal(end.coverage.totalReplies,3);assert.equal(end.coverage.topicTurns,0);
 console.log('OK: concentración del 100%, evidencia acumulada, cambio de área forzado, 4 áreas y separación de cobertura/evidencia.');
 const welcomeCases=[
  ['hola, si dale','start'],['Hola, s\u00ed, dale','start'],['Buenas, dale arranquemos','start'],
  ['Hola Bat\u00e1n, s\u00ed por favor','start'],['Hola doctor, todo bien','hello'],
  ['Hola, todav\u00eda no','wait'],['S\u00ed, prepar\u00e9 los datos de un informe y los valid\u00e9.','answer']
 ];
 for(const [first,goal] of welcomeCases){
  const w=await post('start',{excerpt:cases.map(x=>x.anchor).join('. '),consent:true});
  assert.equal(w.spokenLine,'Hola, soy Bat\u00e1n. \u00bfComenzamos?');
  const ack=await post('answer',{sessionId:w.sessionId,turn:0,answer:first});
  assert.equal(ack.turn,goal==='answer'?1:0,first);
  assert.match(ack.spokenLine,goal==='start'?/Dale\..*Migraci.n a la nube/:goal==='wait'?/tu tiempo/:goal==='hello'?/Hola.*Arrancamos/:/Te sigo/,first);
  assert.doesNotMatch(ack.spokenLine,/recre.to/,first);
  await post('close',{sessionId:w.sessionId});
 }
 console.log('OK: saludo + aceptaci\u00f3n, espera y respuesta sustantiva.');
}finally{server.close()}