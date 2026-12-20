'use strict';
window.jobTreeInterviewUI=(()=>{
 const storageKey='jobtree.entrevista.v1.nombre';
 const maxInterviewText=60000;
 const el=(t,c,txt)=>{const n=document.createElement(t);if(c)n.className=c;if(txt)n.textContent=txt;return n;};
 const add=(p,...n)=>{p.append(...n);return p;};
 const button=(s,act)=>{const b=el('button','',s);b.type='button';b.onclick=act;return b;};
 const textarea=(p,id,max,label)=>{const d=el('label','',label);d.htmlFor=id;const a=el('textarea');a.id=id;a.maxLength=max;a.rows=3;add(p,d,a);return a;};
 let name='',leave=()=>{},onRegistration=()=>{},onRegistrationCancel=null,cv='',session=null,transcript=[],result=null,generation=0,cvGeneration=0,request=null,ready=false;
 try{name=localStorage.getItem(storageKey)||'';}catch{}
 const d=el('dialog','jt-dialog'), form=el('form'),label=el('label','','Tu nombre o alias'),input=el('input'),confirm=el('button','','Registrarme');
 input.id='jt-alias';label.htmlFor=input.id;input.required=true;input.maxLength=55;input.autocomplete='off';confirm.type='submit';
 d.setAttribute('aria-label','Registro de visitas con Lucía');
 add(d,el('small','','RECEPCIÓN · LUCÍA'),el('h2','','¿A nombre de quién es la entrevista?'),add(form,label,input,
  el('p','jt-help','El alias queda en este navegador y no se comparte con ASI:One.'),add(el('footer'),button('Cancelar',()=>d.close()),confirm)));
 form.onsubmit=e=>{e.preventDefault();const n=input.value.trim();if(!n){input.setCustomValidity('Escribí un nombre o alias.');input.reportValidity();return;}name=n;try{localStorage.setItem(storageKey,n);}catch{}onRegistrationCancel=null;d.close();onRegistration(n);};
 input.oninput=()=>input.setCustomValidity('');
 d.addEventListener('close',()=>{const cancel=onRegistrationCancel;onRegistrationCancel=null;cancel?.();});

 const panel=el('section','jt-interview'),center=el('div','jt-center'),position=el('small','','OFICINA 02 · ENTREVISTA'),
 counter=el('span','','Preparación'),question=el('h2'),status=el('p','jt-status'),intro=el('div','jt-intro'),
 answerForm=el('form'),answer=textarea(answerForm,'jt-respuesta',1600,'Tu respuesta'),submit=el('button','','Responder'),
 done=el('div','jt-finish'),report=el('div','jt-findings');
 panel.hidden=true;panel.setAttribute('aria-label','Entrevista con Batán');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 submit.type='submit';answer.required=true;answer.minLength=2;answer.autocomplete='off';
 const cvPanel=el('details','jt-card jt-cv'),cvBody=el('p','','Todavía no agregaste un extracto.');
 const cvDialog=el('dialog','jt-dialog jt-v9-cv'),cvForm=el('form'),cvText=textarea(cvForm,'jt-cv-input',maxInterviewText,'Texto profesional editable'),
 cvDone=el('button','','Usar este extracto'),cvFile=el('input'),fileLabel=el('label','','Cargar PDF o TXT'),cvMessage=el('p','jt-help');
 cvText.rows=11;cvText.removeAttribute('maxlength');cvDone.type='submit';cvFile.id='jt-cv-file';cvFile.type='file';cvFile.accept='.pdf,.txt,application/pdf,text/plain';fileLabel.htmlFor=cvFile.id;
 cvMessage.setAttribute('role','status');cvDialog.setAttribute('aria-label','Revisar extracto del CV');
 add(cvDialog,el('h2','','Tu CV, sin datos personales'),add(cvForm,fileLabel,cvFile,
  button('Usar un CV ficticio',()=>{cvGeneration++;cvFile.value='';cvText.value="EJEMPLO FICTICIO · CV DE PRÁCTICA\n\nCamila Ríos\nMorón, Provincia de Buenos Aires, Argentina\nAnalista de operaciones y mejora de procesos\n\nPerfil\nSeis años de experiencia entre logística, análisis comercial y mejora de procesos. Empecé en inventario y depósito, pasé a coordinar una operación administrativa y hoy trabajo con datos y automatización. Coordiné a tres personas de forma directa durante dos años.\n\nEXPERIENCIA LABORAL\n\nNexo Sur Distribuciones · Analista de Operaciones\nMarzo de 2024 a diciembre de 2026 · Buenos Aires\n\n• Análisis comercial y tableros. Armé un tablero de ventas por zona en Power BI. Unifiqué archivos de vendedores con Power Query, separé devoluciones de ventas netas y validé que el total coincidiera con la facturación. El supervisor lo usaba para decidir qué zonas revisar primero.\n• Automatización de compras. Diseñé un flujo en Power Automate para reemplazar pedidos por correo. Definí el circuito de aprobación por importe, qué hacer si faltaba documentación y dónde registrar los rechazos. Probé seis escenarios ficticios antes de pasar a producción.\n• Costos y devoluciones. Comparé el costo de volver a entregar un pedido rechazado con el de verificar su dirección antes del despacho. Separé costos fijos y variables y presenté dos alternativas para un piloto. La decisión final fue de la jefatura.\n\nRonda Clara Servicios · Coordinadora de Operaciones Administrativas\nMarzo de 2022 a febrero de 2024 · Haedo, Buenos Aires · Tres asistentes a cargo\n\n• Implementación y traspaso a soporte. Coordiné la puesta en marcha de un sistema de tickets para Ventas y Atención al Cliente. Definí prioridades con ambas áreas, organicé la prueba piloto y preparé el traspaso a Soporte. La configuración técnica la hizo un proveedor.\n• Formación de equipos. Detecté errores recurrentes al conciliar facturas y diseñé un taller de Excel para el equipo. Preparé un caso de práctica y cerré con un ejercicio distinto, sin guía, para detectar quién necesitaba acompañamiento adicional.\n\nRuta Litoral Operaciones · Auxiliar de Inventario y Despacho\nEnero de 2021 a febrero de 2022 · Ituzaingó, Buenos Aires · Sin personal a cargo\n\n• Inventario y despacho. Hice conteos cíclicos, concilié diferencias contra el sistema y preparé controles de salida. Cuando detecté que algunas diferencias eran etiquetas mal asignadas y no faltantes reales, propuse verificar primero ubicación y etiqueta antes de pedir un ajuste de stock.\n\nFORMACIÓN\n• Tecnicatura Superior en Logística · Instituto Superior Ficticio del Oeste · 2018 a 2020 · Completa.\n• Curso de Power BI aplicado a operaciones · Aula Técnica Sur (institución ficticia) · 2023.\n\nHERRAMIENTAS\nExcel avanzado, Power Query, Power BI, Power Automate. SQL básico para consultas y controles simples.";cvMessage.textContent='CV ficticio completo: trayectoria, equipo, estudios y seis casos. Podés editarlo antes de empezar.';}),cvMessage,
  add(el('footer'),button('Cancelar',()=>cvDialog.close()),cvDone)));
 cvForm.onsubmit=e=>{
  e.preventDefault();const value=cvText.value.trim();
  if(value.length<35){cvMessage.textContent='Agregá al menos una tarea o habilidad profesional concreta.';cvText.focus();return;}
  if(value.length>maxInterviewText){cvMessage.textContent='Se cargó todo, sin recortes. Antes de enviar, seleccioná hasta 60.000 caracteres del texto profesional.';cvText.focus();return;}
  cv=value;jtMapStep('icv');cvBody.textContent=cv;consent.checked=false;cvDialog.close();update();
 };
 cvDialog.onclose=()=>{cvGeneration++;cvFile.value='';cvText.value='';cvDone.disabled=false;};
 function omitContact(s){
  return s.replace(/[^\s@]+@[^\s@]+/g,'[omitido]').replace(/(?:https?:\/\/|www\.)\S+/gi,'[omitido]')
   .replace(/(?:\d[ .()-]?){7,}/g,'[omitido]').replace(/^\s*(?:nombre|direcci[oó]n|domicilio|dni|cuil|cuit|tel[eé]fono|celular)\s*[:–-].*$/gim,'').trim();
 }
 cvFile.onchange=async()=>{
  const file=cvFile.files?.[0];if(!file)return;
  const seq=++cvGeneration;cvDone.disabled=true;
  cvMessage.textContent='Leyendo en este navegador. No se está subiendo el archivo.';
  try{
   if(file.size>8*1024*1024)throw Error('El archivo supera 8 MB. Pegá un extracto breve.');
   let text='',pageCount=0,withoutText=[];
   if(/\.txt$/i.test(file.name))text=await file.text();
   else if(/\.pdf$/i.test(file.name)){
    const pdf=await import('/vendor/pdf.min.mjs');
    pdf.GlobalWorkerOptions.workerSrc='/vendor/pdf.worker.min.mjs';
    const task=pdf.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,disableFontFace:true,useSystemFonts:false});
    try{const doc=await task.promise;pageCount=doc.numPages;
     const blocks=[];
     for(let i=1;i<=pageCount;i++){
      if(seq!==cvGeneration)return;
      cvMessage.textContent='Leyendo página '+i+' de '+pageCount+' en este navegador…';
      const content=await (await doc.getPage(i)).getTextContent();
      const page=content.items.map(x=>(x.str||'')+(x.hasEOL?'\n':' ')).join('').trim();
      if(!page)withoutText.push(i);else blocks.push(page);
     }
     text=blocks.join('\n\n');
    }finally{await task.destroy();}
   }else throw Error('Usá PDF o TXT, o pegá el extracto del CV.');
   if(seq!==cvGeneration)return;
   text=omitContact(text);
   if(text.length<35)throw Error('No encontré texto suficiente. Si es un escaneo, pegá un extracto.');
   cvText.value=text;cvText.scrollTop=0;
   const count=text.length.toLocaleString('es-AR')+' caracteres';
   const loaded=pageCount?'PDF revisado: '+pageCount+' páginas. ':'TXT completo. ';
   const missing=withoutText.length?' Páginas sin texto seleccionable: '+withoutText.join(', ')+'. Si están escaneadas, pegá el contenido que falte.':'';
   cvMessage.textContent=loaded+count+'.'+missing+(text.length>maxInterviewText?' El texto completo está visible. Para la entrevista, reducí a 60.000 caracteres como máximo.':' Revisá y quitá nombres, empresas y otros datos innecesarios. Solo se enviará el texto que confirmes.');
  }catch(e){if(seq===cvGeneration)cvMessage.textContent=typeof e.message==='string'&&/^(El archivo|No encontré|Usá PDF)/.test(e.message)?e.message:'No pude leer ese archivo. Probá pegando el extracto.';
  }finally{if(seq===cvGeneration)cvDone.disabled=false;}
 };
 const edit=button('Cargar CV o pegar extracto',()=>{cvText.value=cv;cvMessage.textContent='El archivo se lee localmente. Dejá solo tareas, herramientas y habilidades sin nombres ni contactos.';cvDialog.showModal();cvText.focus();});
 edit.className='jt-cv-load';add(cvPanel,el('summary','','Revisar mi CV'),cvBody);
 const advice=el('p'),tips=add(el('details','jt-card jt-tips'),el('summary','','Sugerencias'),advice);
 const consent=el('input');consent.type='checkbox';consent.id='jt-asi-consent';
 const consentLabel=el('label','jt-consent');add(consentLabel,consent,el('span','','Acepto enviar a ASI:One solo el extracto revisado y mis respuestas de práctica. No incluyo datos personales ni confidenciales.'));
 const start=button('Empezar con Batán',begin),retry=button('Comprobar conexión',checkStatus);
 consent.onchange=update;
 const finish=button('Cerrar y ver devolución',()=>{if(session&&session.turn>0&&!request)void send('finish',{sessionId:session.sessionId,turn:session.turn});});
 add(intro,consentLabel,add(el('div','jt-start-buttons'),start,retry));add(answerForm,add(el('div','jt-start-buttons'),submit,finish));
 add(done,report,button('Descargar mi práctica',()=>{
  if(!result)return;
  const url=URL.createObjectURL(new Blob([JSON.stringify({entrevista:transcript,evaluacion:result},null,2)],{type:'application/json'}));
  const link=el('a');link.href=url;link.download='JobTree-Mi-Entrevista.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }));
 const dockBody=el('div','jt-dock-body');
 const title=add(el('h2','jt-dock-title','Entrevista '),el('span','','con Batán'));
 title.id='jt-dock-title';panel.setAttribute('aria-labelledby',title.id);
 const exit=button('Levantarme',()=>close());exit.className='jt-dock-exit';
 const clear=button('Borrar alias y práctica',()=>{try{localStorage.removeItem(storageKey);}catch{}name='';close(true);});clear.className='jt-dock-clear';
 add(center,question,edit,cvPanel,status,intro,answerForm,done,tips);
 add(panel,add(el('div','jt-dock-head'),add(el('div'),position,title),counter),add(dockBody,center),add(el('div','jt-dock-footer'),exit,clear));
 add(document.body,d,cvDialog,panel);
 const chat=el('div','jt-chat'),thinking=el('div','jt-chat-turn jt-chat-them jt-thinking'),dots=el('span','jt-dots');
 chat.tabIndex=0;chat.setAttribute('role','log');chat.setAttribute('aria-label','Conversación de la entrevista');chat.setAttribute('aria-live','polite');
 dots.setAttribute('aria-hidden','true');for(let i=0;i<3;i++)add(dots,el('i'));
 add(thinking,el('span','jt-speaker','Batán'),dots,el('span','jt-sr','está pensando'));thinking.hidden=true;
 add(chat,thinking);center.insertBefore(chat,status);
 let pendingMessage=null,newReply=null;
 function clearNewReply(){newReply?.classList.remove('jt-new-reply');newReply=null;}
 answer.addEventListener('input',clearNewReply);
 let followLatest=true;
 chat.addEventListener('scroll',()=>{followLatest=chat.scrollHeight-chat.scrollTop-chat.clientHeight<56;},{passive:true});
 function scrollChat(force=false){if(force||followLatest)chat.scrollTop=chat.scrollHeight;}
 function message(who,text){const node=add(el('div','jt-chat-turn '+(who==='Vos'?'jt-chat-you':'jt-chat-them')),el('span','jt-speaker',who),el('p','',text));chat.insertBefore(node,thinking);
  clearNewReply();
  if(who!=='Vos'){newReply=node;node.classList.add('jt-new-reply');}
  scrollChat();return node;}
 function update(){
  const pending=!!request;
  const phase=result?'result':session?'chat':'setup';
  if(panel.dataset.phase!==phase){cvPanel.open=false;if(phase==='chat')tips.open=false;}
  cvPanel.hidden=!cv;
  const phaseChanged=panel.dataset.phase!==phase;
  panel.dataset.phase=phase;
  intro.hidden=!!session||!!result;
  edit.hidden=!!session||!!result;
  answerForm.hidden=!session||!!result;
  done.hidden=!result; edit.disabled=!!session||!!result||pending;
  start.disabled=!ready||!cv||!consent.checked||pending;
  retry.hidden=ready;
  retry.disabled=pending;
  consent.disabled=!cv||pending;
  submit.disabled=pending;answer.readOnly=pending;finish.disabled=pending||!session?.turn;
  chat.hidden=!(session||result||pending);
  thinking.hidden=!pending;
  panel.dataset.thinking=String(pending);
  question.hidden=!!session&&!result||pending;
  scrollChat(phaseChanged);
  counter.textContent=result?'Charla cerrada':session?session.turn+' / '+(session.maxAnswers??30)+' respuestas':'Preparación';
  question.textContent=result?'Esto fue lo que pudiste demostrar':session?session.question:'Antes de arrancar, mostrame en qué trabajaste.';
  if(result&&panel.dataset.reportSeen!=='true'){
   panel.dataset.reportSeen='true';requestAnimationFrame(()=>{done.scrollIntoView({block:'start'});});
  }else if(!result){delete panel.dataset.reportSeen;}
  advice.textContent=result?'Usá lo no comprobado para elegir qué practicar, no como nota ni decisión laboral.':session?'Contalo con tus palabras. Podés cambiar de tema o cerrar la charla cuando quieras.':'Cargá un CV o usá el ejemplo. No hace falta incluir datos personales.';
 }
 async function call(route,body,signal){
  const response=await fetch('/api/interview/'+route,{cache:'no-store',credentials:'same-origin',signal,
   ...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});
  let payload;try{payload=await response.json();}catch{throw Error('asi_unavailable');}
  if(!response.ok)throw Error(payload?.error||'asi_unavailable');
  return payload;
 }
 async function checkStatus(){
  const id=generation;
  if(panel.hidden||request)return;
  ready=false;status.textContent='Comprobando ASI:One…';update();
  try{
   const s=await call('status',null,AbortSignal.timeout(3500));if(id!==generation)return;
   ready=s.enabled===true;
   status.textContent=ready?'ASI:One disponible. Revisá el extracto antes de empezar.':'ASI:One no está configurado en JobTree V5. La entrevista no se simula.';
  }catch{if(id!==generation)return;status.textContent='No puedo conectar con el servidor de JobTree V5.';}finally{if(id===generation)update();}
 }
 function errorMessage(e){
  if(e.message==='excerpt_too_long')return 'Reducí el texto profesional a 60.000 caracteres como máximo.';
  if(e.message==='private_input')return 'No enviado: quitá datos personales, enlaces o claves y volvé a intentar.';
  if(e.message==='interview_closed'||e.message==='stale_turn')return 'Esta práctica se cerró. Levantate y volvé a sentarte para reiniciarla.';
  if(e.message==='busy')return 'Batán todavía está procesando el turno. Tu texto sigue acá; probá otra vez en un momento.';
  if(e.message==='asi_invalid_response')return 'Llegó una respuesta de ASI:One que no pude mostrar. Tu texto sigue acá; podés reenviarlo.';
  if(e.message==='asi_rejected')return 'ASI:One rechazó la consulta. Tu texto sigue acá; podés reintentar.';
  if(e.message==='asi_timeout'||e.message==='AbortError'||e.name==='AbortError')return 'ASI:One tardó más de lo esperado. Tu texto sigue acá; podés reenviarlo.';
  return 'No pude conectar con ASI:One. Tu texto sigue acá; podés reenviarlo.';
 }
 async function send(route,body){
  if(request)return;
  const id=generation;const c=new AbortController();request=c;
  const began=performance.now();
  if(route==='answer'){pendingMessage=message('Vos',body.answer);answer.value='';}
  update();status.textContent='';
  const timer=setTimeout(()=>c.abort(),route==='start'?32000:22000);
  try{
   const payload=await call(route,body,c.signal);
   if(id!==generation){if(payload?.sessionId)void endSession(payload.sessionId);return;}
   if(payload?.provider!=='asi-one')throw Error('asi_unavailable');
   const pause=Math.max(0,350-(performance.now()-began));
   if(pause)await new Promise(resolve=>setTimeout(resolve,pause));
   if(id!==generation){if(payload?.sessionId)void endSession(payload.sessionId);return;}
   thinking.hidden=true;
   if(route==='answer'){
    transcript.push({pregunta:session.question||session.spokenLine||'',respuesta:body.answer,reaccion:payload.reflection||''});
    pendingMessage=null;
   jtMapStep('intReturn');}
   const words=payload.spokenLine??[payload.reflection,payload.question].filter(Boolean).join(' ');
   if(words)message('Batán',words);
   if(payload.step==='resultado'){
    result=payload;session=null;renderResult(payload);jtMapStep('intReport');status.textContent='Evaluación orientativa · ASI:One';
   }else{session=payload;if(route==='start')jtMapStep('io');answer.value='';status.textContent='';}
  }catch(e){if(id===generation){
   pendingMessage?.remove();pendingMessage=null;
   if(route==='answer')answer.value=body.answer;
   status.textContent=errorMessage(e);
  }}
  finally{clearTimeout(timer);if(id===generation){request=null;update();if(session&&!result&&document.activeElement!==chat)answer.focus({preventScroll:true});}}
 }
 function begin(){if(ready&&cv&&consent.checked&&!session&&!result)void send('start',{excerpt:cv,consent:true});}
 answer.placeholder='Escribí tu respuesta…';
 add(answerForm,el('small','jt-shortcut','Enter para enviar · Shift + Enter para un salto de línea'));
 answer.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.isComposing&&e.keyCode!==229){e.preventDefault();e.stopPropagation();if(!e.repeat&&!request&&answer.value.trim().length>=2)answerForm.requestSubmit(submit);}});
 answerForm.onsubmit=e=>{e.preventDefault();const value=answer.value.trim();if(session&&value.length>=2)void send('answer',{sessionId:session.sessionId,turn:session.turn,answer:value});};
 function renderResult(r){
  report.replaceChildren(el('p','jt-help',r.declared.length?'Declarado en el CV: '+r.declared.join(' · ')+'.':'No se identificaron habilidades en el extracto.'));
  const c=r.coverage;
  if(c?.totalAreas){
   const topics=el('ul');
   const pct=new Intl.NumberFormat('es-AR',{maximumFractionDigits:1});
   for(const a of c.areas)add(topics,el('li','',a.topic+': '+(a.turns?pct.format(a.percent)+' % · '+a.turns+(a.turns===1?' respuesta':' respuestas'):'sin abordar')));
   add(report,el('h3','','Cobertura del CV'),
    el('p','jt-help',c.covered+' de '+c.totalAreas+' áreas identificadas · '+c.topicTurns+' de '+c.totalReplies+' respuestas sobre esos temas.'),topics);
  }
  if(r.signal) add(report,el('p','jt-help',r.signal==='posible_candidato'?'Señal de la práctica: posible candidato.':'Señal de la práctica: falta reunir más evidencia.'));
  for(const [kind,title] of [['autonomo','Demostrado sin pistas'],['guiado','Demostrado con apoyo'],['no_comprobado','No comprobado en esta práctica']]){
   const rows=r.findings.filter(x=>kind==='no_comprobado'?x.level===kind:x.level==='demostrado'&&(kind==='guiado'?x.support==='con_pista':x.support!=='con_pista'));
   const ul=el('ul');for(const f of rows)add(ul,add(el('li'),el('strong','',f.skill+': '),el('span','',f.reason),...(f.quote?[el('q','',f.quote)]:[])));
   add(report,el('h3','',title),rows.length?ul:el('p','jt-help','Sin elementos en esta categoría.'));
  }
 }
 function endSession(id){return call('close',{sessionId:id},AbortSignal.timeout(3000)).catch(()=>{});}
 function close(reset=false){
  generation++;request?.abort();request=null;
  if(session?.sessionId)void endSession(session.sessionId);
  session=null;transcript=[];result=null;cv='';ready=false;consent.checked=false;answer.value='';report.replaceChildren();cvBody.textContent='Todavía no agregaste un extracto.';
  pendingMessage=null;clearNewReply();followLatest=true;chat.replaceChildren(thinking);thinking.hidden=true;panel.dataset.thinking='false';
  panel.hidden=true;document.body.classList.remove('jt-seated');leave(reset);
 }
 window.addEventListener('keydown',e=>{if(!panel.hidden&&!cvDialog.open&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();}},true);
 return {register(cb,onCancel){input.value=name;input.setCustomValidity('');onRegistration=cb;onRegistrationCancel=onCancel??null;d.showModal();input.focus();},
 talk(cb){leave=cb;generation++;panel.hidden=false;document.body.classList.add('jt-seated');cvPanel.open=tips.open=innerWidth>790;update();void checkStatus();},
 busy:()=>!panel.hidden||d.open||cvDialog.open,thinking:()=>!panel.hidden&&!!request};
})();

function jtMapStep(key){
 if(!key||!['127.0.0.1','localhost'].includes(location.hostname))return;
 try{const ch=new BroadcastChannel('jt-v5-map');ch.postMessage(key);ch.close()}catch{}
}
