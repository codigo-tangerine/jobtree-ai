'use strict';
let chatMode='jobs', chatTurns=[],chatPending=false,chatDraft='',chatSeq=0;
function chatEntry(){
 const title=pick('Chat · Buscar empleos y formación','Chat · Find jobs and training');
 return connectedEdition?`<button class="radarEntry" id="radarOpen" type="button">${icon('spark',17)} ${title} ${icon('right',16)}</button>`:`<a class="radarEntry" href="/" target="_blank" rel="noopener">${title} · ${pick('Requiere servidor local','Requires local server')}</a>`;
}
function chatOpen(){
 if(!useMini){say(pick('Activá ASI1 Mini para usar el chat.','Enable ASI1 Mini to chat.'),true);return}
 if(!chatTurns.length&&!chatDraft)chatDraft=$('query')?.value||'';
 modal(`<div class="eyebrow">ASI1 MINI · JOBTREE</div><h2 id="modalTitle">${pick('Explorá con JobTree','Explore with JobTree')}</h2>
 <div class="radModes">${Object.entries({jobs:pick('Empleos','Jobs'),study:pick('Formación','Training'),chat:pick('Orientación','Guidance')}).map(([k,v])=>`<button data-mode="${k}" aria-pressed="${k===chatMode}">${v}</button>`).join('')}</div>
 <div id="radLog" role="log"></div>
 <form id="radAsk"><textarea id="radQ" rows="2" maxlength="600" required aria-label="Chat" placeholder="${pick('¿Qué querés investigar?','What would you like to research?')}">${html(chatDraft)}</textarea>
 <div class="radFoot"><button type="button" class="textBtn" id="radReset">${pick('Borrar chat','Clear chat')}</button><button class="primary" type="submit">${pick('Enviar','Send')} ${icon('right',16)}</button></div></form>
 <small>${html(regions[state.region]+" · "+arrangements()[state.workMode])} · ${pick('ASI recibe tu consulta y hasta 3 intercambios. Empleos y formación también envían la consulta a Bing y leen páginas públicas. Omití datos personales. No enviamos tu PDF.','ASI receives your question and up to 3 exchanges. Jobs and training also send queries to Bing and read public pages. Omit personal details. Your PDF stays local.')}</small>`,'radarDialog');
 renderChat();$('radQ').focus();
}
function renderChat(){
 const log=$('radLog');if(!log)return;
 const prompts={jobs:state.region||state.workMode?pick('Edición de video','Video editing'):pick('Buscá puestos de analista de logística en Estados Unidos','Find logistics analyst jobs in the US'),study:pick('Buscá cursos gratuitos de Power BI en español','Find free Power BI courses in English'),chat:pick('¿Cómo paso de operaciones a análisis de datos?','How can I move from operations to data analysis?')};
 log.innerHTML=chatTurns.map(({q,r,error,scope},i)=>`<div class="radMine">${scope?'<small>'+html(scope)+'</small><br>':''}${html(q)}<button type="button" class="textBtn" data-grow="${i}">${pick('Generar árbol','Build tree')}</button><button type="button" class="textBtn" data-review-turn="${i}">${pick('Revisar para mi perfil','Review for my profile')}</button></div>${error?`<p>${html(error)}</p>`:r?`<section><small>${r.feeds&&r.direct?.length&&r.direct[0][0].includes(' · ')?pick('Resultados de portales','Job board results'):r.direct?.length?pick('Lectura web directa','Direct web lookup'):r.searched?pick('Búsqueda web ejecutada','Web search completed'):pick('Sin búsqueda web confirmada','No confirmed web search')} · ${new Date(r.checked).toLocaleTimeString()}</small><div class="radText">${html(r.answer)}</div>
 ${r.links.length?`<small>${pick('Enlaces sugeridos · verificá vigencia','Suggested links · check availability')}</small>`+r.links.map((u,i)=>`<a href="${html(u)}" target="_blank" rel="noopener noreferrer">${i+1}. ${html(new URL(u).hostname+new URL(u).pathname)} ↗</a>`).join(''):''}
 ${(r.direct||[]).length?`<small>${pick('Fuentes consultadas · cobertura parcial','Sources checked · partial coverage')}</small>`+r.direct.map(([t,u,excerpt])=>`<a href="${html(u)}" target="_blank" rel="noopener noreferrer">${html(t)} ↗</a><small>${html(excerpt||'')}</small>`).join(''):''}
 ${r.alternatives?.length?`<small>${pick('Otras opciones del catálogo limitado · pueden no coincidir con tu pedido','Other limited catalog options · may not match your request')}</small>`+r.alternatives.map(([t,u])=>`<a href="${html(u)}" target="_blank" rel="noopener noreferrer">${html(t)} ↗</a>`).join(''):''}</section>`:''}`).join('')||`<button class="radExample">${html(prompts[chatMode])}</button>`;
 if(chatPending)log.insertAdjacentHTML('beforeend',`<p role="status">${pick('Consultando fuentes…','Checking sources…')}</p>`);
 $('radAsk').querySelector('[type=submit]').disabled=chatPending;
 log.scrollTop=log.scrollHeight;
}
document.addEventListener('input',e=>{if(e.target.id==='radQ')chatDraft=e.target.value});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.reviewTurn!==undefined){
  const text=chatTurns[Number(b.dataset.reviewTurn)]?.q;
  if(text){closeModal();profileDialog();$('skillsText').value=text;markSuggestions();$('skillsText').focus()}
  return;
 }
 if(b.id==='radarOpen')chatOpen();
 if(b.dataset.mode){chatMode=b.dataset.mode;document.querySelectorAll('.radModes button').forEach(x=>x.setAttribute('aria-pressed',x===b));renderChat()}
 if(b.classList.contains('radExample')){$('radQ').value=chatDraft=b.textContent;$('radQ').focus()}
 if(b.id==='radReset'){chatSeq++;chatDraft=$('radQ').value='';chatTurns=[];chatPending=false;renderChat()}
});
document.addEventListener('keydown',e=>{if(e.target.id==='radQ'&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('radAsk').requestSubmit()}});
document.addEventListener('submit',async e=>{
 if(e.target.id!=='radAsk')return;e.preventDefault();
 const q=$('radQ').value.trim();if(!q||chatPending||!useMini)return;
 const history=chatTurns.filter(t=>t.r).slice(-3).map(t=>[t.q,[t.r.answer,...(t.r.direct||[]).map(x=>x[0])].join(' ').slice(0,1200)]);
 const turn={q,scope:chatMode==='jobs'?[regions[state.region],arrangements()[state.workMode]].join(' · '):''},seq=++chatSeq;
 chatTurns.push(turn);chatTurns=chatTurns.slice(-20);chatPending=true;chatDraft=$('radQ').value='';renderChat();
 try{
  const resp=await fetch('/api/agent?op=chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({task:q,mode:chatMode,boards:[...radarChosen],region:state.region,workMode:state.workMode,lang:language,history}),signal:AbortSignal.timeout(80000)});
  if(resp.ok)turn.r=await resp.json();
  else if(resp.status===429)turn.error=pick('Límite temporal. Esperá antes de reintentar.','Rate limit. Please wait before retrying.');
  else if(resp.status===400)turn.error=pick('Evitá enlaces, correos y teléfonos.','Omit links, emails and phone numbers.');
  else throw Error();
 }catch{turn.error=pick('No se pudo completar la consulta. Probá más tarde.','Request unavailable. Try again later.')}
 finally{if(seq===chatSeq){chatPending=false;renderChat()}}
});
