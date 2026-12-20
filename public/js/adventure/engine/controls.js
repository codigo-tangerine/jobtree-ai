(function(J){
'use strict';
const el=J.el,btn=J.button,put=J.replace,cap=J.describe,labels={
 travel:['Journey','Viaje'],upload:['Profile','Perfil'],analysis:['Lab','Laboratorio'],crossroads:['Paths','Caminos'],expedition:['Search','Búsqueda'],evaluation:['Evidence','Evidencia'],results:['JobTree','JobTree']
};
const headings={upload:['Bring your experience','Contanos tu experiencia'],analysis:['Reading your profile','Leemos tu perfil'],crossroads:['Choose your path','Elegí tu camino'],expedition:['Exploring opportunities','Exploramos oportunidades'],evaluation:['Review the evidence','Revisá la evidencia'],results:['Your opportunity tree','Tu árbol de oportunidades']};
const tones={compatible:['✓','Match','Compatible','#beef68'],transferable:['↔','Transferable','Transferible','#73e6f5'],confirm:['?','To confirm','Por confirmar','#ffdc79'],training:['▤','Training','Formación','#bc9dff'],develop:['↗','Practice','Práctica','#ffb673'],unknown:['⋯','More information needed','Faltan datos','#c1c6d5']};
const roles={explorer:['Explorer','Explorador'],researcher:['Researcher','Investigador'],verifier:['Verifier','Verificador'],geo:['Geography','Geografía'],training:['Learning','Formación'],supervisor:['Supervisor','Supervisor']};
const states={idle:['Idle','En reposo'],starting:['Starting','Iniciando'],working:['Working','Trabajando'],waiting:['Waiting','En espera'],found:['Found','Hallazgo'],reviewing:['Reviewing','Revisando'],completed:['Complete','Listo'],retrying:['Retrying','Reintentando'],error:['Error','Error'],running:['In progress','En curso'],reading:['Reading PDF','Leyendo PDF'],analyzing:['Interpreting','Interpretando'],cancelled:['Cancelled','Cancelada'],failed:['Could not finish','Sin completar'],paused:['Paused','En pausa']};
const actionPaths={
 logo:'M12 22V9M12 15L4 10V7M12 17l8-5V9M9 5a3 3 0 1 0 6 0 3 3 0 1 0-6 0M1.6 5a2.4 2.4 0 1 0 4.8 0 2.4 2.4 0 1 0-4.8 0M17.6 6.5a2.4 2.4 0 1 0 4.8 0 2.4 2.4 0 1 0-4.8 0',
 travel:'M12 2L4 21l8-5 8 5-8-19z', upload:'M5 3h10l4 4v14H5zM14 3v6h5M9 13h6M9 17h5',
 analysis:'M9 3h6M10 3v7l-6 10q0 1 2 1h12q2 0 2-1l-6-10V3M8 14h8',
 crossroads:'M12 21V4m-3 3 3-3 3 3M12 16 4 9m0 5V9h5M12 16l8-7m0 5V9h-5',
 expedition:'M17 17l5 5M2 10a8 8 0 1 0 16 0 8 8 0 1 0-16 0',evaluation:'M4 3h16v18H4zM8 8l1 1 2-2m3 1h2M8 14l1 1 2-2m3 1h2',
 pause:'M8 5v14m8-14v14',play:'M6 4v16l13-8L6 4z',skip:'M5 5v14l10-7L5 5zM19 5v14',back:'M20 12H4m6-6-6 6 6 6',forward:'M4 12h16m-6-6 6 6-6 6',
 speed:'M3 6l7 6-7 6m10-12 7 6-7 6',check:'M4 12l5 5L20 6',gear:'M4 6h16M4 12h16M4 18h16M8 4v4m8 2v4m-5 2v4',file:'M12 16V3M7 8l5-5 5 5M4 15v5h16v-5',
 paste:'M8 5H5v16h14V5h-3M9 3h6v4H9zM9 12h6M9 16h4',sample:'M3 12c6-1 8-3 9-9 1 6 3 8 9 9-6 1-8 3-9 9-1-6-3-8-9-9zM19 2v5m-2-2h5',
 pin:'M12 22s-8-8-8-13a8 8 0 1 1 16 0c0 5-8 13-8 13zM9 9a3 3 0 1 0 6 0 3 3 0 1 0-6 0',close:'M5 5l14 14M5 19 19 5'
};
J.icon=function(id){
 const n=document.createElementNS('http://www.w3.org/2000/svg','svg'),p=document.createElementNS(n.namespaceURI,'path');
 for(const [k,x] of Object.entries({viewBox:'0 0 24 24','aria-hidden':'true',width:20,height:20,fill:'none',stroke:'currentColor','stroke-width':1.9,'stroke-linecap':'round','stroke-linejoin':'round'}))n.setAttribute(k,x);
 p.setAttribute('d',actionPaths[id==='results'?'logo':id]||actionPaths.forward);n.append(p);return n
};
J.controlsLabels=labels;
J.Controls=class{
 constructor(j,options){
  this.j=j;this.options=options;this.panes={};const root=this.root=el('div','jt-app');
  const mast=el('header','jt-header'),brand=el('div','jt-brand');
  const logo=J.icon('logo');brand.append(logo,el('span','','JobTree'),el('strong','','AI'),el('small','','Express'));
  this.demoFlag=el('span','jt-demotag');this.lang=el('div','jt-languages');this.lang.setAttribute('role','group');
  this.en=btn('EN','',()=>j.setLanguage('en'),'en');this.es=btn('ES','',()=>j.setLanguage('es'),'es');this.lang.append(this.en,this.es);
  mast.append(brand,this.demoFlag,this.lang);
  this.steps=el('ol','jt-steps');this.steps.setAttribute('aria-label','Journey');
  for(const scene of J.order){const li=el('li');li.append(J.icon(scene),el('span'));this.steps.append(li)}
  const body=el('div','jt-body'),stage=this.stage=el('section','jt-stage'),windowArea=el('div','jt-window');
  const frame=this.frame=el('div','jt-frame');this.canvas=el('canvas');this.canvas.setAttribute('aria-hidden','true');
  this.noArt=el('div','jt-fallback');this.noArt.hidden=true;this.treeLayer=el('div','jt-layer');this.pathLayer=el('div','jt-layer jt-pathlayer');this.pathLayer.setAttribute('aria-hidden','true');
  frame.append(this.canvas,this.noArt,this.pathLayer,this.treeLayer);windowArea.append(frame);
  const bar=el('div','jt-bar'),tools=el('div','jt-toolset');this.skip=btn('','jt-tool',()=>j.skip(),'skip');this.speed=btn('','jt-tool',()=>j.setSpeed(j.speed===1?2:1),'speed');
  this.pause=btn('','jt-tool',()=>j.paused||j.skipped?j.resume():j.pause(),'pause');this.reduced=btn('','jt-tool',()=>j.setReducedMotion(!j.reduced),'reduced');
  this.stageLabel=el('span','jt-stage-label');tools.append(this.pause,this.speed,this.skip,this.reduced);bar.append(this.stageLabel,tools);stage.append(windowArea,bar);
  const panel=this.panel=el('div','jt-panel');this.top=el('div','jt-topline');this.summary=el('div','jt-summary');this.problem=el('div','jt-problem');this.problem.setAttribute('role','status');
  this.heading=el('h1','jt-heading');this.heading.tabIndex=-1;this.announcement=el('div','jt-sr');this.announcement.setAttribute('aria-live','polite');
  this.content=el('div','jt-content');
  for(const key of J.order){this.panes[key]=el('section','jt-pane jt-pane-'+key);this.panes[key].hidden=true;this.content.append(this.panes[key])}
  this.travel=this.panes.travel;this.treePanel=el('div','jt-tree-ui');this.treeButtons=el('div','jt-tree-buttons');this.panes.results.append(this.treePanel,this.treeButtons);
  this.hostSlot=el('div','jt-host');this.hostSlot.hidden=true;
  panel.append(this.top,this.summary,this.heading,this.problem,this.content,this.hostSlot);
  body.append(stage,panel);root.append(mast,this.steps,body,this.announcement);j.container.append(root)
 }
 tr(en,es){return this.j.lang==='es'?es:en}
 title(key){return this.tr(...labels[key])}
 txt(x){return J.text(x,this.j.lang)}
 tool(b,id,txt,iconOnly=false){cap(b,txt);put(b,J.icon(id));if(!iconOnly)b.append(el('span','',txt))}
 transport(){
  const j=this.j;this.root.dataset.motion=j.staticMode?'static':j.reduced?'reduced':j.paused||j.skipped?'paused':'active';
  this.tool(this.pause,j.paused||j.skipped?'play':'pause',j.paused||j.skipped?this.tr('Resume animation','Reanudar animación'):this.tr('Pause animation','Pausar animación'),true);
  this.tool(this.speed,'speed',this.tr('Animation speed','Velocidad de animación')+' ×'+j.speed,true);this.speed.append(el('span','',j.speed+'×'));
  this.tool(this.skip,'skip',this.tr('Skip animation','Omitir animación'));
  this.tool(this.reduced,'gear',this.tr('Reduce motion','Reducir movimiento'),true);
  this.reduced.setAttribute('aria-pressed',String(!!j.reduced));this.pause.disabled=this.speed.disabled=this.skip.disabled=!!(j.staticMode||j.reduced||j.noCanvas);
  this.skip.disabled=this.skip.disabled||j.skipped;
 }
 enter(old){
  const j=this.j,s=j.scene,changed=s!==old;
  this.root.dataset.scene=s;
  for(const [k,p] of Object.entries(this.panes))p.hidden=k!==s;
  this.pathLayer.hidden=s!=='crossroads';this.treeLayer.hidden=s!=='results';
  if(changed){this.problemKey='';this.resultsKey='';this.metricsKey='';this.agentKey='';this.updateKey='';this.hostSlot.hidden=true;this.stageLabel.textContent=this.title(s)}
  this.translate();
  if(changed&&old&&!this.options.noFocus){
    let target=s==='travel'?this.travel.querySelector('h2'):this.heading;
    if(target)target.focus({preventScroll:true});
    const box=this.root.getBoundingClientRect();if(box.top< -100||box.top>window.innerHeight*.4)this.root.scrollIntoView({block:'start',behavior:'auto'})
  }
 }
 translate(){
  const j=this.j,s=j.scene;
  this.root.lang=j.lang;this.demoFlag.hidden=!j.isDemo;this.demoFlag.textContent=this.tr('Simulation','Simulación');
  this.lang.setAttribute('aria-label',this.tr('Language','Idioma'));
  this.en.setAttribute('aria-pressed',String(j.lang==='en'));this.es.setAttribute('aria-pressed',String(j.lang==='es'));
  cap(this.en,'English');cap(this.es,'Español');
  this.steps.setAttribute('aria-label',this.tr('Journey','Recorrido'));
  const i=J.order.indexOf(s);
  J.order.forEach((k,z)=>{let li=this.steps.children[z];li.lastChild.textContent=this.title(k);li.className=z===i?'current':z<i?'done':'';if(z===i)li.setAttribute('aria-current','step');else li.removeAttribute('aria-current')});
  this.stageLabel.textContent=this.title(s);this.stage.setAttribute('aria-label',this.title(s));
  this.top.hidden=s==='travel';this.heading.hidden=s==='travel';this.heading.textContent=headings[s]?this.tr(...headings[s]):'';
  this.announcement.textContent=this.title(s);this.transport();
  if(s!=='travel'){
   const back=btn('','jt-link jt-back',()=>j.back(),'back');back.append(J.icon('back'),this.tr('Back','Volver'));
   put(this.top,back,el('span','jt-counter',this.tr('Step ','Paso ')+(i+1)+' / 7'));
   this.top.hidden=s==='analysis'||s==='expedition';
  }
  this.buildSummary();this.metricsKey='';this.resultsKey='';this.updateKey='';this.problemKey='';
  if(s==='upload')this.upload();
  if(s==='crossroads')this.routes();
  if(['analysis','expedition','evaluation'].includes(s))this.dynamic();
  this.refresh();
  if(j.noCanvas)this.fallback()
 }
 buildSummary(){
  const j=this.j,f=j.filters;this.summary.hidden=j.scene!=='upload'||!f.destination;
  if(this.summary.hidden)return;
  const text=J.destinationLabel(f.destination,j.lang)+' · '+f.modalities.map(m=>J.modeLabel(m,j.lang)).join(' + ');
  put(this.summary,J.icon('pin'),el('span','',text),btn(this.tr('Change','Cambiar'),'jt-link',()=>j.editDestination(),'edit'))
 }
 problemState(){
  const j=this.j,code=j.issue,info=J.issues[code],key=code+'|'+j.lang;if(this.problemKey===key)return;this.problemKey=key;
  this.problem.hidden=!info;if(!info){put(this.problem);return}
  put(this.problem,el('span','',this.tr(...info)));
  if(['delayed','failed','offline','portal','wrong-file','unreadable','protected'].includes(code)){
   this.problem.append(btn(this.tr('Retry','Reintentar'),'jt-link',()=>j.action('retry-requested'),'retry'))
  }
  if(code==='insufficient'&&j.scene!=='upload')this.problem.append(btn(this.tr('Edit profile','Completar perfil'),'jt-link',()=>{j.setScene('upload');j.action('back-requested',{reason:'profile'})},'profile'))
 }
 upload(){
  const j=this.j,p=this.panes.upload;put(p);
  for(const [id,name,es,icon] of [['upload','Upload résumé','Cargar CV','file'],['paste','Paste experience','Pegar experiencia','paste'],['sample','Try a sample profile','Probar con un perfil de ejemplo','sample']]){
   const b=btn('',id==='upload'?'jt-primary jt-choice':'jt-secondary jt-choice',()=>j.action(id+'-requested'),id);
   b.append(J.icon(icon),el('span','',this.tr(name,es)),J.icon('forward'));
   for(const e of ['focus','mouseenter'])b.addEventListener(e,()=>j.setFocus(id));
   for(const e of ['blur','mouseleave'])b.addEventListener(e,()=>{if(j.focus===id&&document.activeElement!==b)j.setFocus(null)});
   p.append(b)
  }
  this.hostSlot.hidden=false;
  if(this.options.mountUpload)this.options.mountUpload(this.hostSlot,j.lang)
 }
 routes(){
  const j=this.j,p=this.panes.crossroads;put(p);put(this.pathLayer);
  const visible=j.routes.slice(j.page*6,j.page*6+6),anchors=J.scenes.crossroads.anchors(visible.length);
  if(!visible.length){p.append(el('p','jt-muted',this.tr('Add a role, relevant tasks or training to discover paths.','Sumá un puesto, tareas o formación para descubrir caminos.')),btn(this.tr('Complete profile','Completar perfil'),'jt-primary',()=>{j.setScene('upload');j.action('back-requested',{reason:'profile'})},'complete'));return}
  const choices=el('div','jt-route-list');p.append(choices);
  visible.forEach((r,i)=>{
   const a=anchors[i],n=i+1+j.page*6,title=this.txt(r.title)||r.id;
   const pick=()=>j.chooseRoute(r.id),b=btn('','jt-route',pick,'route'),mark=btn(String(n),'jt-marker',pick,'marker');
   b.dataset.route=r.id;mark.dataset.route=r.id;mark.tabIndex=-1;cap(mark,title);mark.style.left=a.x/10+'%';mark.style.top=a.y/7+'%';
   b.style.setProperty('--tone',a.color);mark.style.setProperty('--tone',a.color);
   const sym=el('span','jt-route-symbol',n);sym.dataset.shape=a.shape;
   b.append(sym,el('span','jt-route-title',title),J.icon('forward'));
   const focus=active=>{j.setFocus(active?r.id:null);b.classList.toggle('hot',active);mark.classList.toggle('hot',active)};
   for(const a of [b,mark]){a.addEventListener('mouseenter',()=>focus(true));a.addEventListener('mouseleave',()=>focus(false));a.addEventListener('focus',()=>focus(true));a.addEventListener('blur',()=>focus(false))}
   choices.append(b);this.pathLayer.append(mark)
  });
  if(j.tree.leaves.length&&j.search.status!=='running'){
   p.append(btn(this.tr('Return to existing results','Volver a los resultados disponibles'),'jt-link',()=>j.setScene('results'),'previous-results'))
  }
  if(j.routes.length>6){
   const pager=el('div','jt-pager');let left=btn('←','jt-secondary',()=>{j.turnPage(-1);p.querySelector('.jt-route').focus()},'prev'),right=btn('→','jt-secondary',()=>{j.turnPage(1);p.querySelector('.jt-route').focus()},'next');
   cap(left,this.tr('Previous paths','Caminos anteriores'));cap(right,this.tr('More paths','Más caminos'));left.disabled=!j.page;right.disabled=(j.page+1)*6>=j.routes.length;pager.append(left,el('span','',(j.page+1)+' / '+Math.ceil(j.routes.length/6)),right);p.append(pager)
  }
 }
 dynamic(){
  const j=this.j,s=j.scene,p=this.panes[s];
  this.metrics=el('div','jt-metrics');this.taskBar=el('div','jt-taskbar');this.actions=el('div','jt-actions');this.bots=el('div','jt-bots');
  this.activity=el('div','jt-activity');
  put(p,this.activity,this.taskBar,this.actions,this.metrics,this.bots);
  if(s!=='analysis'){
    this.openResults=btn(this.tr('Explore results','Explorar resultados'),'jt-primary',()=>j.setScene('results'),'results');
    this.openEval=btn(this.tr('Review evidence','Ver evidencia'),'jt-secondary',()=>j.setScene('evaluation'),'evaluate');
    this.expand=btn(this.tr('Broaden search','Ampliar búsqueda'),'jt-secondary',()=>j.action('expand-requested'),'expand');
    this.actions.append(this.openResults,this.openEval,this.expand)
  }
  this.cancel=btn(this.tr('Cancel and go back','Cancelar y volver'),'jt-link',()=>j.cancel(),'cancel');
  this.actions.append(this.cancel)
 }
 refresh(){
  const j=this.j,s=j.scene;this.problemState();
  if(s==='results'){j.treeUI.update(j.view());this.resultsActions();return}
  if(!['analysis','expedition','evaluation'].includes(s))return;
  if(s==='evaluation'){
   const e=j.evaluation,key=JSON.stringify(e);
   if(key!==this.updateKey){this.updateKey=key;put(this.metrics);this.activity.textContent=this.txt(e.title);
    for(const row of J.array(e.items)){
     const t=tones[row.status]||tones.unknown,line=el('div','jt-evidence'),icon=el('b','',t[0]);line.style.setProperty('--tone',t[3]);
     const copy=el('div');copy.append(el('strong','',this.txt(row.title)),el('small','',this.tr(t[1],t[2])));if(row.evidence)copy.append(el('p','jt-muted',this.txt(row.evidence)));
     line.append(icon,copy);this.metrics.append(line)
    }
    if(!J.array(e.items).length)this.metrics.append(el('p','jt-muted',this.tr('Waiting for evidence from the host.','Esperando evidencia de la aplicación.')));
    for(const [key,en,es] of [['mandatory','Required','Obligatorio'],['desirable','Preferred','Deseable'],['equivalences','Equivalences','Equivalencias'],['evidence','Source','Fuente']]){
     if(e[key]!=null){const d=el('details','jt-details');d.append(el('summary','',this.tr(en,es)),el('p','jt-muted',[].concat(e[key]).map(o=>this.txt(o)).join(' · ')));this.metrics.append(d)}
    }
   }
  }else{
   const a=s==='analysis',data=a?j.analysis:j.search;
   const fields=a?[['pagesWithText','Pages with text','Páginas con texto'],['experiences','Work periods','Períodos laborales'],['skills','Skills','Competencias'],['education','Education records','Formación'],['retries','Retries','Reintentos'],['elapsed','Elapsed','Tiempo']]:[['completed','Queries processed','Consultas procesadas'],['sources','Sources','Fuentes'],['companies','Companies','Empresas'],['errors','Failed sources','Fuentes con error'],['matches','Unique jobs','Empleos únicos'],['pending','Pending','Pendientes'],['activeAgents','Active agents','Agentes activos']];
   const key=JSON.stringify([data,j.lang,j.agents,j.route]);if(key!==this.metricsKey){
    this.metricsKey=key;put(this.activity);put(this.metrics);put(this.taskBar);put(this.bots);
    if(!a&&j.route)this.activity.append(el('strong','jt-selected-route',this.txt(j.route.title)));
    const caption=[];
    if(a&&data.local===true)caption.push(this.tr('Local processing','Procesamiento local'));
    if(a&&data.ai==='ASI1 Mini')caption.push('ASI1 Mini');
    else if(a&&data.ai===true)caption.push(this.tr('AI assisted','Con IA'));
    if(states[data.status])caption.push(this.tr(...states[data.status]));
    if(data.message)caption.push(this.txt(data.message));
    const progress=a?data.pagesProcessed:data.completed,total=a?data.pagesTotal:data.total;
    if(typeof progress==='number')caption.push((a?this.tr('Pages','Páginas'):this.tr('Queries','Consultas'))+' '+progress+(Number.isFinite(total)?' / '+total:''));
    if(caption.length)this.activity.append(el('p','jt-muted',caption.join(' · ')));
    if(Number.isFinite(total)&&total>0&&Number.isFinite(progress)){
     const meter=el('progress');meter.max=total;meter.value=progress;cap(meter,this.tr('Processed','Procesado'));this.taskBar.append(meter)
    }else if(data.status&&!['completed','cancelled','failed'].includes(data.status))this.taskBar.append(el('span','jt-indeterminate'));
    for(const [k,en,es] of fields){if(!Number.isFinite(data[k]))continue;let row=el('div','jt-stat');row.append(el('span','',this.tr(en,es)),el('strong','',String(data[k])+(k==='elapsed'?' s':'')));this.metrics.append(row)}
    if(!a)for(const [id,st] of Object.entries(j.agents)){const b=el('span','jt-agent');b.append(el('i'),document.createTextNode(this.tr(...roles[id])+' · '+this.tr(...states[st])));b.dataset.state=st;this.bots.append(b)}
   }
  }
  if(s!=='analysis'){
    this.openResults.hidden=!(j.tree.leaves.length||['completed','failed'].includes(j.search.status));
    this.openEval.hidden=s==='evaluation'||!J.array(j.evaluation.items).length;
    this.expand.hidden=j.search.status==='running';
    this.cancel.hidden=j.search.status==='completed'||j.search.status==='cancelled';
    if(this.cancel.hidden&&this.openResults.hidden)this.openResults.hidden=false
  }
 }
 resultsActions(){
  const j=this.j,list=this.treeButtons,active=j.search.status==='running',canHire=!!j.tree.leaves.length&&!j.tree.hired;
  const k=JSON.stringify([j.lang,active,canHire,!!j.evaluation.items.length]);if(this.resultsKey===k)return;this.resultsKey=k;put(list);
  if(j.evaluation.items.length)list.append(btn(this.tr('View evidence','Ver evidencia'),'jt-secondary',()=>j.setScene('evaluation'),'evaluate'));
  if(active){list.append(btn(this.tr('View live search','Ver búsqueda activa'),'jt-secondary',()=>j.setScene('expedition'),'live'));list.append(btn(this.tr('Cancel search','Cancelar búsqueda'),'jt-link',()=>j.cancel(),'cancel'))}
  else list.append(btn(this.tr('Broaden search','Ampliar búsqueda'),'jt-secondary',()=>j.action('expand-requested'),'expand'));
  list.append(btn(this.tr('Change path','Cambiar profesión'),'jt-link',()=>{if(active){j.retire();j.search={...j.search,status:'cancelled'};j.agents={};j.emit('cancel-requested',{task:'search',runId:j.search.runId,reason:'change-path'})}j.setScene('crossroads');j.signal('profession');if(!active)j.emit('back-requested',{reason:'profession',to:'crossroads'})},'paths'));
  if(canHire&&j.isDemo){
    const d=el('details','jt-details jt-hire');d.append(el('summary','',this.tr('I found a job','Conseguí empleo')),el('p','jt-muted',this.tr('Confirm to plant a second tree for your new chapter.','Confirmá para plantar un segundo árbol en esta nueva etapa.')),btn(this.tr('Yes, I got the job','Sí, conseguí el empleo'),'jt-primary',()=>j.confirmEmployment(true),'hired'));list.append(d)
  }
 }
 fallback(){this.noArt.hidden=false;this.canvas.hidden=true;this.noArt.textContent=this.tr('Visuals unavailable. All choices are available in the panel.','La animación no está disponible. Podés seguir desde el panel.');this.root.classList.add('jt-no-art');this.transport()}
 destroy(){this.root.remove()}
};
})(window.JT);
