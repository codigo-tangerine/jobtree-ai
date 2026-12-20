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
 const d=el('dialog','jt-dialog'), form=el('form'),label=el('label','','Your name or alias'),input=el('input'),confirm=el('button','','Check in');
 input.id='jt-alias';label.htmlFor=input.id;input.required=true;input.maxLength=55;input.autocomplete='off';confirm.type='submit';
 d.setAttribute('aria-label','Visitor check-in with Lucía');
 add(d,el('small','','RECEPTION · LUCÍA'),el('h2','','Whose name is the interview under?'),add(form,label,input,
  el('p','jt-help','Your alias stays in this browser and isn’t shared with ASI:One.'),add(el('footer'),button('Cancel',()=>d.close()),confirm)));
 form.onsubmit=e=>{e.preventDefault();const n=input.value.trim();if(!n){input.setCustomValidity('Enter a name or alias.');input.reportValidity();return;}name=n;try{localStorage.setItem(storageKey,n);}catch{}onRegistrationCancel=null;d.close();onRegistration(n);};
 input.oninput=()=>input.setCustomValidity('');
 d.addEventListener('close',()=>{const cancel=onRegistrationCancel;onRegistrationCancel=null;cancel?.();});

 const panel=el('section','jt-interview'),center=el('div','jt-center'),position=el('small','','OFFICE 02 · INTERVIEW'),
 counter=el('span','','Get ready'),question=el('h2'),status=el('p','jt-status'),intro=el('div','jt-intro'),
 answerForm=el('form'),answer=textarea(answerForm,'jt-respuesta',1600,'Your answer'),submit=el('button','','Send'),
 done=el('div','jt-finish'),report=el('div','jt-findings');
 panel.hidden=true;panel.setAttribute('aria-label','Interview with Batán');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 submit.type='submit';answer.required=true;answer.minLength=2;answer.autocomplete='off';
 const cvPanel=el('details','jt-card jt-cv'),cvBody=el('p','','You haven’t added an excerpt yet.');
 const cvDialog=el('dialog','jt-dialog jt-v9-cv'),cvForm=el('form'),cvText=textarea(cvForm,'jt-cv-input',maxInterviewText,'Editable work experience excerpt'),
 cvDone=el('button','','Use this excerpt'),cvFile=el('input'),fileLabel=el('label','','Upload PDF or TXT'),cvMessage=el('p','jt-help');
 cvText.rows=11;cvText.removeAttribute('maxlength');cvDone.type='submit';cvFile.id='jt-cv-file';cvFile.type='file';cvFile.accept='.pdf,.txt,application/pdf,text/plain';fileLabel.htmlFor=cvFile.id;
 cvMessage.setAttribute('role','status');cvDialog.setAttribute('aria-label','Review résumé excerpt');
 add(cvDialog,el('h2','','Your résumé, without personal details'),add(cvForm,fileLabel,cvFile,
  button('Use a fictional résumé',()=>{cvGeneration++;cvFile.value='';cvText.value="FICTIONAL RESUME — PRACTICE SAMPLE\n\nCamila Ríos\nOperations and process improvement analyst\n\nPROFILE\nSix years in logistics, business analysis, and process improvement. Led three administrative assistants for two years.\n\nEXPERIENCE\nNexo Sur Distribution | Operations Analyst, 2024–2026\n• Consolidated sales files with Power Query, separated returns, and reconciled net sales with invoices. Built a Power BI dashboard used to prioritize regional reviews.\n• Designed a Power Automate purchase approval flow with thresholds and exception handling. Tested six fictional scenarios before launch.\n• Compared the cost of checking addresses with the cost of redelivery and proposed a pilot.\nRonda Clara Services | Administrative Operations Coordinator, 2022–2024\n• Coordinated the rollout and support handover of a ticketing system for Sales and Customer Service.\n• Created hands-on Excel training to reduce invoice reconciliation errors and tested learning using a new case.\nRuta Litoral Operations | Inventory and Dispatch Assistant, 2021–2022\n• Ran cycle counts. Found mislabeled items and proposed checking locations and labels before adjusting inventory.\n\nEDUCATION\nAssociate degree in logistics, 2018–2020. Power BI for Operations, 2023.\n\nTOOLS\nAdvanced Excel, Power Query, Power BI, Power Automate, basic SQL.";cvMessage.textContent='Fictional résumé: experience, team, education, and practice examples. Edit it before you start.';}),cvMessage,
  add(el('footer'),button('Cancel',()=>cvDialog.close()),cvDone)));
 cvForm.onsubmit=e=>{
  e.preventDefault();const value=cvText.value.trim();
  if(value.length<35){cvMessage.textContent='Add at least one specific task or professional skill.';cvText.focus();return;}
  if(value.length>maxInterviewText){cvMessage.textContent='The full text is loaded. Select up to 60,000 characters before sending.';cvText.focus();return;}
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
  cvMessage.textContent='Reading in this browser. The file isn’t being uploaded.';
  try{
   if(file.size>8*1024*1024)throw Error('This file is over 8 MB. Paste a short excerpt.');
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
      cvMessage.textContent='Reading page '+i+' of '+pageCount+' in this browser…';
      const content=await (await doc.getPage(i)).getTextContent();
      const page=content.items.map(x=>(x.str||'')+(x.hasEOL?'\n':' ')).join('').trim();
      if(!page)withoutText.push(i);else blocks.push(page);
     }
     text=blocks.join('\n\n');
    }finally{await task.destroy();}
   }else throw Error('Use PDF or TXT, or paste your résumé excerpt.');
   if(seq!==cvGeneration)return;
   text=omitContact(text);
   if(text.length<35)throw Error('Not enough readable text. If this is a scan, paste an excerpt.');
   cvText.value=text;cvText.scrollTop=0;
   const count=text.length.toLocaleString('en-US')+' characters';
   const loaded=pageCount?'PDF scanned: '+pageCount+' pages. ':'Full TXT loaded. ';
   const missing=withoutText.length?' Pages without selectable text: '+withoutText.join(', ')+'. If scanned, paste the missing text.':'';
   cvMessage.textContent=loaded+count+'.'+missing+(text.length>maxInterviewText?' The full text is visible. Limit your interview excerpt to 60,000 characters.':' Remove names, employers, and other unnecessary details. Only your confirmed excerpt will be sent.');
  }catch(e){if(seq===cvGeneration)cvMessage.textContent=typeof e.message==='string'&&/^(This file|Not enough|Use PDF)/.test(e.message)?e.message:'Couldn’t read this file. Try pasting the excerpt.';
  }finally{if(seq===cvGeneration)cvDone.disabled=false;}
 };
 const edit=button('Upload résumé or paste an excerpt',()=>{cvText.value=cv;cvMessage.textContent='Your file is read locally. Keep only tasks, tools, and skills; remove names and contact details.';cvDialog.showModal();cvText.focus();});
 edit.className='jt-cv-load';add(cvPanel,el('summary','','Review my résumé'),cvBody);
 const advice=el('p'),tips=add(el('details','jt-card jt-tips'),el('summary','','Sugerencias'),advice);
 const consent=el('input');consent.type='checkbox';consent.id='jt-asi-consent';
 const consentLabel=el('label','jt-consent');add(consentLabel,consent,el('span','','I agree to send only my reviewed excerpt and practice answers to ASI:One. I won’t include personal or confidential information.'));
 const start=button('Start with Batán',begin),retry=button('Check connection',checkStatus);
 consent.onchange=update;
 const finish=button('End interview and see feedback',()=>{if(session&&session.turn>0&&!request)void send('finish',{sessionId:session.sessionId,turn:session.turn});});
 add(intro,consentLabel,add(el('div','jt-start-buttons'),start,retry));add(answerForm,add(el('div','jt-start-buttons'),submit,finish));
 add(done,report,button('Download my practice',()=>{
  if(!result)return;
  const url=URL.createObjectURL(new Blob([JSON.stringify({entrevista:transcript,evaluacion:result},null,2)],{type:'application/json'}));
  const link=el('a');link.href=url;link.download='JobTree-My-Interview.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }));
 const dockBody=el('div','jt-dock-body');
 const title=add(el('h2','jt-dock-title','Interview '),el('span','','with Batán'));
 title.id='jt-dock-title';panel.setAttribute('aria-labelledby',title.id);
 const exit=button('Stand up',()=>close());exit.className='jt-dock-exit';
 const clear=button('Clear alias and practice',()=>{try{localStorage.removeItem(storageKey);}catch{}name='';close(true);});clear.className='jt-dock-clear';
 add(center,question,edit,cvPanel,status,intro,answerForm,done,tips);
 add(panel,add(el('div','jt-dock-head'),add(el('div'),position,title),counter),add(dockBody,center),add(el('div','jt-dock-footer'),exit,clear));
 add(document.body,d,cvDialog,panel);
 const chat=el('div','jt-chat'),thinking=el('div','jt-chat-turn jt-chat-them jt-thinking'),dots=el('span','jt-dots');
 chat.tabIndex=0;chat.setAttribute('role','log');chat.setAttribute('aria-label','Interview conversation');chat.setAttribute('aria-live','polite');
 dots.setAttribute('aria-hidden','true');for(let i=0;i<3;i++)add(dots,el('i'));
 add(thinking,el('span','jt-speaker','Batán'),dots,el('span','jt-sr','is thinking'));thinking.hidden=true;
 add(chat,thinking);center.insertBefore(chat,status);
 let pendingMessage=null,newReply=null;
 function clearNewReply(){newReply?.classList.remove('jt-new-reply');newReply=null;}
 answer.addEventListener('input',clearNewReply);
 let followLatest=true;
 chat.addEventListener('scroll',()=>{followLatest=chat.scrollHeight-chat.scrollTop-chat.clientHeight<56;},{passive:true});
 function scrollChat(force=false){if(force||followLatest)chat.scrollTop=chat.scrollHeight;}
 function message(who,text){const node=add(el('div','jt-chat-turn '+(who==='You'?'jt-chat-you':'jt-chat-them')),el('span','jt-speaker',who),el('p','',text));chat.insertBefore(node,thinking);
  clearNewReply();
  if(who!=='You'){newReply=node;node.classList.add('jt-new-reply');}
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
  counter.textContent=result?'Interview ended':session?session.turn+' / '+(session.maxAnswers??30)+' answers':'Get ready';
  question.textContent=result?'Here’s what you demonstrated':session?session.question:'Before we start, show me what you’ve worked on.';
  if(result&&panel.dataset.reportSeen!=='true'){
   panel.dataset.reportSeen='true';requestAnimationFrame(()=>{done.scrollIntoView({block:'start'});});
  }else if(!result){delete panel.dataset.reportSeen;}
  advice.textContent=result?'Use unverified areas to choose what to practice. This isn’t a grade or hiring decision.':session?'Use your own words. You can change the subject or end the interview whenever you like.':'Upload a résumé or use the sample. No personal details needed.';
 }
 async function call(route,body,signal){
  const response=await fetch('/api/interview/'+route,{cache:'no-store',credentials:'same-origin',signal,
   ...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(route==='start'?{...body,locale:'en'}:body)}:{})});
  let payload;try{payload=await response.json();}catch{throw Error('asi_unavailable');}
  if(!response.ok)throw Error(payload?.error||'asi_unavailable');
  return payload;
 }
 async function checkStatus(){
  const id=generation;
  if(panel.hidden||request)return;
  ready=false;status.textContent='Checking ASI:One…';update();
  try{
   const s=await call('status',null,AbortSignal.timeout(3500));if(id!==generation)return;
   ready=s.enabled===true;
   status.textContent=ready?'ASI:One is ready. Review the excerpt before starting.':'ASI:One isn’t configured in JobTree V5. No simulated responses will be shown.';
  }catch{if(id!==generation)return;status.textContent='Couldn’t connect to the JobTree V5 server.';}finally{if(id===generation)update();}
 }
 function errorMessage(e){
  if(e.message==='excerpt_too_long')return 'Shorten your excerpt to at most 60,000 characters.';
  if(e.message==='private_input')return 'Not sent: remove personal information, links, or keys and try again.';
  if(e.message==='interview_closed'||e.message==='stale_turn')return 'This practice session ended. Get up and sit down again to restart.';
  if(e.message==='busy')return 'Batán is still working on your last turn. Your text is saved here; try again in a moment.';
  if(e.message==='asi_invalid_response')return 'Couldn’t display the ASI:One response. Your text is still here; you can resend it.';
  if(e.message==='asi_rejected')return 'ASI:One rejected this request. Your text is still here; you can retry.';
  if(e.message==='asi_timeout'||e.message==='AbortError'||e.name==='AbortError')return 'ASI:One took too long. Your text is still here; you can resend it.';
  return 'Couldn’t connect to ASI:One. Your text is still here; you can resend it.';
 }
 async function send(route,body){
  if(request)return;
  const id=generation;const c=new AbortController();request=c;
  const began=performance.now();
  if(route==='answer'){pendingMessage=message('You',body.answer);answer.value='';}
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
    result=payload;session=null;renderResult(payload);jtMapStep('intReport');status.textContent='Practice feedback · ASI:One';
   }else{session=payload;if(route==='start')jtMapStep('io');answer.value='';status.textContent='';}
  }catch(e){if(id===generation){
   pendingMessage?.remove();pendingMessage=null;
   if(route==='answer')answer.value=body.answer;
   status.textContent=errorMessage(e);
  }}
  finally{clearTimeout(timer);if(id===generation){request=null;update();if(session&&!result&&document.activeElement!==chat)answer.focus({preventScroll:true});}}
 }
 function begin(){if(ready&&cv&&consent.checked&&!session&&!result)void send('start',{excerpt:cv,consent:true});}
 answer.placeholder='Type your answer…';
 add(answerForm,el('small','jt-shortcut','Enter to send · Shift + Enter for a new line'));
 answer.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.isComposing&&e.keyCode!==229){e.preventDefault();e.stopPropagation();if(!e.repeat&&!request&&answer.value.trim().length>=2)answerForm.requestSubmit(submit);}});
 answerForm.onsubmit=e=>{e.preventDefault();const value=answer.value.trim();if(session&&value.length>=2)void send('answer',{sessionId:session.sessionId,turn:session.turn,answer:value});};
 function renderResult(r){
  report.replaceChildren(el('p','jt-help',r.declared.length?'Listed on your résumé: '+r.declared.join(' · ')+'.':'No skills were identified in the excerpt.'));
  const c=r.coverage;
  if(c?.totalAreas){
   const topics=el('ul');
   const pct=new Intl.NumberFormat('en-US',{maximumFractionDigits:1});
   for(const a of c.areas)add(topics,el('li','',a.topic+': '+(a.turns?pct.format(a.percent)+' % · '+a.turns+(a.turns===1?' answer':' answers'):'not covered')));
   add(report,el('h3','','Résumé coverage'),
    el('p','jt-help',c.covered+' of '+c.totalAreas+' areas identified · '+c.topicTurns+' of '+c.totalReplies+' answers covered those topics.'),topics);
  }
  if(r.signal) add(report,el('p','jt-help',r.signal==='posible_candidato'?'Practice signal: possible candidate.':'Practice signal: more evidence is needed.'));
  for(const [kind,title] of [['autonomo','Demonstrated without hints'],['guiado','Demonstrated with support'],['no_comprobado','Not demonstrated in this practice session']]){
   const rows=r.findings.filter(x=>kind==='no_comprobado'?x.level===kind:x.level==='demostrado'&&(kind==='guiado'?x.support==='con_pista':x.support!=='con_pista'));
   const ul=el('ul');for(const f of rows)add(ul,add(el('li'),el('strong','',f.skill+': '),el('span','',f.reason),...(f.quote?[el('q','',f.quote)]:[])));
   add(report,el('h3','',title),rows.length?ul:el('p','jt-help','Nothing to report in this category.'));
  }
 }
 function endSession(id){return call('close',{sessionId:id},AbortSignal.timeout(3000)).catch(()=>{});}
 function close(reset=false){
  generation++;request?.abort();request=null;
  if(session?.sessionId)void endSession(session.sessionId);
  session=null;transcript=[];result=null;cv='';ready=false;consent.checked=false;answer.value='';report.replaceChildren();cvBody.textContent='You haven’t added an excerpt yet.';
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
