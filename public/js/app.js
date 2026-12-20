'use strict';
const $ = id => document.getElementById(id);
const html = s => String(s ?? '').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const groupNames=['Modelos y datos','Implementación','Negocio y producto'];

const groupIcons=['analytics','tool','bag'];
let personas,regions,navItems;
function setHeaderCopy(){
  personas={starter:tr("Estoy estudiando"), expert:tr("Ya tengo experiencia"), switcher:tr("Quiero cambiar de área")};
  regions={'':tr("Todas las regiones"),US:tr("Estados Unidos"),Argentina:'Argentina',LATAM:tr("LATAM (incluye Argentina)"),'Otra LATAM':tr("Otra LATAM"),Exterior:tr("Otros países"),none:tr("Sin ubicación")};
  Object.assign(regions,countryOptions());
  navItems={explore:tr("Explorar"),compare:tr("Comparar"),study:pick("Formación","Training"),bag:tr("Avisos"),bookmark:tr("Guardados")};
}
const role=id=>roles.find(r=>r.id===id);
const defaults=()=>({q:'',group:'',flag:'',condition:'',level:'',limit:10});
const state={
  page:'explore', view:'tree', draft:'', query:'', region:'', workMode:'', expanded:[], 
  pair:[], saved:[], paths:{}, goal:'', persona:'', filters:defaults(), examplePage:0
};
setCopy();
let persistent=false;
try {
  const data=JSON.parse(localStorage.getItem('jt-local-1')||'{}');
  if (Array.isArray(data.saved)) state.saved=[...new Set(data.saved.filter(id=>role(id)))];
  for (const id of state.saved) if(['study','practice'].includes(data.paths?.[id]))state.paths[id]=data.paths[id];
  if(Object.hasOwn(personas,data.persona)) state.persona=data.persona;
  if(typeof data.region==='string'&&Object.hasOwn(regions,data.region))state.region=data.region;
  if(Object.hasOwn(arrangements(),data.workMode))state.workMode=data.workMode;
  hasProfile=data.personalized===true;
  if(hasProfile)state.goal=role(data.goal)?data.goal:learning.coach?.custom?'':learning.target;
  persistent=true;
} catch {}
let previousProfile={persona:state.persona,region:state.region,goal:state.goal};
function save(){
  const draft=chat||restoreDraft();
  if(draft){
    for(const k of ['region','persona','goal']){
      if(previousProfile[k]===state[k])continue;
      const field=k==='goal'?'target':k;
      draft[field]=state[k];
      if(editSnapshot?.chat)editSnapshot.chat[field]=state[k];
      for(const t of thread)if(t.key===field)t.words='';
    }
    try{localStorage.setItem(draftKey,JSON.stringify(normalizedDraft(draft)))}catch{canDraft=false}
  }
  previousProfile={persona:state.persona,region:state.region,goal:state.goal};
  try{
    const {saved,paths,persona,region}=state;
    localStorage.setItem('jt-local-1',JSON.stringify({saved,paths,persona,region,workMode:state.workMode,goal:state.goal,personalized:hasProfile}));
    persistent=true;
  }catch{persistent=false;}
}
function regionMatch(o){
  if(state.region.length===2&&state.region!=='US'){
    const loc=' '+normalizar(o.Zona||'')+' ';
    const names=['en','es'].map(lang=>new Intl.DisplayNames([lang],{type:'region'}).of(state.region));
    return names.some(name=>loc.includes(' '+normalizar(name)+' '));
  }
  if(state.region==='US')return o.USA==='1';
  if(state.region==='none')return o.Region==='Sin ubicación';
  return !state.region || (state.region==='LATAM'?['Argentina','Otra LATAM'].includes(o.Region):o.Region===state.region);
}
function evidence(group){
  return ofertas.filter(o=>regionMatch(o) && (group===undefined || groupNames[group]===o.Funcion));
}
function options(entries,current){
  return Object.entries(entries).map(([k,v])=>`<option value="${html(k)}" ${String(current)===k?'selected':''}>${html(v)}</option>`).join('');
}
function regionPicker(){
  const names=innerWidth<760?{...regions,'':tr("Región"),LATAM:'LATAM'}:{...regions,LATAM:tr("LATAM con AR")};
  return `<label class="region">${icon('globe',17)}<select aria-label="${tr("Región de los avisos")}" id="region" title="${regions[state.region]}">${options(names,state.region)}</select>${icon('down',15)}</label>`;
}
function drawNav(){
  $('header').innerHTML=`<div class="bar shell">
  <div class="brandGroup"><button class="wordmark" data-do="start" aria-label="${pick('JobTree AI, ir al inicio','JobTree AI, go home')}"><img src="marca.svg" alt="">JobTree <span>AI</span></button></div>
  <nav aria-label="${tr("Principal")}">${Object.entries(navItems).map(([id,title])=>`<button data-do="${id}" id="nav-${id}" ${state.page===id?'aria-current="page"':''}>${icon(id,18)}${title}${id==='bookmark'&&state.saved.length?`<small>${state.saved.length}</small>`:id==='compare'&&state.pair.length?`<small>${state.pair.length}</small>`:''}</button>`).join('')}</nav>
  <div class="navTools"><button id="how" class="how" data-do="help" aria-label="${tr("Cómo funciona")}">${icon('help',19)}<span>${tr("Cómo funciona")}</span></button>
  ${updatesButton()}${chooseLanguage()}</div>
  </div>`;
}
function paint(){
  if(jtBoot.pending(state.page))return;
  if(state.page!=="express")disposeAdventure();
  if(state.page!=='explore'&&activeRequest)pauseDiscovery();
  if(state.page==='sample')return paintSample();
  if(['start','express'].includes(state.page))return paintExpress();
  const landing=['modes','begin'].includes(state.page);
  document.body.dataset.screen=landing?state.page:'pro';
  if(landing){paintEntry();return;}
  drawNav();
  $('main').innerHTML=({explore:explorer,compare:comparison,study:learningPage,bag:archive,bookmark:collection})[state.page]();
  if(state.page==='explore') {drawWaves(); drawMap();}
  if(state.page==='bag') drawJobs();
  drawTray();
  mountMiniGuide();
  document.title=navItems[state.page]+' · JobTree AI';
}
function drawTray(){
  let t=$('tray');
  t.hidden=!state.pair.length||!['explore','bookmark'].includes(state.page);
  document.body.classList.toggle('withTray',!t.hidden);
  if(t.hidden)t.replaceChildren();
  if(!t.hidden)t.innerHTML=`<div class="trayContent"><div>${state.pair.map(id=>`<button id="drop-${id}" class="pick g${role(id).group}" data-do="pair" data-id="${id}" aria-label="${tr("Quitar")} ${role(id).title} ${tr("de la comparación")}"><span>${role(id).title}</span>${icon('close',16)}</button>`).join('')}</div>
  <button data-do="compare" class="primary">${state.pair.length===2?tr("Comparar"):tr("Elegí otro rol")} ${icon('right',18)}</button></div>`;
}
function focusId(id, scroll=false){
  const el=$(id)||$('main');
  el.focus({preventScroll:!scroll});
}
let modalSource=null;
function remember(){
  const {page,view,draft,query,region,expanded,filters,examplePage}=state;
  const viewState={workMode:state.workMode,page,view,draft,query,region,expanded,filters,examplePage};
  const d=$('dialog');
  const overlay=d.open&&modalSource?{...modalSource,scroll:d.scrollTop,focus:returnId}:null;
  try{history.replaceState({...history.state,page,y:scrollY,focus:document.activeElement?.id,viewState,overlay},'')}catch{}
}
function go(page,filters=null){
  $('toast').hidden=true;
  if(state.page!==page)remember();
  closeModal();
  if(state.page!==page){
    try{history.pushState({page,back:true},'','#'+page)}catch{}
  }
  if(filters)state.filters=filters;
  state.page=page;paint();window.scrollTo(0,0);focusId('main');
}
function back(){
  closeModal();
  if(history.state?.back)history.back();else go('explore');
}
window.addEventListener('popstate',ev=>{
  if(location.hash.startsWith('#updates')){showUpdates();return}
  if(updatesOrigin){
    closeModal();
    if(updatesOrigin)restoreUpdatesOrigin();
    if((ev.state?.page||location.hash.slice(1)||'modes')===state.page)return;
  }
  closeModal();
  Object.assign(state,ev.state?.viewState||{});
  state.page=ev.state?.page||initialPage(location.hash.slice(1));paint();window.scrollTo(0,ev.state?.y||0);
  const overlay=ev.state?.overlay;
  focusId(overlay?.focus||ev.state?.focus);
  if(overlay){
    if(overlay.kind==='role')detail(overlay.id);
    if(overlay.kind==='branch')branchDialog(overlay.id);
    $('dialog').scrollTop=overlay.scroll;
  }
});
let returnId='',timer;
function modal(content,kind=''){
  const d=$('dialog');
  if(!d.open)returnId=document.activeElement?.id;
  modalSource=null;
  d.className=kind;
  d.innerHTML=`<div class="modalBody"><button id="closeDialog" data-do="close" class="round close" aria-label="${tr("Cerrar")}">${icon('close',22)}</button>${content}</div>`;
  if(!d.open)d.showModal();
  d.scrollTop=0;
  $('modalTitle').setAttribute('tabindex','-1');focusId('modalTitle');
}
function closeModal(){
  $('dialog').querySelectorAll('video').forEach(v=>v.pause());
  if(!$('dialog').open)return;
  $('dialog').close();
  $('dialog').replaceChildren();
  modalSource=null;
  focusId(returnId);
  if(updatesOrigin){
    if(location.hash.startsWith('#updates')&&updatesOrigin.fromApp){history.go(history.state?.nested?-2:-1);return}
    if(location.hash.startsWith('#updates'))history.replaceState({page:state.page},'','#'+state.page);
    restoreUpdatesOrigin();
  }
}
$('dialog').addEventListener('cancel',e=>{e.preventDefault();closeModal()});
$('dialog').addEventListener('click',e=>{if(e.target===$('dialog')) closeModal()});
function say(msg,show=false){
  $('status').textContent=msg;
  if(show){
    clearTimeout(timer);$('toast').hidden=false;$('toast').textContent=msg;
    timer=setTimeout(()=>$('toast').hidden=true,2600);
  }
}
function toggleSave(id,step){
  const already=state.saved.includes(id);
  if(step){
    state.paths[id]=step;
    if(!already)state.saved.push(id);
  }else if(already){
    state.saved=state.saved.filter(x=>x!==id);delete state.paths[id];
  }else state.saved.push(id);
  save();
  let msg=step?tr("Paso agregado a tu plan"):already?tr("Rol quitado de Guardados"):tr("Rol guardado");
  if(!persistent)msg+=` ${tr("para esta sesión")}`;
  const focus=document.activeElement.id;
  drawNav();
  if(state.page==='bookmark'){
    $('main').innerHTML=collection();
  }
  document.querySelectorAll('[data-do="save"][data-id="'+id+'"]').forEach(b=>{
    const isSaved=state.saved.includes(id);
    b.setAttribute('aria-pressed',String(isSaved));b.title=isSaved?tr("Quitar de Guardados"):tr("Guardar rol");
    const text=b.querySelector('span');if(text)text.textContent=isSaved?tr("Guardado"):tr("Guardar");
  });
  if(step||already){
    const scope=$('dialog').open?$('dialog'):$('main');
    scope.querySelectorAll('[data-do="step"][data-id="'+id+'"]').forEach(b=>{
      b.setAttribute('aria-pressed',String(step===b.dataset.step));
      b.setAttribute('aria-label',(step===b.dataset.step?tr("Paso guardado"):tr("Elegir este paso"))+' · '+(b.dataset.step==='study'?tr("Estudio"):tr("Práctica"))+` ${tr("de")} `+role(id).title);
      b.innerHTML=step===b.dataset.step?icon('check',16)+tr("Paso guardado"):tr("Elegir este paso");
    });
  }
  if(!$('dialog').open)focusId(focus);
  say(msg,!$('dialog').open);
}
function pair(id){
  if(state.pair.includes(id))state.pair=state.pair.filter(x=>x!==id);
  else if(state.pair.length===2){replaceDialog(id);return;}
  else state.pair.push(id);
  const focus=document.activeElement.id;
  closeModal();
  if(state.page==='compare'){paint();focusId('main',true);return;}
  drawNav();drawTray();
  document.querySelectorAll('[data-do="pair"]:not(.pick)').forEach(b=>{
    b.setAttribute('aria-pressed',String(state.pair.includes(b.dataset.id)));
    b.innerHTML=state.pair.includes(b.dataset.id)?icon('check',15)+tr("Elegido"):icon('compare',15)+tr("Comparar");
  });
  if($(focus)&&!$('dialog').contains($(focus)))focusId(focus);
  else if(focus.startsWith('drop-'))focusId('compare-'+id,true);
  if(state.pair.length===2)go('compare');
  else say(state.pair.length?tr("Elegí otro rol para comparar."):tr("Comparación vacía."),true);
}
function submitQuery(q){
  $('toast').hidden=true;
  state.query=q.trim();state.draft=state.query;
  state.expanded=[]; $('query').value=state.draft;
  requestAdvice();

  drawMap();
  const area=$('resultTitle');
  area.focus({preventScroll:true});
  if(connectedEdition){window.scrollTo({top:0,behavior:'instant'});if(!state.query)$('query').focus({preventScroll:true});return}
  if(innerWidth<900 || area.getBoundingClientRect().top<0 || state.query && innerHeight<1080) $('map').scrollIntoView({block:'start'});
}
document.addEventListener('submit',e=>{
  e.preventDefault();
  if(e.target.id==='profile')applyExperience();
  if(e.target.id==='discovery')submitQuery($('query').value);
});
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-do]');if(!b)return;
  const {do:a,id,step}=b.dataset;
  if(a==='toggle-language'){switchLanguage(language==='es'?'en':'es');return;}
  if(modeAction(a))return;
  if(Object.hasOwn(navItems,a)){
    if(a==='study'&&state.goal&&state.page!=='study'){trackOpen(state.goal);return;}
    go(a);return;
  }
  switch(a){
    default:trainingAction(a,id,b);break;
    case 'skip': e.preventDefault();focusId('main',true);break;
    case 'back': back();break;
    case 'help': helpDialog();break;
    case 'close': closeModal();break;
    case 'role': detail(id);break;
    case 'save': toggleSave(id);break;
    case 'step': toggleSave(id,step);break;
    case 'pair': pair(id);break;
    case 'replace': state.pair[state.pair.indexOf(step)]=id;go('compare');break;
    case 'choose': pickDialog(+id);break;
    case 'select': state.pair[+step]=id;state.pair=state.pair.filter(Boolean);go('compare');break;
    case 'example':submitQuery(id);break;
    case 'shuffle':state.examplePage=1-state.examplePage;$('examples').innerHTML=chips();focusId('shuffle');say(tr("Cambiaron los ejemplos"));break;
    case 'all':state.region='';state.workMode='';save();if($('region'))$('region').value='';if($('workMode'))$('workMode').value='';submitQuery('');break;
    case 'edit':focusId('query',true);$('query').select();break;
    case 'view':state.view=id;drawMap();focusId(id);say(id==='compactTree'?pick('Árbol contraído','Compact tree'):id==='tree'?tr("Vista de árbol"):tr("Vista de lista"));break;
    case 'expand':
      state.expanded=state.expanded.includes(id)?state.expanded.filter(x=>x!==id):[...state.expanded,id];
      drawMap();
      if(state.expanded.includes(id)){
        const firstNew=focusRoles().filter(r=>r.group===Number(id))[2];
        focusId('role-'+firstNew.id,true);
      }else focusId('expand'+id,true);
      break;
    case 'branch':branchDialog(+id);break;
    case 'groupJobs':go('bag',{...defaults(), group:id,condition:b.dataset.condition||''});break;
    case 'job':jobDetail(id);break;
    case 'resetFilters':state.filters=defaults();state.region='';state.workMode='';save();paint();focusId('search');break;
    case 'more':{const old=state.filters.limit;state.filters.limit+=10;drawJobs();focusId('job'+old,true);break;}
    case 'plan':downloadPlan();break;
    case 'suggestPair':{
      const proposed=id.split(',');
      if(state.pair.length && state.pair.some(x=>!proposed.includes(x))){
        modal(`<h2 id="modalTitle">${tr("¿Cambiar la selección?")}</h2><p>${tr("Vas a comparar")} ${proposed.map(x=>role(x).title).join(` ${tr("y")} `)}. ${tr("Se reemplazará tu selección de comparación y se conservarán los roles guardados.")}</p>
        <div class="actions"><button class="secondary" data-do="close">${tr("Cancelar")}</button><button class="primary" data-do="confirmPair" data-id="${id}">${tr("Cambiar y comparar")}</button></div>`);
        break;
      }
      state.pair=proposed;go('compare');break;
    }
    case 'confirmPair':state.pair=id.split(',');go('compare');break;
  }
});
document.addEventListener('input',e=>{
  if(e.target.id==='query')state.draft=e.target.value;
  if(e.target.id==='search'){state.filters.q=e.target.value;state.filters.limit=10;drawJobs();}
});
document.addEventListener('change',e=>{
  const {id,value}=e.target;

  if(id==='workMode'){
    state.workMode=value;save();stopAdvice();drawMap();return;
  }
  if(id==='region'){
    state.region=value;save();e.target.title=regions[value];state.filters.limit=10;
    if(state.page==='explore'){stopAdvice();drawMap();}
    else if(state.page==='bag') drawJobs();
    else paint();
    focusId('region');if(state.page==='explore')return;say((state.page==='study'?roleAds(learning.target):evidence()).length+` ${tr("avisos en")} `+regions[value]);
  }
  if(['group','flag','condition','level'].includes(id)){state.filters[id]=value;state.filters.limit=10;drawJobs();}
  if(id==='persona' && state.page==='study'){state.persona=value;save();paint();focusId('persona');return;}
  if(id==='persona'){
    
    state.persona=value;save();
    if(state.page==='explore')drawMap();
    document.querySelectorAll('[data-tip]').forEach(el=>{
      el.textContent=value?role(el.dataset.tip)[value]:tr("Elegí tu situación para ver una sugerencia.");
    });
    say(tr("Sugerencias actualizadas"));
  }
});
let lastSmall=innerWidth<760;
window.addEventListener('resize',()=>{
  if(state.page==='explore'){
    drawWaves();
    $('query').placeholder=innerWidth<500?tr("Ej. Detectar demoras"):tr("Ej. Quiero entender por qué se atrasan los pedidos");
  }
  if(lastSmall!==(innerWidth<760)&&$('region')){
    const active=document.activeElement.id==='region';
    $('region').closest('label').outerHTML=regionPicker();
    if(active)focusId('region');
  }
  lastSmall=innerWidth<760;
});
if('scrollRestoration' in history)history.scrollRestoration='manual';
const startScreen=location.hash.slice(1);
function initialPage(name){
  return Object.hasOwn(navItems,name)||['modes','begin','express','start','sample'].includes(name)?name:'start';
}
state.page=initialPage(startScreen);
paint();

if(startScreen==='updates'||startScreen.startsWith('updates/'))showUpdates();
