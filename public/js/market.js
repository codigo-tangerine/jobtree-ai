const semanticReviews=new WeakMap(),pendingReviews=new WeakSet(),reviewErrors=new WeakSet();
const reviewKey=()=>JSON.stringify([language,learning.known]);
function reviewFor(row){
 const result=semanticReviews.get(row);
 return result?.key===reviewKey()?result:null;
}
function reviewButton(tree){
 const remaining=tree.rows.filter(r=>!reviewFor(r)).length;
 const busy=pendingReviews.has(tree);
 return '<div class="oppCheck" role="status"><strong>ASI1 Mini · '+(tree.rows.length-remaining)+' / '+tree.rows.length+' '+pick('revisados','reviewed')+'</strong> '+
 (remaining?'<button class="secondary" id="reviewJobs" '+(busy?'disabled':'')+'>'+ (busy?pick('Revisando…','Reviewing…'):pick('Analizar avisos','Review listings')+' · '+Math.min(12,remaining))+'</button><p>'+pick('Envía categorías de tu perfil y extractos de avisos. Consume crédito de IA.','Sends profile categories and listing excerpts. Uses AI credit.')+'</p>':'')+
 (reviewErrors.has(tree)?'<p>'+pick('Quedan avisos sin validar. Se mantienen las reglas locales. Podés reintentar.','Some listings could not be verified. Local checks remain available. Retry when ready.')+'</p>':'')+'</div>';
}
document.addEventListener('click',async e=>{
 if(!e.target.closest('#reviewJobs'))return;
 const tree=currentAdvice()?.tree;
 if(!tree||pendingReviews.has(tree))return;
 const rows=tree.rows.filter(r=>!reviewFor(r)).sort((a,b)=>Number(validateOpportunity(b).kind==='unknown')-Number(validateOpportunity(a).kind==='unknown')).slice(0,12);
 const key=reviewKey();
 pendingReviews.add(tree);reviewErrors.delete(tree);drawMap();
 try{
  const jobs=rows.map(r=>(r.title+'\n'+(r.excerpt||'')).replace(/\S+@\S+|https?:\/\/\S+/g,'…').slice(0,4150));
  const res=await fetch('/api/agent?op=review-jobs',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({lang:language,tags:learning.known.slice(0,60),jobs}),signal:AbortSignal.timeout(75000)});
  if(!res.ok)throw Error();
  const {results}=await res.json();
  rows.forEach((row,i)=>{
   const result=results[i+1];
   if(result)semanticReviews.set(row,{...result,key});
   else reviewErrors.add(tree);
  });
 }catch{reviewErrors.add(tree)}
 finally{pendingReviews.delete(tree);if(currentAdvice()?.tree===tree)drawMap()}
});
// Local triage. The original excerpt remains the source of truth.
const opportunityKinds={
 job:['Posible empleo','Likely employment'],
 unknown:['Vínculo por confirmar','Unclear arrangement'],
 independent:['Trabajo independiente','Independent work'],
 venture:['Emprendimiento','Venture building'],
 capital:['Participación con inversión','Investment opportunity']
};
function validateOpportunity(row){
 const lines=[row.title||'',...(row.excerpt||'').split(/\n|(?<=[.!?])\s+/)].map(x=>x.trim()).filter(Boolean);
 const find=re=>lines.find(x=>re.test(x));
 const money=lines.find(x=>/personal investment|inversi[oó]n personal|investment of [€$£]|invest your own|eigenkapital erforderlich/i.test(x)&&!/\b(no|without|sin|kein)\b.{0,25}(investment|inversi[oó]n|eigenkapital)|not required/i.test(x));
 const tests=[
 ['capital',money||find(/management buy[- ]in|must invest|capital contribution required|aporte de capital obligatorio/i)],
 ['venture',/^(?:technical |commercial |business |cto |ceo )?(?:co[- ]?founder|cofundador|mitgründer|founder in residence)\b/i.test(row.title)?row.title:find(/equity[- ]only|join as (?:a )?co[- ]?founder|solo a cambio de participaci[oó]n/i)],
 ['independent',find(/own practice|independent practice|independent contractor|self-employed|freelanc(?:e|er)\b|por cuenta propia|profesional independiente|aut[oó]nomo\b|freiberuflich|selbstständig/i)],
 ['job',find(/full[- ]time|part[- ]time|permanent position|employment contract|we are (?:hiring|looking for)|will report to|relaci[oó]n de dependencia|contrato laboral|jornada completa|festanstellung|vollzeit/i)]
 ];
 const [kind,why]=tests.find(([,proof])=>proof)||['unknown',''];
 const checks=[],seen=new Set();
 for(const line of lines.slice(1)){
  const pref=/preferred|preferencia|preferid|idealmente|ideally|nice to have|desirable|deseable|von vorteil|wünschenswert|a plus|an advantage/i.test(line);
  const waived=/\b(?:not required|no .* required|not mandatory|no es obligatorio|no excluyente|nicht erforderlich|not essential)\b/i.test(line)&&!/no sponsorship/i.test(line);
  const hard=!waived&&/\b(must|required|mandatory|only applicants|no sponsorship|imprescindible|obligatori[oa]|excluyente|deber[aá]s|erforderlich|zwingend)\b/i.test(line)&&!/(not|no|nicht) (required|mandatory|es obligatorio|erforderlich)/i.test(line);
  const signal=/\d+\+?\s*(years|a[nñ]os|jahre)|fluency|fluent|work auth|work permit|visa sponsorship|travel (?:is |to |up to |required)|regular travel|based in|location:|viaj|residir|permiso de trabajo|bereitschaft|deutschkenntnisse|(?:deep|extensive) experience/i.test(line);
  if(waived&&!pref||!hard&&!pref&&!signal)continue;
  const type=pref&&hard?'check':pref?'pref':hard?'hard':'check';
  if(!seen.has(line)){checks.push({type,line});seen.add(line)}
 }
 checks.sort((a,b)=>['hard','check','pref'].indexOf(a.type)-['hard','check','pref'].indexOf(b.type));
 const ai=reviewFor(row);
 // Never promote a flagged non-employment listing into the employment tree.
 const resolved=ai&&(kind==='unknown'||ai.kind==='capital'||kind==='job'&&ai.kind!=='unknown')?ai.kind:kind;
 return {kind:resolved,why:resolved===kind?why:ai.quote,checks,ai};
}
function opportunityPanel(row,detail=false){
 const {kind,why,checks,ai}=validateOpportunity(row);
 const fit={relevant:pick('Afinidad posible','Potential fit'),adjacent:pick('Afinidad parcial','Partial fit'),unclear:pick('Evidencia insuficiente','Insufficient evidence')};
 const label={hard:pick('Posible requisito obligatorio','Potential requirement'),pref:pick('Preferencia','Preference'),check:pick('Por confirmar','Verify')};
 const clip=(line,n)=>html(line.length>n?line.slice(0,n)+'…':line);
 const caution=kind==='capital'?pick('Puede requerir dinero propio.','May require personal funds.'):kind==='independent'?pick('Confirmá cómo se consiguen y cobran los proyectos.','Check how projects are sourced and paid.'):kind==='venture'?pick('Confirmá sueldo y participación.','Check salary and equity.'):'';
 const example=checks.find(c=>c.type!=='pref');
 return '<div class="oppCheck '+kind+'"><strong>'+pick(...opportunityKinds[kind])+'</strong>'+
 (ai?'<p><b>ASI1 Mini · '+fit[ai.fit]+'</b> · '+html(ai.reason)+'</p>'+(detail?'<p>“'+html(ai.quote)+'”</p>':''):'')+
 (caution?'<p>'+caution+'</p>':'')+
 (detail?((why?'<p>'+html(why)+'</p>':'')+checks.map(c=>'<p><b>'+label[c.type]+'</b> · '+html(c.line)+'</p>').join('')+
 '<p>'+pick('Verificá el texto completo antes de decidir. La falta de datos no descarta tu perfil.','Check the full text before deciding. Missing evidence does not rule you out.')+'</p>'):
 (example?'<p>'+label[example.type]+' · '+clip(example.line,120)+'</p>':''))+'</div>';
}
'use strict';
// Extra profile signals are local and do not imply completed coursework.
const marketSkills={
 videoEditing:['Edición de video','Video editing',/video edit(?:or|ing)|edicion de video|videoschnitt/],
 premiere:['Premiere Pro','Premiere Pro',/premiere pro/],
 effects:['After Effects','After Effects',/after effects/],
 creative:['Dirección de arte','Art direction',/art direction|art director|director de arte|direccion de arte/],
 visual:['Diseño gráfico','Graphic design',/graphic design(?:er)?|diseno grafico|disenador grafico/],
 teaching:['Docencia','Teaching',/teaching|teacher|docente|docencia|profesor|catedratico/],
 research:['Investigación','Research',/research|investigacion|investigador/],
 curriculum:['Diseño curricular','Curriculum design',/curriculum design|curriculum development|diseno curricular|diseno instruccional/],
 facilitation:['Facilitación de talleres','Workshop facilitation',/facilitate workshops|facilitar talleres|facilitacion de talleres|facilitation/],
 excel:['Excel','Excel',/excel/],logistics:['Logística','Logistics',/logistics?|logistica|distribucion/],
 stock:['Inventarios','Inventory',/inventory|inventarios?|stock control/],
 warehouse:['Gestión de almacenes','Warehouse operations',/wms|warehouse management|gestion de almacenes/],
 erp:['Sistemas ERP','ERP systems',/erp|sap|odoo/],strategy:['Transformación digital','Digital transformation',/digital transformation|transformacion digital/],
 teams:['Liderazgo de equipos','Team leadership',/team leadership|manage a team|liderazgo de equipos|gestion de equipos|liderar equipos/],
 ux:['Diseño de producto','Product design',/product design(?:er)?|diseno de producto|ux design(?:er)?/],
 trainingPeople:['Capacitación','Staff training',/staff training|capacitacion|facilitador|formacion de equipos/],
 advisory:['Consultoría','Consulting',/consulting|consultoria|consultor|consultant/],
 innovation:['Innovación','Innovation',/innovation|innovacion/],
 talent:['Gestión del talento','Talent management',/talent management|gestion del talento/],
 marketing:['Marketing digital','Digital marketing',/marketing digital|digital marketing/]
};
for(const [k,[skill,en,pattern]] of Object.entries(marketSkills)){
 lessons[k]={skill,pattern};
}
function companyName(name){
 return ({andurilindustries:'Anduril Industries',weee:'Weee!',doordashusa:'DoorDash',shipbobinc:'ShipBob',hellofresh:'HelloFresh',scaleai:'Scale AI'})[name]||name[0].toUpperCase()+name.slice(1);
}
function signalKeys(text){
 const t=normalizar(text);
 return Object.keys(lessons).filter(k=>new RegExp('\\b(?:'+lessons[k].pattern.source+')\\b','i').test(t));
}
const fitCache=new WeakMap();
function marketFit(row){
 if(fitCache.get(row)?.profile===learning.known.join(','))return fitCache.get(row);
 const signals=signalKeys(row.core??row.excerpt).filter(k=>k!=='innovation'||/innovation management|gestión de innovación/i.test(row.excerpt));
 const same=signals.filter(k=>learning.known.includes(k));
 const review=signals.filter(k=>!learning.known.includes(k));
 const result={same,review,profile:learning.known.join(',')};
 fitCache.set(row,result);return result;
}
function liveCard(r,main=false){
 if(state.view==='compactTree'){
  const body=`<small>${locationLine(r)}</small><h3>${html(r.title)}</h3>`;
  const cls='liveCard compactJob'+(main?' liveRoot':'');
  return /^https:\/\//i.test(r.url)?`<a class="${cls}" href="${html(r.url)}" target="_blank" rel="noopener noreferrer">${body}</a>`:`<article class="${cls}">${body}</article>`;
 }
 const {same,review}=marketFit(r);
 const tags=(keys)=>keys.slice(0,5).map(k=>html(profileSkillLabel(k))).join(' · ');
 return `<article class="liveCard ${main?'liveRoot':''}">
 <small>${locationLine(r)}</small>
 <h3>${html(r.title)}</h3>
 <a class="sourceLink" target="_blank" rel="noopener noreferrer" href="${html(r.url)}">${html(r.source||'Greenhouse')} ↗</a>
 ${r.keywordMatch?'<small>'+ (r.keywordMatch==='title'?pick('Coincidencia en el título','Title match'):pick('Coincidencia en la descripción','Description match'))+'</small>':''}
 ${opportunityPanel(r)}
 ${distancePanel(r)}
 ${same.length?`<p class="liveFit">${pick('En común','In common')} · ${tags(same)}</p>`:''}
 ${review.length?`<p>${pick('Para revisar','Check against your profile')} · ${tags(review)}</p>`:''}
 ${!same.length&&!review.length?`<p>${pick('Sin coincidencias claras en los temas detectados.','No clear matches in the detected skills.')}</p>`:''}
 <button class="textBtn" data-live="${r.id}">${pick('Ver requisitos y fuente','Requirements and source')} ${icon('right',16)}</button></article>`;
}
function liveTree(tree){
 const advice=currentAdvice();
 const controls=tree.keyword?discoveryControls(tree):'';
 if(tree.keyword&&advice?.titlesOnly)tree={...tree,rows:tree.rows.filter(r=>r.keywordMatch==='title')};
 const order=(a,b)=>advice?.order==='company'?a.company.localeCompare(b.company):advice?.order==='title'?a.title.localeCompare(b.title):b.score-a.score;

 const buckets=Object.fromEntries(Object.keys(opportunityKinds).map(k=>[k,[]]));
 for(const row of tree.keyword?[...tree.rows].sort(order):tree.rows)buckets[validateOpportunity(row).kind].push(row);
 const root=buckets.job.find(r=>r.group===0);
 const other=Object.keys(buckets).filter(k=>k!=='job'&&buckets[k].length);
 const summary=Object.entries(buckets).filter(([,rows])=>rows.length).map(([k,rows])=>'<span>'+pick(...opportunityKinds[k])+' · '+rows.length+'</span>').join('');
 const counts=new Map();
 for(const {excerpt} of tree.rows)if(excerpt?.length>=160)counts.set(excerpt,(counts.get(excerpt)||0)+1);
 const repeated=Math.max(0,...counts.values());
 const extras=other.map(k=>`<details class="oppOther" ${k==='unknown'||!buckets.job.length&&k===other[0]?'open':''}><summary>${pick(...opportunityKinds[k])} · ${buckets[k].length}</summary><div>${buckets[k].map(r=>liveCard(r)).join('')}</div></details>`).join('');

 const groups=[1,3,2].map((n,i)=>({i,items:buckets.job.filter(r=>r!==root&&(r.group===n||n===1&&![1,2,3].includes(r.group))).sort(tree.keyword?order:(a,b)=>marketFit(b).same.length-marketFit(a).same.length||bridges(b).length-bridges(a).length||b.score-a.score)})).filter(g=>g.items.length);
 const labels=tree.soc==='27-4032.00'?pick(['Dirección','Edición de video','Producción técnica'],['Leadership','Video editing','Technical production']):pick(['Gestión','Operaciones','Análisis y tecnología'],['Management','Operations','Analysis and technology']);
 const list=state.view==='list';
 return `<div class="market">
 ${tree.keyword?'':`<div class="matched"><span>${html(state.query)} · ${tree.boards} ${pick('fuentes consultadas','sources checked')} · ${new Date(tree.checked).toLocaleDateString()} · ${pick('Cobertura parcial','Partial coverage')}</span><button class="textBtn" data-do="all">${pick('Volver al catálogo','Back to catalog')}</button></div>`}
 ${coverageInfo(tree)}${controls}
 ${tree.keyword?'':reviewButton(tree)}
 ${tree.keyword?`<details class="discoveryDetails"><summary>${pick('Detalle de resultados y cobertura','Results and coverage details')} · ${new Date(tree.checked).toLocaleDateString()}</summary>`:''}
 <div class="oppCounts">${summary}</div>
 ${repeated>1?'<p class="noExact">'+pick('Hay '+repeated+' avisos con el mismo extracto. Compará los originales para distinguir sus requisitos.',repeated+' listings share the same excerpt. Check the originals for differences in requirements.')+'</p>':''}
 <div class="radarMeta">${html(regions[state.region])} · ${html(arrangements()[state.workMode])}
 ${tree.rows.some(r=>r.source==='Himalayas')?' · <a href="https://himalayas.app" target="_blank" rel="noopener noreferrer">Himalayas ↗</a>':''}
 ${tree.rows.some(r=>r.source==='Arbeitnow')?' · <a href="https://www.arbeitnow.com" target="_blank" rel="noopener noreferrer">Arbeitnow ↗</a>':''}
 ${tree.rows.some(r=>r.mode==='remote')?'<br>'+pick('Confirmá país habilitado, zona horaria y permiso laboral en la fuente.','Check eligible countries, time zones and work authorization at the source.'):''}</div>
 <p class="noExact">${pick('Cada rama cuenta avisos que cubrís sobre los que se pueden comparar. — indica datos insuficientes. Las preferencias detectadas se separan.','Branch counts show covered criteria out of comparable postings. — means insufficient data. Detected preferences are shown separately.')}</p>
 ${tree.keyword?'</details>':`<div class="liveTarget">${pick('Objetivo','Target')} · ${html(tree.target)}</div>`}
 ${root?liveCard(root,true):tree.keyword||!buckets.job.length?'':`<p class="noExact">${pick('Posibles empleos agrupados por área.','Likely employment grouped by field.')}</p>`}
 ${groups.length?`<div class="${list?'asList':'tree'} n${groups.length}">${list?'':trunk(groups)}
 <div class="branches">${groups.map(({i,items})=>`<div class="liveCol g${i}"><h3>${labels[i]}</h3>${state.view==='compactTree'?'':branchSummary(items)}${items.map(r=>liveCard(r)).join('')}</div>`).join('')}</div></div>`:''}
 ${extras}
 ${tree.related?.length?`<div class="radarMeta">${pick('Ocupaciones relacionadas · no son vacantes','Related occupations · not vacancies')} · O*NET ${html(tree.soc)}<br>${tree.related.map(html).join(' · ')}</div>`:''}
 <p class="noExact">${tree.keyword?'':pick('Orden dentro de cada rama por temas compartidos. Una mención no demuestra dominio ni equivale a un requisito obligatorio.','Each branch is ordered by shared skills. A mention does not establish proficiency or a requirement.')}</p></div>`;
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-live]');
 if(b){
  const r=currentAdvice()?.tree?.rows.find(x=>String(x.id)===b.dataset.live);if(!r)return;
  const names=pick({education:'Formación y posibles equivalencias',experience:'Experiencia',preferred:'Menciones de preferencias'},{education:'Education and possible equivalents',experience:'Experience',preferred:'Preference mentions'});
  const {same,review}=marketFit(r);
  modal(`<div class="eyebrow">${locationLine(r)}</div><h2 id="modalTitle">${html(r.title)}</h2>
  <p>${pick('Fragmentos originales del aviso. Revisá el contexto completo en la fuente.','Original extracts. Check the full posting for context.')}</p>
  ${opportunityPanel(r,true)}
  ${distancePanel(r,true)}
  ${Object.entries(names).map(([k,label])=>`<h4>${label}</h4><p>${html(r.evidence[k]||pick('Sin mención detectada','No mention detected'))}</p>`).join('')}
  ${editSpecific(r)}
  <h4>${pick('Tu perfil y este aviso','Your profile and this job')}</h4>
  ${[...same,...review].map(k=>`<details><summary>${same.includes(k)?'✓ ':''}${html(profileSkillLabel(k))}</summary><p>${html(r.excerpt.split('\n').find(line=>signalKeys(line).includes(k))||'')}</p></details>`).join('')}
  <div class="actions"><a class="primary" href="${html(r.url)}" rel="noopener noreferrer" target="_blank">${pick('Abrir aviso original','Open job posting')} ↗</a><button class="secondary" data-do="profile">${pick('Revisar mi perfil','Review my skills')}</button></div>`);
 }
 const launch=e.target.closest('[data-grow]');
 if(launch){
  const prompt=launch.dataset.grow==='begin'?$('chatText')?.value:chatTurns[Number(launch.dataset.grow)]?.q;
  const begin=launch.dataset.grow==='begin';
  const earlier=begin?[]:chatTurns.slice(0,Number(launch.dataset.grow)).slice(-2).map(t=>t.q);
  const message=(prompt||'').trim();
  modal(`<h2 id="modalTitle">${pick('Objetivo para el árbol','Career tree goal')}</h2>
   <form id="growFromChat"><p>${pick('Revisá el objetivo antes de enviarlo. El perfil confirmado se compara en tu navegador.','Review your goal before sending. Confirmed skills are compared locally.')}</p>
   <textarea id="treeGoal" rows="3" maxlength="200" required aria-label="${pick('Objetivo','Goal')}">${html(message.slice(0,200))}</textarea>
   ${earlier.map((q,i)=>`<label class="treeContext"><input type="checkbox" name="prior" value="${i}">${html(q)}</label>`).join('')}
   <p>${pick('ASI puede recibir el objetivo y solo los mensajes que marques. Evitá datos privados.','ASI may receive your goal and only the messages you select. Omit private details.')}</p>
   <p role="status" id="treeWarning"></p><button type="submit" class="primary">${pick('Buscar avisos y crear árbol','Search jobs and build tree')}</button></form>`);
  $('growFromChat').onsubmit=event=>{
   event.preventDefault();
   const form=event.currentTarget;
   const q=[...new FormData(form).getAll('prior').map(i=>earlier[Number(i)]),$('treeGoal').value.trim()].join(' · ');
   if(q.length<3||q.length>200||/@|https?:|\d{7,}/i.test(q)){
    $('treeWarning').textContent=pick('Usá de 3 a 200 caracteres en total, sin datos personales ni enlaces.','Use 3–200 characters total. Omit personal data and links.');return;
   }
   go('explore');submitQuery(q);
  };
 }
});
document.addEventListener('click',e=>{
 if(!e.target.closest('#fromSkills'))return;
 if(!useMini){say(pick('Activá ASI1 Mini para generar el árbol.','Enable ASI1 Mini to build your tree.'),true);return}
 const choices=careerOptions(learning.known);
 if(choices.length)return careerChooser(choices);
 modal(`<h2 id="modalTitle">${pick('¿Qué habilidades querés usar?','Which skills should guide your tree?')}</h2>
 <p>${pick('Elegí hasta cinco. ASI recibe solo los temas seleccionados para proponer un puesto. No se envía el PDF.','Choose up to five. ASI receives only these skills to suggest a role. Your PDF stays local.')}</p>
 <form id="buildFromSkills"><div class="checks">${learning.known.map((k,i)=>`<label class="skillCheck"><input name="focus" type="checkbox" value="${k}" ${i<3?'checked':''}>${html(profileSkillLabel(k))}</label>`).join('')}</div>
 <p id="focusError" role="status"></p><button type="submit" class="primary">${pick('Generar árbol','Build tree')}</button></form>`,'profileModal');
});
document.addEventListener('submit',e=>{
 if(e.target.id!=='buildFromSkills')return;
 e.preventDefault();
 const choice=e.target.querySelector('[name=pathRole]:checked');
 if(choice){
  const path=careerOptions(learning.known).find(r=>String(r.index)===choice.value);
  if(path){closeModal();submitQuery(path.title)}return;
 }
 const keys=new FormData(e.target).getAll('focus');
 if(!keys.length||keys.length>5){$('focusError').textContent=pick('Elegí entre uno y cinco temas.','Choose one to five skills.');return}
 const q=pick('Puesto sugerido para: ','Role based on: ')+keys.map(profileSkillLabel).join(', ');
 closeModal();submitQuery(q);
});
