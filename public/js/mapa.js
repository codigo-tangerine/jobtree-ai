let examples;
function setExamples(){
  if(connectedEdition){
   examples=[[['box',pick('Logística','Logistics')],['sales',pick('Ventas','Sales')],['bolt','Excel'],['people',pick('Recursos humanos','Human resources')]],
   [['sales',pick('Analista de datos','Data analyst')],['bolt','Marketing'],['box',pick('Compras','Procurement')],['people',pick('Soporte','Support')]]];
   return;
  }
  examples=[
  [['sales',tr("Analizar ventas")],['bolt',tr("Automatizar tareas")],['box',tr("Mejorar entregas")],['people',tr("Ayudar a clientes")]],
  [['data',tr("Armar reportes")],['people',tr("Organizar equipos")],['ai',tr("Crear un asistente de IA")],['bag',tr("Resolver reclamos")]]
];
}
function chips(){
  return examples[state.examplePage].map(([i,t])=>`<button data-do="example" data-id="${t}">${icon(i,15)}${t}</button>`).join('')+
    `<button id="shuffle" class="round" data-do="shuffle" aria-label="${tr("Otros ejemplos")}" title="${tr("Otros ejemplos")}">${icon('refresh',16)}</button>`;
}
function explorer(){
  return `<section class="intro" aria-labelledby="question">
    <canvas id="ribbon" aria-hidden="true"></canvas>
    <div class="prompt">
      <h1 id="question">${tr("¿Qué te gustaría")} <em>${tr("hacer?")}</em></h1>
      <p>${connectedEdition?pick('Buscá por puesto, área o habilidad en títulos y descripciones.','Search job titles and descriptions by role, field or skill.'):tr("Describí una tarea y descubrí los roles profesionales que hay detrás.")}</p>
      ${radarFilters()}
      ${connectedEdition?sourceControls():""}
      <form id="discovery" role="search">
        ${icon('spark',24)}
        <input id="query" aria-label="${connectedEdition?pick('Puesto, área o habilidad','Job title, field or skill'):tr("Describí una tarea o un interés")}" placeholder="${connectedEdition?pick('Ej. Jefe de logística, ventas o Excel','E.g. Logistics manager, sales or Excel'):innerWidth<500?tr("Ej. Detectar demoras"):tr("Ej. Quiero entender por qué se atrasan los pedidos")}" value="${html(state.draft)}" maxlength="200" autocomplete="off">
        <button class="primary" type="submit">${tr("Descubrir")} ${icon('right',20)}</button>
      </form>

      ${aiControls()}
      ${chatEntry()} <button type="button" class="radarEntry" data-do="begin">${pick('Completar perfil conversando','Build profile in chat')}</button>
      <div id="examples" aria-label="${tr("Probá un ejemplo")}">${chips()}</div>
      ${proProfile()}<button class="privacyBtn" data-beta="info">Beta · ${pick("Privacidad","Privacy")}</button>
      ${connectedEdition&&learning.known.length?`<button type="button" class="radarEntry" id="fromSkills">${icon('tree',16)} ${pick('Crear árbol desde mis habilidades','Build a tree from my skills')}</button>`:''}
    </div>
  </section>
  <div id="searchSummary" class="shell" hidden>
    <strong></strong><span></span>
    <button type="button" class="xpSwitch" id="editDiscovery">← ${pick('Editar búsqueda','Edit search')}</button>
    <button type="button" class="textBtn" data-do="all">${pick('Limpiar','Clear')}</button>
  </div>
  <section id="map" aria-labelledby="resultTitle"></section>`;
}
// Malla paramétrica estática. Se redibuja sólo al cambiar el tamaño.
function drawWaves(){
  const c=$('ribbon');if(!c)return;
  const w=c.clientWidth,h=c.clientHeight,dpr=Math.min(2,window.devicePixelRatio||1);
  if(!w||!h)return;
  c.width=w*dpr;c.height=h*dpr;
  const ctx=c.getContext('2d');if(!ctx)return;
  ctx.scale(dpr,dpr);
  for(const dir of [-1,1]){
    const span=Math.max(230,w*.37);
    const off=dir===1?1.3:0;
    for(let j=0;j<46;j++){
      const v=j/45;
      for(let i=0;i<span/4.6;i++){
        let u=i*4.6/span;
        const x=(dir===1?w:0)-dir*(i*4.6+Math.sin(v*3.5+u*6)*14-7);
        const wave=(v-.5)*.52+.16*Math.sin(u*7.8+off+v*3.2)+.10*Math.cos(u*10+v*5.6+off)+.07*Math.sin(9*u+off);
        const y=h*(.51+wave*(dir===1?-1:1));
        const light=(1-u)**1.45 * (.4+.58*Math.pow(Math.cos(v*4+u*5),2));
        ctx.fillStyle=`rgba(180,244,97,${light*.87})`;
        ctx.beginPath();ctx.arc(x,y,.46+.89*light,0,Math.PI*2);ctx.fill();
      }
    }
  }
}
function taskFor(r){
  if(!state.query||state.page!=='explore'&&state.page!=='compare')return r.task;

  const t=normalizar(state.query);
  const key=/deliver|orders?|delay|late|shipping|entreg|atras|pedid|demora|tarde|retras/.test(t)?'entregas':/complaint|customer|client|reclamo|clientes|consulta|quejas/.test(t)?'clientes':/\b(?:sales|ventas?|vender|vendo|vendemos)\b/.test(t)?'ventas':/automatizar tareas|automate tasks/.test(t)?'tareas':'';
  return escenas[key]?.[r.id]||buscarTarea(state.query).find(x=>x.id===r.id)?.reason||r.task;
}
function saveButton(r,full=false){
  const saved=state.saved.includes(r.id);
  return `<button class="${full?'secondary':'mark round'}" id="${full?'full-':''}save-${r.id}" data-do="save" data-id="${r.id}" aria-label="${tr("Guardar")} ${r.title}" title="${saved?tr("Quitar de Guardados"):tr("Guardar rol")}" aria-pressed="${saved}">${icon('bookmark',18)}${full?`<span>${saved?tr("Guardado"):tr("Guardar")}</span>`:''}</button>`;
}
function roleCard(r,list=false){
  const chosen=state.pair.includes(r.id);
  return `<article class="roleCard g${r.group} ${hasProfile&&state.goal===r.id?'focusGoal':''} ${list?'line':''}">
    <button class="openRole" id="role-${r.id}" data-do="role" data-id="${r.id}">
      <span class="roleIcon">${icon(r.id,23)}</span>
      <span class="roleMain">${hasProfile&&state.goal===r.id?`<small class="goalTag">${pick('Tu objetivo','Your goal')}</small>`:''}<strong>${r.title}</strong><span>${taskFor(r)}</span>${skillMatch(r)}</span>
    </button>
    ${saveButton(r)}
    ${trainingBadge(r)}
    <button class="compareToggle" id="compare-${r.id}" data-do="pair" data-id="${r.id}" aria-pressed="${chosen}" aria-label="${tr("Comparar")} ${r.title}">${chosen?icon('check',15)+tr("Elegido"):icon('compare',15)+tr("Comparar")}</button>
  </article>`;
}
// Se reutilizan las mismas fichas y el mismo conjunto de resultados en ambas vistas.
function syncDiscoveryView(){
 const bar=$('searchSummary');
 if(!bar)return;
 const intro=$('query').closest('.intro'),a=currentAdvice();
 const compact=!!(connectedEdition&&a&&!a.editing);
 bar.hidden=!compact;
 if(intro.hidden!==compact){
  intro.hidden=compact;
  if(!compact)drawWaves();
 }
 if(!compact)return;
 bar.querySelector('strong').textContent=state.query;
 bar.querySelector('span').textContent=['region','workMode'].map(id=>$(id)?.selectedOptions[0]?.textContent).filter(Boolean).join(' · ');
 $('editDiscovery').onclick=()=>{
  a.editing=true;
  syncDiscoveryView();
  window.scrollTo({top:0,behavior:'instant'});
  $('query').focus({preventScroll:true});
  $('query').select();
 };
}
function drawMap(){
  syncDiscoveryView();
  const query=state.query;
  const filtered=connectedEdition&&!!(state.region||state.workMode);
  const matches=filtered?[]:query?(aiMatches().length?aiMatches():buscarTarea(query)).map(m=>role(m.id)):focusRoles();
  const isTree=state.view!=='list';
  const groups=[...new Set(matches.map(r=>r.group))].map(i=>({i,items:matches.filter(r=>r.group===i)})).filter(g=>g.items.length);
  const live=currentAdvice()?.tree;
  const title=live&&currentAdvice()?.titlesOnly?live.rows.filter(r=>r.keywordMatch==='title').length+pick(' de ',' of ')+live.rows.length+pick(' avisos · Solo títulos',' listings · Titles only')
    :!live&&currentAdvice()?.status==='busy'?pick('Buscando coincidencias…','Searching for matches…')
    :!live&&currentAdvice()?.status==='paused'?pick('Búsqueda en pausa','Search paused')
    :live?live.rows.length+pick(' avisos encontrados',' listings found'):!query?tr("Mapa de roles"):!matches.length?tr("Sin coincidencias"):matches.length===1?tr("Un rol para explorar"):matches.length+` ${tr("roles para explorar")}`;
  const top=`<div class="mapBar">
      <div class="mapTitle"><h2 id="resultTitle" tabindex="-1">${title}</h2><button class="round muted" data-do="help" id="mapInfo" aria-label="${tr("Cómo leer el mapa")}">${icon('info',17)}</button></div>
      <div class="mapActions">
      ${connectedEdition?"":regionPicker()}
      <div class="switch" role="group" aria-label="${tr("Cambiar vista")}">${(live?['tree','compactTree','list']:['tree','list']).map(key=>`<button data-do="view" id="${key}" data-id="${key}" aria-pressed="${(live?state.view:isTree?'tree':'list')===key}">${key==='compactTree'?pick('Árbol contraído','Compact tree'):icon(key,17)}${key==='compactTree'?'':key==='tree'?tr("Árbol"):tr("Lista")}</button>`).join('')}</div>
      </div></div>`;
  if(live){$('map').innerHTML=`<div class="shell">${top}${liveTree(live)}</div>`;return}
  if(currentAdvice()&&currentAdvice().status!=='empty'){$('map').innerHTML=`<div class="shell">${top}${advicePanel()}</div>`;return}
  if(filtered||currentAdvice()?.status==="empty"&&currentAdvice()?.coverage){
    const status=currentAdvice()?.status;
    const msg=status?adviceMessage(status):pick('Ingresá un puesto y pulsá Descubrir para aplicar los filtros.','Enter a role and select Discover to apply filters.');
    $('map').innerHTML='<div class="shell"><div class="empty"><h3 id="resultTitle" tabindex="-1">'+html(msg)+'</h3>'+coverageInfo(currentAdvice()?.coverage)+'<button type="button" class="textBtn" data-do="all">'+pick('Restablecer búsqueda','Reset search')+'</button></div></div>';return;
  }
  if(currentAdvice()?.status==='empty'&&!matches.length){
    $('map').innerHTML=`<div class="shell">${top}<div class="empty"><h3>${pick('Sin avisos comprobados para este objetivo','No verified postings for this goal')}</h3><p>${pick('La cobertura de las bolsas es parcial. Probá otro título o región.','Job board coverage is partial. Try a different title or region.')}</p><button class="secondary" data-do="all">${pick('Ver catálogo local','Show local catalog')}</button></div></div>`;return;
  }
  const context=query&&matches.length?`<div class="matched"><div><strong>«${html(query)}»</strong> · ${matches.length>1?tr("Hay varias formas de abordarlo. Elegí la que te interese."):tr("Explorá esta tarea o probá otra descripción.")}</div><button class="textBtn" id="clearQuery" data-do="all">${icon('close',16)} ${tr("Ver todo")}</button></div>`:'';
  const content=groups.map(({i,items})=>{
    const expanded=state.expanded.includes(String(i));
    const now=expanded||query?items:items.slice(0,2);
    return `<div class="branch g${i}">
      <button class="branchName" id="branch-${i}" data-do="branch" data-id="${i}">${icon(groupIcons[i],18)}${labels[i]}${icon('next',15)}</button>
      ${isTree?fork(now.length):''}
      <div class="leaves ${now.length===1?'solo':''}">${now.map(r=>roleCard(r,!isTree)).join('')}</div>
      ${!query&&items.length>2?`<button data-do="expand" class="expand" id="expand${i}" data-id="${i}" aria-expanded="${expanded}">${icon(expanded?'minus':'plus',15)}${expanded?tr("Ver menos"):(items.length-2)+' '+(items.length===3?tr("rol más"):tr("roles más"))}<span class="sr"> ${tr("de")} ${labels[i]}</span></button>`:''}
    </div>`;
  }).join('');
  const none=`<div class="empty">${icon('search',30)}<h3>${tr("¿Lo probamos de otra forma?")}</h3><p>${tr("No encontramos «")}${html(query)}${tr("» entre los 15 roles de esta muestra. Probá con una acción y un objeto, como “analizar ventas”.")}</p>
    <div class="actions"><button class="primary" data-do="edit">${tr("Editar mi tarea")}</button><button class="secondary" data-do="all">${tr("Ver todos los roles")}</button></div></div>`;
  const note=`<div class="mapNote"><span>${icon('info',15)} ${tr("La distancia entre ramas no mide afinidad ni dificultad.")}</span><button class="textBtn" data-do="bag">${icon('bag',16)} ${evidence().length} ${tr("avisos históricos · 15 dic 2026")} ${icon('right',15)}</button></div>`;
  $('map').innerHTML=`<div class="shell">${top}${context}${advicePanel()}
    ${state.region?`<button class="regionHint" data-do="bag">${evidence().length} ${tr("avisos en")} ${regions[state.region]} ${tr("· La región filtra la evidencia de cada familia")} ${icon('right',15)}</button>`:''}
    ${!matches.length?none:`<div class="${isTree?'tree':'asList'} n${groups.length}">${isTree?trunk(groups):''}<div class="branches">${content}</div></div>
    ${query&&matches.length>1?`<div class="quick"><button class="secondary" id="quickPair" data-do="suggestPair" data-id="${matches[0].id},${matches[1].id}">${icon('compare')} ${tr("Comparar dos enfoques")}</button><span>${matches[0].title} ${tr("y")} ${matches[1].title}</span></div>`:''}`}
    ${note}</div>`;
}
function trunk(groups){
  const segments=groups.map(({i},idx)=>{
    const x=600+(idx-(groups.length-1)/2)*1200/groups.length;
    const s=Math.sign(x-600);
    const line=s?`M600 16 C600 89 ${x} 21 ${x} 99`:'M600 16V99';
    const trace=s?`M${600+14*s} 28 C${600+43*s} 76 ${x+16*s} 13 ${x+16*s} 100`:'M608 22V78l-8 10';
    return `<linearGradient id="branch${i}" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#bafa65"/><stop offset=".8" stop-color="currentColor" class="g${i}"/></linearGradient>
    <g class="g${i}"><path d="${trace}" stroke="currentColor" opacity=".31" stroke-width="1" stroke-dasharray="2 4"/>
      <path d="${line}" stroke="${s?'url(#branch'+i+')':'currentColor'}" stroke-width="2"/>
      <circle cx="${(600+x)/2}" cy="${s?55.625:69}" r="4" fill="currentColor" stroke="#111419" stroke-width="1.8"/>
      <circle cx="${x}" cy="98" r="4" fill="currentColor"/></g>`;
  }).join('');
  return `<div class="trunk" aria-hidden="true">
     <div class="root"><img src="marca.svg" alt=""></div>
     <svg viewBox="0 0 1200 100" fill="none" preserveAspectRatio="none">${segments}</svg></div>`;
}
function fork(count){
  const d=count===1?'M200 0V50':'M200 0V5C200 32 97 12 97 50 M200 5C200 32 303 12 303 50';
  return `<svg class="fork" aria-hidden="true" viewBox="0 0 400 50" preserveAspectRatio="none" fill="none" stroke="currentColor">
    <path d="${d}" stroke-width="1.6" opacity=".85"/>
    ${(count===1?[200]:[97,303]).map(x=>`<circle cx="${x}" cy="50" r="4" fill="currentColor" stroke="none"/>`).join('')}
  </svg>`;
}
