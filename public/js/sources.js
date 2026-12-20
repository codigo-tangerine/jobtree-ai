'use strict';
const radarChosen=new Set();
let geoDirectory=null,directory=null,sourceTab='portals',sourcePage=0;
function sourceControls(){
 return `<div class="radarTools"><button id="portalPicker" class="textBtn" type="button">${icon('globe',16)} Radar Global · ${pick('Explorar fuentes','Browse sources')}${radarChosen.size?' +'+radarChosen.size:''} ${icon('right',15)}</button></div>`;
}
function mergeCoverage(old,next){
 const combined=new Map([...old.report,...next.report].map(x=>[x[0],x]));
 next.report=[...combined.values()];next.boards=next.report.filter(x=>!x[3]).length;
 const urls=new Set(),ids=new Set(),seen=new Set();let root=false;
 next.rows=[...old.rows,...next.rows].filter(r=>{
   const key=normalizar(r.company+' '+r.title+' '+r.loc);
   if(urls.has(r.url)||ids.has(r.id)||seen.has(key))return false;
   urls.add(r.url);ids.add(r.id);seen.add(key);return true;
 }).map(r=>{
   if(r.group!==0)return r;
   if(root)return {...r,group:3};
   root=true;return r;
 });
}
function coverageInfo(t){
 const status=currentAdvice()?.status;
 const resume='<button type="button" class="textBtn" id="resumeDiscovery">'+pick('Continuar búsqueda','Resume search')+'</button>';
 const pause='<button type="button" class="textBtn" id="pauseDiscovery">'+pick('Pausar búsqueda','Pause search')+'</button>';
 if(!t?.report)return status==='busy'?pause:status==='paused'?resume:'';
 if(t.keyword){
  const n=t.report.length,err=n-t.boards;
  return `<div class="radarTools" id="discoveryProgress" data-count="${t.rows.length}"><span role="status">${status==='ready'||status==='empty'?pick('Recorrido finalizado','Scan complete'):adviceMessage(status)} · ${n}/${t.planned} ${pick('consultas','queries')}</span>
   <progress value="${n}" max="${t.planned}" aria-label="${pick('Avance','Progress')}"></progress>
   <button type="button" class="textBtn" data-sources="report">${t.boards} ${pick('respondieron','responded')} · ${err} ${pick('con error','failed')} ↗</button>
   ${status==='busy'?pause:t.more?resume:''}</div>`;
 }
 const families=new Set(t.report.filter(x=>!x[3]).map(x=>x[0].split(':')[0]));
 return `<div class="radarTools"><button type="button" class="textBtn" data-sources="report">${families.size} ${pick('conectores','connectors')} · ${t.boards}/${t.report.length} ${pick('fuentes respondieron','sources responded')} ↗</button>
 ${t.more?`<button type="button" class="textBtn" id="nextBatch">${pick('Consultar 20 empresas más','Search 20 more employers')} →</button>`:''}</div>`;
}
function sourceLink(label,url){
 return url&&url.startsWith('https://')?`<a target="_blank" rel="noopener noreferrer" href="${html(url)}">${html(label)} ↗</a>`:html(label);
}
function showSources(){
 const q=normalizar($('filterSource').value);
 let entries=[];
 const t=currentAdvice()?.coverage;
 $('scanGroup').hidden=true;
 const match=s=>normalizar(s).includes(q);
 const tag=(key)=>directory.names[key.split(':')[0]]||key.split(':')[0];
 const label=k=>directory.companies[k]?.[0]||tag(k);
 if(sourceTab==='geo'){
  const names=new Map((geoDirectory?.countries||[]).map(c=>[c,geoName(c)]));
  entries=(geoDirectory?.sources||[]).filter(r=>match([r.name,r.iso,names.get(r.iso),r.kind,r.ats,r.url].join(' '))).map(r=>[
   geoLink(r),html([names.get(r.iso),r.kind,r.ats].filter(Boolean).join(' · ')),
   r.mode==='revisar'?pick('Por verificar','To verify')+' · '+html(r.status):pick('Manual','Manual')]);
 }else if(sourceTab==='report'){
  entries=(t?.report||[]).filter(([k])=>match(k+' '+label(k))).sort((a,b)=>b[2]-a[2]).map(([k,n,h,err])=>[
   html(label(k)),(k.includes(':')?html(tag(k))+' · ':'')+(err?pick('Sin respuesta válida','Unavailable')+' · '+html(err):(n===null?'':n+' '+pick('registros','records')+' · ')+h+' '+pick('coincidencias iniciales','initial matches')),'']);
 }else if(sourceTab==='companies'){
  entries=Object.entries(directory.companies).filter(([k,v])=>match(v[0]+' '+k)).sort(([a],[b])=>Number(radarChosen.has(b))-Number(radarChosen.has(a))).map(([k,[name,url,ready]])=>[
   sourceLink(name,url),html(tag(k)),ready?`<button class="textBtn" data-addboard="${html(k)}">${radarChosen.has(k)?pick('Quitar','Remove'):pick('+ Priorizar','+ Prioritize')}</button>`:pick('Manual','Manual')]);
 }else{
  entries=directory.portals.map((p,i)=>[...p,i]).filter(([name,type,url,method,status,codes,i])=>match([name,type,url,...codes,...codes.map(c=>regions[c]||'')].join(' '))).sort((a,b)=>Number(b[5].includes(state.region))-Number(a[5].includes(state.region))).map(([name,type,url,method,status,codes,i])=>[
    sourceLink(name,url),html([type,...codes.slice(0,3)].join(' · '))+' · '+(!url?pick('En revisión','Under review'):method==='open_api'?pick('API pública','Public API'):pick('Enlace externo','External link')),
    directory.explorable.includes(i)?`<button type="button" class="textBtn" data-scan="${i}">${pick('Explorar','Explore')} ↗</button>`:'']);
 }
 const total=entries.length;
 $('sourceRows').innerHTML=entries.slice(sourcePage*18,sourcePage*18+18).map(([a,b,c])=>`<div class="srcRow"><div><strong>${a}</strong><small>${b}</small></div>${c}</div>`).join('')||pick('Sin resultados','No matches');
 $('sourceRows').scrollTop=0;
 $('sourcePages').innerHTML=`<button class="textBtn" data-sp="-1" ${sourcePage?'':'disabled'}>← ${pick('Atrás','Back')}</button><span>${total?sourcePage*18+1:0}–${Math.min(total,sourcePage*18+18)} / ${total}</span><button class="textBtn" data-sp="1" ${total>(sourcePage+1)*18?'':'disabled'}>${pick('Más','More')} →</button>`;
 $('sourceDesc').textContent=sourceTab==='geo'?geoScopeNotice(geoDirectory)+' '+pick('Fuentes por mercado. Los enlaces manuales se muestran antes que las fuentes por verificar.','By market. Manual links appear before sources pending verification.'):sourceTab==='companies'?pick('Priorizá hasta 6 tableros adicionales para la próxima búsqueda. La disponibilidad se comprueba al consultar.','Prioritize up to 6 extra boards for the next search. Availability is checked at request time.')+' ('+radarChosen.size+'/6)':sourceTab==='report'?pick('Resultados antes de quitar duplicados y ordenar. Una fuente sin respuesta no equivale a cero vacantes.','Before deduplication and ranking. An unavailable source does not mean zero openings.'):pick('Explorar abre hasta tres páginas públicas en un navegador aislado. La búsqueda se compara en tu equipo. Los enlaces encontrados requieren revisión.','Explore reads up to three public pages in an isolated browser. Matching runs on your device. Review discovered links.');
 document.querySelectorAll('[data-sources]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.sources===sourceTab));
}
async function openSources(tab){
 sourceTab=tab;sourcePage=0;
 modal(`<h2 id="modalTitle">Radar Global</h2>
 <div class="srcTabs"><button data-sources="geo">${pick('Por mercado','By market')}</button><button data-sources="portals">${pick('Portales','Portals')}</button><button data-sources="companies">${pick('Empresas','Employers')}</button>${currentAdvice()?.coverage?'<button data-sources="report">'+pick('Cobertura','Coverage')+'</button>':''}</div>
 <p id="sourceDesc"></p><input type="search" id="filterSource" aria-label="${pick('Buscar fuente','Search sources')}" placeholder="${pick('Buscar por nombre, país o plataforma','Search by name, country or platform')}">
 <button class="textBtn" type="button" id="scanGroup" hidden>${pick('Explorar hasta 3 portales sugeridos','Explore up to 3 suggested portals')} →</button>
 <div id="sourceRows">${pick('Cargando…','Loading…')}</div><div id="sourcePages"></div>
 <small>StoreSignal · ATS Job Boards · CC BY 4.0 · ${pick('Selección adaptada','Adapted selection')} · <a target="_blank" rel="noopener noreferrer" href="https://huggingface.co/datasets/storesignalhq/ats-job-boards">${pick('Fuente','Source')} ↗</a></small>`,'sourceDialog');
 try{
  if(geoDirectory?.region!==state.region){
   const region=state.region;
   geoDirectory={...await geographicPlan(region).catch(()=>({sources:[],countries:[]})),region};
  }
  if(sourceTab==='geo'&&!geoDirectory.sources.length)sourceTab='portals';
  directory??=await (await fetch('/sources.json')).json();
  if($('filterSource'))showSources();
 }catch{if($('sourceRows'))$('sourceRows').textContent=pick('No se pudo abrir el catálogo.','Catalog unavailable.')}
}
document.addEventListener('input',e=>{if(e.target.id==='filterSource'&&directory){sourcePage=0;showSources()}});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(b.id==='portalPicker')return openSources('geo');
 if(d.sources)return openSources(d.sources);
 if(d.scan)return scanSource([Number(d.scan)]);
 if(b.id==='scanGroup')return scanSource(suggestedPortals());
 if(b.id==='backSources')return showSources();
 if(d.sp){sourcePage+=Number(d.sp);return showSources()}
 if(d.addboard){
  if(radarChosen.has(d.addboard))radarChosen.delete(d.addboard);
  else if(radarChosen.size<6)radarChosen.add(d.addboard);else return;
  stopAdvice();drawMap();$('portalPicker').parentElement.outerHTML=sourceControls();sourcePage=0;showSources();
 }
 if(b.id==='nextBatch'){
  const t=currentAdvice()?.coverage;if(!t?.more)return;
  requestAdvice(t.page+1);drawMap();
 }
});
function suggestedPortals(){
 const term=normalizar($('filterSource').value);
 const task=normalizar($('query')?.value||state.query);
 const country=state.region==='Argentina'?'AR':state.region;
 const localOrder=new Map();
 for(const r of geoDirectory?.sources||[]){
  if(r.mode==='explorar')localOrder.set(r.url.replace(/\/$/,''),localOrder.size);
 }
 const ranked=[];
 for(const id of directory.explorable){
  const [name,kind,url,,,codes]=directory.portals[id];
  if(term&&!normalizar([name,kind,url,...codes,...codes.map(k=>regions[k]||'')].join(' ')).includes(term))continue;
  const local=codes.includes(country);
  if(!term&&country.length===2&&codes.length&&!local)continue;
  const index=localOrder.get(url.replace(/\/$/,''));
  const weight=(index===undefined?0:2000-index)+Number(local)*12+Number(kind==='public')*2+
    Number(state.workMode==='remote'&&kind==='remote')*8+
    Number(kind==='creative'&&/video|edit|film|design|arte/.test(task))*7+
    Number(kind==='tech'&&/software|developer|data/.test(task))*7;
  ranked.push([id,weight]);
 }
 return ranked.sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]);
}
async function scanSource(ids){
 const area=$('sourceRows'),task=$('query')?.value.trim()||state.query||'';
 $('scanGroup').hidden=true;
 area.innerHTML='<button class="textBtn" id="backSources">← '+pick('Volver al catálogo','Back to directory')+'</button><p>'+pick('Enlaces para revisar · no son ofertas verificadas','Links to review · not verified vacancies')+'</p><div id="scanResults"></div>';
 area.scrollTop=0;
 const results=$('scanResults');
 if(!ids.length)results.textContent=pick('No hay portales explorables en esta selección.','No browsable portals in this selection.');
 for(const index of ids){
  if(!results.isConnected)return;
  const [name,,url]=directory.portals[index];
  const line=document.createElement('section');
  results.appendChild(line);
  line.innerHTML='<strong>'+sourceLink(name,url)+'</strong><p>'+pick('Explorando…','Exploring…')+'</p>';
  const pending=line.lastElementChild;
  try{
   const res=await fetch('/api/explore',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({source:index,task}),signal:AbortSignal.timeout(55000)});
   const data=await res.json();
   if(!pending.isConnected)return;
   if(data.status!=='ok')throw Error();
   const matches=data.links.filter(x=>x[2]);
   pending.textContent=pick('Páginas abiertas','Pages opened')+' · '+data.pages.length+'   |   '+pick('Enlaces afines','Matching links')+' · '+matches.length;
   if(!data.links.length)pending.textContent+=pick('. No se encontraron enlaces públicos de empleo. La página puede requerir JavaScript. Abrila desde el título.','. No public job links found. This page may require JavaScript. Open the title above.');
   const link=([title,href])=>'<div class="srcRow">'+sourceLink(title,href)+'</div>';
   line.insertAdjacentHTML('beforeend',matches.map(link).join('')+'<details><summary>'+pick('Páginas y navegación','Pages and navigation')+'</summary>'+data.pages.map(link).join('')+data.links.filter(x=>!x[2]).map(link).join('')+'</details>');
  }catch{pending.textContent=pick('Lectura bloqueada o en pausa. Podés abrir la fuente desde el título.','Reading blocked or paused. Open the source using the title.')}
 }
}
