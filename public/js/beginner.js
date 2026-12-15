'use strict';
function chatHeader(){
  return `<div class="chatTop shell"><div class="brandGroup">${brandButton()}${modeButton('Beginner')}</div>
    <div class="chatTools">${chooseLanguage()}
    <button class="chatProfile" data-chat="review" id="myChatProfile" aria-label="${pick('Ver mi perfil','Review profile')}">${icon('person',17)}<span>${pick('Mi perfil','My profile')}</span></button>
    <button class="exitPro" id="directPro" data-chat="exit">${pick('Ir a Pro','Go to Pro')} ${icon('right',17)}</button></div></div>`;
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
  return `<div class="chatProgress"><span>${labels[group]}</span><span class="progressMarks" aria-label="${pick('Etapa','Stage')} ${group+1} / 5">${labels.map((s,i)=>`<i class="${i<=group?'active':''}"></i>`).join('')}</span></div>`;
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
    case 'region':return choices(list({Argentina:'Argentina',LATAM:regions.LATAM,US:regions.US,'Otra LATAM':regions['Otra LATAM'],Exterior:regions.Exterior,'':regions['']}));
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
  return `<div class="profileRows">${chatFlow().filter(k=>k!=='interest'&&(!compact||chat.done.includes(k))).map(k=>{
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
  const r=role(chat.target),m=baseRoute(r.id,chat),hours=m.hours+m.practice;
  const first=m.pending[0];
  return `<div class="chatPlan g${r.group}">
    <div class="eyebrow">${icon(r.id,22)}${r.title}</div>
    <p>${first?pick('Empezá por ','Start with ')+profileSkillLabel(first)+'.':pick('Podés pasar al proyecto de muestra.','You can start the practice project.')}
    ${pick('La ruta gratuita suma','The free path takes')} ${hours} h ${pick('con práctica','including practice')} · ${Math.ceil(hours/chat.weekly)} ${Math.ceil(hours/chat.weekly)===1?pick('semana','week'):pick('semanas','weeks')}.</p>
    ${chatDataRows(true)}</div>`;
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
    ${profileTools()}
    ${review?chatConfirmation():fresh?composeBox(k)+answerOptions(k):answerOptions(k)}
  </section>`;
  const disclaimer=canDraft?pick('Guía local · Evitá compartir datos personales.','Local guide · Avoid sharing personal details.'):pick('Borrador disponible solo en esta sesión.','Draft available for this session only.');
  return `<div class="chatFrame ${fresh?'isWelcome':''}">
    ${!fresh?chatProgress(k):''}
    <div class="threadWindow" id="threadWindow" tabindex="-1">
      <div class="threadInner">${fresh?'':history}${question}</div>
    </div>
    ${fresh?`<p class="quietChat">${disclaimer}</p>`:`<div class="chatDock">
      <div class="dockInner">
        ${review?`<button id="confirmProfile" type="button" class="primary finalGo" data-chat="finish">${pick('Abrir Pro con mi perfil','Open Pro with my profile')} ${icon('right',19)}</button>`:composeBox(k)}
        <div class="subDock">${editQuestion?chatBtn('cancel','',pick('Cancelar edición','Cancel edit'),'smallChatBtn'):previous.length?chatBtn('back','',icon('undo',15)+pick('Volver','Back'),'smallChatBtn'):''}
        <p class="quietChat">${review?pick('Podés editar el perfil en Pro.','You can edit your profile in Pro.'):disclaimer}</p></div>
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
  if(typeof window!=='undefined'&&window.scrollY)window.scrollTo(0,0);
  const top=turn.getBoundingClientRect().top-pane.getBoundingClientRect().top+pane.scrollTop;
  pane.scrollTop=Math.min(pane.scrollHeight-pane.clientHeight,Math.max(0,top-(currentQuestion()==='review'?29:65)));
}
function refreshChat(focus='',preserve=false){
  const previous=$('threadWindow')?.scrollTop||0;
  $('main').innerHTML=chatPage();settleChat();
  if(preserve)$('threadWindow').scrollTop=previous;
  if(focus)focusId(focus);
  else focusId('chatQuestion');
  say(notice||chatQuestion(currentQuestion()));
}
function handleChatClick(b){
  const {chat:act,value:v}=b.dataset;
  const k=currentQuestion();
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
  if(act==='confirm')answerChat(k,chat[k]);
  if(act==='answer'){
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
  if(b&&state.page==='begin')handleChatClick(b);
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
  if(connectedEdition&&useMini&&/^(quiero (trabajar como|ser)|busco (empleo|trabajo) (de|como)|i want to (work as|be)|looking for a job as)\b/i.test(msg)){
    document.querySelector('[data-grow="begin"]')?.click();return;
  }
  chatInput='';notice='';parseChat(msg);
  if($('dialog').open)return;
  refreshChat(currentQuestion()==='review'?'confirmProfile':innerWidth>700?'chatText':'');
});

