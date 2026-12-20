'use strict';
function chatHeader(){
  return `<div class="chatTop shell"><div class="brandGroup">${brandButton()}${historyButton()}</div>
    <div class="chatTools">${updatesButton()}${chooseLanguage()}
    <button class="chatProfile" data-chat="review" id="myChatProfile" aria-label="${pick('Ver mi perfil','Review profile')}">${icon('person',17)}<span>${pick('Mi perfil','My profile')}</span></button>
    <button class="exitPro" id="directPro" data-chat="exit" aria-label="${pick('Ir a Pro','Go to Pro')}"><span>${pick('Ir a Pro','Go to Pro')}</span> ${icon('right',17)}</button></div></div>`;
}
function chatBtn(act,value,label,cls='',selected=null){
  return `<button type="button" data-chat="${act}" data-value="${html(value)}" class="${cls}" ${selected===null?'':'aria-pressed="'+selected+'"'}>${label}</button>`;
}
function chatAvatar(size=28){
  return `<span class="botIcon" aria-hidden="true"><img width="${size}" height="${size}" src="marca.svg" alt=""></span>`;
}
function chatGroup(k){
  return ['persona','interest'].includes(k)?0:['known','target','region'].includes(k)?1:['degree','held','months','training'].includes(k)?2:['weekly','budget'].includes(k)?3:4;
}
function chatProgress(k){
  const group=chatGroup(k);
  const labels=pick(['Tu historia','Tu objetivo','Tu experiencia','Tu disponibilidad','Revisión'],['Your story','Your goal','Your background','Your schedule','Review']);
  return `<div class="chatProgress"><span>${labels[group]} · ${group+1}/5 · ${chatFlow().filter(x=>!chat.done.includes(x)).length} ${pick('pendientes','left')}</span><span class="progressMarks" aria-label="${pick('Etapa','Stage')} ${group+1} / 5">${labels.map((s,i)=>`<i class="${i<=group?'active':''}"></i>`).join('')}</span></div>`;
}
function answerOptions(k){
  const one=(value,label,ico)=>chatBtn('answer',value,(ico?icon(ico,17):'')+html(label),'optionPill');
  const list=(obj)=>Object.entries(obj).map(([v,label])=>one(v,label)).join('');
  const more=(label)=>chatBtn('more','',extraOptions?pick('Ver menos','Show less'):label,'optionPill morePill',extraOptions);
  const choices=(items)=>`<div class="chatChoices">${items}</div>`;
  const later=(label,value='')=>chatBtn('answer',value,label,'smallChatBtn');
  switch(k){
    case 'persona':return choices(one('starter',personas.starter,'study')+one('expert',personas.expert,'bag')+one('switcher',personas.switcher,'refresh'));
    case 'interest':return choices(interestSets.slice(0,extraOptions?9:4).map(([es,en],i)=>one(i,pick(es,en))).join('')+more(pick('Otras tareas','Other tasks'))+one('unsure',pick('Todavía no sé','I’m not sure')));
    case 'target':{
      const order=chatChoices();
      if(chat.coach.goal&&!extraOptions)return coachChoices()+more(pick("Otros puestos","Other roles"));
      return `<div class="suggestRoles">${order.slice(0,extraOptions?15:3).map(id=>{
        const r=role(id),common=baseRoute(id,chat).done;
        return chatBtn('answer',id,`<span class="roleMini">${icon(id,20)}</span><span><strong>${r.title}</strong><small>${showWork?r.does:r.task}</small>${common.length?`<small class="overlap">${pick('Ya manejás','You know')} ${common.slice(0,2).map(profileSkillLabel).join(' · ')}</small>`:''}</span>${icon('next',17)}`,'roleAnswer g'+r.group);
      }).join('')}</div><div class="chatRoleTools">${more(pick('Ver los 15 roles','See all 15 roles'))}
        ${chatBtn('work','',showWork?pick('Resumir ejemplos','Shorten examples'):pick('¿Qué hace cada uno?','What do they do?'),'smallChatBtn',showWork)}</div>`;
    }
    case 'known':
    case 'held':{
      const skills=k==='known',on=chat[k],keys=skills?Object.keys(lessons):Object.keys(exams);
      const preferred=chat.candidates.length?chat.candidates:chat.target?[chat.target]:['data','pm','auto'];
      const related=skills?chat.unsure?['dashboard','project','python','service','mining','scrum']:preferred.slice(0,3).flatMap(id=>tracks[id][0]):tracks[chat.target]?.[2]||[];
      const order=joinIds(related,keys);
      const visible=extraOptions?order:joinIds(order.slice(0,skills?6:Math.max(related.length,1)),on);
      const toggles=visible.map(id=>chatBtn('toggle',id,icon(on.includes(id)?'check':'plus',15)+html(skills?profileSkillLabel(id):exams[id].code),'optionPill',on.includes(id))).join('');
      return choices(toggles+(order.length>visible.length||extraOptions?more(skills?pick('Más temas','More skills'):pick('Ver todas','See all')):''))+
        `<div class="chatActions">${chatBtn('confirm','',on.length?pick('Confirmar selección','Confirm selection')+' '+icon('right',16):skills?pick('Empiezo de cero','I’m starting fresh'):pick('No tengo ninguna','I don’t have any'),'primary')}
        ${on.length?chatBtn('clear','',pick('Desmarcar todo','Clear all'),'smallChatBtn'):''}</div>`;
    }
    case 'region':return choices(`<label class="region">${icon('globe',16)}<select aria-label="${pick('País o región','Country or region')}" id="beginCountry">${options(regions,chat.region)}</select>${icon('down',14)}</label>`+one(chat.region,pick('Continuar','Continue')));
    case 'degree':{
      const names=degreeNames();
      const main=['secondary','tertiary','degree'];
      const all=extraOptions||['short','gac'].includes(chat.degree);
      const keys=all?[...main,'short','gac']:main;
      return choices(keys.map(v=>one(v,names[v])).join('')+(!extraOptions&&all?'':more(pick('Títulos PMI o GAC','PMI or GAC degrees'))))+later(names['']);
    }
    case 'months':return choices([0,12,24,36,48,60].map(n=>one(n,n+' '+pick('meses','months'))).join(''))+later(pick('Omitir por ahora','Skip for now'));
    case 'training':return choices([0,8,16,23,35].map(n=>one(n,n+' h')).join(''))+later(pick('No estoy seguro','I’m not sure'),'0');
    case 'weekly':return `<label class="startDate">${icon('calendar',17)}${pick('Fecha de inicio','Start date')}<input type="date" id="chatDate" value="${chat.start}" min="2000-01-01" max="2099-12-31"></label>`+
      choices(joinIds([3,5,8,10],[chat.weekly]).map(v=>one(v,v+' h')).join(''));
    case 'budget':return choices(one(0,pick('Solo gratis','Free only'),'study')+joinIds([100,200,500],chat.budget?[chat.budget]:[]).map(v=>one(v,'USD '+v)).join('')+one('',pick('Todavía no sé','Undecided')));
  }
  return '';
}
function chatDataRows(compact=false){
  return `<div class="profileRows">${chatFlow().filter(k=>(k!=='interest'||chat.coach.goal)&&(!compact||chat.done.includes(k))).map(k=>{
    const filled=chat.done.includes(k);
    return `<button type="button" data-chat="edit" data-value="${k}" ${!filled&&k!==currentQuestion()?'disabled':''}><span>${localeName(k)}</span><strong>${filled?html(chatValue(k)):pick('Pendiente','Pending')}</strong>${icon('pen',14)}</button>`;
  }).join('')}</div>`;
}
function chatReview(){
  modal(`<div class="eyebrow">${icon('person')} Beginner</div>
    <h2 id="modalTitle">${pick('Mi perfil','My profile')}</h2>
    <p>${pick('Elegí un dato para corregirlo. El borrador se aplica a Pro cuando lo confirmás.','Choose an answer to change it. Your draft is applied to Pro when you confirm.')}</p>
    ${chatDataRows()}<div class="actions">
    ${chatBtn('reset','',pick('Reiniciar charla','Restart chat'),'smallChatBtn')}
    <button type="button" class="primary" data-do="close">${pick('Volver al chat','Back to chat')}</button></div>`,'reviewModal');
}
function chatConfirmation(){
  if(chat.coach.custom)return coachPlan()+chatDataRows(true)+coachReviewBox();
  const r=role(chat.target),m=baseRoute(r.id,chat),hours=m.hours+m.practice;
  const first=m.pending[0];
  return `${chat.coach.goal?coachPlan():""}<div class="chatPlan g${r.group}">
    <div class="eyebrow">${icon(r.id,22)}${r.title}</div>
    <p>${first?pick('Empezá por ','Start with ')+profileSkillLabel(first)+'.':pick('Podés pasar al proyecto de muestra.','You can start the practice project.')}
    ${pick('La ruta gratuita suma','The free path takes')} ${hours} h ${pick('con práctica','including practice')} · ${Math.ceil(hours/chat.weekly)} ${Math.ceil(hours/chat.weekly)===1?pick('semana','week'):pick('semanas','weeks')}.</p>
    ${chatDataRows(true)}</div>${coachReviewBox()}`;
}
function chatPlaceholder(k){
  return ({
    persona:pick('Contame sobre tu experiencia…','Tell me about your experience…'),
    interest:pick('Ej. Quiero entender por qué bajaron las ventas','I’d like to understand why sales fell'),
    known:pick('Ej. Uso Power Query, Power BI y SQL','I work with Power Query, Power BI and SQL'),
    target:pick('Escribí un puesto o una tarea…','Type a role or task…'),
    region:pick('País o región…','Country or region…'),
    degree:pick('Ej. Terminé el secundario','I finished high school'),
    held:pick('Ej. Tengo PMP y PSM I','I have PMP and PSM I'),
    months:pick('Ej. 3 años o 36 meses','3 years or 36 months'),
    training:pick('Horas elegibles para PMI…','Hours of PMI training…'),
    weekly:pick('Ej. 5 horas semanales','5 hours per week'),
    budget:pick('Monto en USD o «solo gratis»','USD amount or “free only”')
  })[k]||'';
}
function composeBox(k){
  return `<form id="chatCompose" class="composer">
    <textarea rows="1" autocomplete="off" maxlength="2000" id="chatText" aria-label="${pick('Tu respuesta','Your reply')}" placeholder="${html(chatPlaceholder(k))}">${html(chatInput)}</textarea>
    <button type="submit" class="chatSend" aria-label="${pick('Enviar respuesta','Send reply')}" ${chatInput.trim()?'':'disabled'}>${icon('send',21)}</button>
  </form>`;
}
function mountMiniGuide(){
 const title=pick('Guía Beginner','Beginner guide');
 $('main').insertAdjacentHTML('beforeend',`<button id="miniLaunch" type="button" aria-controls="miniGuide" aria-expanded="false" aria-label="${title}" title="${title}">
 <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a9 9 0 0 1-12.7 8.2L3 21l1.4-5.1A9 9 0 1 1 21 11.5Z"/><path stroke-linecap="round" d="M8 12h.1m3.9 0h.1m3.9 0h.1"/></svg><span>Beginner</span></button>
 <aside id="miniGuide" hidden aria-label="${title}"><div class="miniHead">${chatAvatar(23)}<strong>Beginner</strong>${historyButton()}
 <button type="button" id="miniMax" title="${pick('Maximizar','Maximize')}" aria-label="${pick('Maximizar Beginner','Maximize Beginner')}"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6m0-6-7 7M4 14v6h6m-6 0 7-7"/></svg></button>
 <button type="button" id="miniClose" aria-label="${pick('Minimizar chat','Minimize chat')}">${icon('close',19)}</button></div><div id="miniBody"></div></aside>`);
 $('miniMax').onclick=()=>{go('begin');focusId($('chatText')?'chatText':'chatQuestion')};
 const trigger=$('miniLaunch'),panel=$('miniGuide');
 trigger.onclick=()=>{
  panel.hidden=false;trigger.hidden=true;trigger.setAttribute('aria-expanded','true');
  refreshChat();
 };
 $('miniClose').onclick=()=>{
  panel.hidden=true;$('miniBody').replaceChildren();
  trigger.hidden=false;trigger.setAttribute('aria-expanded','false');trigger.focus({preventScroll:true});
 };
 panel.onkeydown=e=>{if(e.key==='Escape')$('miniClose').click()};
}
function chatPage(){
  beginDraft();
  const k=currentQuestion(),review=k==='review',fresh=k==='persona'&&!thread.length&&!chat.done.length&&!chatHelp;
  const previous=thread.filter(t=>chatFlow().includes(t.key)&&t.key!==editQuestion);
  const history=previous.map(t=>`<div class="exchange">
    <div class="lineBot">${chatAvatar(22)}<p>${chatQuestion(t.key)}</p></div>
    <div class="lineUser">${chatBtn('edit',t.key,icon('pen',14)+'<span class="sr">'+pick('Cambiar','Edit')+' '+localeName(t.key)+'</span>','changeAnswer')}<span>${html(t.words||chatValue(t.key))}</span></div></div>`).join('');
  const question=`<section id="activeTurn" class="activeTurn">
    ${chatHelp?`<div class="chatReply"><div class="lineUser"><span>${html(chatHelp.text)}</span></div><div class="lineBot">${chatAvatar(23)}<p role="status">${html(chatHelp.words)}</p></div></div>`:''}
    ${fresh?chatAvatar(36):''}
    <div class="askLine">${!fresh?chatAvatar(23):''}<div>
      <h1 id="chatQuestion" tabindex="-1">${chatQuestion(k)}</h1><p>${chatHint(k)}</p></div></div>
    ${notice?`<p class="hintChat" role="status">${html(notice)}</p>`:''}
    ${!review&&['persona','interest','known','target'].includes(k)?coachCard(k):''}
    ${!review?`<details class="coachMore"><summary>${pick('Más opciones','More options')}</summary>${profileTools()}</details>`:''}
    ${review?chatConfirmation():fresh?composeBox(k)+answerOptions(k):answerOptions(k)}
  </section>`;
  const draftStatus=editQuestion?pick('Edición sin confirmar','Unconfirmed edit'):!canDraft?pick('Solo en esta pestaña','This tab only'):chat.done.length?pick('Borrador guardado en este navegador','Draft saved in this browser'):'';
  const disclaimer=canDraft?pick('Se guarda en este navegador. Evitá datos personales.','Saved in this browser. Avoid personal details.'):pick('Borrador disponible solo en esta sesión.','Draft available for this session only.');
  return `<div class="chatFrame ${fresh?'isWelcome':''}">
    ${!fresh?chatProgress(k):''}
    <div class="threadWindow" id="threadWindow" tabindex="-1">
      <div class="threadInner">${fresh?'':history}${question}</div>
    </div>
    ${fresh?`<p class="quietChat">${disclaimer}</p>`:`<div class="chatDock">
      <div class="dockInner">
        ${review?`<button id="confirmProfile" type="button" class="primary finalGo" data-chat="finish">${pick('Abrir Pro con mi perfil','Open Pro with my profile')} ${icon('right',19)}</button>`:composeBox(k)}
        <div class="subDock">${editQuestion?chatBtn('cancel','',pick('Cancelar edición','Cancel edit'),'smallChatBtn'):previous.length?chatBtn('back','',icon('undo',15)+pick('Volver','Back'),'smallChatBtn'):''}
        <p class="quietChat">${draftStatus||disclaimer}${review?pick(' · Abrir Pro aplica los cambios.',' · Open Pro to apply changes.'):''}</p></div>
      </div>
    </div>`}
  </div>`;
}
function fitText(){
  const box=$('chatText');if(!box)return;
  box.style.height='auto';box.style.height=Math.min(130,box.scrollHeight)+'px';
  box.form.querySelector('.chatSend').disabled=!box.value.trim();
}
function settleChat(){
  fitText();
  const pane=$('threadWindow'),turn=$('activeTurn');
  if(!pane||!turn)return;
  if(state.page==='begin'&&typeof window!=='undefined'&&window.scrollY)window.scrollTo(0,0);
  const top=turn.getBoundingClientRect().top-pane.getBoundingClientRect().top+pane.scrollTop;
  pane.scrollTop=Math.min(pane.scrollHeight-pane.clientHeight,Math.max(0,top-(currentQuestion()==='review'?29:65)));
}
function refreshChat(focus='',preserve=false){
  const previous=$('threadWindow')?.scrollTop||0;
  const host=state.page==='begin'?$('main'):$('miniBody');
  if(!host)return;
  host.innerHTML=chatPage();settleChat();
  if(preserve)$('threadWindow').scrollTop=previous;
  if(focus)focusId(focus);
  else focusId('chatQuestion');
  say(notice||chatQuestion(currentQuestion()));
}
function handleChatClick(b){
  const {chat:act,value:v}=b.dataset;
  if(act==='history')return showChats();
  if(act==='newChat'||act==='resumeChat')return switchConversation(v);
  if(act==='deleteChat')return deleteConversation(v);
  const k=currentQuestion();
  if(coachActions(b,act,v))return;
  if(act==='review'){chatReview();return}
  if(act==='work'){showWork=!showWork;chatHelp=null;refreshChat();return}
  if(act==='reset'){
    modal(`<h2 id="modalTitle">${pick('¿Reiniciar la charla?','Restart this chat?')}</h2>
    <p>${pick('Se descartan las respuestas del borrador. Tu último perfil confirmado en Pro se conserva.','This discards draft answers. Your last confirmed Pro profile is kept.')}</p>
    <div class="actions"><button data-do="close" class="secondary">${pick('Cancelar','Cancel')}</button>${chatBtn('restart','',pick('Reiniciar','Restart'),'primary')}</div>`);return
  }
  if(act==='exit'){
    if(k==='review'){finishChat();return}
    if(!chat.done.length){go('explore');return}
    modal(`<h2 id="modalTitle">${pick('¿Abrir Pro ahora?','Open Pro now?')}</h2>
      <p>${pick('Podés volver al chat y terminar el borrador más tarde. Hasta que lo confirmes, Pro usará los datos que ya tenía.','You can finish the draft later. Until you confirm, Pro uses your previous settings.')}</p>
      <div class="actions"><button class="secondary" data-do="close">${pick('Seguir en el chat','Keep chatting')}</button><button class="primary" data-do="pro">${pick('Abrir Pro','Open Pro')}</button></div>`);return;
  }
  if(act==='finish'){finishChat();return}
  if(act==='restart'){closeModal();clearDraft();chat=blankChat(false);refreshChat();return}
  if(act==='cancel'){cancelChatEdit();refreshChat();return}
  if(act==='edit'||act==='back'){closeModal();changeChatAnswer(act==='back'?thread.at(-1).key:v);refreshChat();return}
  if(k==='known'&&act==='toggle'&&v==='excel'&&['basic','practice'].includes(chat.coach.excel)){
    notice=pick('Para marcar Excel como dominado, elegí Analizar sin ayuda.','To mark Excel as mastered, choose Analyze independently.');refreshChat();return;
  }
  if(act==='more'||act==='toggle'||act==='clear'){
    const current=$('threadWindow').scrollTop;
    if(act==='more')extraOptions=!extraOptions;
    else{chat[k]=act==='clear'?[]:chat[k].includes(v)?chat[k].filter(x=>x!==v):[...chat[k],v];notice='';keepDraft()}
    refreshChat('',true);
    const button=Array.from($('activeTurn').querySelectorAll('[data-chat]')).find(el=>el.dataset.chat===act&&el.dataset.value===v);
    if(button){button.focus({preventScroll:true});if(act!=='more')button.scrollIntoView({block:'nearest'})}
    if(act==='more')$('threadWindow').scrollTop=current;
    return;
  }
  if(act==='confirm'){
   if(k==='known'&&['basic','practice'].includes(chat.coach.excel))chat.known=chat.known.filter(x=>x!=='excel');
   answerChat(k,chat[k]);
  }
  if(act==='answer'){
    if(k==='target')chat.coach.custom='';
    if(k==='interest'){chat.coach.goal='';chat.coach.next='';chat.coach.custom=''}
    if(k==='region'&&$('beginCountry')){answerChat(k,$('beginCountry').value);refreshChat();return}
    if(k==='interest'){
      const set=interestSets[Number(v)];
      if(set)answerChat(k,set[2],pick(set[0],set[1]));else parseChat(pick('No sé','Not sure'));
    }else{
      const value=['months','training','weekly','budget'].includes(k)?v===''?null:Number(v):v;
      answerChat(k,value);
    }
  }
  refreshChat();
}
document.addEventListener('click',event=>{
  const b=event.target.closest('[data-chat]');
  if(b&&(state.page==='begin'||$('miniGuide')?.hidden===false))handleChatClick(b);
});
document.addEventListener('input',event=>{
  if(event.target.id==='chatText'){chatInput=event.target.value;fitText()}
});
document.addEventListener('change',event=>{
  if(event.target.id==='chatDate'){
    if(validDate(event.target.value)){chat.start=event.target.value;keepDraft()}
    else event.target.value=chat.start;
  }
});
document.addEventListener('keydown',event=>{
  if(event.target.id==='chatText'&&event.key==='Enter'&&!event.shiftKey&&!event.isComposing){
    event.preventDefault();if(event.target.value.trim())event.target.form.requestSubmit();
  }
});
document.addEventListener('submit',event=>{
  if(event.target.id!=='chatCompose')return;
  event.preventDefault();const msg=$('chatText').value.trim();if(!msg)return;
  const prompt=chatQuestion(currentQuestion());
  chatInput='';notice='';parseChat(msg);
  chatMessages.push({prompt,msg,reply:chatHelp?.words||notice||chatQuestion(currentQuestion())});
  if($('dialog').open)return;
  refreshChat(currentQuestion()==='review'?'confirmProfile':innerWidth>700?'chatText':'');
});


function detectHistory(text){
 const t=normalizar(text);
 const facts={tools:[],skills:[]};
 for(const clause of t.split(/\b(?:pero|but|aunque|however)\b/)){
  if(/\b(no uso|no se usar|nunca use|never used|don t use|quiero aprender|want to learn)\b/.test(clause))continue;
  for(const key of ['Canva','Instagram','TikTok','WhatsApp','Excel'])if(new RegExp('\\b'+key.toLowerCase()+'\\b').test(clause))facts.tools.push(key);
  if(/\b(atendi|atendia|atendiendo|ayude a|servi a|helped|served|assisted)\s+(?:a )?(clientes|customers)\b|atencion al cliente|customer service/.test(clause))facts.skills.push('service');
 }
 const months=part=>{const m=part.match(/\b(\d{1,3}) (?:meses?|months?)\b/);return m?Number(m[1]):null};
 for(const part of text.split(/[.;,\n]|\s+(?:y|and)\s+(?=ayud|trabaj|helped|worked|gestion)/i)){
  const s=normalizar(part);
  if(/\b(nunca|never|no)\b/.test(s))continue;
  if(/clientes|customers|atencion al cliente|customer service/.test(s)&&months(s)!==null)facts.sales=months(s);
  if(/redes|social media|instagram|tiktok/.test(s)&&months(s)!==null)facts.social=months(s);
 }
 if(/marketing|mercadotecnia/.test(t)&&/estudio|estoy en|cursando|estudiante|studying|student|first year/.test(t))facts.study='Marketing';
 if(/\bexcel\b/.test(t)&&/poco|poquito|basic|principiante|beginner/.test(t))facts.excel='basic';
 return facts;
}
function goalAgent(text){
 const t=normalizar(text);
 if(/\b(no quiero|don t want|not interested|nunca)\b/.test(t))return '';
 if(/\b(gerente|gerencia|manager|management|director)\b/.test(t)){
  if(/\b(marketing|mercadotecnia)\b/.test(t))return pick('Gerente de Marketing','Marketing Manager');
  if(/\b(gerente|manager)\b/.test(t)&&!/(gerente de \w+|[a-z]+ manager)/.test(t))return pick('Gerencia','Management');
 }
 const m=text.match(/(?:quiero (?:ser|trabajar (?:de|como))|me gustar[ií]a ser|mi meta es|i want to (?:be(?:come)?|work as)|my goal is)\s+(?:un[a]? |an? |the )?([^.,;!?]+)/i);
 return coachState({goal:m?.[1]}).goal;
}
function isMarketing(c){
 return /marketing|mercadotecnia|publicidad|social media|redes sociales/.test(normalizar(c.goal+' '+c.next))||
 (c.study==='Marketing'&&/^(gerencia|gerente|management|manager)$/i.test(c.goal));
}
function superviseFacts(c,facts){
 c.tools=joinIds(c.tools,facts.tools);
 for(const key of ['study','social','sales','excel'])if(facts[key]!=null)c[key]=facts[key];
 if(c.excel==='basic'||c.excel==='practice')chat.known=chat.known.filter(k=>k!=='excel');
 chat.known=joinIds(chat.known,facts.skills);
}
function careerStep(c){
 const t=pick;
 if(isMarketing(c))return /instagram|redes|social media/i.test(c.next)?t('Asistente de redes sociales','Social Media Assistant'):t('Asistente de Marketing','Marketing Assistant');
 return c.next||c.goal;
}
function coachReply(text,k){
 const c=chat.coach,t=normalizar(text),goal=goalAgent(text);
 if(!['persona','interest','known','target'].includes(k))return false;
 if(k==='target'&&unsureReply(t)){
  extraOptions=false;showWork=false;chatInput=text;
  notice=pick('Tu meta sigue guardada. Elegí una sugerencia o contame qué tarea te gustaría probar.','Your goal is saved. Pick a suggestion or tell me a task you’d like to try.');
  return true;
 }
 if(text.includes('?')||unsureReply(t)||/^(no quiero|i don t want|volver|back)$/.test(t))return false;
 if(/@|https?:|\d{7,}/.test(text)){notice=pick('Quitá los datos personales para continuar.','Remove personal data to continue.');return true}
 const facts=detectHistory(text);
 if(k==='known'){
  if(!facts.tools.length&&!facts.skills.length&&!facts.study&&facts.social==null&&facts.sales==null&&!goal)return false;
  if(goal)c.goal=goal;
  chat.known=joinIds(chat.known,readIntro(text).known);
  superviseFacts(c,facts);
  chatInput='';chatHelp=null;keepDraft();
  notice=c.excel==='basic'?pick('Excel básico. Lo mantenemos en tu plan para practicar.','Basic Excel. Keep practicing it in your plan.'):pick('Revisá lo que reconocí. Podés corregirlo antes de confirmar.','Check what I found. You can edit it before confirming.');
  return true;
 }
 if(k==='persona'&&!goal&&!facts.study&&!facts.sales&&!facts.social)return false;
 if(k==='interest'&&!goal&&text.length>120){notice=pick('Resumí la meta en 120 caracteres.','Summarize the goal in 120 characters.');return true}
 if(k==='interest'&&!goal&&(unsureReply(t)||readIntro(text).target||buscarTarea(text).length))return false;
 if(k==='interest'&&!goal&&t.length<3)return false;
 superviseFacts(c,facts);
 if(k==='target'){
  if(!t||t.length<3||/^(no quiero|i don t want|no se|ayuda|help)/.test(t))return false;
  extraOptions=false;showWork=false;
  if(goal&&(!c.goal||/^(gerencia|gerente|management|manager)$/i.test(c.goal)||normalizar(goal)===normalizar(c.goal))){
   c.goal=goal;c.next='';
  }
  else c.next=coachState({next:text}).next;
  if(!c.goal)c.goal=c.next;
  chatInput='';chatHelp=null;keepDraft();
  notice=pick('Elegí qué explorar. Tu meta se conserva.','Choose what to explore. Your goal stays in place.');
  return true;
 }
 if(goal||k==='interest'){
  c.goal=goal||coachState({goal:text}).goal;
  if(editQuestion==='interest'){c.next='';c.custom='';chat.target='';chat.done=chat.done.filter(x=>x!=='target')}
  answerChat('interest',[],c.goal);
 }
 if(k==='persona'){
  if(facts.study)answerChat('persona','starter');
  else{chatInput='';keepDraft();notice=pick('Anoté tu objetivo. Elegí tu situación para continuar.','Goal noted. Choose your starting point to continue.')}
 }
 return true;
}
function coachFacts(c){
 const t=pick;
 return [c.study&&t('En curso','Studying')+' · '+c.study,c.sales!=null&&t('Atención al cliente','Customer service')+' · '+c.sales+t(' meses',' months'),c.social!=null&&t('Redes sociales','Social media')+' · '+c.social+t(' meses',' months'),...c.tools.map(x=>x==='Excel'&&c.excel?x+' · '+({basic:t('básico','basic'),practice:t('en práctica','practicing'),independent:t('autónomo','independent')})[c.excel]:x)].filter(Boolean);
}
function coachCard(k,profile=chat){
 const c=profile.coach,t=pick;
 const facts=coachFacts(c);
 const goal=c.goal?'<p><b>'+t('Quiero llegar a','My goal')+'</b> · '+html(c.goal)+'</p>':'';
 const edit=k==='known';
 const tags=facts.map((x,i)=>edit?chatBtn('fact',i,html(x)+' ×','optionPill'):'<span>'+html(x)+'</span>').join('');
 const level=edit&&c.tools.includes('Excel')?'<p>'+t('¿Qué podés hacer en Excel?','What can you do in Excel?')+'</p>'+[['basic',t('Cargar datos','Enter data')],['practice',t('Fórmulas con ayuda','Formulas with help')],['independent',t('Analizar sin ayuda','Analyze independently')]].map(([v,label])=>chatBtn('level',v,label,'optionPill',c.excel===v)).join(''):'';
 return goal||tags?'<div class="coachCard">'+goal+(tags?'<div class="coachTags">'+tags+'</div>':'')+level+'</div>':'';
}
function coachChoices(){
 const c=chat.coach,t=pick,step=careerStep(c);
 if(!step)return '';
 const option=(v,label)=>chatBtn('routeOption',v,'<span><strong>'+html(v)+'</strong><small>'+label+'</small></span>'+icon('next',17),'roleAnswer');
 return '<div class="suggestRoles">'+option(step,t('Explorar este primer paso','Explore this step'))+
 (isMarketing(c)&&!c.next?option(t('Asistente de redes sociales','Social Media Assistant'),t('Practicar contenido y métricas','Practice content and metrics')):'')+
 (c.next&&c.next!==step?option(c.next,t('Usar mis palabras','Use my words')):'')+'</div>';
}
function coachActions(b,act,v){
 const c=chat.coach;
 if(act==='routeOption'){
  c.custom=v;answerChat('target','',v);
 }else if(act==='level'){
  c.excel=v;chat.known=chat.known.filter(k=>k!=='excel');
  if(v==='independent')chat.known.push('excel');
  notice=pick('Nivel actualizado.','Level updated.');keepDraft();
 }else if(act==='fact'){
  const values=coachFacts(c),i=Number(v);
  const key=[c.study&&'study',c.sales!=null&&'sales',c.social!=null&&'social',...c.tools].filter(Boolean)[i];
  if(!values[i])return true;
  if(key==='study')c.study='';
  else if(key==='sales'||key==='social')c[key]=null;
  else{c.tools=c.tools.filter(x=>x!==key);if(key==='Excel'){c.excel='';chat.known=chat.known.filter(k=>k!=='excel')}}
  keepDraft();
 }else return false;
 refreshChat();return true;
}
function coachPlan(profile=chat){
 const c=profile.coach,t=pick;
 const marketingGoal=isMarketing(c),manager=/geren|manager|director|lead/i.test(c.goal);
 const marketing=marketingGoal&&!profile.target;
 const title=c.custom||role(profile.target)?.title;
 const action=marketing?t('Armá tres publicaciones para una marca ficticia y elegí una métrica para cada una.','Create three posts for a fictional brand and choose a metric for each.'):t('Compará tres avisos del puesto y anotá una tarea común que puedas practicar.','Compare three listings for this role and identify one task to practice.');
 const steps=[action,marketing?t('Coordiná una campaña pequeña. Registrá la fecha, el presupuesto y los resultados.','Coordinate a small campaign. Track timing, budget and outcomes.'):t('Prepará un ejemplo de trabajo y pedí una devolución.','Build a work sample and ask for feedback.')];
 if(marketingGoal&&profile.target){
  if(profile.target==='success'){
   steps[0]=t('Practicá una entrevista con un cliente para entender qué le cuesta al usar el producto.','Practice interviewing a customer about what makes the product difficult to use.');
   steps[1]=t('Para acercarte a marketing, convertí una necesidad del cliente en un mensaje de campaña y elegí cómo medir su efecto.','To move toward marketing, turn a customer need into a campaign message and decide how to measure its impact.');
  }else{
   steps.push(t('Elegiste explorar otro puesto. Compará sus tareas con las de marketing para identificar qué podés transferir y qué te falta practicar.','You chose another role. Compare its tasks with marketing work to identify transferable skills and gaps.'));
  }
 }
 if(manager)steps.push(t('Una gerencia implica definir objetivos, distribuir recursos y acompañar un equipo. Antes de postularte, contrastá tu experiencia de coordinación con los requisitos reales.','Managers set goals, allocate resources and support a team. Check your coordination experience against actual job requirements before applying.'));
 return `<div class="coachPlan">${coachCard('review',profile)}<b>${t('Voy a explorar','Exploring')} · ${html(title)}</b>
 <p>${t('Ruta sugerida para contrastar con avisos en Pro.','Suggested path to check against listings in Pro.')}</p>
 <ol>${steps.map(s=>'<li>'+s+'</li>').join('')}</ol>
 <p>${profile.weekly} ${t('h por semana · Práctica gratuita','h per week · Free practice')}</p></div>`;
}
function coachReviewBox(){
 const t=pick;
 return `<div class="coachAI"><b>${t('Revisión de la ruta','Path review')}</b>
 <p>${t('Opcional. ASI1 Mini recibe la meta, el paso elegido, habilidades, experiencia resumida, estudios, región, horas y presupuesto. Usa crédito de IA.','Optional. ASI1 Mini receives your goal, chosen step, skills, summarized experience, education, region, hours and budget. Uses AI credit.')}</p>
 <button id="coachAI" class="secondary">${t('Revisar con especialistas','Ask specialists to review')}</button>
 <div id="coachLog" role="status"></div></div>`;
}
document.addEventListener('click',async e=>{
 if(e.target.closest('#coachRoute')){modal('<h2 id="modalTitle">'+pick('Mi ruta','My path')+'</h2>'+coachPlan(learning));return}
 const btn=e.target.closest('#coachAI');if(!btn||btn.disabled)return;
 const t=pick,c=chat.coach,log=$('coachLog');
 const payload={lang:language,goal:c.goal||role(chat.target)?.title,step:c.custom||role(chat.target)?.title,
 skills:chat.known.map(profileSkillLabel),facts:coachFacts(c),education:degreeNames()[chat.degree],region:regions[chat.region],hours:chat.weekly,budget:chat.budget};
 btn.disabled=true;log.textContent=t('Perfil, mercado y formación están revisando tu plan…','Profile, market and learning specialists are reviewing your plan…');
 try{
  const res=await fetch('/api/agent?op=coach',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(100000)});
  if(!res.ok)throw Error();
  const reader=res.body.pipeThrough(new TextDecoderStream()).getReader();
  const stages=t(['Perfil','Mercado','Formación'],['Profile','Market','Learning']);
  let progress=stages.map(s=>s+' …'),buffer='',final=null;
  for(;;){
   const {done,value}=await reader.read();
   if(done)break;
   buffer+=value;
   const lines=buffer.split('\n');buffer=lines.pop();
   for(const line of lines.filter(Boolean)){
    const data=JSON.parse(line);
    if(data.reports)final=data;
    if(Number.isInteger(data.index))progress[data.index]=stages[data.index]+(data.ok?' ✓':t(' · pendiente',' · pending'));
    if(data.supervising)progress.push(t('Contrastando informes…','Cross-checking reports…'));
    if(data.retry)progress[3]=t('Revisando la recomendación…','Rechecking the recommendation…');
    log.textContent=progress.join('   /   ');
   }
  }
  if(!final)throw Error();
  const {reports,summary}=final;
  if(!log.isConnected)return;
  log.replaceChildren();
  reports.concat([summary]).forEach((text,i)=>{
   const section=document.createElement('section'),heading=document.createElement('b'),p=document.createElement('p');
   heading.textContent=t(['Perfil','Mercado · hipótesis sin búsqueda web','Formación','Supervisión'],['Profile','Market · hypothesis without web search','Learning','Supervision'])[i];
   p.textContent=text||t('Pendiente de revisión','Pending review');
   section.append(heading,p);log.append(section);
  });
  btn.textContent=t('Volver a revisar','Review again');
 }catch{log.textContent=t('La revisión no terminó. Tu plan local sigue disponible. Probá de nuevo en unos segundos.','Review incomplete. Your local plan is still available. Try again in a few seconds.')}
 finally{btn.disabled=false}
});

// Plain-text replies and unsent messages stay in memory. Only normalized profiles persist.
const chatArchiveKey='jt-beginner-history-1',liveConversations=new Map();
let archivedChats=[];
try{
 const items=JSON.parse(localStorage.getItem(chatArchiveKey)||'[]');
 if(Array.isArray(items))archivedChats=items.filter(x=>typeof x?.id==='string'&&Number.isFinite(x.time)&&x.draft?.version===2);
}catch{canDraft=false}
function storeChats(){
 try{localStorage.setItem(chatArchiveKey,JSON.stringify(archivedChats));return true}
 catch{canDraft=false;return false}
}
function archiveConversation(){
 if(!chat||!(chat.done.length||thread.length||chatInput||chatHelp||chatMessages.length||editQuestion))return true;
 const id=crypto.randomUUID();
 archivedChats.unshift({id,time:Date.now(),draft:normalizedDraft(editSnapshot?.chat||chat)});
 liveConversations.set(id,{chat,thread,chatInput,notice,chatHelp,extraOptions,showWork,editQuestion,editSnapshot,chatMessages});
 storeChats();
 return true;
}
function switchConversation(id){
 const entry=id&&archivedChats.find(x=>x.id===id);
 if(id&&!entry)return;
 closeModal();
 archiveConversation();
 clearDraft();
 if(entry){
  archivedChats=archivedChats.filter(x=>x.id!==id);
  const live=liveConversations.get(id);
  if(live){
   ({chat,thread,chatInput,notice,chatHelp,extraOptions,showWork,editQuestion,editSnapshot,chatMessages}=live);
   liveConversations.delete(id);
  }else{
   chat=normalizedDraft(entry.draft)||blankChat(false);
   thread=chatFlow().filter(key=>chat.done.includes(key)).map(key=>({key,restored:true}));
  }
 }else chat=blankChat(false);
 keepDraft();
 if(!storeChats())notice=pick('Historial disponible solo en esta pestaña.','Chat history is only available in this tab.');
 refreshChat('chatQuestion');
}
function deleteConversation(id){
 if(!confirm(pick('¿Eliminar esta conversación del historial?','Delete this conversation from history?')))return;
 archivedChats=archivedChats.filter(x=>x.id!==id);
 liveConversations.delete(id);
 storeChats();showChats();
}
function historyButton(){
 return '<button type="button" class="historyBtn" id="openChats" data-chat="history" aria-haspopup="dialog" aria-label="'+pick('Historial de chats','Chat history')+'">'+icon('undo',17)+'<span>Chats</span></button>';
}
function showChats(){
 const t=pick;
 const messages=chatMessages.length?'<details class="sessionLog"><summary>'+t('Mensajes escritos en este chat','Messages typed in this chat')+' · '+chatMessages.length+'</summary>'+chatMessages.map(m=>'<div class="exchange"><small>'+html(m.prompt)+'</small><div class="lineUser"><span>'+html(m.msg)+'</span></div><div class="lineBot">'+chatAvatar(20)+'<p>'+html(m.reply)+'</p></div></div>').join('')+'</details>':'';
 const title=d=>html(d.coach?.goal||d.coach?.custom||role(d.target)?.title||personas[d.persona]||t('Conversación sin título','Untitled chat'));
 const rows=archivedChats.map(({id,time,draft})=>'<div class="pastChat">'+chatBtn('resumeChat',id,'<strong>'+title(draft)+'</strong><small>'+new Date(time).toLocaleString(language,{dateStyle:'medium',timeStyle:'short'})+' · '+(draft.done?.length||0)+t(' respuestas',' answers')+'</small>','resumeChat')+chatBtn('deleteChat',id,t('Eliminar','Delete'),'deleteChat')+'</div>').join('');
 modal('<h2 id="modalTitle">'+t('Mis chats','My chats')+'</h2><p>'+t('Este navegador guarda tus respuestas estructuradas. Los mensajes originales solo se conservan hasta recargar o cerrar la pestaña.','This browser saves structured answers. Original messages last until you reload or close this tab.')+'</p>'+
 chatBtn('newChat','','＋ '+t('Nuevo chat','New chat'),'primary')+
 '<div class="pastChat"><button class="resumeChat" data-do="close"><small>'+t('CHAT ACTUAL','CURRENT CHAT')+'</small><strong>'+title(chat)+'</strong></button></div>'+
 messages+(rows||'<p>'+t('Cuando empieces otro chat, vas a poder retomar este desde acá.','Start another chat to find this one here.')+'</p>'),'chatHistory');
}
