// The portable edition stays offline. The local server is the sole API client.
const connectedEdition=location.protocol==='https:'||location.hostname==='127.0.0.1';
let useMini=connectedEdition;
let analysisState=null;
let activeRequest=null;
const sessionResults=new Map();
function aiControls(){
  if(!connectedEdition)return '';
  return `<div class="aiControls">
    <label><input type="checkbox" id="miniEnabled" ${useMini?'checked':''}> ASI1 Mini</label>
    <select id="aiPersona" aria-label="${tr('Tu punto de partida')}">${options({'':tr('Tu punto de partida'),...personas},state.persona)}</select>
    <small id="privacyHint">${useMini?pick('ASI puede interpretar tu consulta. Buscamos puestos en bolsas públicas. Omití datos personales.','ASI may interpret your query. We search public job boards. Omit personal details.'):pick('Búsqueda local sin enviar datos.','Local search. Nothing is sent.')}</small>
  </div>`;
}
function aiKey(){
  const chip=examples.flat().findIndex(([,q])=>q===state.query);
  return JSON.stringify([chip<0?state.query:'example-'+chip,state.region,state.persona]);
}
function currentAdvice(){
  return useMini&&state.query&&analysisState?.key===aiKey()?analysisState:null;
}
function aiMatches(){return personalized(currentAdvice()?.items||[])}
function stopAdvice(){
  activeRequest?.abort();activeRequest=null;analysisState=null;
}
async function requestAdvice(){
  stopAdvice();
  if(!useMini||!state.query)return;
  const key=aiKey();
  if(sessionResults.has(key)&&Date.now()-Date.parse(sessionResults.get(key).tree?.checked)<600000){analysisState=sessionResults.get(key);return}
  if(state.query.length<3){analysisState={key,status:'short'};return}
  const request=new AbortController();
  activeRequest=request;
  analysisState={key,status:'busy'};
  const timer=setTimeout(()=>request.abort(),42000);
  try{
    const response=await fetch('/api/agent?op=recommend',{method:'POST',signal:request.signal,
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({tree:true,task:state.query,region:state.region})});
    if(activeRequest!==request)return;
    if(!response.ok){
      analysisState={key,status:({422:'privacy',429:'limit'})[response.status]||'error'};
      return;
    }
    const data=await response.json();
    if(activeRequest!==request)return;
    const items=data.items.filter(x=>role(x.id)&&Array.isArray(x.en)&&Array.isArray(x.es)&&
      x.jobs.length&&x.jobs.every(id=>ofertas.some(o=>o.ID===id)));
    const tree=data.tree?.rows?.length?data.tree:null;
    analysisState={key,tree,status:tree||items.length?'ready':'empty',items};
    if(sessionResults.size>=12)sessionResults.delete(sessionResults.keys().next().value);
    sessionResults.set(key,analysisState);
  }catch{
    if(activeRequest===request)analysisState={key,status:'error'};
  }finally{
    clearTimeout(timer);
    if(activeRequest===request){
      activeRequest=null;
      if(state.page==='explore'&&aiKey()===key){
        drawMap();
        say(analysisState.status==='ready'?pick('Recomendaciones listas','Recommendations ready'):adviceMessage(analysisState.status));
      }
    }
  }
}
function adviceMessage(status){
  const messages={
    busy:pick('Buscando avisos y armando tu árbol…','Finding job postings and building your tree…'),
    short:pick('Describí una tarea con más detalle.','Describe the task in more detail.'),
    privacy:pick('Quitá enlaces, correos o números personales para usar ASI.','Remove links, emails or personal numbers to use ASI.'),
    limit:pick('Se alcanzó el límite local. Probá más tarde.','Local limit reached. Try again later.'),
    error:pick('ASI no está disponible en este momento.','ASI is unavailable right now.'),
    empty:pick('Sin avisos comprobados. Las sugerencias siguientes son del catálogo histórico.','No verified postings. The suggestions below come from the historical catalog.'),
    changed:pick('Cambiaste los filtros. Volvé a buscar para actualizar la recomendación.','Your filters changed. Search again to update recommendations.')
  };
  return messages[status]||messages.changed;
}
function advicePanel(){
  if(!useMini||!state.query)return '';
  const result=currentAdvice();
  if(!result?.items?.length)return `<div class="aiState" role="status">ASI1 Mini · ${adviceMessage(result?.status)} ${pick('Vista local activa.','Local results active.')}</div>`;
  return `<section class="advice"><div class="adviceHead">${icon('spark',18)} ASI1 Mini · ${pick('Caminos para explorar','Paths to explore')}</div>
  ${aiMatches().map((item,n)=>{
    const r=role(item.id),[reason,exercise]=item[language];
    return `<details class="g${r.group}" ${n===0?'open':''}><summary>${n+1}. ${html(r.title)}</summary>
      <p>${html(reason)}</p><p><strong>${pick('Probá esto','Try this')}</strong> · ${html(exercise)}</p>
      <div class="related"><button class="textBtn" id="advisor-${r.id}" data-do="role" data-id="${r.id}">${pick('Explorar rol','Explore role')} ${icon('right',14)}</button>
      ${item.jobs.map(id=>{
        const j=ofertas.find(o=>o.ID===id);
        return `<button class="refJob" id="ref-${r.id}-${html(id)}" data-do="job" data-id="${html(id)}">${icon('bag',14)}<span>${html(tr(j.Empresa))} · ${html(j.Cargo)}</span></button>`
      }).join('')}</div></details>`
  }).join('')}
  <small>${pick('Los avisos históricos ilustran tareas afines. Verificá los requisitos de cada empresa.','Archived jobs illustrate related work. Check each employer’s requirements.')}</small></section>`;
}
document.addEventListener('change',event=>{
  const el=event.target;
  if(el.id==='miniEnabled'){
    useMini=el.checked;stopAdvice();
    el.closest('.aiControls').outerHTML=aiControls();drawMap();focusId('miniEnabled');
  }
  if(el.id==='aiPersona'){
    state.persona=el.value;save();stopAdvice();drawMap();
  }
  if(el.id==='persona'&&$('aiPersona'))$('aiPersona').value=state.persona;
});
