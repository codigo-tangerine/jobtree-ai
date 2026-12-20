// The portable edition stays offline. The local server is the sole API client.
const connectedEdition=location.protocol==='https:'||location.hostname==='127.0.0.1';
let useMini=connectedEdition;
let analysisState=null;
let activeRequest=null;
function aiControls(){
 return connectedEdition?`<div class="aiControls"><small>${pick('Búsqueda por palabras sin IA. Los portales pueden recibir la consulta y el país. Omití datos personales.','Keyword search without AI. Job boards may receive the search and country. Leave out personal details.')}</small></div>`:'';
}
function aiKey(){return JSON.stringify([state.query,state.region,state.workMode,[...radarChosen]])}
function currentAdvice(){return state.query&&analysisState?.key===aiKey()?analysisState:null}
function aiMatches(){return []}
function stopAdvice(){
 activeRequest?.abort();activeRequest=null;analysisState=null;
}
function pauseDiscovery(){
 if(!activeRequest)return;
 activeRequest.abort();activeRequest=null;
 if(analysisState)analysisState.status='paused';
 if(state.page==='explore')drawMap();
}
document.addEventListener('click',event=>{
 if(event.target.closest('#pauseDiscovery'))pauseDiscovery();
 if(event.target.closest('#resumeDiscovery')){requestAdvice((currentAdvice()?.coverage?.page??-1)+1);drawMap()}
});
async function requestAdvice(batch=0){
 const previous=batch?currentAdvice():null;
 stopAdvice();
 if(!connectedEdition||!state.query)return;
 const key=aiKey(),request=new AbortController();
 activeRequest=request;
 analysisState={...previous,key,status:'busy',items:[]};
 const params={boards:[...radarChosen],task:state.query,region:state.region,workMode:state.workMode};
 try{
  do{
   const response=await fetch('/api/agent?op=discover',{method:'POST',signal:AbortSignal.any([request.signal,AbortSignal.timeout(batch?55000:95000)]),headers:{'Content-Type':'application/json'},body:JSON.stringify({...params,batch})});
   if(activeRequest!==request)return;
   if(!response.ok){analysisState.status=({400:'short',422:'privacy',429:'limit'})[response.status]||'error';break}
   const {tree}=await response.json();
   if(activeRequest!==request)return;
   if(analysisState.coverage)mergeCoverage(analysisState.coverage,tree);
   analysisState.coverage=tree;
   analysisState.tree=tree.rows.length?tree:null;
   if(!tree.more){analysisState.status=tree.rows.length?'ready':'empty';break}
   if(state.page!=='explore'||aiKey()!==key){analysisState.status='paused';break}
   refreshDiscovery();
   batch++;
  }while(activeRequest===request);
 }catch{
  if(activeRequest===request)analysisState.status='error';
 }finally{
  if(activeRequest===request){
   activeRequest=null;
   if(state.page==='explore'&&aiKey()===key){
    refreshDiscovery();
    say(analysisState.status==='ready'?pick('Búsqueda finalizada','Search finished'):adviceMessage(analysisState.status));
   }
  }
 }
}
function adviceMessage(status){
 return ({
  busy:pick('Buscando en portales…','Searching job boards…'),
  short:pick('Ingresá una palabra clave.','Enter a keyword.'),
  privacy:pick('Quitá enlaces, correos o números personales.','Remove links, emails or personal numbers.'),
  limit:pick('Hay otras consultas activas. Reintentá en unos segundos.','Other searches are active. Retry in a few seconds.'),
  error:pick('Se interrumpió la búsqueda.','Search interrupted.'),
  paused:pick('Búsqueda en pausa.','Search paused.'),
  empty:pick('Sin coincidencias en las fuentes que respondieron.','No matches in the sources that responded.')
 })[status]||pick('Volvé a buscar para aplicar los filtros.','Search again to apply filters.');
}
function advicePanel(){
 const a=currentAdvice();
 if(!a)return '';
 return `<div class="aiState" role="status">Radar Global · ${adviceMessage(a.status)}</div>${coverageInfo(a.coverage)}`;
}

function discoveryControls(tree){
 const {titlesOnly,order}=currentAdvice();
 const n=tree.rows.filter(r=>r.keywordMatch==='title').length;
 return `<div class="radarTools"><label><input id="titleOnly" type="checkbox" ${titlesOnly?'checked':''}> ${pick('Solo títulos','Titles only')} · ${n}</label>
 <span>${tree.rows.length-n} ${pick('en descripciones','in descriptions')}</span>
 <label>${pick('Ordenar por','Sort by')} <select id="discoveryOrder">${options({relevance:pick('Relevancia','Relevance'),company:pick('Empresa','Company'),title:pick('Puesto','Job title')},order||'relevance')}</select></label></div>
 ${titlesOnly&&!n?'<p>'+pick('Sin coincidencias en títulos. Desmarcá el filtro para ver las menciones.','No title matches. Uncheck the filter to view mentions.')+'</p>':''}`;
}
document.addEventListener('change',e=>{
 const a=currentAdvice();if(!a)return;
 if(e.target.id==='titleOnly')a.titlesOnly=e.target.checked;
 else if(e.target.id==='discoveryOrder')a.order=e.target.value;
 else return;
 drawMap();focusId(e.target.id,true);
});
function refreshDiscovery(){
 const current=$('discoveryProgress'),tree=currentAdvice()?.tree;
 if(current&&tree&&current.dataset.count===String(tree.rows.length)){
  current.outerHTML=coverageInfo(tree);return;
 }
 const open=new Set([...document.querySelectorAll('#map details[open]')].map(el=>el.closest('.liveCard')?.querySelector('a.sourceLink')?.href||el.querySelector('summary')?.textContent.split(' · ')[0]));
 drawMap();
 if(open.size)for(const el of document.querySelectorAll('#map details'))if(open.has(el.closest('.liveCard')?.querySelector('a.sourceLink')?.href||el.querySelector('summary')?.textContent.split(' · ')[0]))el.open=true;
}
