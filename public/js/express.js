'use strict';
let xpLanguage='';
let xpUseAI=true,xpRich=false,expressRun,expressRegion,expressMode;
function xpFilters(){
 const t=pick;
 const countries={'':t('Todos los países','All countries'),Argentina:'Argentina',US:t('Estados Unidos','United States'),...countryOptions()};
 expressRegion??=Object.hasOwn(countries,state.region)?state.region:'';
 expressMode??=state.workMode||'';
 return `<div class="xpFilters"><button type="button" id="xpEdit" class="xpSwitch">${xpPlace()} · ${xpModes()} · ${t('Cambiar','Change')}</button>
 <label>${t('Idioma del CV','Résumé language')}<select id="xpLanguage">${options({'':t('Detectar','Detect'),es:'Español',en:'English',pt:'Português',de:'Deutsch',fr:'Français',other:t('Otro','Other')},xpLanguage)}</select></label></div>`;
}
let sampleStep=0,sampleTopics=new Set(['query']);
function xpHeading(){
 const t=pick;
 return `<h1>JobTree <em>Express</em></h1>
 <p>${t('Descubrí puestos y qué estudiar a partir de tu experiencia.','Find jobs and skills to learn from your experience.')}</p>`;
}
function bindHeroTeaser(teaser){
 if(!window.JT?.Cast)return;
 const pilot=teaser.querySelector('.xpTeaserPilot').getContext('2d');
 const dog=teaser.querySelector('.xpTeaserDog').getContext('2d');
 if(!pilot||!dog)return;
 const cast=new JT.Cast();
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const scenes=['sneak','chase','faceoff'];
 let frame,timer,visible=false,hovered=false,scene=0;
 function draw(t){
  const variant=scenes[scene];
  const teasing=t>=2.1&&t<3.85;
  const scuffle=t>=5&&t<6.85;
  const glance=teasing?0:scuffle?.25:t<1.6?.52:-.55;
  teaser.classList.toggle('xpTeaserScuffle',scuffle);
  pilot.clearRect(0,0,336,336);
  dog.clearRect(0,0,208,208);
  cast.draw(pilot,{t,lang:language},{
   x:126,y:310,scale:1,face:'front',country:'AR',gaze:glance,tongue:teasing,
   gesture:scuffle?(variant==='chase'?'17':'05'):variant==='faceoff'&&teasing?'14':undefined,
   u:scuffle?.28+(t%0.45):teasing?.55:undefined
  });
  cast.draw(dog,{t,lang:language},{
   x:104,y:186,scale:1.55,face:'front',mode:'dog',gaze:-glance,dogAction:scuffle?'run':teasing?'tease':'brace'
  });
 }
 function drawHover(t){
  const lap=t/1.4%1;
  const facing=['right','back','left','front'][Math.floor(lap*4)];
  pilot.clearRect(0,0,336,336);
  dog.clearRect(0,0,208,208);
  cast.draw(pilot,{t,lang:language},{
   x:168,y:350,scale:1.12,face:'front',country:'AR',nervous:true,
   gaze:Math.sin(t*7)*.34,gesture:'09',u:.45+Math.sin(t*8)*.12
  });
  cast.draw(dog,{t,lang:language},{
   x:104,y:186,scale:1.55,face:facing,mode:'dog',dogAction:'run'
  });
 }
 function playHover(){
  cancelAnimationFrame(frame);
  clearTimeout(timer);
  teaser.classList.remove('xpTeaserPlaying','xpTeaserScuffle');
  teaser.classList.add('xpTeaserHovered');
  drawHover(0);
  if(reduce.matches)return;
  const start=performance.now();
  function tickHover(now){
   if(!hovered||!visible||!teaser.isConnected)return;
   drawHover((now-start)/1000);
   frame=requestAnimationFrame(tickHover);
  }
  frame=requestAnimationFrame(tickHover);
 }
 function play(){
  if(hovered||!visible||!teaser.isConnected)return;
  cancelAnimationFrame(frame);
  teaser.classList.remove('xpTeaserPlaying');
  draw(1.6);
  if(reduce.matches)return;
  teaser.dataset.scene=scenes[scene];
  void teaser.offsetWidth;
  teaser.classList.add('xpTeaserPlaying');
  const start=performance.now();
  function tick(now){
   if(!visible||!teaser.isConnected)return;
   const t=(now-start)/1000;
   if(t>=8){
    teaser.classList.remove('xpTeaserPlaying','xpTeaserScuffle');
    timer=setTimeout(()=>{
     scene=(scene+1)%scenes.length;
     play();
    },4000);
    return;
   }
   draw(t);
   frame=requestAnimationFrame(tick);
  }
  frame=requestAnimationFrame(tick);
 }
 const observer=new IntersectionObserver(([entry])=>{
  if(!teaser.isConnected){observer.disconnect();return}
  visible=entry.isIntersecting;
  cancelAnimationFrame(frame);
  clearTimeout(timer);
  teaser.classList.remove('xpTeaserPlaying','xpTeaserScuffle');
  if(visible){
   if(hovered)playHover();
   else play();
  }else teaser.classList.remove('xpTeaserHovered');
 },{threshold:.2});
 observer.observe(teaser);
 const button=teaser;
 button.addEventListener('pointerenter',event=>{
  if(event.pointerType!=='mouse')return;
  hovered=true;
  if(visible)playHover();
 });
 button.addEventListener('pointerleave',()=>{
  if(!hovered)return;
  hovered=false;
  teaser.classList.remove('xpTeaserHovered');
  play();
 });
}

function paintExpress(){
 disposeAdventure();
 const fast=state.page==='express',t=pick;
 document.body.dataset.screen='start';
 $('header').innerHTML=welcomeHeader();
 document.title=(fast?'Express':'JobTree')+' · JobTree AI';
 drawTray();
 $('main').innerHTML=fast?`<section class="xpForm"><div id="xpSetup">
 <button class="xpSwitch" data-do="start">← ${t('Volver','Back')}</button>
 ${xpHeading()}
 ${xpFilters()}
 <form id="xpForm">
 <label class="xpUpload"><b><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V3m-5 5 5-5 5 5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4"/></svg>${t('Seleccionar CV','Choose résumé')}</b> <small>PDF · 8 MB · ${t('20 páginas','20 pages')}</small><input type="file" accept=".pdf,application/pdf"></label>
 <button type="button" id="xpChange" class="xpSwitch" hidden>${t('Usar texto en su lugar','Use text instead')}</button></form>
 <details id="xpPaste" ><summary>${t('Pegar texto del perfil','Paste profile text')}</summary>
 <form><label for="xpBio">${t('Copiá el titular y las tareas de tu último puesto. Omití datos personales.','Paste your headline and recent responsibilities. Leave out personal details.')}</label>
 <textarea id="xpBio" required maxlength="12000" rows="4" placeholder="${t('Ej. Analista de datos. Preparé informes de ventas con Excel.','Example: Data analyst. Built sales reports in Excel.')}"></textarea>
 <button class="primary">${t('Buscar con este texto','Search with this text')} →</button></form></details>
 <small>${t('El PDF se lee localmente. Los portales reciben el puesto y los filtros.','PDFs are read locally. Job boards receive the role and filters.')}</small>
 <div class="xpAgent"><input type="checkbox" id="xpAI" checked> <label for="xpAI">ASI1 Mini · ${t('Analizar etiquetas y revisar hasta 40 avisos públicos al iniciar cada camino. Ampliar la búsqueda usa crédito adicional según la intensidad. Un reintento automático por etapa ante fallos temporales.','Analyze professional labels and review up to 40 public listings at the start of each path. Expanding uses additional AI credit based on intensity. One automatic retry per stage on temporary failure.')}</label></div>
 <div class="xpAgent" id="xpContextBox"><input type="checkbox" id="xpContext"><label for="xpContext">${t('Incluir actividades, vigencia y rangos de duración por puesto, sin nombres ni fechas exactas.','Include activities, current status and duration ranges by role, without names or exact dates.')}</label></div>
 </div><div id="xpOutput"></div></section>`:
 `<section class="xpStart">
 
 <section class="xpHero xpHeroV5">
 ${homeCards()}
 <figure class="xpTour">
 <div class="xpTourFrame">
 <button class="xpPlayTour" type="button" aria-label="${t('Reproducir recorrido','Play walkthrough')}"><span aria-hidden="true">▶</span></button>
 <video muted loop controls playsinline preload="none" aria-label="${t('Recorrido por JobTree AI','JobTree AI walkthrough')}"></video></div>
 <figcaption>${t('Conocé JobTree AI','See JobTree AI in action')} <small>1:06</small></figcaption>
 </figure>
 </section>
 ${asiInvite(true)}
 </section>
 <figure class="xpReel">
 <figcaption>${t('¿Cuál es tu próximo paso?','What’s your next step?')}</figcaption>
 <video muted controls playsinline preload="none" poster="tutoriales/jobtree-${t('es','en')}.jpg"
 src="tutoriales/jobtree-${t('es','en')}.mp4" aria-label="${t('JobTree AI en español','JobTree AI in English')}"></video>
 </figure>`;
 if(!fast){
  const tourSection=document.querySelector('.xpTour');
  const frame=tourSection.querySelector('.xpTourFrame');
  const tour=frame.querySelector('video');
  const hero=tourSection.closest('.xpHero');
  const foreground=hero.querySelector('.xpHeroContent');
  bindHeroTeaser(hero.querySelector('.xpHeroTeaser'));
  const reel=document.querySelector('.xpReel video');
  reel.onplay=()=>tour.pause();
  tour.onplay=()=>reel.pause();
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const observer=new IntersectionObserver(entries=>{
   if(!tour.isConnected){observer.disconnect();return}
   for(const {target,intersectionRatio} of entries){
    if(intersectionRatio<.25)target.pause();
    else if(intersectionRatio>=.55&&target.muted&&!target.ended&&!reducedMotion.matches)
     target.play().catch(()=>{});
   }
  },{threshold:[0,.25,.55]});
  const portrait=matchMedia('(max-width: 680px), (pointer: coarse) and (max-height: 520px)').matches;
  const file='tutoriales/demo66-'+(portrait?'Vertical':'Horizontal')+'-'+t('ES','EN');
  tour.classList.toggle('xpPortrait',portrait);
  tour.poster=file+'.jpg';
  tour.src=file+'.mp4';
  const cover=tour.parentElement.querySelector('.xpPlayTour');
  const reveal=()=>{cover.hidden=true;tour.controls=true};
  tour.controls=false;
  cover.onclick=()=>{
   reveal();
   tour.play().catch(()=>{cover.hidden=false});
  };
  tour.onplaying=reveal;
  let revealedState;
  const revealObserver=new IntersectionObserver(([entry])=>{
   if(!hero.isConnected){revealObserver.disconnect();return}
   const revealed=entry.boundingClientRect.bottom<=0;
   if(revealed===revealedState)return;
   revealedState=revealed;
   hero.classList.toggle('xpHeroRevealed',revealed);
   tour.loop=!revealed;
   if(revealed){
    tour.pause();
    tour.currentTime=0;
    reveal();
   }else{
    tour.muted=true;
    if(entry.isIntersecting&&!reducedMotion.matches)tour.play().catch(()=>{});
   }
  });
  revealObserver.observe(foreground);
  observer.observe(reel);
  frame.onclick=e=>{
   if(e.target!==tour && !cover.contains(e.target) && tour.paused)cover.click();
  };
 }
 if(!fast)document.querySelector('.journeyLink').onclick=function(e){
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  e.preventDefault();
  if(this.classList.contains('unwrapping'))return;
  this.classList.add('unwrapping');
  const link=this;
  setTimeout(()=>{link.classList.remove('unwrapping');if(link.isConnected)location.assign(link.href)},540);
 };
 if(!fast)document.querySelector('.xpSample').onclick=()=>{
  sampleStep=0;sampleTopics=new Set(['query']);
  go('sample');
 };
 if(!fast)xpReady=false;
 if(fast){
  const f=$('xpForm');
  $('xpAI').checked=xpUseAI;$('xpAI').onchange=e=>{xpUseAI=e.target.checked;syncInputs()};
  $('xpContext').checked=xpRich;$('xpContext').onchange=e=>xpRich=e.target.checked;
  $('xpEdit').onclick=()=>adventure.editDestination();
  $('xpLanguage').onchange=e=>{xpLanguage=e.target.value};

  const paste=$('xpPaste'),bio=$('xpBio');
  function syncInputs(){
   f.hidden=paste.open;$('xpContextBox').hidden=paste.open||!xpUseAI;
   document.querySelector('.xpAgent').hidden=paste.open;
   $('xpChange').hidden=!expressRun?.pdf||!!expressRun.error;
   paste.hidden=!!expressRun?.pdf&&!expressRun.error;
   paste.querySelector('summary').textContent=paste.open?t('Volver a seleccionar CV','Switch to résumé upload'):t('Pegar texto del perfil','Paste profile text');
  }
  function clearProfile(){
   expressRun?.controller.abort();expressRun=null;$('xpOutput').replaceChildren();
  }
  paste.ontoggle=()=>{
   if(!paste.open&&expressRun&&!expressRun.pdf)clearProfile();
   syncInputs();
  };
  paste.querySelector('form').onsubmit=e=>{
   e.preventDefault();
   if(bio.value.trim())runExpress(bio.value.trim(),true);
  };
  bio.oninput=()=>{if(expressRun&&!expressRun.pdf)clearProfile()};
  f.onchange=e=>{
   const file=e.target.files?.[0];if(!file)return;
   e.target.value='';bio.value='';paste.open=false;
   runExpress(file);syncInputs();
  };
  $('xpChange').onclick=()=>{clearProfile();paste.hidden=false;paste.open=true;syncInputs();bio.focus()};
  if(expressRun&&!expressRun.pdf)paste.open=true;
  syncInputs();
  mountAdventure();
  if(expressRun)drawExpress(expressRun);
  return;
 }
 for(const button of document.querySelectorAll('.xpV5Card[data-path]')){
  const image=button.querySelector('.xpV5Stage img');
  image.addEventListener('error',()=>image.parentElement.querySelector('source')?.remove(),{once:true});
  button.onclick=()=>go(button.dataset.path==='E'?'express':'modes');
 }
}
// Prefer explicit titles in the headline or a dated position over incidental skills.
function resumeRoutes(text){
 const lines=text.replace(/\u00a0/g,' ').split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
 const date=/\b(?:19|20)\d{2}\s*[-–—]/;
 const heading=lines.findIndex(s=>/^(?:experience|experiencia|extracto|summary|education|educación|berufserfahrung)$/i.test(s));
 const titles=lines.filter((s,i)=>(i<(heading<0?12:heading)&&s.length<180)||date.test(lines[i+1]||''));
 const roles=[
  ['Business Intelligence Manager','Gerente de Inteligencia de Negocios',['dashboard','sql','strategy'],/\b(?:(?:business intelligence|BI) manager|(?:gerente|jef[ea]|responsable) de (?:business intelligence|BI|inteligencia de negocios))\b/i],
  ['Digital Transformation Consultant','Consultor de transformación digital',['strategy','advisory','project','erp'],/\b(?:digital transformation consultant|consultor[a]? (?:de |en )?transformaci[oó]n digital|consultor[a]? de transformação digital)\b/i],
  ['Art Director','Dirección de arte',['visual','ux'],/\b(?:director[a]? de arte|art director)\b/i],
  ['AI Instructor','Formación en IA',['teaching','llm'],/\b(?:(?:formador[a]?|profesor[a]?|docente) (?:en |de )(?:el m[aá]ster (?:en )?)?(?:ia|inteligencia artificial)(?: generativa)?|(?:generative )?ai (?:instructor|trainer|lecturer))\b/i],
  ['Product Designer','Diseño de producto',['ux','visual'],/\b(?:product designer|diseñador[a]? de producto)\b/i],
  ['Graphic Designer','Diseño gráfico',['visual'],/\b(?:graphic designer|diseñador[a]? gr[aá]fic[oa])\b/i],
  ['Creative Director','Dirección creativa',['visual','teams'],/\b(?:creative director|director[a]? creativ[oa])\b/i]
 ];
 const results=new Map();
 for(const line of titles){
  if(/(?:busco|aspiring|looking for|quiero ser|sin experiencia)/i.test(line))continue;
  for(const [en,es,signals,pattern] of roles){
   const match=line.match(pattern);
   if(match&&!results.has(en))results.set(en,[en,es,'',signals,match[0]]);
  }
 }
 return [...results.values()];
}
function expressProfile(text){
 const p=interpretCareer(text),keys=[...new Set([...p.keys,...p.claims.keys()])];
 const options=careerOptions(keys);
 const lines=normalizar(text).split('\n');
 const direct=careerRoles.find(r=>r.slice(0,3).some(name=>lines.some(s=>s.trim().startsWith(normalizar(name)))));
 const routes=resumeRoutes(text);
 if(routes.length&&direct&&!routes.some(r=>r[0]===direct[0]))routes.push([...direct,direct[0]]);
 if(routes.length)return {role:routes[0],routes,keys,mentioned:signalKeys(text.replace(/(?:digital advertising|advertising|ad) inventory|inventario publicitario/gi,'')).filter(k=>!keys.includes(k))};
 const role=direct||careerRoles[options[0]?.index];
 if(!role)return null;
 return {role,keys,mentioned:signalKeys(text.replace(/(?:digital advertising|advertising|ad) inventory|inventario publicitario/gi,'')).filter(k=>!keys.includes(k))};
}
// Independent local evaluators. The supervisor can veto a result even when its title matches.
const expressAgents={
 occupation(p,r){
  const title=normalizar(r.title),target=normalizar(p.role[0]);
  if(title.includes(target))return 10;
  const words=target.split(' ').filter(w=>!['a','of','manager','specialist','chief','director','analyst','engineer','head'].includes(w));
  return words.filter(w=>title.split(' ').includes(w)).length*3;
 },
 skills(p,r){
  const signals=expressSkills(r.title+' '+(r.core??r.excerpt??''));
  const same=signals.filter(k=>p.keys.includes(k));
  const transfers=signals.filter(k=>!p.keys.includes(k)).flatMap(to=>{
   const from=adjacentSkills[to]?.find(key=>p.keys.includes(key));
   return from?[{from,to}]:[];
  });
  const related=same.filter(k=>p.role[3].includes(k));
  return {signals,same,related,transfers,score:related.length*2+same.length+Math.min(2,transfers.length)*0.5};
 },
 opportunity(r){
  const {kind,checks}=validateOpportunity(r);
  return {kind,allow:!['capital','venture','independent'].includes(kind),requirement:checks.find(c=>c.type==='hard')?.line};
 }
};
const founderPath=role=>/\b(?:co[- ]?founder|cofundador[ae]?s?)\b/i.test(role);
function expressMatch(profile,rows){
 const seen=new Set();
 return rows.flatMap(r=>{
  if(!/^https:\/\//i.test(r.url)||seen.has(r.url))return [];
  seen.add(r.url);
  if(!r||typeof r.title!=='string'||!r.title.trim()||typeof r.company!=='string'||!r.company.trim())return [];
  const executive=/^(executive director|chief executive officer|ceo|director[a]? (ejecutiv[oa]|general))$/.test(normalizar(profile.role[0]));
  const jobTitle=normalizar(r.title);
  if(executive&&/\b(assistant|asistente|secretari[oa]|chief of staff|office of the ceo|ceo office|ceo support|support to the ceo)\b/.test(jobTitle))return [];
  if(executive&&!/\b(director[a]?|ceo|chief executive officer|general manager|gerente general|country manager|operations manager|head of operations)\b/.test(jobTitle))return [];
  if(executive&&!/\b(executive director|chief executive officer|ceo|director[a]? (ejecutiv[oa]|general))\b/.test(jobTitle)&&!r.branch)r={...r,branch:'parallel'};
  const graphic=/^graphic designers?$/i.test(profile.role[0]);
  const translated=graphic&&/diseñador[a]? gráfic[oa]/i.test(r.title);
  const instructor=/^creative trainer$/i.test(profile.role[0]);
  const technical=/\b(ml|machine learning|deep learning|python|data science|aprendizaje automatico)\b/.test(normalizar(r.title));
  const creative=/\b(creativ\w*|generative|generativ[ao]|genai|design|diseno|video|arte|art)\b/.test(normalizar(r.title));
  const review=instructor&&(technical||!creative);
  const adjacent=!!r.branch||review||graphic&&!translated&&!/graphic designer/i.test(r.title)&&/\b(?:visual|production|brand|motion) designer|diseñador[a]? visual/i.test(r.title);
  const fit=translated?10:r.variant?8:expressAgents.occupation(profile,r);
  const skills=expressAgents.skills(profile,r);
  const check=expressAgents.opportunity(r);
  const founder=founderPath(profile.role[0])&&founderPath(r.title);
  if(r.aiProof&&!founder&&check.allow&&(fit<6||adjacent||founderPath(profile.role[0]))){
   if(founderPath(profile.role[0])&&!/venture builder|entrepreneur.in.residence|founder.in.residence|emprendedor en residencia/i.test(r.title))return [];
   return [{...r,...skills,...check,matchTerms:[],adjacent:true,points:skills.score+fit}];
  }
  if(founderPath(profile.role[0])&&r.variant&&!founder&&check.kind!=='capital'&&/venture builder|entrepreneur.in.residence|founder.in.residence|emprendedor en residencia/i.test(r.title)){
   return [{...r,...skills,...check,matchTerms:[],adjacent:true,points:skills.score+fit}];
  }
  if(founderPath(profile.role[0])&&(!founder||/\b(?:assistant|asistente|support|chief of staff)\b/i.test(r.title)))return [];
  if(founder)return [{...r,...skills,...check,kind:check.kind==='capital'?'capital':'venture',founder:true,matchTerms:[],points:skills.score+fit}];
  if(!check.allow||(!adjacent&&!fit&&!skills.related.length))return [];
  if(profile.routes&&!adjacent&&fit<6)return [];
  const evidence=[
   [/sistemas de agentes|ai agents|agentic systems/i,/\b(agentic|ai agents?|agents? systems?|multi[- ]agent|langgraph|crewai)\b/i],
   [/asesor[ií]a|consult/i,/\b(consulting|consultant|advisory|consultor)\b/i],
   [/experiencias interactivas|interactive experiences/i,/\b(interactive|interaction design|interactiv[ao]s?)\b/i],
   [/automatizaci[oó]n|automation/i,/\b(automation|automatizaci[oó]n)\b/i],
   [/profesor|training|instructor/i,/\b(training|teaching|instructor|educator)\b/i]
  ].flatMap(([origin,pattern])=>{
   const hit=pattern.exec(r.title+' '+(r.excerpt||''));
   return hit&&origin.test(profile.fragment||'')?[hit[0]]:[];
  });
  return [{...r,...skills,...check,matchTerms:evidence,review,technical,adjacent,points:fit+8*evidence.length+skills.score+Number(check.kind==='job')}];
 }).sort((a,b)=>b.points-a.points);
}
function variedResults(rows){
 const pending=rows.slice(),ordered=[],companies=new Set(),sources=new Set();
 while(pending.length){
  const eligible=pending.filter(r=>r.points>=pending[0].points-1);
  const next=eligible.find(r=>!companies.has(normalizar(r.company||''))&&!sources.has(r.source))||
   eligible.find(r=>!companies.has(normalizar(r.company||'')))||pending[0];
  ordered.push(next);companies.add(normalizar(next.company));sources.add(next.source);
  pending.splice(pending.indexOf(next),1);
 }
 return ordered;
}

function expressLoading(run,out){
 const t=pick,ai=run.thinking;
 const pages=run.coverage?.filter(x=>x.length).length||0;
 const nodes=[[140,24],[68,52],[212,52],[38,100],[242,100],[104,78],[176,78]];
 out.innerHTML=`<section class="xpLoading">
 <svg viewBox="0 0 280 190" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round">
 <path d="M140 172V24 M140 142Q68 126 68 52 M140 142Q212 126 212 52 M140 164Q66 162 38 100 M140 164Q214 162 242 100 M140 110Q104 106 104 78 M140 110Q176 106 176 78"/>
 <ellipse cx="140" cy="172" rx="55" ry="8" opacity=".35"/></g>
 ${nodes.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="6" style="--i:${i}"/>`).join('')}</svg>
 <div role="status"><h2>${ai?t('Buscando caminos para tu perfil','Finding paths for your profile'):t('Leyendo tu perfil','Reading your profile')}</h2>
 <p>${ai?t('ASI1 Mini está comparando tus señales profesionales.','ASI1 Mini is comparing your professional signals.'):t('Procesando el documento en local…','Processing your document locally…')}</p></div>
 ${ai?`<div class="xpFacts">${[[pages+'/'+run.coverage.length,t('páginas con texto','pages with text')],[run.history?.positions?.length||0,t('períodos','periods')],[run.aiLabels.length,t('etiquetas','labels')]].map(([n,l])=>`<span><b>${n}</b>${l}</span>`).join('')}</div>`:''}
 ${run.retry?'<small>'+t('Reintentando análisis','Retrying analysis')+' · '+html(run.retry)+'</small>':''}
 <small><time>0 s</time> · ${t('Tiempo transcurrido','Elapsed time')}</small>
 <button class="xpSwitch">${t('Cancelar y volver','Cancel and go back')}</button></section>`;
 const clock=out.querySelector('time');
 const timer=setInterval(()=>{
  if(!clock.isConnected||run.controller.signal.aborted)return clearInterval(timer);
  clock.textContent=Math.floor((Date.now()-run.started)/1000)+' s';
 },1000);
 out.querySelector('button').onclick=()=>{
  run.controller.abort();expressRun=null;out.replaceChildren();$('xpSetup').hidden=false;
  $('xpChange').hidden=true;$('xpPaste').hidden=false;
 };
}

function confirmExpressRole(run,out){
 const t=pick;
 const titles=[...new Set((run.history?.positions||[]).map(x=>x.title?.trim()).filter(x=>x&&x.length<=120&&!/[@]|https?:|\d{6}/i.test(x)))];
 const reason=run.aiFailed?t('ASI1 Mini no pudo confirmar un cargo.','ASI1 Mini could not confirm a role.'):run.aiLabels?t('Sin sugerencias de IA para este perfil.','No AI suggestions for this profile.'):run.useAI?t('No hubo suficientes etiquetas para consultar a ASI1 Mini.','Too few labels to consult ASI1 Mini.'):t('Análisis local.','Local analysis.');
 out.insertAdjacentHTML('beforeend',`<h3 tabindex="-1">${t('¿Qué puesto querés buscar?','Which job are you looking for?')}</h3>
 <p>${t('Tu CV está cargado.','Your résumé is loaded.')} ${reason}</p>
 ${titles.length?`<p>${t('Elegí un título del CV para editarlo o escribí otro.','Select a title from your résumé to edit it or enter another.')}</p><div class="xpRoutes">${titles.map((x,i)=>`<button type="button" data-title-index="${i}">${html(x)}</button>`).join('')}</div>`:''}
 <form id="xpRoleForm"><label for="xpRole">${t('Puesto a buscar','Target job title')}</label><div><input id="xpRole" required maxlength="60" autocomplete="off" value="${html(run.profile.role?.[1]||'')}"><button class="primary">${t('Buscar ofertas','Search jobs')} →</button></div>
 <small>${t('Revisá el título antes de enviarlo a los portales. Omití nombres y datos de contacto.','Check the title before sending it to job boards. Leave out names and contact information.')}</small></form>
 <details><summary>${t('Revisar CV','Review résumé')}</summary>${coveragePanel(run)}</details>`);
 const field=$('xpRole');
 field.oninput=()=>field.setCustomValidity('');
 out.querySelectorAll('[data-title-index]').forEach(b=>b.onclick=()=>{
  field.value=titles[b.dataset.titleIndex];field.oninput();field.focus();field.select();
 });
 $('xpRoleForm').onsubmit=e=>{
  e.preventDefault();
  const title=field.value.trim().replace(/\s+/g,' ');
  const query=title.normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  if(!/^[a-zA-Z][a-zA-Z -]{2,59}$/.test(query)){
   field.setCustomValidity(t('Usá entre 3 y 60 caracteres, solo letras, espacios y guiones.','Use 3–60 characters, letters, spaces and hyphens only.'));
   field.reportValidity();return;
  }
  searchRoute(run,[query,title,'',[],title]);
 };
}

// Re-query after layout because a second partial batch can replace the first card.
const xpRevealedRuns=new WeakSet();
function revealFirstListing(run){
 if(xpRevealedRuns.has(run))return;
 requestAnimationFrame(()=>{
  if(run!==expressRun||run.controller.signal.aborted||xpRevealedRuns.has(run))return;
  const first=Array.from(document.querySelectorAll('#xpList article.xpResult')).find(n=>n.getClientRects().length);
  if(!first)return;
  xpRevealedRuns.add(run);
  const offset=Math.max(0,$('header')?.getBoundingClientRect().bottom||0)+14;
  window.scrollBy({top:first.getBoundingClientRect().top-offset,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 });
}
function drawExpress(run){
 if(run.done&&typeof learning36!=='undefined'&&(run.jobs?.length||run.related?.length))learning36.catalog();
 const out=$('xpOutput'),t=pick;
 if(!out||expressRun!==run||run.controller.signal.aborted)return;

 const searching=!!run.tasks&&!run.awaiting;
 const loading=!run.error&&(run.thinking||!run.profile);
 const choosing=run.awaiting&&!run.error&&(run.profile?.manual||run.profile?.routes?.length>0);
 $('xpSetup').hidden=searching||loading||choosing;
 if(typeof adventure!=="undefined" && adventure && syncAdventure(run,loading,choosing,searching))return;
 if(loading){expressLoading(run,out);return}
 out.closest('.xpForm').classList.toggle('xpSearching',searching);
 if(run.error){
  out.textContent=t(...run.error);out.insertAdjacentHTML("beforeend",coveragePanel(run));

  $('xpPaste').hidden=false;$('xpChange').hidden=true;out.scrollIntoView({block:'nearest'});
  return;
 }
 const p=run.profile, jobs=run.jobs||[], label=k=>html(profileSkillLabel(k));
 const badge=(run.fileName?html(run.fileName)+' · ':'')+(run.ai?'ASI1 Mini':run.aiFailed?t('Análisis local · ASI1 Mini no respondió','Local analysis · ASI1 Mini unavailable'):t('Análisis local','Local analysis'));
 const oldList=searching&&$('xpList');
 const cards=()=>[...oldList.querySelectorAll('.xpResult')];
 const link=node=>node.querySelector('a.xpJob')?.href;
 const opened=new Map();
 if(oldList)for(const n of cards()){
  const details=[...n.querySelectorAll('details')];
  if(details[0]?.open)opened.set(link(n),details.map(d=>d.open));
 }
 const expanded=new Set(oldList?[...oldList.querySelectorAll('details[data-offers][open]')].map(n=>n.dataset.offers):[]);
 const anchor=oldList&&cards().find(n=>n.getBoundingClientRect().bottom>0&&n.getBoundingClientRect().top<window.innerHeight);
 const top=anchor&&anchor.getBoundingClientRect().top;
 if(searching){
  if(!oldList){
  out.innerHTML=`<div class="xpSummary"><div class="xpSearchActions"><button class="xpSwitch" id="xpBackProfile">← ${t('Volver a los caminos','Back to paths')}</button>
   <button type="button" class="xpSwitch" id="xpMoreSources" hidden>${t('Explorar más fuentes','Explore more sources')} →</button>
   <button type="button" class="xpSwitch" id="xpStopWave" hidden></button></div>
   <div class="xpWaveTools"><div id="xpKpis"></div>
   <div id="xpPower" hidden><label for="xpIntensity">${t('Intensidad','Intensity')} <output id="xpFactor" for="xpIntensity"></output></label>
   <input id="xpIntensity" type="range" min="1" max="20" step="1" aria-describedby="xpReach">
   <small id="xpReach"></small></div></div></div>
   <div id="xpLocalMarkets"></div><div id="xpInventory"></div><div id="xpWave" aria-live="polite"></div><div class="xpDesk"><aside id="xpSide"></aside><div id="xpList"></div></div>`;
  if(typeof renderGeoPlan==='function')renderGeoPlan($('xpLocalMarkets'),run.region,run.profile.role);
  const slider=$('xpIntensity');
  slider.value=run.intensity||1;
  slider.oninput=()=>{run.intensity=Number(slider.value);renderIntensity(run)};
  $('xpMoreSources').onclick=()=>widen(run,run.intensity||1);
  $('xpStopWave').onclick=()=>{run.stopping=true;renderIntensity(run)};
  $('xpBackProfile').onclick=()=>{
   run.controller.abort();
   const back=expressRun={...run,controller:new AbortController(),tasks:null,awaiting:true};
   back.profile.routes ||= [back.profile.role];
   drawExpress(back);window.scrollTo(0,0);
  };
  }else oldList.replaceChildren();
  updateRadar(run);
 }else if(p.routes){
  out.innerHTML=choosing?`<button type="button" class="xpSwitch" id="xpReplaceCV">← ${run.pdf?t('Cambiar CV','Change résumé'):t('Cambiar perfil','Change profile')}</button>${xpHeading()}`:`<strong>${run.pdf?t('PDF procesado','PDF processed'):t('Perfil leído','Profile read')}</strong>`;
  if(!choosing)out.insertAdjacentHTML('beforeend',`<p><small>${badge}</small></p>${coveragePanel(run)}${run.aiLabels?`<details><summary>${t('Ver etiquetas enviadas a la IA','View labels sent to AI')} (${run.aiLabels.length})</summary><p>${run.aiLabels.map(s=>html(s.label)).join(' · ')}</p></details>`:''}`);
  if(p.manual)confirmExpressRole(run,out);
  else{
  out.insertAdjacentHTML('beforeend',`<h3 tabindex="-1">${t('¿Qué camino querés explorar?','Which path would you like to explore?')}</h3>
   <p>${run.ai?t('Opciones sugeridas según las señales del PDF. Elegí una para buscar ofertas.','Suggested paths based on PDF signals. Choose one to search for jobs.'):t('Estos cargos aparecen en tu perfil. Elegí uno para buscar ofertas.','These titles appear in your profile. Choose one to search for jobs.')}</p>
   <div class="xpRoutes">${p.routes.map((r,i)=>`<button data-route="${i}" aria-pressed="${!run.awaiting&&r===p.role}"><b>${html(t(r[1],r[0]))} →</b><small>“${html(r[4])}”${routePages(run,r[4])}</small></button>`).join('')}</div>`);
  out.querySelector('.xpRoutes').onclick=e=>{const b=e.target.closest('[data-route]');if(b)searchRoute(run,p.routes[b.dataset.route])};
  }
  if(choosing){
   $('xpReplaceCV').onclick=()=>{
    run.controller.abort();
    expressRun=null;
    paintExpress();
    window.scrollTo(0,0);
    $('xpForm').querySelector('input[type=file]').focus({preventScroll:true});
   };
   window.scrollTo({top:0,behavior:'instant'});
   out.querySelector('h3').focus({preventScroll:true});
  }
  if(run.awaiting)return;
 }else out.innerHTML='<small>'+badge+'</small>'+coveragePanel(run);
 const offerGrid=rows=>`<div class="xpOfferGrid">${rows.map(card).join('')}</div>`;
 const card=r=>`<article class="xpResult"><a class="xpJob" target="_blank" rel="noreferrer" href="${html(r.url)}"><b>${html(r.title)} ↗</b><br>${html([r.companyUnknown?t('Empresa por confirmar','Employer unconfirmed'):companyName(r.company),r.loc,r.scope==='Worldwide'?t('Alcance mundial','Worldwide'):'',r.mode?arrangements()[r.mode]:t('Modalidad sin confirmar','Work arrangement unconfirmed'),r.source].filter(Boolean).join(' · '))}</a>
 ${r.languageRule||r.access||r.citizenStatus? `<small class="xpRestriction">${t('Revisá las condiciones de acceso','Check eligibility requirements')}</small>`:''}
 ${expressWhy(p,r,run.history)}
 <details class="xpOfferDetails"><summary><span>${t('Ver detalles','View details')}</span><span>${t('Ocultar detalles','Hide details')}</span></summary>
 <div class="xpOfferBody">${r.languageRule?`<p class="xpRestriction">${r.translate?t('Revisá el idioma solicitado para el CV','Check requested résumé language'):t('Idioma por confirmar','Check language requirement')} · ${html(r.languageRule)}</p>`:''}${r.citizenStatus?`<p class="xpRestriction">${r.citizenStatus==='declared'?t('Coincide con la ciudadanía declarada. Verificá las demás condiciones.','Matches declared citizenship. Check other conditions.'):t('Ciudadanía específica exigida. Confirmá si cumplís el requisito.','Specific citizenship required. Check your eligibility.')}</p>`:''}${r.access?`<p class="xpRestriction"><b>${t('Confirmá elegibilidad antes de postularte','Check eligibility before applying')}</b> · ${html(r.access)}</p>`:''}${r.bridge?`<p class="xpBridge">${t('Aplicarías','Use')} <b>${label(r.bridge.shared)}</b> → ${t('para practicar','to practice')} <b>${label(r.bridge.target)}</b> · “${html(r.bridge.quote)}”</p>`:''}${r.unverifiedStep?'<small>'+t('Falta confirmar si este rol te acerca al objetivo.','Progression toward the target is unconfirmed.')+'</small>':''}<small>${[r.matchTerms.length?t('El aviso menciona','The posting mentions')+' “'+r.matchTerms.map(html).join('”, “')+'”':p.fragment?t('Coincidencia por cargo','Title match'):'',r.review?(r.technical?t('Requiere revisar la especialización técnica','Check the technical specialization'):t('Sin foco creativo explícito en el título','No explicit creative focus in title')):'',!r.branch&&r.noProof?t('Falta evidencia del cargo en el CV','Role evidence missing from résumé'):'',r.specialty?t('Especialidad por confirmar','Check specialization')+' · '+html(r.specialty):'',...r.same.map(label),r.founder?(r.kind==='capital'?t('Pide inversión personal','Personal investment required'):t('Verificá remuneración y participación','Check compensation and equity')):'',r.kind==='unknown'?t('Modalidad contractual por confirmar','Contract type unconfirmed'):''].filter(Boolean).join(' · ')}</small>${r.aiProof?`<p><b>ASI1 Mini · ${html(r.aiProof.label)}</b> · “${html(r.aiProof.quote)}”</p>`:''}${r.indexed?`<small>${[[t('Publicación','Posted'),r.publishedAt],[t('Cierre','Deadline'),r.expiresAt],[t('Última comprobación','Last checked'),r.checkedAt],[t('Detectada','First seen'),!r.checkedAt&&r.seenAt]].filter(x=>x[1]).map(([k,v])=>k+' '+html(v.slice(0,10))).join(' · ')} · ${t('Confirmá vigencia en el aviso','Check availability at source')}</small>`:''}${compareEvidence(p,r,run.history)}</div></details></article>`;
 const panel=document.createElement('div');
 $('xpList').append(panel);
 const study=typeof treeLearning==='function'&&run.done?treeLearning(run).filter(item=>item.kind==='fruit'):[];
 panel.addEventListener('click',event=>{
  const b=event.target.closest('[data-training]');
  if(b)showTreeLearning(study[Number(b.dataset.training)]);
 });
 panel.innerHTML=`<h2>${t('Búsqueda','Search')} · ${html(t(p.role[1],p.role[0]))}</h2><small>${html(xpPlace())} · ${html(xpModes())} · CV ${html(run.cvLanguage?.toUpperCase()||t('sin idioma identificado','language unknown'))}</small>
 ${!run.done&&p.role[5]?['parallel','step'].map(k=>p.role[5][k]?.length?`<p><b>${k==='parallel'?t('Roles paralelos','Parallel roles'):t('Puestos puente','Stepping stones')}</b> · ${p.role[5][k].map(html).join(' · ')}</p>`:'').join(''):''}
 <p>${p.keys.length?t("Con evidencia en el perfil","Supported by profile evidence")+" · ":""}${p.keys.slice(0,5).map(label).join(' · ')}</p>
 ${p.mentioned.length?`<small>${t('Mencionado en el perfil · nivel por confirmar','Mentioned in profile · level unconfirmed')} · ${p.mentioned.slice(0,6).map(label).join(' · ')}</small>`:''}
 ${study.length?`<details><summary>${t('Prácticas y requisitos del árbol','Tree exercises and requirements')} · ${study.length}</summary>
 <div class="xpTopics">${study.map((item,i)=>'<button type="button" class="xpSwitch" data-training="'+i+'">'+html(item.title)+'</button>').join('')}</div></details>`:''}
 <h3>${t('Ofertas con respaldo en el CV','Jobs with résumé evidence')}</h3>
 ${jobs.length?'<small>'+jobs.length+' · '+html([...new Set(jobs.map(j=>j.source))].join(', '))+'</small>':''}
 ${!jobs.length&&!run.done?(run.related?.length||run.founders?.length?t('Todavía sin coincidencias directas. Ya hay alternativas más abajo.','No direct matches yet. Alternatives are available below.'):t('Buscando ofertas…','Searching for jobs…')):jobs.length?offerGrid(jobs.slice(0,6)):
 (run.rankErrors||run.tasks.some(x=>x.processingError)?t('No se pudieron clasificar todos los avisos recibidos.','Some listings could not be classified.'):run.timeout?t('Faltan tandas sin respuesta. Explorá más fuentes para reintentarlas.','Some batches stopped responding. Explore more sources to retry them.'):run.offline?t('Radar no pudo consultar los portales.','Radar could not reach the job boards.'):founderPath(p.role[0])?t('La cofundación se evalúa por separado del empleo asalariado.','Co-founding is evaluated separately from salaried employment.'):run.related?.length?t('Revisá las opciones pendientes de confirmación más abajo.','See the listings awaiting confirmation below.'):t('Sin coincidencias directas en esta selección de fuentes.','No direct matches in this set of sources.'))+
 ` <a href="https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(p.role[0])}" target="_blank" rel="noreferrer">${t('Buscar en LinkedIn','Search LinkedIn')} ↗</a>`}`;
 if(jobs.length>6)panel.insertAdjacentHTML('beforeend',`<details data-offers="direct"><summary>${t('Ver más ofertas','Show more jobs')} (+${jobs.length-6})</summary>${offerGrid(jobs.slice(6))}</details>`);
 if(run.founders?.length){
  for(const kind of ['venture','capital']){
   const group=run.founders.filter(r=>r.kind===kind);
   if(group.length)panel.insertAdjacentHTML('beforeend','<h3>'+ (kind==='capital'?t('Cofundación con inversión requerida','Co-founding requiring investment'):t('Propuestas de cofundación','Co-founder opportunities'))+' · '+group.length+'</h3><small>'+t('No se confirmó un empleo asalariado.','Salaried employment has not been verified.')+'</small>'+offerGrid(group));
  }
 }
 for(const [key,heading,why] of [
  ['parallel',t('Roles paralelos','Parallel roles'),t('Otra especialidad que puede aprovechar tu experiencia.','Another specialty that may use your experience.')],
  ['step',t('Puestos puente','Stepping stones'),t('Podrían tener menor responsabilidad. Confirmá el alcance en el aviso.','These may involve less responsibility. Check the scope in each posting.')],
  ['restricted',t('Ubicación o requisitos de acceso por confirmar','Location or eligibility to confirm'),t('Verificá residencia, permisos o ciudadanía en el aviso original.','Check residency, authorization or citizenship in the original listing.')],
  ['',t('Ofertas para revisar','Listings to review'),t('Revisá la especialización antes de postularte.','Check the specialization before applying.')]
 ]){
  const rows=(run.related||[]).filter(r=>(r.branch||'')===key);
  if(rows.length)panel.insertAdjacentHTML('beforeend',`<h3>${heading} · ${rows.length}</h3><small>${why}</small>${offerGrid(rows.slice(0,3))}${rows.length>3?`<details data-offers="related-${key}"><summary>${t('Ver más','Show more')} (+${rows.length-3})</summary>${offerGrid(rows.slice(3))}</details>`:''}`);
 }
 if(run.discarded?.length){
  const reasons={independent:t('Posible trabajo independiente','Possible independent work'),capital:t('Inversión','Investment'),venture:t('Emprendimiento','Venture')};
  panel.insertAdjacentHTML('beforeend',`<details class="xpDrops"><summary>${t('Ofertas descartadas','Excluded listings')} · ${run.discarded.length}</summary>${run.discarded.map(r=>`<a class="xpJob" href="${html(r.url)}" target="_blank" rel="noreferrer">${html(r.title)} ↗<br><small>${html(r.company)} · ${reasons[r.reason]||t('Sin ajuste suficiente al cargo','Insufficient role match')}</small></a>`).join('')}</details>`);
 }
 if(searching&&panel.querySelector('.xpResult'))revealFirstListing(run);
 if(oldList){
  for(const more of panel.querySelectorAll('details[data-offers]'))more.open=expanded.has(more.dataset.offers);
  for(const n of cards()){
   const states=opened.get(link(n));
   if(states)n.querySelectorAll('details').forEach((d,i)=>d.open=!!states[i]);
   if(anchor&&link(n)===link(anchor)&&n.getClientRects().length)window.scrollBy(0,n.getBoundingClientRect().top-top);
  }
 }
}
async function runExpress(input,pasted=false){
 expressRun?.controller.abort();
 const controller=new AbortController(),run=expressRun={started:Date.now(),controller,rich:xpRich,useAI:xpUseAI,pdf:!pasted,fileName:pasted?'':input.name};
 window.scrollTo(0,0);drawExpress(run);
 try{
  if(!pasted&&(!input.size||input.size>8388608||!/[.]pdf$/i.test(input.name)))throw Error();
  const {text,signals,coverage,history}=pasted?{text:input}:await readLocalCV(input,controller.signal);
  run.detectedLanguage=detectResumeLanguage(text);run.pdf=!pasted;run.coverage=coverage;run.history=history;
  if(pasted){
   const months=new Set(Object.values(workHistory(text)).flatMap(group=>[...group.months]));
   if(months.size)run.history={positions:[],months:months.size,context:[]};
  }
  run.profile=expressProfile(text);
  if(run.pdf&&signals?.length){
   const localTitles={'docente':'Teacher','docente catedrático':'University Lecturer','instructor de deportes':'Sports Instructor','coordinador académico':'Academic Coordinator'};
   const fallback=signals.filter(s=>s.dated&&localTitles[s.label]).map(s=>[localTitles[s.label],s.label,'',['teaching'],s.label]);
   if(!run.profile&&fallback.length)run.profile={routes:fallback,role:fallback[0],keys:[],mentioned:signalKeys(text)};
   if(run.useAI&&run===expressRun&&(signals.some(s=>s.dated)||signals.length>=2)){
    run.aiLabels=signals;run.thinking=true;drawExpress(run);
    try{
     const reply=await expressRequest(run.rich?{signals,context:history?.context||[]}:{signals},controller.signal,reason=>{run.retry=reason;drawExpress(run)});
     const routes=reply.routes.map(r=>[r.en,r.es,'',signalKeys(r.en+' '+r.evidence),r.evidence,r.paths]);
     if(routes.length){
      const previous=run.profile;
      if(previous?.keys.some(k=>['executive','opslead'].includes(k))&&!routes.some(r=>/chief|director|president|executive|head of|CEO|COO|board/i.test(r[0])))throw Error();
      run.profileTime=Date.now();run.profileTokens=reply.tokens;run.ai=true;run.aiLabels=signals;run.profile={keys:run.profile?.keys||[],mentioned:run.profile?.mentioned||signalKeys(text),routes,role:routes[0]};
     }
    }catch(error){run.aiFailed=true;run.aiCause=error.reason}
    finally{run.thinking=false}
   }
  }
  if(!run.profile&&run.pdf&&text?.trim()){
   run.profile={manual:true,routes:[],keys:[],mentioned:signalKeys(text)};
  }
  if(!run.profile)throw Error();
  if(coverage)attachEvidence(run.profile,coverage);
  else if(pasted){
   let section='work';
   run.coverage=[text.split(/\r?\n/).map(text=>{
    const heading=normalizar(text);
    if(/^(experiencia( laboral| profesional| previa)?( en .+)?|work experience|professional experience|experience|work history)$/.test(heading))section='work';
    else if(/^(skills|herramientas|competencias|habilidades|technical skills)\b/.test(heading))section='skills';
    else if(/^(education|educacion|formacion academica|estudios)$/.test(heading))section='studies';
    else if(/^(certificaciones|certifications|idiomas|languages)$/.test(heading))section='other';
    return {text,section,pasted:true,terms:[]};
   })];
   attachEvidence(run.profile,run.coverage);
  }

  if(run!==expressRun)return;
  if(run.profile.manual||run.ai||run.profile.routes?.length>1)run.awaiting=true;
  else return searchRoute(run,run.profile.role);
 }catch{
  if(run.profile)run.offline=true;

  else{
   run.offerText=true;
   run.error=run.pdfError==='no_text'?['Texto insuficiente. Si es un escaneo, exportá un PDF con texto.','Not enough text. For scans, export a searchable PDF.']:
    run.pdfError==='too_long'?['El PDF supera los 80.000 caracteres. No se analizó una versión recortada.','The PDF exceeds 80,000 characters. No truncated version was analyzed.']:
    run.pdf?['Leí el PDF, pero no identifiqué un cargo. Escribí abajo el puesto que buscás y tus tareas principales.','PDF read successfully. I couldn’t identify a role. Enter your target role and main responsibilities below.']:
    pasted?['No identifiqué un puesto. Agregá el cargo y las herramientas que usaste.','Could not identify a role. Add your job title and the tools you used.']:
    ['No pude interpretar el PDF. Probá con un PDF con texto o pegá tu experiencia.','Could not read the PDF. Try a text-based PDF or paste your experience.'];
  }
 }finally{run.done=true;drawExpress(run)}
}

// A duration is a ceiling on relevant experience, never proof of eligibility.
function opportunityPath(row,months,matched,missing){
 const experience=[];
 requirementGaps(row,months,'cv',experience);
 const needs=experience.filter(Number.isFinite);
 const need=Math.max(0,...needs);
 const gap=Number.isFinite(months)&&need?Math.max(0,need-months):null;
 const restricted=row.access||row.adjacent||row.founder||row.specialty||row.noProof||(row.citizenStatus&&row.citizenStatus!=='declared')||row.languageRule||row.branch==='restricted';
 const level=restricted||experience.includes(null)?'check':gap>12?'future':gap>0?'next':!matched?'check':
  gap===null?'check':missing?'next':'near';
 return {level,gap,need,matched,missing};
}
function pathLabel(level){
 return pick(...({near:['Cerca de tu perfil','Close to your profile'],next:['Próximo paso','Next step'],future:['A largo plazo','Longer term'],check:['Por confirmar','Check details']})[level]);
}
function pathBadge(path){
 const {gap,level}=path;
 const extra=level==='check'?pick('Revisá las condiciones','Check requirements'):gap>0?pick('Faltan al menos ','At least ')+gap+pick(gap===1?' mes':' meses',gap===1?' month short':' months short'):
 level==='near'?pick('Confirmá las tareas y la formación','Check relevant duties and education'):pick('Revisá las habilidades','Review skills');
 return '<div class="xpPath6 '+level+'"><strong>'+pathLabel(level)+'</strong><span>'+extra+'</span></div>';
}
function assessPath(profile,row,history){
 const skills=[...new Set(row.signals||[])];
 const covered=skills.filter(k=>row.same.includes(k)&&profile.proof?.[k]);
 const gaps=skills.filter(k=>!covered.includes(k));
 return {...opportunityPath(row,history?.months>0?history.months:null,covered.length,gaps.length),covered,gaps};
}
function whyButton(title,covered,missing,study){
 const t=pick;
 const sections=[[t('Qué cumple','What matches'),covered],[t('Qué falta verificar','What to check'),missing],[t('Qué cambiaría al estudiar','What practice could change'),study]];
 return `<button type="button" class="xpWhy" aria-haspopup="dialog">${t('¿Por qué esta recomendación?','Why this recommendation?')}</button><template><h2 id="xpWhyTitle">${html(title)}</h2>${sections.map(([label,body])=>'<h3>'+label+'</h3><p>'+html(body)+'</p>').join('')}</template>`;
}
document.addEventListener('click',event=>{
 const trigger=event.target.closest('button.xpWhy');
 if(!trigger)return;
 const dialog=document.createElement('dialog'),close=document.createElement('button');
 dialog.className='xpWhyDialog';
 dialog.setAttribute('aria-labelledby','xpWhyTitle');
 close.type='button';close.textContent=pick('Cerrar','Close');
 close.onclick=()=>dialog.close();
 dialog.append(trigger.nextElementSibling.content.cloneNode(true),close);
 const practice=trigger.closest('.xpResult')?.querySelector('.xpPractice6');
 const selected=practice?[...practice.querySelectorAll('input:checked')].map(input=>input.parentElement.textContent.trim()):[];
 if(selected.length){
  const note=document.createElement('p');
  note.textContent=pick('Tu simulación con ','Your simulation with ')+selected.join(', ')+' · '+practice.querySelector('output').textContent;
  dialog.insertBefore(note,dialog.lastElementChild.previousElementSibling);
 }
 dialog.onclose=()=>dialog.remove();
 document.body.append(dialog);dialog.showModal();
});
function expressWhy(profile,row,history){
 const t=pick,path=assessPath(profile,row,history);
 const labels=keys=>keys.map(k=>profileSkillLabel(k)).join(', ');
 const known=path.covered.length,total=known+path.gaps.length;
 const covered=known?t('Tu CV aporta evidencia de ','Your résumé shows evidence of ')+labels(path.covered)+'.':
 t('Todavía no identificamos habilidades en común con evidencia en tu CV.','We haven’t found evidence of shared skills in your résumé yet.');
 const pending=[];
 if(path.gaps.length)pending.push(t('El aviso menciona ','The listing mentions ')+labels(path.gaps)+t('. Confirmá tu nivel y qué exige la empresa.','. Check your level and what the employer requires.'));
 if(path.gap>0)pending.push(t('El aviso pide al menos ','The listing asks for at least ')+path.need+t(' meses. Según las fechas del CV faltan al menos ',' months. Based on your résumé dates, you’re at least ')+path.gap+t(' meses.',' months short.'));
 else if(path.gap===0)pending.push(t('Tus fechas cubren el mínimo de tiempo. Confirmá que las tareas sean relevantes.','Your dates cover the minimum duration. Check that your duties qualify.'));
 else pending.push(t('No se pudo comparar la experiencia mínima con las fechas del CV.','We couldn’t compare minimum experience with your résumé dates.'));
 if(row.access||row.languageRule||row.citizenStatus||row.branch==='restricted')pending.push(t('Revisá las condiciones de acceso en el aviso.','Check eligibility in the listing.'));
 if(row.evidence?.education)pending.push(t('Formación indicada · ','Education listed · ')+row.evidence.education);
 const study=path.gaps.length?t('Si aprendés y demostrás ','If you learn and demonstrate ')+labels(path.gaps)+t(', las coincidencias de habilidades pasarían de ',', skill matches could go from ')+known+'/'+total+t(' a ',' to ')+total+'/'+total+'.':
 known?t('Ya hay evidencia de todas las habilidades detectadas. Prepará una muestra para la entrevista.','All detected skills have supporting evidence. Prepare a work sample for the interview.'):
 t('No hay suficientes datos para recomendar un curso específico.','There isn’t enough information to recommend a specific course.');
 return whyButton(row.title,covered,pending.join(' '),study+t(' La práctica no suma experiencia ni garantiza el acceso.',' Practice adds no work experience and doesn’t guarantee eligibility.'));
}
function pathPanel(profile,row,history){
 const path=assessPath(profile,row,history),t=pick;
 const labels=keys=>keys.map(k=>html(profileSkillLabel(k))).join(' · ');
 const count=path.covered.length, total=count+path.gaps.length;
 const proof=count?'<p>'+t('Con evidencia','With evidence')+' · '+labels(path.covered)+'</p>':'';
 const projected=opportunityPath(row,history?.months>0?history.months:null,total,0);
 const practice=path.gaps.length&&!row.founder? `<details class="xpPractice6" data-count="${count}" data-total="${total}" data-original="${pathLabel(path.level)}" data-projected="${pathLabel(projected.level)}"><summary>${t('Simular habilidades','Simulate skills')}</summary>
 ${path.gaps.map(k=>'<label><input type="checkbox"> '+labels([k])+'</label>').join('')}
 <p>${t('Coincidencias simuladas','Simulated matches')} · <output>${count} → ${count} / ${total}</output> · <strong>${pathLabel(path.level)}</strong></p>
 <small>${t('Solo cambia el conteo. La práctica no suma experiencia ni modifica tu CV.','Only the count changes. Practice adds no experience and leaves your résumé unchanged.')}</small></details>`:'';
 return pathBadge(path)+proof+practice;
}
document.addEventListener('change',e=>{
 const box=e.target.closest('.xpPractice6');
 if(!box)return;
 const before=Number(box.dataset.count);
 const after=before+box.querySelectorAll('input:checked').length;
 box.querySelector('output').textContent=before+' → '+after+' / '+box.dataset.total;
 box.querySelector('strong').textContent=after===Number(box.dataset.total)?box.dataset.projected:box.dataset.original;
});

function paintSample(){
 const t=pick,step=sampleStep;
 const titles=[t('Explorá las oportunidades','Explore opportunities'),t('Compará los requisitos','Compare requirements'),t('Elegí qué practicar','Choose what to practice'),t('¿Qué cambió?','What changed?')];
 const skills={query:'SQL',dashboard:'Power BI',excel:'Excel'};
 const topics=['query','dashboard'];
 const selected=topics.filter(k=>sampleTopics.has(k));
 const practiceLabel=t('Práctica inicial estimada','Estimated starter practice');
 const examples=[
  {area:t('Ventas','Sales'),title:t('Analista de ventas junior','Junior sales analyst'),years:1,tools:['excel'],task:t('Prepará el informe mensual de ventas y explicá una caída en los ingresos.','Build the monthly sales report and explain a drop in revenue.'),proof:t('Compará dos meses en una tabla dinámica de Excel.','Compare two months in an Excel pivot table.')},
  {area:t('Operaciones','Operations'),title:t('Analista de operaciones comerciales','Sales operations analyst'),years:2,tools:['query','dashboard'],task:t('Cruzá pedidos y entregas para detectar demoras por región.','Join orders and deliveries to identify regional delays.'),proof:t('Mostrá cómo evitás duplicados en SQL y cómo se actualiza el tablero en Power BI.','Show how you prevent duplicates in SQL and refresh the Power BI dashboard.')},
  {area:t('Estrategia','Strategy'),title:t('Analista sénior de precios','Senior pricing analyst'),years:5,tools:['query','excel'],task:t('Evaluá si un descuento aumenta las ventas sin reducir el margen.','Assess whether a discount increases sales without reducing margin.'),proof:t('Defendé un modelo de sensibilidad en Excel y segmentá clientes con SQL avanzado.','Explain an Excel sensitivity model and segment customers with advanced SQL.')}
 ];
 const paths=[
  {needs:['query','dashboard'],title:t('Analista junior de inteligencia comercial','Junior business intelligence analyst'),task:t('Cruzá ventas y devoluciones con SQL. En Power BI, mostrale al equipo qué región perdió más ingresos netos.','Join sales and returns in SQL. Use Power BI to show which region lost the most net revenue.')},
  {needs:['query'],title:t('Asistente de análisis de clientes','Customer analytics assistant'),task:t('Usá SQL para encontrar clientes que dejaron de comprar. Validá el total contra la planilla de ventas de Alex.','Use SQL to find customers who stopped buying. Check the total against Alex’s sales spreadsheet.')},
  {needs:['query'],title:t('Analista junior de calidad de datos','Junior data quality analyst'),task:t('Detectá pedidos duplicados con SQL y comprobá en Excel cuánto inflaban la facturación.','Find duplicate orders with SQL and check in Excel how much they inflated revenue.')},
  {needs:['dashboard'],title:t('Analista junior de reportes','Junior reporting analyst'),task:t('Convertí el Excel de ventas en un tablero de Power BI con filtros por región y por mes.','Turn the Excel sales sheet into a Power BI dashboard with region and month filters.')},
  {needs:['dashboard'],title:t('Asistente de planificación comercial','Sales planning assistant'),task:t('Compará las metas de Excel con las ventas reales en Power BI y señalá qué equipo necesita apoyo.','Compare Excel targets with sales in Power BI and identify which team needs support.')}
 ];
 const unlocked=paths.filter(p=>p.needs.every(k=>selected.includes(k)));
 const routes={
  query:[['get-started-querying-with-transact-sql',t('Consultas con Transact-SQL','Query data with Transact-SQL'),'5 h 45 min'],['write-advanced-transact-sql-queries',t('Consultas avanzadas','Advanced queries'),'3 h 27 min']],
  dashboard:[['prepare-data-power-bi',t('Preparar datos','Prepare data'),'4 h 33 min'],['model-data-power-bi',t('Modelar datos','Model data'),'5 h 50 min']]
 };
 const skillIcon=k=>k==='excel'?'':`<img class="demoSkillIcon" src="sample-${k}.svg" alt="" aria-hidden="true">`;
 function explainResult(i,signals){
  const missing=signals.filter(k=>k!=='excel'&&!selected.includes(k)).map(k=>skills[k]);
  if(i===0)return [t('Por qué encaja','Why it fits'),t('Alex ya tenía el año de experiencia y Excel que pide el puesto. Practicar SQL o Power BI no cambia esta coincidencia.','Alex already had the required year of experience and Excel skills. Practicing SQL or Power BI doesn’t change this match.')];
  if(i===1)return [
   missing.length?t('Falta '+missing[0]+' y un año más',missing[0]+' and one more year needed'):t('Dos herramientas, un año pendiente','Both tools, one year short'),
   (missing.length?t('El puesto requiere SQL para cruzar pedidos y Power BI para visualizar las demoras. ','The role uses SQL to join orders and Power BI to show delays. '):t('El 2/2 cuenta herramientas. ','The 2/2 counts tools. '))+
   t('Alex tiene un año en ventas y el puesto pide dos. Las horas de práctica no suman experiencia laboral.','Alex has one year in sales and the role requires two. Practice hours don’t count as work experience.')
  ];
  return [t('Faltan cuatro años y SQL avanzado','Four more years and advanced SQL needed'),
   (missing.length?t('Power BI no reemplaza el SQL avanzado que se usa para segmentar clientes. ','Power BI can’t replace the advanced SQL needed to segment customers. '):t('El 2/2 cuenta Excel y SQL, pero la práctica inicial no demuestra que Alex pueda segmentar clientes con SQL avanzado. ','The 2/2 counts Excel and SQL. Introductory practice doesn’t show that Alex can segment customers using advanced SQL. '))+
   t('Este puesto sénior pide cinco años y Alex tiene uno.','This senior role requires five years. Alex has one.')
  ];
 }
 function sampleWhy(job){
  const tools=job.tools||job.needs,missing=tools.filter(k=>k!=='excel');
  const studied=step===3?missing.filter(k=>selected.includes(k)):missing;
  const names=keys=>keys.map(k=>skills[k]).join(', ');
  const before=tools.length-missing.length;
  const covered=t('Alex tiene un año en ventas y usa Excel.','Alex has one year in sales and uses Excel.')+
   (before?t(' Excel cuenta para este puesto.',' Excel counts toward this role.'):t(' Excel no cubre las herramientas de este puesto.',' Excel does not cover this role’s tools.'));
  const gap=job.years===5?t('Faltan cuatro años y demostrar SQL avanzado.','Four more years and advanced SQL proficiency are needed.'):
   job.years===2?t('Falta un año y demostrar SQL y Power BI.','One more year and evidence of SQL and Power BI are needed.'):
   missing.length?t('Cumple el mínimo de tiempo. Falta demostrar ','The minimum duration is met. Alex still needs to demonstrate ')+names(missing)+'.':
   t('Cumple el mínimo de tiempo. Falta mostrar cómo usa Excel.','The minimum duration is met. Alex still needs to show how they use Excel.');
  const change=studied.length?names(studied)+' · '+before+' → '+(before+studied.length)+' / '+tools.length+t(' herramientas. La práctica no suma años ni acredita dominio. ',' tools. Practice adds no years of experience and does not prove proficiency. '):
   missing.length?t('Power BI no sustituye el SQL avanzado que pide este puesto. ','Power BI cannot replace the advanced SQL this role requires. '):
   t('Este puesto solo pide Excel. Practicar SQL o Power BI no cambia la coincidencia. ','This role only asks for Excel. Practicing SQL or Power BI leaves the match unchanged. ');
  return whyButton(job.title,covered,gap,change+(job.proof||job.task));
 }
 const cards=examples.map((job,i)=>{
  const signals=job.tools;
  const before=signals.filter(k=>k==='excel').length;
  const added=signals.filter(k=>k!=='excel'&&sampleTopics.has(k));
  const [reason,explanation]=step===3?explainResult(i,signals):[];
  const detail=job.task;
  const after=before+(step===3?added.length:0);
  const level=[t('Cerca del perfil','Closest match'),t('Próximo paso','Next step'),t('A largo plazo','Longer term')][i];
  const years=job.years,gap=years-1;
  const score=step===3?before+' → '+after:after;
  return `<article class="demoRole tone${i}">
   <div class="demoArt"><img src="sample-${i}.svg" alt=""><strong>${job.area}</strong></div>
   <div class="demoInside">
   <small class="demoLevel">${level}</small>
   <h3>${job.title}</h3>
   <div class="demoLine">${t('Experiencia mínima','Minimum experience')}<b>${years} ${years===1?t('año','year'):t('años','years')}</b></div>
   <div class="demoGap">${gap?t('Falta'+(gap===1?'':'n')+' '+gap+(gap===1?' año':' años'),gap+(gap===1?' year short':' years short')):t('Alcanza el mínimo de tiempo','Meets the time requirement')}</div>
   <div class="demoLine">${t('Herramientas en común','Matching tools')}<b>${score} / ${signals.length}</b></div>
   <div class="demoChips">${signals.map(k=>{const known=k==='excel',extra=step===3&&added.includes(k);return `<span data-skill="${k}" class="${known?'known':extra?'added':''}">${skillIcon(k)}${known?'✓':extra?'+':'○'} ${skills[k]}${step===1&&!known?' · '+lessons[k].hours+' h':''}</span>`}).join('')}</div>
   ${sampleWhy(job)}
   ${step===3?`<div class="demoReason"><b>${reason}</b><p>${explanation}</p></div>`:''}
   ${step?`<p>${detail}</p><details class="xpSampleRequirements"><summary>${t('Cómo demostrarlo','How to show it')}</summary><div>${job.proof}</div></details>`:''}
   </div></article>`;
 }).join('');
 const plan=topics.map(topic=>{
  const sql=topic==='query',hours=lessons[topic].hours,on=selected.includes(topic);
  return `<article class="demoLesson" data-skill="${topic}"><button data-topic="${topic}" aria-pressed="${on}">
   <span class="demoCheck">${on?'✓':'+'}</span><strong>${skillIcon(topic)}${skills[topic]}</strong><b>${hours} h</b>
   <span>${sql?t('Uní dos tablas de ventas y calculá los ingresos por región.','Join two sales tables and calculate revenue by region.'):t('Armá un tablero que compare ventas y metas por región.','Build a dashboard comparing sales against regional targets.')}</span>
   <small>${hours/2} ${t('sesiones de 2 horas','two-hour sessions')}</small></button>
   <div class="demoLearn"><small>Microsoft Learn · ${t('Gratis','Free')}</small>${routes[topic].map(([slug,label,time])=>`<a target="_blank" rel="noopener noreferrer" href="https://learn.microsoft.com/${t('es-es','en-us')}/training/paths/${slug}/">${label} ↗ <span>${time}</span></a>`).join('')}</div></article>`
 }).join('');
 function orchard(){
  const jobs=[...examples,...unlocked];
  const fields=[
   t('ventas','sales'),t('operaciones','operations'),t('precios','pricing'),
   t('inteligencia comercial','business intelligence'),t('clientes','customer analytics'),
   t('calidad de datos','data quality'),t('reportes','reporting'),t('planificación','planning')
  ];
  const education=[t('Sin título requerido','No degree required'),t('Secundario','High school'),t('Tecnicatura','Associate degree'),t('Grado universitario','Bachelor’s degree')];
  const markup=`<section class="roleTree">
  <label for="treeTarget">${t('Elegí el puesto del tronco','Choose the role at the trunk')}</label>
  <select id="treeTarget">${jobs.map((p,i)=>`<option value="${i}">${p.title}</option>`).join('')}</select>
  <div id="roleCrown"></div>
  <dialog id="roleSteps" aria-labelledby="roleHeading"></dialog>
  </section>`;
  function draw(){
   const index=+$('treeTarget').value, job=jobs[index];
   const field=fields[index<3?index:3+paths.indexOf(job)];
   const role=(es,en)=>t(es+' de '+field,field[0].toUpperCase()+field.slice(1)+' '+en);
   const tools=job.tools||job.needs;
   const names=tools.map(k=>skills[k]).join(' + ');
   const branches=[
    [role('Supervisor','supervisor'),4,0,t('Revisá el informe de otra persona y detectá un error antes de aprobarlo.','Review a teammate’s report and catch an error before approval.'),t('Entregá el informe corregido con una lista de controles para el equipo.','Submit the corrected report with a checklist for the team.')],
    [role('Coordinador','coordinator'),2,1,t('Organizá el cierre semanal y asigná responsables para validar los datos.','Plan the weekly close and assign people to validate the data.'),t('Armá un calendario de entregas con responsables y alertas por demora.','Create a delivery schedule with owners and overdue alerts.')],
    [role('Técnico','technician'),1,2,job.task,job.proof||t('Guardá el resultado, los datos de entrada y los pasos para repetir el análisis.','Save the result, input data and steps to reproduce the analysis.')],
    [role('Analista en programa de graduados','graduate trainee'),0,3,t('Formulá una hipótesis y contrastala con dos meses de datos.','Test a hypothesis against two months of data.'),t('Presentá un estudio breve con el método, un gráfico y una limitación.','Present a short study with a method, a chart and one limitation.')],
    [job.title,job.years||1,null,job.task,job.proof||t('Presentá el análisis con los datos originales y explicá cómo validaste el resultado.','Present your analysis with the source data and explain how you checked the result.')]
   ];
   const years=n=>n===0?t('Sin experiencia previa','No prior experience'):n===1?t('1 año','1 year'):n+t(' años',' years');
   const flower=t('Qué practicar','What to practice'),fruit=t('Qué presentar','What to show');
   const bloom='<svg viewBox="0 0 48 48" aria-hidden="true">'+Array.from({length:6},(_,i)=>'<ellipse cx="24" cy="13" rx="8" ry="11" fill="#ff89bf" stroke="#ffcae6" stroke-width="1.5" transform="rotate('+i*60+' 24 24)"/>').join('')+'<circle cx="24" cy="24" r="8" fill="#ffcf49" stroke="#a34a50" stroke-width="2"/></svg>';
   const apple='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 18Q24 7 18 3" stroke="#ffce92" stroke-width="4"/><path d="M24 12Q25 0 41 3Q38 14 24 12" fill="#bafa56"/><path d="M24 16C-4 1 3 50 24 43C45 50 52 1 24 16" fill="#ff9349" stroke="#ffdb78" stroke-width="2"/><path d="M13 28Q12 19 18 20" fill="none" stroke="#fff4bd" stroke-width="4" stroke-linecap="round"/></svg>';
   const positions=[[110,308],[155,162],[445,162],[490,308],[300,42]];
   const limbs=['M297 415 Q245 364 110 321','M300 315 Q256 208 155 175','M300 315 Q344 208 445 175','M303 415 Q355 364 490 321','M300 280 Q283 163 300 42'];
   const labels=[t('Supervisor','Supervisor'),t('Coordinador','Coordinator'),t('Técnico','Technician'),t('Graduado','Graduate trainee'),t('Oferta simulada','Simulated opening')];
   const wood=positions.map(([x,y],i)=>`
    <g data-limb="${i}"><path d="${limbs[i]}" stroke="#b47752" stroke-width="17"/><path d="${limbs[i]}" stroke="#f7bd79" stroke-width="4" transform="translate(0 -5)"/>
    <path d="M${x-58} ${y}q58 24 116 0" stroke="#d69b61" stroke-width="7"/>
    ${[-1,1].map(d=>Array.from({length:7},(_,j)=>{
     const a=j*.52-1.5;
     return `<g transform="translate(${x+d*56} ${y+4}) scale(${d} 1) rotate(${a*57}) scale(${.65+j%3*.18})"><path d="M0 0Q20 -31 64 -6Q35 23 0 0" fill="${['#26745d','#439858','#82bd46'][j%3]}"/><path d="M0 0L48 -5" stroke="#b1e675" stroke-width="1.6"/></g>`;
    }).join('')).join('')}</g>`).join('');
   $('roleCrown').innerHTML=`
   <p>${t('Tocá una rama para ver el puesto, una flor para practicar o un fruto para saber qué presentar.','Select a branch for the role, a flower for practice, or a fruit for work samples.')}</p>
   <div class="roleAxis"><b>← ${t('Más experiencia','More experience')}<br>${t('Menos formación','Less education')}</b><b>${t('Menos experiencia','Less experience')} →<br>${t('Más formación','More education')}</b></div>
   <div class="grove"><svg class="wood" viewBox="0 0 600 530" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke-linecap="round">
    <ellipse cx="300" cy="502" rx="170" ry="19" fill="#21463c"/>
    <path d="M167 504Q302 480 282 351L291 142L311 142Q299 256 324 382Q305 481 433 504L334 494L364 515L296 497L244 516L263 495Z" fill="#ac6847"/>
    <path d="M213 496Q311 475 294 354L298 213M331 490Q303 458 311 409" stroke="#e9a765" stroke-width="7"/>
    ${wood}</svg>
    ${positions.map(([x,y],i)=>`<div class="twig" style="left:${x/6}%;top:${y/5.3}%">
     <button data-node="${i}" data-part="flower" aria-label="${flower} · ${branches[i][0]}">${bloom}</button>
     <button data-node="${i}" data-part="fruit" aria-label="${fruit} · ${branches[i][0]}">${apple}</button>
     <button data-node="${i}" class="twigName" aria-label="${branches[i][0]}">${labels[i]}<small>${years(branches[i][1])}</small>${i===2?'<em>◆ Alex</em>':''}</button></div>`).join('')}
    <button class="roleTrunk" data-node="4">${job.title}</button>
   </div>
   <p>${t('Alex se ubica por su año en ventas. Falta confirmar su formación académica.','Alex’s position reflects one year in sales. Education is still unknown.')}</p>`;
   function show(i,part){
    const [title,n,level,practice,proof]=branches[i];
    const gap=n-1;
    const why=i===4&&index<3?explainResult(index,tools)[1]:
     (gap>0?(gap===1?t('Le falta un año de experiencia','Alex needs one more year of experience'):t('Le faltan tres años de experiencia','Alex needs three more years of experience'))+'. ':t('Alex alcanza el mínimo de experiencia. ','Alex meets the experience minimum. '))+
     (level>0?t('Falta confirmar el nivel educativo.','Education still needs to be confirmed.'):t('Tiene que demostrar las habilidades del puesto.','Alex still needs to demonstrate the skills.'));
    const dialog=$('roleSteps');
    dialog.innerHTML=`<form method="dialog"><button aria-label="${t('Cerrar','Close')}">×</button></form><h3 id="roleHeading">${title}</h3>
    <p>${years(n)} · ${level===null?names:education[level]}</p><p>${why}</p>
    ${part==='fruit'?'':`<section>${bloom}<b>${flower} · ${names}</b><p>${practice}</p></section>`}
    ${part==='flower'?'':`<section>${apple}<b>${fruit}</b><p>${proof}</p></section>`}`;
    dialog.querySelector("button").onclick=e=>{e.preventDefault();dialog.close()};
    dialog.showModal();
   }
   $('roleCrown').onclick=e=>{
    const target=e.target.closest('[data-node],[data-limb]');
    if(target)show(+(target.dataset.node??target.dataset.limb),target.dataset.part);
   };
  }
  return {markup,bind(){$('treeTarget').onchange=draw;draw()}};
 }
 const visual=step===3?orchard():null;
 function careerTree(){
  const branches=[
   ['base',t('Hoy · Excel','Today · Excel'),[examples[0]]],
   ['sql','+ SQL',unlocked.filter(p=>p.needs.length===1&&p.needs.includes('query'))],
   ['bi','+ Power BI',unlocked.filter(p=>p.needs.length===1&&p.needs.includes('dashboard'))],
   ['both','SQL + Power BI',unlocked.filter(p=>p.needs.length===2)],
   ['later',t('🔒 Falta experiencia','🔒 Experience gap'),examples.slice(1)]
  ].filter(([, ,jobs])=>jobs.length);
  return `<div class="alexTree">
   <strong class="alexRoot">Alex · ${t('1 año en ventas','1 year in sales')} · Excel</strong>
   <div class="alexBranches">${branches.map(([key,label,jobs],i)=>`
    <div class="alexBranch ${key}" style="--delay:${i*110}ms">
     <b>${label}</b>
     ${jobs.map(job=>{
      const why=job.years?explainResult(examples.indexOf(job),job.tools)[1]:
       t('Alex cumple el año de experiencia. Para demostrar lo practicado, probá esta tarea.','Alex meets the one-year requirement. Try this task to show what you practiced.');
      return `<details><summary>${job.title}</summary>${sampleWhy(job)}<p>${why}</p><p>${job.proof||job.task}</p></details>`;
     }).join('')}
    </div>`).join('')}</div></div>`;
 }
 const discovery=step===3?`<div class="demoDiscovery">
 <h2>${t('El árbol de Alex','Alex’s job tree')} · ${unlocked.length} ${t('puestos nuevos','new roles')}</h2>
 <p>${t('Abrí cada puesto para ver qué cambió con la práctica y qué falta demostrar.','Open a role to see what changed with practice and what Alex still needs to demonstrate.')}</p>
 ${visual.markup}
 ${careerTree()}
 <h2>${t('Los tres puestos iniciales','The original three roles')}</h2>
 <p>${t('Antes → después · Solo simulamos herramientas. Alex sigue teniendo un año de experiencia.','Before → after · Only tool matches change. Alex still has one year of experience.')}</p></div>`:'';
 const names=[t('Puestos','Roles'),t('Requisitos','Requirements'),t('Práctica','Practice'),t('Resultado','Results')];
 const hours=selected.reduce((a,k)=>a+lessons[k].hours,0);
 document.body.dataset.screen='start';
 document.title='Express · '+titles[step];
 $('header').innerHTML=welcomeHeader();
 drawTray();
 const actions=`<div class="demoActions">${step?`<button class="xpSwitch" id="xpPrev">← ${step===3?t('Otra simulación','Try again'):t('Atrás','Back')}</button>`:''}
 <button class="primary" id="xpNext" ${step===2&&!selected.length?'disabled':''}>${[titles[1],titles[2],t('Simular el cambio','Simulate change'),t('Probar con mi CV','Try my résumé')][step]} →</button></div>`;
 $('main').innerHTML=`<section class="xpForm xpGuide demo">
 <div class="demoTop"><button class="xpSwitch" data-do="start">← ${t('Inicio','Home')}</button>
 <ol>${names.map((n,i)=>`<li ${i===step?'aria-current="step"':''} class="${i<=step?'done':''}"><span>${i<step?'✓':i+1}</span>${n}</li>`).join('')}</ol></div>
 <div class="demoIntro"><div><small>EXPRESS &nbsp; / &nbsp; ${t('DEMO SIN CV','SAMPLE PROFILE')}</small><h1 tabindex="-1">${titles[step]}</h1></div>
 <div class="demoAlex"><img src="journey-batan.svg" alt=""><div><b>Alex · ${t('Analista de ventas','Sales analyst')}</b><br>${t('Perfil ficticio · 1 año · Excel','Fictional profile · 1 year · Excel')}</div></div></div>
 <div class="demoFiction">${t('Simulación · Todos los puestos son ficticios.','Simulation · All roles are fictional.')}</div>
 ${step===3?actions:""}
 ${step===2?`<div class="demoPlans">${plan}</div>
 <p class="demoNote" aria-live="polite"><b>${practiceLabel} · ${hours} h</b> · ${unlocked.length} ${t('puestos nuevos en la simulación','new roles in the simulation')}<br>${t('Elegí una o ambas herramientas. Las horas de los cursos se indican aparte.','Pick one or both tools. Course durations are listed separately.')}</p>
 <details class="demoIso"><summary>${t('Curso opcional de calidad','Optional quality course')} · ISO 9001 · 8 h</summary><p>${t('Para documentar procesos y revisar errores en los reportes. Curso gratuito en inglés, con certificación opcional paga. No modifica la simulación.','Learn to document processes and review reporting errors. Free course in English with optional paid certification. This does not change the simulation.')}</p><a href="https://advisera.com/training/iso-9001-foundations-course/" target="_blank" rel="noopener noreferrer">Advisera · ISO 9001 Foundations ↗</a></details>`:
 `${discovery}<div class="demoGrid">${cards}</div>
 <p class="demoNote">${[t('El puesto de ventas junior es el más cercano. Compará qué tareas podría demostrar Alex.','Junior sales analyst is the closest match. Compare the tasks Alex could demonstrate.'),t('Las horas indican práctica inicial. Los años indican experiencia laboral.','Hours estimate starter practice. Years refer to work experience.'),'',t('Práctica simulada. No acredita dominio ni modifica tu CV.','Simulated practice does not prove proficiency or change your résumé.')][step]}</p>`}
 ${step===3?`<div class="alexFinish"><h2>${t('Este es el árbol de Alex. ¿Cómo sería el tuyo?','This is Alex’s tree. What would yours look like?')}</h2><button id="alexBuild" class="primary">${t('Construir mi JobTree','Build my JobTree')} →</button></div>`:actions}
 </section>`;
 function move(n){sampleStep=n;paintSample();document.querySelector('.xpGuide h1').focus({preventScroll:true});window.scrollTo(0,0)}
 visual?.bind();
 if(step===3)$('alexBuild').onclick=()=>$('xpNext').click();
 $('xpNext').onclick=()=>step===3?go('express'):move(step+1);
 if(step)$('xpPrev').onclick=()=>move(step-1);
 for(const button of document.querySelectorAll('[data-topic]'))button.onclick=()=>{
  const topic=button.dataset.topic;
  if(sampleTopics.has(topic))sampleTopics.delete(topic);
  else sampleTopics.add(topic);
  paintSample();document.querySelector('[data-topic="'+topic+'"]').focus({preventScroll:true});
 };
}

async function searchRoute(previous,role){
 previous.controller.abort();
 const controller=new AbortController();
 const run=expressRun={controller,profile:{...previous.profile,role},pdf:previous.pdf,coverage:previous.coverage,history:previous.history,rich:previous.rich,fileName:previous.fileName,ai:previous.ai,aiLabels:previous.aiLabels,aiFailed:previous.aiFailed,aiCause:previous.aiCause,region:expressRegion,mode:expressMode};
 Object.assign(run,{detectedLanguage:previous.detectedLanguage,cvLanguage:xpLanguage||previous.detectedLanguage,semantic:!!(previous.ai&&xpUseAI&&previous.aiLabels?.length),profileTime:previous.profileTime,profileTokens:previous.profileTokens,candidates:new Map(),tasks:[],rows:new Map(),next:0,more:true,boards:0,attempts:0});
 window.scrollTo(0,0);
 await widen(run);
}

function renderIntensity(run){
 const t=pick,control=$('xpPower');
 if(!control)return;
 const factor=run.intensity||1,expanding=!!(run.busy&&run.extension);
 control.hidden=!expanding&&(!run.done||!run.more);
 const slider=$('xpIntensity');
 slider.disabled=expanding;
 slider.style.setProperty('--fill',((factor-1)*100/19)+'%');
 slider.setAttribute('aria-valuetext','×'+factor);
 $('xpFactor').textContent='×'+factor;
 const reach=t('Hasta ','Up to ')+80*factor+t(' empresas',' companies');
 const ai=run.aiLimited?t(' · IA pausada por límite',' · AI paused due to limit'):run.semantic?t(' · IA hasta ',' · AI up to ')+40*factor+t(' avisos · usa crédito',' listings · uses credit'):t(' · Sin IA',' · No AI');
 $('xpReach').textContent=expanding?t('Tandas recibidas ','Batches received ')+run.tasks.slice(run.extension.start).filter(x=>x.received!==undefined).length+'/'+run.extension.total+ai:reach+ai;
 const stop=$('xpStopWave');
 stop.hidden=!expanding;
 stop.disabled=!!run.stopping;
 stop.textContent=run.stopping?t('Finalizando oleada…','Finishing wave…'):t('Parar tras esta oleada','Stop after this wave');
}

async function widen(run,intensity=0){
 if(run.busy||run.controller.signal.aborted)return;
 const factor=Math.min(20,Math.max(1,Math.floor(Number(intensity)||1)));
 if(intensity&&(!run.done||!run.more))return;
 run.busy=true;run.done=false;run.stopping=false;
 run.extension=intensity?{start:run.tasks.length,total:4*factor,urls:new Set([...(run.jobs||[]),...(run.related||[]),...(run.founders||[])].map(r=>r.url))}:null;
 const retryQueue=run.tasks.filter(t=>t.error&&t.received===undefined);
 const wave=async()=>{
  run.wave=(run.wave||0)+1;
  run.expanded=run.next>0;
  const missing=retryQueue.splice(0,2);
  const tasks=missing.map(t=>{
   const replacement={page:t.page,partial:t.partial};
   run.tasks[run.tasks.indexOf(t)]=replacement;
   return replacement;
  });
  while(tasks.length<2){
   const task={page:run.next++};
   tasks.push(task);run.tasks.push(task);
  }
  run.timeout=run.tasks.some(t=>t.timedOut);
  drawExpress(run);
  const primary=tasks.find(task=>task.page===0);
  if(primary&&run.region){
   await scanBatch(run,primary);
   if(run.controller.signal.aborted)return;
   await Promise.all(tasks.filter(task=>task!==primary).map(task=>scanBatch(run,task)));
  }else await Promise.all(tasks.map(task=>scanBatch(run,task)));
  run.interrupted=tasks.every(task=>task.more==null);
  if(run.interrupted){

   run.stopping=true;
   run.more=true;
  }else run.more=tasks.at(-1).more??tasks[0].more;
 };
 if(run.extension){
  for(let i=0;i<factor&&run.more&&!run.stopping;i++){
   await wave();
   if(run.controller.signal.aborted)return;
   if(run.more&&!run.stopping)await wave();
   if(run.controller.signal.aborted)return;
   if(run.semantic&&!run.stopping&&!run.aiLimited&&run.candidates.size)await reviewExpress(run);
   if(run.controller.signal.aborted)return;
  }
 }else{
  await wave();
  if(run.controller.signal.aborted)return;
  const review=run.semantic&&!run.review?reviewExpress(run):null;
  if(run.more&&!run.stopping)await wave();
  await review;
  if(run.controller.signal.aborted)return;
  if(run.more&&!run.stopping&&run.wave===2&&run.review?.extra?.length)await wave();
  if(run.controller.signal.aborted)return;
 }
 run.interrupted=run.tasks.some(t=>t.error&&t.received===undefined);
 run.more ||= run.interrupted;
 run.done=true;run.busy=false;run.offline=!run.boards;
 drawExpress(run);
}

// A busy board can take longer than 25s. Reset idle timeout on chunks, with a 2 minute safety limit per attempt.
async function readRadarBatch(run,task,body){
 const parent=run.controller.signal;
 for(let attempt=0; ;attempt++){
  parent.throwIfAborted();
  const idle=new AbortController();
  let timer;
  function arm(){
   clearTimeout(timer);
   timer=setTimeout(()=>idle.abort(new DOMException('Radar stalled','TimeoutError')),35000);
  }
  try{
   arm();
   const res=await fetch('/api/agent?op=express',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/x-ndjson'},signal:AbortSignal.any([parent,idle.signal,AbortSignal.timeout(120000)]),body});
   if(!res.ok)throw Object.assign(Error('Radar '+res.status),{status:res.status});
   const reader=res.body.pipeThrough(new TextDecoderStream()).getReader();
   let buffer='',result;
   while(true){
    const {done,value}=await reader.read();
    if(value)arm();
    buffer+=value||'';
    const lines=buffer.split('\n');buffer=done?'':lines.pop();
    for(const line of lines){
     if(!line.trim())continue;
     const event=JSON.parse(line);
     if(Array.isArray(event.partial)){
      task.partial??=new Map();
      for(const r of event.partial){
       if(!r?.title?.trim()||!/^https:\/\//i.test(r.url)||run.mode&&!run.mode.split('+').includes(r.mode))continue;
       const key=r.url;
       task.partial.set(key,r);
      }
      run.live=true;
      if(event.partial.length){rankExpress(run);drawExpress(run)}
      else updateRadar(run);
     }else if(event.progress){task.stats=event.progress;updateRadar(run)}
     else result=event;
    }
    if(done)break;
   }
   if(!result?.rows)throw Error();
   return result;
  }catch(error){
   parent.throwIfAborted();
   const busy=error.status===429;
   if(attempt>=(busy?4:1)||error.status&&error.status<500&&!busy){
    throw idle.signal.reason||error;
   }
   clearTimeout(timer);
   task.retrying=true;
   task.stats=null;
   updateRadar(run);
   await new Promise(resolve=>setTimeout(resolve,1000*2**attempt));
   task.retrying=false;
  }finally{clearTimeout(timer)}
 }
}

function taskOverlap(profile,row){
 if(!profile.proof||!row.excerpt||founderPath(profile.role[0]))return false;
 const route=new Set([...profile.role[3],...expressSkills(profile.role.slice(0,2).join(' '))]);
 const keys=expressSkills(row.excerpt).filter(k=>profile.proof[k]&&!profile.proof[k].title);
 return keys.length>=2&&keys.some(k=>route.has(k));
}

async function scanBatch(run,task){
 const {controller,profile}=run;
 try{
  const result=await readRadarBatch(run,task,JSON.stringify({value:profile.role[0],paths:profile.role[5]||{},semantic:!!run.semantic&&!run.aiLimited,extra:[...new Set([...(run.cvLanguage==='es'&&/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ -]{3,60}$/.test(profile.role[1])?[profile.role[1]]:[]),...(run.review?.extra||[])])].slice(0,3),region:run.region,mode:run.mode,page:task.page,aiTraining:profile.keys.includes('llm')&&/^creative trainer$/i.test(profile.role[0])}));
  task.partial=null;
  task.more=result.more;task.failed=result.attempts-result.boards;
  task.stats={finished:result.attempts,total:result.attempts,sources:[]};
  task.received=result.rows.length;task.merged=result.merged||0;task.trimmed=result.trimmed||0;
  task.audit=result.audit||{};
  task.sources=result.sources||[];
  task.failures=result.failedSources||[];
  run.variants=[...new Set([...(run.variants||[]),...(result.variants||[])])];
  run.boards+=result.boards;run.attempts+=result.attempts;
  run.inventory??=new Map();
  run.origins??=new Map();
  for(const r of [...result.inventory||[],...result.candidates||[],...result.rows]){
   if(!r?.title||!/^https:\/\//i.test(r.url))continue;
   if(run.mode&&!run.mode.split('+').includes(r.mode)&&r.reason!=='mode')continue;
   if(!run.origins.has(r.url))run.origins.set(r.url,new Set());
   if(r.source)run.origins.get(r.url).add(r.source);
   if(!run.inventory.has(r.url)||r.excerpt)run.inventory.set(r.url,r);
  }
  for(const r of result.candidates||[]){
   if(!run.inventory.has(r.url)||run.mode&&!run.mode.split('+').includes(r.mode))continue;
   if(run.semantic&&!run.aiLimited&&!run.reviewedUrls?.has(r.url))run.candidates.set(r.url,r);
   if(!run.rows.has(r.url)&&taskOverlap(profile,r))run.rows.set(r.url,{...r,branch:'parallel',taskMatch:true});
  }
  for(const r of result.rows){
   if(typeof r?.title!=='string'||!r.title.trim()||!/^https:\/\//i.test(r.url||''))continue;
   if(run.mode&&!run.mode.split('+').includes(r.mode))continue;
   const key=r.url;
   if(!run.rows.has(key)||run.rows.get(key).taskMatch)run.rows.set(key,r);
   else task.duplicates=(task.duplicates||0)+1;
  }
  rankExpress(run);
  for(const r of run.jobs||[])run.candidates?.delete(r.url);
  if(run.semantic&&!run.aiLimited)for(const r of run.related||[]){
   if(!r.access&&!r.specialty&&!run.reviewedUrls?.has(r.url)&&r.excerpt)run.candidates.set(r.url,r);
  }

 }catch(error){task.error=true;task.processingError=task.received!==undefined;task.timedOut=error.name==='TimeoutError';run.timeout ||= task.timedOut;run.jobs ||= []}
 finally{task.done=true;if(!controller.signal.aborted)drawExpress(run)}
}

function detectResumeLanguage(text){
 const words=normalizar(text).split(' ');
 const markers={es:'experiencia educacion formacion proyectos gestion para habilidades de las del',en:'experience education skills projects management and the with for',pt:'experiencia formacao projetos gestao para habilidades em dos com',fr:'experience competences formation projets gestion les des avec pour',de:'berufserfahrung ausbildung kenntnisse projekte und der die mit fur'};
 const scores=Object.entries(markers).map(([k,str])=>[k,str.split(' ').filter(w=>words.includes(w)).length]).sort((a,b)=>b[1]-a[1]);
 return scores[0][1]>=3&&scores[0][1]>scores[1][1]?scores[0][0]:'';
}
function accessCheck(r,region,nationality='',cvLanguage=''){
 const raw=[r.title,r.excerpt,r.core,r.requirement,...Object.values(r.evidence||{})].filter(Boolean).join('\n');
 const lang=raw.match(/(?:fluent|native|advanced|proficient|professional proficiency)(?: level)?(?: in)? (?:english|spanish|german|portuguese|french)|(?:english|spanish|german|portuguese|french|ingl[eé]s|español|alem[aá]n|franc[eé]s|portugu[eé]s)(?: level)?(?: is)? (?:required|mandatory|avanzado|fluido|obligatorio|[abc][12])|(?:must|please) (?:submit|send|provide).{0,35}(?:resume|cv).{0,15}(?:english|spanish|german|french|portuguese)/i);
 if(lang){
  r.languageRule=lang[0];
  const expected=[['en',/english|ingl[eé]s/i],['es',/spanish|español/i],['de',/german|alem[aá]n/i],['fr',/french|franc[eé]s/i],['pt',/portuguese|portugu[eé]s/i]].find(x=>x[1].test(lang[0]))?.[0];
  r.translate=/resume|\bcv\b/i.test(lang[0])&&cvLanguage&&expected!==cvLanguage;
 }
 const us=/must be (?:an? )?(?:u\.?s\.?|united states) citizen|(?:u\.?s\.?|united states) citizens? only|(?:u\.?s\.?|united states) citizenship (?:is )?required/i.test(raw);
 if(us&&!/citizenship (?:is )?not required/i.test(raw))r.citizenStatus=nationality==='US'?'declared':nationality?'verify':'unknown';
 const citizen=raw.match(/(?:must be (?:a |an )?|requires? |only )?(argentinean?|argentine|argentinian|brazilian|british|american|canadian|australian|german|spanish|mexican|french|indian|italian) (?:citizenship (?:is )?(?:mandatory|required)|citizens? only|citizen required)|(?:ciudadan[ií]a|nacionalidad) (argentina|brasileña|española|mexicana|italiana|estadounidense) (?:obligatoria|requerida)/i);
 if(citizen){
  const code={argentine:'AR',argentinean:'AR',argentinian:'AR',argentina:'AR',brazilian:'BR',brasilena:'BR',british:'GB',american:'US',estadounidense:'US',canadian:'CA',australian:'AU',german:'DE',spanish:'ES',espanola:'ES',mexican:'MX',mexicana:'MX',french:'FR',indian:'IN',italian:'IT',italiana:'IT'}[normalizar(citizen[1]||citizen[2])];
  r.citizenStatus=!nationality?'unknown':(nationality==='Argentina'?'AR':nationality)===code?'declared':'verify';
  return citizen[0];
 }
 const rules=[
 /(?:citizenship required|must be (?:an? )?(?:u\.?s\.?|united states|eu|british|canadian) citizen|citizens? only|ciudadania obligatoria|security clearance required)/i,
 /(?:must (?:reside|live|be (?:based|located)) in|residencia (?:obligatoria|requerida) en|only (?:open|available) to (?:residents|candidates)|authorized to work in|work authorization required|permiso de trabajo|US only|US residents only|exclusivamente residentes)/i,
 /(?:no visa sponsorship|cannot sponsor|no sponsorship|sin patrocinio)/i
 ];
 for(const re of rules){
  const m=re.exec(raw);
  if(m&&!/\b(?:no|not|without)\s*$/i.test(raw.slice(Math.max(0,m.index-12),m.index))&&!/^\s*(?:is )?not required/i.test(raw.slice(m.index+m[0].length))){
   return raw.slice(m.index,m.index+145).split('\n')[0];
  }
 }
 if(r.citizenStatus)return raw.match(/.{0,35}(?:citizenship|citizens?\b).{0,60}/i)?.[0]||'US';
 if(r.mode==='remote'&&/\b(?:this (?:position|role) is (?:strictly )?(?:on[- ]?site|hybrid)|not (?:a )?remote (?:role|position)|must (?:work|be) on[- ]?site|presencial obligatorio|modalidad h[ií]brida)\b/i.test(raw))return 'Remote ↔ Hybrid / On-site';
 if(r.mode==='remote'){
  const zone=raw.match(/(?:overlap|must work|working hours|time zone|timezone|franja horaria|huso horario|horario de).{0,65}(?:UTC|GMT|[ECMP][DS]T|CEST|CET|IST|Pacific|Eastern|Central|Europe|Madrid|Buenos Aires)\b(?:\s*[+-]\s*\d{1,2})?|\b(?:UTC|GMT|[ECMP][DS]T|CEST|CET|IST) (?:hours|overlap|time zone)/i);
  if(zone)return zone[0];
 }
 if(r.scope==='Remote ?')return pick('Sin pa\u00eds indicado','Country not specified');
 if(r.scope&&r.scope!=='Worldwide')return r.scope;
 if(r.translate)return r.languageRule;
 if(region&&region!=='US'&&/\b(CONUS|US[- ]based only|US[- ]only)\b/i.test(raw))return 'CONUS / US';
 return '';
}
function bridgeEvidence(profile,row,focus){
 const title=normalizar(row.title);
 if(/\b(senior|principal|head|lead|director|iii|iv)\b/.test(title)&&!/\b(assistant|associate|junior|jr)\b/.test(title))return null;
 const shared=row.same.find(k=>profile.proof?.[k]&&!focus.includes(k))||row.same.find(k=>profile.proof?.[k]);
 if(!shared)return null;
 if(focus.includes('project')&&!/project|program|delivery|pmo|proyecto|coordinat/.test(title))return null;
 const target=focus.find(k=>row.signals.includes(k))||row.transfers.find(x=>focus.includes(x.to))?.to;
 if(!target)return null;
 const line=(row.excerpt||'').split(/[.\n]/).find(x=>x.length>15&&expressSkills(x).includes(target));
 if(!line)return null;
 return {shared,target,quote:line.trim().slice(0,200)};
}
function rankExpress(run){
  const matches=[],seen=new Set();
  run.rankErrors=0;run.discarded=[];
  const visible=new Map(run.rows);
  for(const task of run.tasks||[])for(const [key,row] of task.partial||[]){
   if(!visible.has(key))visible.set(key,row);
  }
  for(const row of visible.values()){
   try{
    if(seen.has(row.url))continue;
    const [match]=expressMatch(run.profile,[row]);
    seen.add(row.url);
    if(match)matches.push(match);
    else run.discarded.push({...row,reason:expressAgents.opportunity(row).kind});
   }catch{run.rankErrors++}
  }
  matches.sort((a,b)=>b.points-a.points);
  run.founders=matches.filter(r=>r.founder);
  const focus=expressSkills(run.profile.role.slice(0,2).join(' '));
  const direct=[],related=[];

  for(const r of matches){
   if(r.founder)continue;
   try{
   r.access=accessCheck(r,run.region,'',run.cvLanguage);
   // An exact occupation can be supported by a task even when its tool isn't in the title.
   const exactTitle=run.profile.role.slice(0,2).some(x=>x&&normalizar(x)===normalizar(r.title));
   const core=r.same.filter(k=>run.profile.proof?.[k]&&(!focus.length||focus.includes(k)||
     (exactTitle&&!run.profile.proof[k].title&&expressSkills(r.core||r.excerpt||'').includes(k))));
   const specialty=/\b(clinical|construction|nursing|oncology|medical devices|localization|netsuite|public cloud|sap|pharmaceutical)\b/.exec(normalizar(r.title))?.[0];
   if(specialty&&!Object.values(run.profile.proof||{}).some(x=>normalizar(x.text).includes(specialty)))r.specialty=specialty;
   r.noProof=!core.length;
   if(r.access){r.branch='restricted';r.adjacent=true}
   if(r.branch==='step'){
    r.bridge=bridgeEvidence(run.profile,r,focus);
    if(!r.bridge||r.specialty){r.branch='';r.unverifiedStep=true}
   }
   if(r.noProof||r.adjacent||r.specialty)related.push(r);
   else direct.push(r);
   }catch{run.rankErrors++;r.branch='';r.noProof=true;related.push(r)}
  }
  const buckets={near:[],next:[],future:[],check:[]};
  for(const job of direct)buckets[assessPath(run.profile,job,run.history).level].push(job);
  run.jobs=['near','next','check','future'].flatMap(k=>variedResults(buckets[k]));
  run.related=variedResults(related);

}

async function expressRequest(payload,signal,notify){
 for(let attempt=0;attempt<2;attempt++){
  try{
   const response=await fetch('/api/agent?op=express-ai',{method:'POST',redirect:'error',headers:{'Content-Type':'application/json'},signal:AbortSignal.any([signal,AbortSignal.timeout(45000)]),body:JSON.stringify(payload)});
   if(response.ok)return await response.json();
   const detail=await response.json().catch(()=>({}));
   throw Object.assign(Error(),{reason:detail.error||'HTTP '+response.status,retry:[429,502,503,504].includes(response.status)});
  }catch(e){
   const reason=e.reason||(e.name==='TimeoutError'?'timeout':'network');
   if(attempt||signal.aborted||e.retry===false)throw Object.assign(e,{reason});
   if(payload.review?.version==='review-v2')throw Object.assign(e,{reason});
   if(payload.review)payload.review.jobs=payload.review.jobs.slice(0,12);
   notify(reason,payload.review?.jobs.length);
   await new Promise(resolve=>setTimeout(resolve,2200));
   signal.throwIfAborted();
  }
 }
}

async function reviewExpress(run){
 const role=run.profile.role[0],founder=founderPath(role);
 const terms=new Set(normalizar([role,run.profile.role[1],...(run.profile.role[5]?.functions||[]),...run.aiLabels.map(x=>x.label)].join(' ')).split(/\s+/).filter(x=>x.length>3));
 const score=r=>{
  const title=normalizar(r.title),text=normalizar(r.excerpt||'');
  let n=founder&&/founder|venture|entrepreneur|fundador|emprend/.test(title)?50:0;
  for(const term of terms)n+=title.includes(term)?6:text.includes(term)?1:0;
  return n+Math.min(24,r.taskScore||0);
 };
 run.attempted??=new Set();
 const sample=[...new Map([...run.candidates.values()].map(r=>[r.url,r])).values()].filter(r=>!run.reviewedUrls?.has(r.url)&&!run.attempted.has(r.url)).map(r=>[r,score(r)]).sort((a,b)=>b[1]-a[1]).slice(0,40).map(([r])=>r);

 if(!sample.length)return;
 const totals=run.reviewTotals??={sent:0,cited:0,tokens:0};
 const state=run.review={busy:true,size:sample.length,extra:run.review?.extra||[]};
 drawExpress(run);
 try{
  const jobs=sample.map(r=>{
   const parts=(r.excerpt||'').split(/\n|(?<=[.!?;])\s+/);
   const weight=text=>normalizar(text).split(' ').filter(w=>terms.has(w)).length;
   return [r.title,...parts.sort((a,b)=>weight(b)-weight(a))].join('\n').slice(0,1080);
  });
  const payload={signals:run.aiLabels,review:{role,jobs,version:'review-v2'}};
  if(run.rich)payload.context=run.history?.context||[];
  const delay=2100-(Date.now()-(run.lastReview||run.profileTime||0));
  if(delay>0)await new Promise(resolve=>setTimeout(resolve,delay));
  if(run.controller.signal.aborted)return;
  if(run.stopping)return;
  run.lastReview=Date.now();
  run.reviewedUrls??=new Set();
  for(const row of sample)run.attempted.add(row.url);
  totals.sent+=sample.length;
  const data=await expressRequest(payload,run.controller.signal,(reason,size)=>{
   state.retry=reason;state.size=size;updateRadar(run);
  });
  if(run.controller.signal.aborted)return;
  totals.tokens+=Number(data.tokens)||0;
  state.extra=data.extra||[];state.tokens=data.tokens;state.accepted=0;
  const decisions=data.decisions||data.matches?.map(m=>({...m,status:'M'}))||[];
  run.decisions??=new Map();
  for(const m of decisions){
   if(!Number.isInteger(m?.id)||decisions.filter(d=>d?.id===m.id).length!==1)continue;
   const r=sample[m.id];
   if(!r||!['M','L','U'].includes(m.status))continue;
   if(m.status!=='U'&&(!m.quote||!jobs[m.id].includes(m.quote)))continue;
   run.decisions.set(r.url,m);
   run.reviewedUrls.add(r.url);
   run.candidates.delete(r.url);
   if(m.status!=='M')continue;
   state.accepted++;
   totals.cited++;
   const key=r.url;
   if(!run.rows.has(key))run.aiAdded=(run.aiAdded||0)+1;
   run.rows.set(key,{...(run.rows.get(key)||r),aiProof:m});
  }
  rankExpress(run);
 }catch(error){state.failed=true;state.reason=error.reason||'format';if(/429|quota|limit|credit|HTTP 424/i.test(state.reason))run.aiLimited=true}
 finally{state.busy=false;drawExpress(run)}
}

function showInventory(run){
 const root=$('xpInventory');
 if(!root)return;
 if(!run.done||!run.inventory?.size){root.replaceChildren();return}
 const t=pick,shown=new Set([...run.jobs||[],...run.related||[],...run.founders||[]].map(r=>r.url));
 const rows=[...run.inventory.values()].filter(r=>!shown.has(r.url))
  .sort((a,b)=>Number(b.reason==='mode')-Number(a.reason==='mode')||(b.taskScore||0)-(a.taskScore||0));
 if(!rows.length){root.replaceChildren();return}
 const box=document.createElement('details'),summary=document.createElement('summary');
 summary.textContent=t('Otros registros del radar','Other radar records')+' · '+rows.length+t(' · Sin coincidencia confirmada',' · Unconfirmed matches');
 box.append(summary);
 const list=document.createElement('div');
 const filter=document.createElement('input');
 filter.type='search';filter.placeholder=t('Filtrar por puesto, empresa o URL','Filter by role, employer or URL');filter.setAttribute('aria-label',filter.placeholder);
 const more=document.createElement('button');more.className='jt-secondary';more.textContent=t('Mostrar más','Show more');
 const status=r=>r.reason==='detail'?t('Detalle pendiente','Details pending'):r.reason==='mode'?t('Modalidad sin confirmar','Work mode unknown'):
  ({U:t('Evidencia insuficiente','Insufficient evidence'),L:t('Prioridad baja','Lower priority'),M:t('Revisar restricciones','Check restrictions')})[run.decisions?.get(r.url)?.status]||
  (run.candidates?.has(r.url)?t('Pendiente de revisión','Pending review'):t('Sin validar para esta ruta','Unverified for this path'));
 let pos=0,filtered;
 const render=()=>{
  for(const r of filtered.slice(pos,pos+20)){
   const a=document.createElement('a');a.href=r.url;a.rel='noopener noreferrer';a.target='_blank';
   a.textContent=[status(r),r.title,r.company,r.loc,[...run.origins.get(r.url)].join(', ')].filter(Boolean).join(' · ')+' ↗';
   a.style.cssText='display:block;padding:10px 0;border-bottom:1px solid #343940';
   list.append(a);
  }
  pos+=20;more.hidden=pos>=filtered.length;
 };
 filter.oninput=()=>{pos=0;list.replaceChildren();filtered=rows.filter(r=>normalizar([r.title,r.company,r.url].join(' ')).includes(normalizar(filter.value)));render()};
 more.onclick=render;box.append(filter,list,more);filter.oninput();root.replaceChildren(box);
}

function corporateSources(run){
 const market=xpAreas()[run.region]?'All':run.region==='Argentina'?'AR':run.region||'All';
 const t=pick,ar=['Argentina','AR',''].includes(run.region);
 const links=[
  ['OpenAI','https://openai.com/careers/search/','ashby:openai'],
  ['Anthropic','https://www.anthropic.com/careers/jobs','greenhouse:anthropic'],
  ['Amazon','https://www.amazon.jobs/en/search','amazon'+market],
  ['PepsiCo','https://www.pepsicojobs.com/','pepsi'+market],
  ['Mercado Libre','https://career.mercadolibre.com/es'+(run.region==='Argentina'?'?country=Argentina':'')],
  ['NVIDIA','https://nvidia.wd5.myworkdayjobs.com/NVIDIAExternalCareerSite'],
  ['Grupo Bimbo','https://grupobimbo.com/index.php/es/unete-a-nuestro-equipo'],
  ['Coca-Cola','https://www.coca-colacompany.com/careers'],
  ['Apple','https://jobs.apple.com/en-us/search'],
  ['Microsoft','https://apply.careers.microsoft.com/careers'],
  ['Netflix','https://explore.jobs.netflix.net/careers']
 ];
 if(ar)links.push(['Personal / Telecom','https://institucional.personal.com.ar/trabajar-en-personal'],['Coca-Cola FEMSA','https://coca-colafemsa.hiringroom.com/jobs/microsite/argentina']);
 const reports=new Map(run.tasks.flatMap(x=>(x.sources||[]).map(r=>[r.name,r])));
 for(const [key,r] of reports){
  if(r.company?.length===2&&/^https:\/\/(?:job-boards\.greenhouse\.io|jobs\.smartrecruiters\.com)\/[a-z0-9]+$/i.test(r.company[1]))links.push([html(r.company[0]),r.company[1],key]);
 }
 return '<details class="xpCompanies"><summary>'+t('Portales de empresas','Company career sites')+'</summary><small>'+t('Los enlaces manuales no cuentan como consultas. Confirmá el país al abrir el portal.','Manual links are not counted as searches. Confirm the country on each site.')+'</small>'+links.map(([name,url,key])=>{
  const r=reports.get(key);
  const status=!r?t('Abrir manualmente','Open manually'):r.error?t('Consulta fallida','Query failed'):r.read+t(' registros · ',' records · ')+r.hits+t(' por título',' by title');
  return '<a href="'+url+'" target="_blank" rel="noreferrer">'+name+' ↗<small>'+status+'</small></a>';
 }).join('')+'</details>';
}
function expressMetrics(run){
 const t=pick,related=run.related||[],direct=run.jobs?.length||0,founders=run.founders?.length||0;
 const count=k=>related.filter(r=>(r.branch||'')===k).length;
 const sum=k=>run.tasks.reduce((n,x)=>n+(x[k]||0),0);
 const tiles=[[t('Ofertas totales','Total listings'),direct+related.length,'xpTotal'],[t('Con respaldo','CV evidence'),direct],[t('Roles paralelos','Parallel roles'),count('parallel')],[t('Por confirmar','To confirm'),count('restricted')],[t('Para revisar','To review'),count('')]];
 if(count('step'))tiles.push([t('Puestos puente','Stepping stones'),count('step')]);
 if(founders)tiles.push([t('Cofundación','Co-founding'),founders]);
 tiles.push([t('Descartadas','Excluded'),run.discarded?.length||0,'xpExcluded']);
 return {tiles,merged:sum('merged')+sum('duplicates')+run.rows.size-new Set([...run.rows.values()].map(r=>r.url)).size,trimmed:sum('trimmed')};
}
function updateRadar(run){
 const panel=$('xpSide'),t=pick;
 if(!panel||expressRun!==run)return;
 if(typeof updateExpedition==="function")updateExpedition(run);
 const paused=run.tasks.flatMap(x=>x.sources||[]).filter(r=>r.error==="provider_paused").length;
 const partial=paused>0||run.tasks.some(x=>x.error||x.failed)||!!run.rankErrors;
 const metrics=expressMetrics(run);
 renderIntensity(run);
 const more=$('xpMoreSources');
 if(more){
  more.hidden=!run.done||!run.more||!!run.busy;
  more.disabled=more.hidden;
 }
 const kpis=$('xpKpis');
 if(kpis)kpis.innerHTML=metrics.tiles.map(([label,value,accent])=>`<div class="${accent||''}"><b>${value}</b><span>${label}</span></div>`).join('');
 const reviewed=run.tasks.filter(x=>x.received!==undefined).length;
 const total=run.tasks.length;
 const failed=run.tasks.flatMap(task=>(task.failures||[]).map(name=>({
  name,error:String(task.sources?.find(source=>source.name===name&&source.error)?.error||'')
 })));
 const variants=[...new Map((run.variants||[]).map(term=>[normalizar(term),term])).values()];
 const failureReason=code=>{
  if(code==="provider_paused")return t("Proveedor en pausa","Provider paused");
  if(code==="URLError")return t("Error de conexi\u00f3n","Connection error");
  if(code==='404')return t('Página de empleos no encontrada','Job board not found')+' (HTTP 404)';
  if(code==='429')return t('Límite de consultas','Rate limit')+' (HTTP 429)';
  if(/timeout/i.test(code))return t('Tiempo de espera agotado','Timed out');
  if(/^\d{3}$/.test(code))return 'HTTP '+code;
  return code||t('Sin respuesta','No response');
 };
 const count=run.jobs?.length||0;
 const external=run.tasks.flatMap(x=>(x.sources||[]).filter(r=>!Object.hasOwn(x.audit||{},r.name)&&r.hits>0));
 const received=run.tasks.reduce((n,x)=>n+(x.received??x.partial?.size??0),0);
 const shown=[...run.jobs||[],...run.related||[],...run.founders||[]];
 if(typeof document!=='undefined')showInventory(run);
 const bar=$('xpWave');
 if(bar){
  const added=run.extension?shown.filter(x=>!run.extension.urls.has(x.url)).length:0;
  const active=run.tasks.filter(x=>!x.done).length;
  const phase=run.tasks.find(x=>!x.done&&x.stats?.level)?.stats.level;
  const phaseName={country:t('País seleccionado','Selected country'),region:t('Región','Region'),continent:t('Continente','Continent'),general:t('Catálogo general','General catalog')}[phase];
  const label=phaseName&&!run.done?phaseName+(run.live?t(' · Avances cada 5 s',' · Updates every 5s'):''):!run.done&&run.live?t('Resultados parciales cada 5 s','Partial results every 5s'):run.done?(run.interrupted?t('Faltan tandas · Reintentá con Explorar más fuentes','Missing batches · Retry with Explore more sources'):run.stopping?t('Búsqueda pausada','Search paused'):run.more?t('Tanda completa · Quedan más fuentes','Batch complete · More sources available'):t('Búsqueda finalizada','Search finished')):active?(run.wave===1?t('Primeras coincidencias','First matches'):run.wave===3&&run.review?.extra?.length?t('Buscando títulos sugeridos por la IA','Searching AI-suggested titles'):t('Explorando más empresas','Exploring more companies')):t('Revisando resultados','Reviewing results');
  const status=t('Oleada ','Wave ')+(run.wave||1)+' · '+label+(run.review?.busy?t(' · ASI1 Mini revisa avisos',' · ASI1 Mini is reviewing listings'):'');
  const next=status+'|'+added+'|'+shown.length+'|'+run.done;
  if(bar.dataset.state!==next){
   bar.dataset.state=next;
   bar.textContent=status+' · '+shown.length+(shown.length===1?t(' visible',' visible'):t(' visibles',' visible'))+(run.extension?' · +'+added+(added===1?t(' nueva',' new'):t(' nuevas',' new')):'');
  }
 }
 const [read,eligible,hits]=run.tasks.flatMap(x=>Object.values(x.audit||{})).reduce((sum,v)=>sum.map((n,i)=>n+v[i]),[0,0,0]);
 
 panel.innerHTML=`<strong role="status">${run.done?(partial?t('Búsqueda con incidencias','Search with issues'):t('Tanda finalizada','Batch finished')):t('Buscando ofertas','Searching for jobs')}</strong>
 ${paused?`<small>PepsiCo · ${paused} ${t('consultas en pausa por un fallo de acceso al portal','queries paused after a connection failure')}</small>`:''}
 ${run.done&&partial?`<small>${run.attempts-run.boards} ${t('consultas con error','failed queries')} · ${total-reviewed} ${t('tandas sin respuesta','missing batches')} · ${(run.rankErrors||0)+run.tasks.filter(x=>x.processingError).length} ${t('errores locales','local errors')}</small>`:''}
 <small>✓ ${run.ai?'ASI1 Mini'+(run.profileTokens?' · '+run.profileTokens+' tokens':''):t('Perfil local','Local profile')+(run.aiCause?' · '+html(run.aiCause):'')} · ${t('analizado','analyzed')}</small>
 ${run.profile.role[5]?.functions?.length?`<section><b>${t('Tareas buscadas por ASI1 Mini','Tasks targeted by ASI1 Mini')}</b><small>${run.profile.role[5].functions.map(html).join(' · ')}</small></section>`:''}
 ${run.review?`<section><b>ASI1 Mini · ${t('Revisión de avisos','Job review')}</b><small>${run.reviewTotals.sent}${t(' enviados · ',' sent · ')}${run.reviewTotals.cited}${t(' con cita · ',' with evidence · ')}${run.reviewTotals.tokens} tokens · ${run.decisions?.size||0} ${t('decisiones','decisions')} · ${run.candidates?.size||0} ${t('pendientes','pending')}</small><small>${run.review.failed?t('Revisión interrumpida · ','Review interrupted · ')+html(run.review.reason):run.review.busy?(run.review.retry?t('Reintento','Retry'):t('Evaluando','Evaluating'))+' · '+run.review.size:''}</small></section>`:''}
 ${run.tasks.flatMap(x=>x.sources||[]).filter(x=>x.name==='JobTree · Supabase').map(x=>`<section><b>${t('Índice de JobTree','JobTree index')} · Supabase</b><small>${x.error?t('Índice sin respuesta. Se conservan los portales.','Index unavailable. Live results retained.'):x.hits+' '+t('coincidencias antes de combinar con portales','matches before merging with live boards')}</small></section>`).join('')}
 <section><b>${t('Balance de búsqueda','Search summary')}</b>
 <small>${reviewed}/${total} ${t('tandas recibidas','batches received')} · ${run.boards}/${run.attempts} ${t('consultas sin error','queries without errors')}</small>
 <small>${count} ${t('con respaldo del CV','with résumé evidence')} · ${run.related?.filter(r=>!r.branch).length||0} ${t('para revisar','to review')} · ${run.related?.filter(r=>r.branch==='parallel').length||0} ${t('paralelos','parallel')} · ${run.related?.filter(r=>r.branch==='step').length||0} ${t('puente','stepping stones')} · ${run.related?.filter(r=>r.branch==='restricted').length||0} ${t('con restricciones','restricted')} · ${run.founders?.length||0} ${t('de cofundación','co-founder listings')}</small>
 <small>${reviewed?t('Filtros en tandas recibidas con desglose','Filters in completed batches with reporting sources'):t('Esperando el desglose por fuente','Waiting for source reports')} · ${read} ${t('registros','records')} → ${eligible} ${t('por ubicación y modalidad','after location and work filters')} → ${hits} ${t('por título','after title filter')}</small>
 ${external.length?'<small>'+t('Otras fuentes antes de depurar','Other sources before screening')+' · '+external.map(x=>html(x.name)+' ('+x.hits+')').join(', ')+'</small>':''}
 ${run.rankErrors?'<small>'+t('Avisos con errores de clasificación','Listings with classification errors')+' · '+run.rankErrors+'</small>':''}
 <small>${received} ${t('recibidas de Radar','received from Radar')} · ${shown.length} ${t('visibles tras combinar y filtrar','shown after merging and filtering')} · ${shown.filter(x=>x.aiProof).length} ${t('con cita visible','with visible quote')}</small>
 <small>${run.aiAdded||0} ${t('añadidas por revisión de IA','added by AI review')} · ${metrics.merged} ${t('duplicados combinados','duplicates merged')} · ${metrics.trimmed} ${t('fuera del límite de resultados','beyond result limits')}</small>
 ${run.expanded&&!run.done?'<small>'+t('Ampliando la búsqueda por pocas coincidencias o por pedido.','Expanding due to limited matches or by request.')+'</small>':''}</section>
 ${run.done?corporateSources(run):''}
 ${run.tasks.map((x,i)=>{
  if(x.done&&i<run.tasks.length-2)return '';
  const a=x.stats,n=a?.total,pc=n?Math.floor(100*a.finished/n):null;
  return `<section><b>${x.error||x.failed?'!':x.done?'✓':'◌'} ${x.page?t('Empresas','Companies')+' · '+x.page:t('Radar principal','Main radar')}</b>
  <small>${x.retrying?t('Reintentando','Retrying'):x.processingError?t('Recibida con error local','Received with local error'):x.error?t('Interrumpida','Interrupted'):pc===null?t('Preparando','Preparing'):a.finished+'/'+n+' · '+pc+'%'}${x.failed?' · '+x.failed+t(' con error',' failed'):''}</small>
  ${!x.done&&a?.sources?.length?'<small>'+a.sources.slice(0,4).map(html).join(' · ')+'</small>':''}
  ${x.error?'':'<progress aria-label="'+t('Consultas','Queries')+'" max="100" '+(pc===null?'':'value="'+pc+'"')+'></progress>'}</section>`;
 }).join('')}
 <small>${t('Consultas procesadas, incluida la caché.','Queries processed, including cached data.')}</small>
 <details><summary>${t('Detalle por fuente','Source details')}</summary>${run.tasks.flatMap(x=>x.sources||[]).map(r=>'<small>'+html(r.name)+' · '+(r.error?html(String(r.error)):(r.read??'—')+' → '+r.hits)+'</small>').join('')}</details>
 ${failed.length?`<details class="xpBreakdown" id="xpFailed" ${$('xpFailed')?.open?'open':''}>
  <summary>${t('Fuentes con error','Failed sources')} (${failed.length})</summary>
  <ul>${failed.map(({name,error})=>'<li>'+html(name)+'<small>'+html(failureReason(error))+'</small></li>').join('')}</ul>
 </details>`:''}
 ${variants.length?`<details class="xpBreakdown" id="xpVariants" ${$('xpVariants')?.open?'open':''}>
  <summary>${t('Títulos y términos de búsqueda','Search titles and terms')} (${variants.length})</summary>
  <small>${t('Se usan para buscar y filtrar avisos. Cada portal admite consultas distintas.','Used to find and filter listings. Supported queries vary by source.')}</small>
  <ul>${variants.map(term=>'<li>'+html(term)+'</li>').join('')}</ul>
 </details>`:''}
`;
}

function routePages(run,term){
 if(!run.coverage||!term)return '';
 const matches=run.coverage.flatMap((page,i)=>page.some(line=>line.terms.some(k=>k.toLowerCase()===term.toLowerCase()))?[i+1]:[]);
 return matches.length?' · '+pick('pág. ','p. ')+matches.join(', '):'';
}
function coveragePanel(run){
 const pages=run.coverage,t=pick;
 if(!pages)return '';
 const count=pages.filter(p=>p.length).length;
 const sections={profile:t('Perfil','Profile'),work:t('Experiencia','Experience'),studies:t('Formación','Education'),skills:t('Aptitudes','Skills'),certificates:t('Certificaciones','Certificates'),languages:t('Idiomas','Languages')};
 return `${timelinePanel(run)}<div class="xpAudit"><b>${count}/${pages.length} ${t('páginas con texto','pages with text')}</b>
 ${count<pages.length?'<p>'+t('Lectura parcial. Revisá las páginas sin texto.','Partial extraction. Check pages without text.')+'</p>':''}
 <small>${run.aiLabels&&!run.rich?t('Solo etiquetas y su relación con fechas. El análisis de períodos quedó en local.','Only labels and date flags. Period analysis stayed local.'):run.aiLabels?t('ASI1 Mini recibe etiquetas por puesto, actividades y rangos de duración. El texto y las fechas exactas quedan en local.','ASI1 Mini receives role labels, activities and duration ranges. Text and exact dates stay local.'):t('Análisis local. Sin envío a la IA.','Local analysis. Nothing sent to AI.')}</small>
 <details><summary>${t('Revisar texto y evidencia por página','Review text and evidence by page')}</summary>
 <p>${t('El resaltado indica líneas con etiquetas detectadas. Una mención no prueba dominio. Las secciones son estimadas.','Highlighted lines contain detected labels. Mentions do not establish proficiency. Sections are estimated.')}</p>
 ${pages.map((page,i)=>`<details><summary>${t('Página','Page')} ${i+1} · ${page.length?page.length+' '+t('líneas','lines'):t('Sin texto','No text')}</summary>
 <div class="xpLines">${page.map((line,j)=>(line.section!==page[j-1]?.section?'<b>'+sections[line.section]+'</b>':'')+'<div class="'+(line.terms.length?'xpHit':'')+'">'+html(line.text)+'</div>').join('')}</div></details>`).join('')}
 </details></div>`;
}

function expressSkills(text){
 const keys=new Set(signalKeys(text)),n=normalizar(text);
 if(/\b(executive director|director[a]? ejecutiv[oa])\b/.test(n)&&!/\b(assistant|asistente|reports to|reporting to)\b/.test(n))keys.add('executive');
 if(/\b(?:project|program|delivery) (?:director|manager|management|coordinator|lead)|\b(?:direccion|liderazgo|gestion|control|seguimiento|coordinacion|lider|gerente|responsable|director[a]?|jefe|coordinador[a]?) (?:de |del )?proyectos?\b|\b(?:a cargo del|liderando|coordino|superviso|planifico|gestione|ejecute|dirigi|lidere|administro|gestionando|coordinando) (?:\w+ ){0,3}proyectos?\b|\b(?:led|managed|delivered|coordinated) (?:\w+ ){0,3}projects?\b/.test(n))keys.add('project');
 if(/\b(?:data analyst|data analysis|analista de datos|analisis de datos|analice datos|analyzed data)\b/.test(n))keys.add('analysis');
 return [...keys];
}
function attachEvidence(profile,pages){
 const proof={},mentions=new Set([...profile.mentioned,...profile.keys]);
 const lines=pages.flatMap((page,i)=>page.map(x=>({...x,page:i+1})));
 const date=/^(?:[a-z]+ (?:de )?)?(?:19|20)\d\d\s*[-–—]/i;
 const dated=x=>date.test((x?.text||'').normalize('NFKC').trim());
 const neg=/\b(never|not|no|sin experiencia|nunca|quiero|busco|aspiring|looking for|reporting to|assistant to|reports to|reportaba al|asistente de|aprendiendo|learning to|sin conocimientos)\b/;
 const action=/\b(led|built|implemented|designed|managed|developed|used|created|improved|reduced|analyzed|delivered|coordinated|integre|enseno|imparto|use|implemente|asumi|gestione|dirigi|desarrolle|lidere|utilice|reduje|optimice|cree|coordine|disene|analice|analizo|lidero|gestiono|dirijo|coordino|superviso|administro|ejecute|planifico|a cargo del|responsable de|he liderado|he gestionado|liderando|gestionando|coordinando)\b/;
 for(const [i,line] of lines.entries()){
  const next=lines[i+1],first=line.text.trim();
  const join=next&&next.section===line.section&&!dated(next)&&!dated(line)&&!/[.!?]$/.test(first)&&(/\b(de|del|con|en|using|with|of|para|los|las|el|la)$/i.test(first)||first.length>=45&&/^[a-záéíóúñ]/.test(next.text));
  const text=(join?first+' '+next.text:first).replace(/(?:digital advertising|advertising|ad) inventory|inventario publicitario/gi,'');
  const title=dated(next)||(join&&dated(lines[i+2]))||(line.pasted&&i===0&&first.length<70&&/^(?:[\wáéíóúñ ]+ )?(?:manager|analyst|engineer|designer|director|analista de datos|gerente de proyectos|director de proyectos)$/i.test(first));
  for(const clause of text.split(/[.;•]|\s+[|]\s+/)){
   const n=normalizar(clause);
   for(const k of expressSkills(clause)){
    mentions.add(k);
    if(line.section!=='work'||neg.test(n)||dated(line))continue;
    const duties=k==='project'&&/^(?:gestion|direccion|coordinacion|planificacion|seguimiento|control) de proyectos?\b/.test(n);
    if(!title&&!action.test(n)&&!duties)continue;
    if(!proof[k]||title&&!proof[k].title)proof[k]={...line,text:clause.trim(),title};
   }
  }
 }
 profile.proof=proof;profile.keys=Object.keys(proof);profile.mentioned=[...mentions].filter(k=>!proof[k]);
}

function timelinePanel(run){
 if(!run.history?.positions?.length)return '';
 const {positions,months}=run.history,t=pick;
 const undated=positions.filter(x=>!x.months).length;
 const untagged=positions.filter(x=>!x.titles.length).length;
 const count=section=>run.coverage.flat().filter(l=>l.section===section).length;
 const notes=[];
 if(undated)notes.push(t('Períodos sin precisión mensual','Periods without month precision')+' · '+undated);
 if(untagged)notes.push(t('Cargos sin etiqueta específica','Positions without a title label')+' · '+untagged);
 return '<details class="xpTimeline"><summary>'+t('Revisar trayectoria','Review experience')+' · '+positions.length+' '+t('períodos','periods')+'</summary>'+
 '<p>'+months+' '+t('meses sin duplicar períodos simultáneos. Solo se cuentan intervalos con meses identificables.','months excluding overlaps. Only intervals with identifiable months count.')+'</p>'+
 '<small>'+notes.join(' · ')+'</small>'+
 positions.map(x=>'<div><b>'+html(x.title)+'</b><small>'+html(x.period)+' · '+t('pág. ','p. ')+x.page+'</small>'+
 (x.actions.length?'<p>'+t('Posibles tareas','Possible activities')+' · '+x.actions.map(a=>html(a.line)+' ('+t('pág. ','p. ')+a.page+')').join(' / ')+'</p>':'')+
 (run.aiLabels?'<small>'+t('Etiquetas del cargo','Title labels')+' · '+(x.titles.map(i=>html(run.aiLabels[i]?.label)).join(', ')||t('Sin coincidencia','No match'))+'</small>':'')+'</div>').join('')+
 '<p>'+t('Líneas detectadas','Detected lines')+' · '+t('Formación','Education')+' '+count('studies')+' · '+t('Certificaciones','Certificates')+' '+count('certificates')+' · '+t('Idiomas','Languages')+' '+count('languages')+'</p></details>';
}
function compareEvidence(profile,row,history){
 const t=pick,ev=row.evidence||{},label=k=>html(profileSkillLabel(k));
 const snippets=row.same.filter(k=>profile.proof?.[k]).slice(0,3).map(k=>{
  const line=profile.proof[k];
  return '<p><b>'+label(k)+'</b> · '+(line.pasted?t('Texto del perfil','Profile text'):t('pág. ','p. ')+line.page)+' · '+html(line.text)+'</p>';
 });
 const sections=[
  [t('Requisito explícito','Explicit requirement'),row.requirement],
  [t('Experiencia solicitada','Experience requested'),ev.experience],
  [row.metrics?.alternative?t('Formación con alternativa de experiencia','Education with experience alternative'):t('Formación','Education'),ev.education],
  [t('Deseable','Preferred'),ev.preferred]
 ];
 const shown=new Set();
 const quotes=sections.flatMap(([heading,value])=>{
  if(!value||shown.has(value))return [];
  shown.add(value);
  return ['<p><b>'+heading+'</b> · '+html(value)+'</p>'];
 });
 const gaps=row.signals.filter(k=>!profile.keys.includes(k)&&!profile.mentioned.includes(k)).slice(0,4);
 const review=row.signals.filter(k=>profile.mentioned.includes(k)).slice(0,4);
 return pathPanel(profile,row,history)+requirementGaps(row,history?.months>0?history.months:null)+'<details><summary>'+t('Comparar con mi perfil','Compare with my profile')+'</summary>'+
 (snippets.join('')||'<p>'+t('No se identificó evidencia directa en un cargo o tarea.','No direct evidence identified in a role or task.')+'</p>')+
 row.transfers.slice(0,2).map(x=>'<p>'+t('Posible transferencia','Possible transfer')+' · '+label(x.from)+' → '+label(x.to)+'</p>').join('')+
 (review.length?'<p>'+t('Nivel por confirmar','Level to confirm')+' · '+review.map(label).join(', ')+'</p>':'')+
 (gaps.length?'<p>'+t('En el aviso, sin evidencia en el CV','Mentioned in posting, not found in résumé')+' · '+gaps.map(label).join(', ')+'</p>':'')+
 (quotes.join('')||'<p>'+t('Verificá los requisitos en la fuente original.','Check requirements in the original posting.')+'</p>')+'</details>';
}
let xpReady=false;
function xpAreas(){
 return {'north-america':pick('Am\u00e9rica del Norte','North America'),'central-america':pick('Am\u00e9rica Central','Central America'),'south-america':pick('Am\u00e9rica del Sur','South America'),caribbean:pick('Caribe','Caribbean'),europe:pick('Europa','Europe'),asia:'Asia',africa:pick('\u00c1frica','Africa'),oceania:pick('Ocean\u00eda','Oceania')};
}
function xpPlace(){return xpAreas()[expressRegion]||(!expressRegion?pick('Todos los países','All countries'):expressRegion==='Argentina'?'Argentina':new Intl.DisplayNames([language],{type:'region'}).of(expressRegion))}
function xpModes(){return (expressMode||'').split('+').map(m=>arrangements()[m]).join(' + ')}



async function readLocalCV(file,signal){
 const pdf=await import('/vendor/pdf.min.mjs');
 pdf.GlobalWorkerOptions.workerSrc='/vendor/pdf.worker.min.mjs';
 const task=pdf.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,disableFontFace:true,useSystemFonts:false});
 const pages=[];
 try{
  const doc=await task.promise;
  if(doc.numPages>20)throw Error();
  for(let n=1;n<=doc.numPages;n++){
   signal.throwIfAborted();
   const page=await doc.getPage(n),content=await page.getTextContent();
   pages.push(content.items.map(item=>(item.str||'')+(item.hasEOL?'\n':' ')).join(''));
   page.cleanup();
   if(pages.join('').length>80000)throw Error();
  }
  if(pages.join('').trim().length<40)throw Error();
 }finally{await task.destroy()}
 signal.throwIfAborted();
 const worker=new Worker('/vendor/history.mjs',{type:'module'});
 let timer,abort;
 try{return await new Promise((resolve,reject)=>{
  abort=()=>reject(Error());timer=setTimeout(abort,30000);
  signal.addEventListener('abort',abort,{once:true});
  worker.onerror=abort;worker.onmessage=e=>e.data.error?abort():resolve(e.data);
  worker.postMessage(pages);
 })}finally{clearTimeout(timer);signal.removeEventListener('abort',abort);worker.terminate()}
}
