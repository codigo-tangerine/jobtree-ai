'use strict';
let sideOpen=false;
const routeViews={free:'Ruta gratuita',cert:'Certificaciones',weeks:'Calendario'};
const usdText=usd=>usd===null?pick(pick('A cotizar','Quote required'),'Quote required'):'USD '+usd.toLocaleString(pick('es-AR','en-US'));
const codeList=ids=>ids.map(k=>exams[k].code).join(' · ');
const extLink=(url,title)=>`<a class="out" href="${html(url)}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">${html(title)}${icon('upRight',15)}<span class="sr">${pick(', abre un sitio externo en otra pestaña',', opens an external site in a new tab')}</span></a>`;
const roleText=(id,short=false)=>id==='fde'?(short?'FDE':'Forward Deployed Engineer (FDE)'):trainingRole(id).title;
function adSignal(id,localize=false){
  const ads=roleAds(id),keys=matchedExams(id);
  const copy=(es,en)=>localize?pick(es,en):es;
  if(!ads.length)return copy('Sin avisos específicos en esta región.','No matching job postings in this region.');
  if(!keys.length)return copy('Sin certificaciones específicas en los avisos revisados.','The postings reviewed mention no specific certifications.');
  return copy('Menciones en avisos · ','Mentioned in job postings · ')+codeList(keys);
}
function routeLink(r,small=false){
  const {hours,practice,pending,done}=baseRoute(r.id);
  const covered=done.length?done.length+(done.length===1?pick(' tema que ya manejás. ',' skill you already have. '):pick(' temas que ya manejás. ',' skills you already have. ')):'';
  const firstStep=pending.length?pick('Empezá por ','Start with ')+profileSkillLabel(pending[0])+'.':pick('Pasá al proyecto de muestra.','Start the sample project.');
  return `<div class="routeLink${small?' compact':''}">
    <strong>${icon('study',18)} ${hours+practice} ${pick('h sugeridas · Gratis','hours suggested · Free')}</strong>
    <p>${covered}${firstStep}</p>
    <p>${adSignal(r.id,true)}</p>
    <button class="textBtn" data-do="route" data-id="${r.id}" id="path-${r.id}">${pick('Ver formación y certificados','Training and certifications in Spanish')} ${icon('right',16)}</button></div>`;
}
function trainingBadge(r){
  const {done,all,hours,practice}=baseRoute(r.id);
  const total=hours+practice;
  const summary=learning.known.length?done.length+pick(' de ',' of ')+all.length+pick(' temas · ',' skills · '):'';
  const label=pick(`Formación para ${r.title}, ${total} horas sugeridas con práctica`,`Training in Spanish for ${r.title}, ${total} suggested hours including practice`);
  return `<button class="studyBadge" id="training-${r.id}" data-do="route" data-id="${r.id}" aria-label="${html(label)}">${icon('study',15)}${summary}${total}${pick(' h gratis',' h free')}</button>`;
}
function trackOpen(id,tab='free'){
  learning.target=id;learnTab=tab;inspected='';persistTraining();go('study');
}
function profileDialog(){
  const p=state.page==='begin'&&chat?{...learning,...chat,target:chat.target||learning.target}:learning;
  const degrees=pick(pmDegrees,{'':'Not specified',secondary:'High school diploma',tertiary:'Technical or vocational degree',short:'PMI-recognized short-cycle degree',degree:'Bachelor’s degree or higher',gac:'GAC-accredited bachelor’s or graduate degree'});
  const checks=(keys,items,field,title)=>keys.map(k=>`<label class="skillCheck"><input type="checkbox" name="${field}" value="${k}" ${p[field].includes(k)?'checked':''}>${field==='known'?profileSkillLabel(k):studyText(items[k][title])}</label>`).join('');
  const active=tracks[p.target][0];
  modal(`<form id="profile">
    ${pdfPicker()}
    <div id="careerReport" hidden></div>

    <div class="eyebrow">${icon('people')} ${pick('Mi experiencia','My experience')}</div>
    <h2 id="modalTitle">${pick('¿Qué sabés hacer?','What can you do?')}</h2>
    <p>${pick('Podés contar tareas que hiciste en un trabajo, un curso o un proyecto personal. Evitá datos privados. El texto se descarta al cerrar.','You can also describe past work or projects. Skip personal information. This text is discarded on close.')}</p>
    <label class="sr" for="skillsText">${pick('Tus tareas y herramientas','Your tasks and tools')}</label>
    <textarea id="skillsText" maxlength="4000" placeholder="${pick('Ej. Coordiné proyectos, hice análisis de riesgos y usé Power BI.','For example, I managed projects and used Power BI.')}" rows="3"></textarea>
    <button type="button" data-do="detect" class="secondary">${icon('spark',16)} ${pick('Detectar temas','Suggest skills')}</button>
    ${aiSkillButton()}<div id="detected" role="status"></div>
    <div class="section"><h3>${pick('Temas que ya manejás','Your skills')}</h3><p>${pick('Confirmá los que puedas aplicar por tu cuenta. Se descuentan de las rutas de todos los roles.','Confirm only skills you can apply independently. They will be removed from all study plans.')}</p>
    <h4>${roleText(p.target)}</h4><div class="checks">${checks(active,lessons,'known','skill')}</div>
    <details id="otherSkills"><summary>${pick('Otros temas del árbol','Other skills')}</summary><div class="checks">${checks(Object.keys(lessons).filter(k=>!active.includes(k)),lessons,'known','skill')}</div></details></div>
    ${evidenceForm(p)}
    <details class="section" id="pmExperience"  ${tracks[p.target][2].includes('pmp')?'open':''}><summary>${pick('Nivel educativo y experiencia para PMP y CAPM','Education and PMP / CAPM experience')}</summary>
      <div class="inputs">
      <label>${pick('Nivel educativo','Education level')}<select name="degree">${options(degrees,p.degree)}</select></label>
      <label>${pick('Meses dirigiendo proyectos','Months leading projects')}<input type="number" name="months" min="0" max="120" value="${p.months??''}" placeholder="${degrees['']}"></label>
      <label>${pick('Horas de formación elegible','Eligible training hours')}<input type="number" name="training" min="0" max="500" value="${p.training}"></label></div>
      <p>${pick('Contá los últimos 10 años sin superponer meses. Sumá solo horas que puedas documentar ante PMI.','Count each month only once over the last 10 years. Include only training hours you can document for PMI.')}</p></details>
    <details class="section" id="heldCreds"><summary>${pick('Certificaciones que ya tengo','My certifications')} (<span id="heldCount">${p.held.length}</span>)</summary>
    <p>${pick('Marcá solo las vigentes. No vamos a recomendar volver a pagarlas. Podés revisar su validez desde la ficha de cada emisor.','Select current certifications only. We’ll exclude them from your costs. You can verify them through each issuer’s website.')}</p><div class="checks">${checks(Object.keys(exams),exams,'held','code')}</div></details>
    <div class="profileActions"><button data-do="resetExperience" type="button" class="textBtn">${pick('Desmarcar todo','Clear all')}</button><button class="primary" type="submit">${pick("Aplicar a mi árbol","Apply to my tree")} ${icon('check',18)}</button></div>
  </form>`,'profileModal');
}
function updateHeldCount(){
  if($('heldCount'))$('heldCount').textContent=$('profile').querySelectorAll('input[name="held"]:checked').length;
}
document.addEventListener('input',ev=>{
  if(ev.target.name==='held'&&ev.target.form?.id==='profile')updateHeldCount();
});
function markSuggestions(){
  const found=previewCareer($('skillsText').value);
  const inputs=[...$('profile').querySelectorAll('input[name="known"]')];
  for(const input of inputs)if(found.includes(input.value))input.checked=true;
  $('detected').textContent=found.length
    ?pick('Preseleccioné ','I selected ')+found.map(profileSkillLabel).join(', ')+pick('. Revisá las marcas antes de aplicar.','. Review the selections before applying.')
    :pick('No identifiqué temas nuevos. Podés elegirlos a mano.','I couldn’t identify any skills. You can select them manually.');
  if(found.some(k=>!tracks[learning.target][0].includes(k)))$('otherSkills').open=true;
}
function applyExperience(){
  if($("linkedinPdf")?.disabled)return;
  if(!currentAdvice()?.tree)stopAdvice();
  const data=new FormData($('profile')),months=data.get('months');
  const work={};
  for(const k of Object.keys(workFields)){
    const v=data.get('work-'+k);
    if(v!==null&&v!=='')work[k]=Number(v);
  }
  learning=loadTraining({...learning,specific:$("profile").dataset.clearSpecific?{}:learning.specific,work,known:data.getAll('known'),held:data.getAll('held'),months:months===''?null:Number(months),degree:data.get('degree'),training:Number(data.get('training'))});
  const saved=persistTraining(['known','held','months','degree','training']);
  if($('query'))state.draft=$('query').value;
  closeModal();const focus=returnId;
  paint();focusId(focus);
  say(saved?pick('Actualicé las rutas con tu experiencia.','Your experience has been applied to your plans.'):pick('Cambios aplicados solo en esta pestaña.','Changes apply only to this tab.'),true);
}
function profilePanel(id,m){
  const p=learning;
  const links=relatedRoles().filter(x=>x.r.id!==id).slice(0,2);
  return `<button class="sideToggle" data-do="side" id="editSide" aria-expanded="${sideOpen}" aria-controls="studySide">${icon('people',18)}<span>${pick('Experiencia y disponibilidad','Experience and availability')}<small>${m.done.length} ${pick('de','of')} ${m.all.length}${pick(' temas cubiertos',' topics covered')} · ${p.weekly}${pick(' h por semana',' h per week')}</small></span>${icon('down',17)}</button>
    <aside class="studySide ${sideOpen?'expanded':''}" id="studySide">
    <section class="guided">
      <div class="flexStudy"><h2>${icon('people')} ${pick('Mi experiencia','My experience')}</h2><button id="profileEdit" class="textBtn" data-do="profile">${pick('Editar','Edit')}</button></div>
      <label class="fieldName" for="persona">${pick('Mi situación','My situation')}</label>
      <select id="persona">${options({'':pick('Elegí tu situación','Choose your situation'),...personas},state.persona)}</select>
      <p class="asideTip" data-tip="${id}">${state.persona?trainingRole(id)[state.persona]:p.known.length?'Las marcas se aplican a todos los roles.':pick('Contá qué tareas hiciste para adaptar el plan a tu experiencia.','Describe past tasks to tailor the plan.')}</p>
      <div class="skillMeter">${m.done.length} ${pick('de','of')} ${m.all.length}${pick(' temas cubiertos',' topics covered')}</div>
      <div class="meter" aria-hidden="true">${m.all.map((k,i)=>`<i class="${i<m.done.length?'filled':''}"></i>`).join('')}</div>
      <div class="skillList">${m.all.map(k=>`<button data-do="known" id="kn-${k}" data-id="${k}" aria-pressed="${p.known.includes(k)}">${icon(p.known.includes(k)?'check':'plus',14)}${profileSkillLabel(k)}</button>`).join('')}</div>
      <button class="secondary profileCTA" id="profileOpen" data-do="profile">${icon('spark',17)} ${p.known.length?pick('Revisar experiencia','Review experience'):pick('Detectar mi experiencia','Find my skills')}</button>
      ${p.held.length?`<p class="tiny">${pick('Vigentes según tu declaración · ','Marked as current · ')}${codeList(p.held)}</p>`:''}
    </section>
    <section class="guided"><h2>${icon('calendar')} ${pick('Mi disponibilidad','My availability')}</h2>
      <div class="inputs"><label>${pick('Horas por semana','Hours per week')}<input id="weekly" type="number" min="1" max="60" required value="${p.weekly}"></label><label>${pick('Inicio','Start date')}<input id="start" type="date" min="2000-01-01" max="2099-12-31" required value="${p.start}"></label></div>
      <label class="fieldName" for="budget">${pick('Tope para certificar en USD','Certification budget in USD')}</label>
      <input id="budget" type="number" min="0" max="100000" placeholder="${pick('Sin definir','Not set')}" value="${p.budget??''}">
      <p class="tiny">${pick('El plan inicial tiene costo cero. Agregar un examen es opcional.','The initial plan is free. Adding an exam is optional.')}</p>
    </section>
    ${links.length?`<section class="guided similar"><h2>${icon('tree')} ${pick('También te sirve para','Also useful for')}</h2>${links.map(({r,n})=>`<button data-do="route" data-id="${r.id}"><span>${roleText(r.id,true)}<small>${n} ${n===1?pick('tema compartido','shared topic'):pick('temas compartidos','shared topics')}</small></span>${icon('next',17)}</button>`).join('')}</section>`:''}
  </aside>`;
}
function sourceNote(){
  return `<p class="tiny">${pick('Corte del 15 dic 2026 · Los enlaces abren sitios externos solo al hacer clic. El contenido local puede quedar desactualizado.','As of Dec 15, 2026. External links open on click. Local content may become outdated.')}</p>`;
}
function routeSummary(id,m){
  const p=learning;
  const blocks=[[m.hours,pick('Estudio','Study')],[m.practice,pick('Práctica','Practice')],[m.course,pick('Formación formal','Formal training')],[m.review,pick('Repaso','Review')]];
  return `<section class="timePanel">
    <div class="stats">
      <div><span>${pick('Tiempo sugerido','Suggested time')}</span><strong>${m.total} h</strong></div>
      <div><span>${pick('A','At')} ${p.weekly}${pick(' h por semana',' h per week')}</span><strong>${m.weeks.length} ${m.weeks.length===1?pick('semana','week'):pick('semanas','weeks')}</strong></div>
      <div><span>${pick('Fin del estudio','Study end date')}</span><strong>${dateLabel(m.end).replaceAll(' de ',' ')}</strong></div>
      <div><span>${m.exam?m.tuition?'Total · '+m.exam.code:m.key==='csm'?pick('Curso y examen · CSM','Course and exam · CSM'):pick('Examen · ','Exam · ')+m.exam.code:pick('Aprendizaje','Learning')}</span><strong>${m.exam?usdText(m.usd===null?null:m.usd+(m.tuition||0)):pick('Gratis','Free')}</strong></div>
    </div>
    <div class="timeScale" aria-hidden="true">${blocks.map(([n],i)=>n?`<span class="color${i}" style="flex:${n}"></span>`:'').join('')}</div>
    <div class="legend">${blocks.map(([n,t],i)=>n?`<span><i class="color${i}"></i>${t} · ${n} h</span>`:'').join('')}</div>
    ${m.exam?`<p class="tiny">${pick('La fecha cubre la preparación. Faltan coordinar examen y emisión.','This date covers preparation. Allow extra time for the exam and certificate issuance.')}${m.needed?m.tuition===null?pick(' Curso obligatorio a cotizar aparte.',' Get a separate quote for the required course.'):pick(' Incluye curso (',' Includes course (')+usdText(m.tuition)+pick(') y examen (',') and exam (')+usdText(m.usd)+').':''}</p>${budgetNote(m)}`:''}
  </section>`;
}
function budgetNote(m){
  const b=learning.budget;
  if(b===null||!m.exam)return '';
  const diff=m.usd+(m.tuition||0)-b;
  return `<p class="budgetNote">${m.usd===null?pick('Necesitás una cotización para comparar con tu tope.','Get a quote to compare against your budget.'):diff>0?pick('Supera tu tope en ','Over budget by ')+usdText(diff)+pick('. Podés seguir con la ruta gratuita.','. You can continue with the free plan.'):m.tuition===null?pick('El examen entra en tu tope. Falta cotizar el curso obligatorio.','The exam fits your budget. The required course still needs a quote.'):pick('Dentro del tope declarado. Confirmá cargos e impuestos.','Within budget. Check fees and taxes.')}</p>`;
}
function quoteInfo(key){
  const e=exams[key],p=learning,usd=p.price[key]??e.usd,tuition=pmStatus(key).remaining?p.tuition[key]??null:0;
  const total=usd===null||tuition===null?pick('Pendiente de cotización','Awaiting quote'):usdText(usd+tuition);
  return `<p><strong>${pick('Total previsto · ','Estimated total · ')}${total}</strong></p>${budgetNote({usd,tuition,exam:e})}`;
}
// English captions for the original training resources. Keep URLs, hours and issuers.
const courseEnglish={
 english:['Dealing with a problem','Practice describing a problem in a meeting and agreeing on next steps.'],
 query:['Transact-SQL queries','Filter orders by area and join two tables without duplicating rows.'],
 clean:['Clean data in Power BI','Find missing values and standardize dates before loading the data.'],
 dashboard:['Power BI analytics','Use the modeling and visualization sections to build two metrics.'],
 python:['Python tutorial','Use lists and dictionaries to summarize records.'],
 models:['Machine Learning Crash Course','Test a prediction and explain how you measured error.'],
 basics:['Introduction to machine learning','Identify inputs and the outcome you want to predict.'],
 version:['GitHub Hello World','Document a change and open a pull request.'],
 api:['FastAPI tutorial','Define request fields and validate the response.'],
 cloud:['Azure fundamentals','Distinguish infrastructure, platform and software services.'],
 fabric:['Introduction to Microsoft Fabric','Trace sales data from the source to a report.'],
 infra:['AWS Well-Architected Framework','Review reliability, performance and cost.'],
 llm:['Generative AI and agents','Prepare three tests for unsupported answers.'],
 value:['Business value of AI','Choose a problem, a baseline metric and a target.'],
 platform:['Microsoft Power Platform','Choose which part of a task to automate.'],
 flows:['Build Power Automate flows','Define a trigger and test a notification.'],
 mining:['Process mining with Power Automate','Map waiting times and identify a bottleneck.'],
 project:['KICKOFF','Define a deliverable, its scope and owners. Choose an agile or predictive approach.','PMI offers a free badge for this short course. It alone does not meet PMP or CAPM training requirements.'],
 scrum:['Scrum Guide','Download the guide and identify sprint responsibilities, events and outcomes.','Reading only. Select your preferred PDF language.'],
 simulate:['Scrum Open','Review each incorrect answer against the Scrum Guide.'],
 product:['Agile product management','Prioritize three customer needs and explain your choices.'],
 po:['Product Owner Open','Practice making product decisions and review your answers.'],
 adoption:['ADKAR model','Identify what keeps a team from adopting a change.'],
 service:['Service Hub software','Practice handling a customer service case.'],
 risk:['Project pre-mortem','Anticipate what could go wrong and prioritize three risks.'],
 retro:['4Ls retrospective','Review milestones with your team and agree on one improvement for the next cycle.'],
 needs:['Customer interviews','Prepare open questions and summarize what you learn.']
};
function courseCopy(k){
 const l=lessons[k],copy=language==='en'&&courseEnglish[k];
 if(!copy)return l;
 const [name,goal,note]=copy;
 return {...l,name,goal,note:note||'Check the provider for account, license and certificate requirements.'};
}
function trainingKind(kind){
 return language==='en'?({'Sin mención':'Not mentioned',Deseable:'Preferred',Requisito:'Required','Estudio gratuito':'Free study','Práctica':'Practice','Proyecto':'Project','Repaso':'Review','Formación formal':'Formal training'}[kind]||kind):kind;
}
function related34(rows,key,now=Date.now()/1000){
 const seen=new Set();
 const priority=([,title,url])=>{
   let score=url.includes('/paths/')?2:0;
   if(/advanced|avanzad|teach|enseñar|business central|administración|administration|copilot/i.test(title))score-=5;
   if(/introduct|introducción|fundament|primeros pasos|get started|getting started/i.test(title))score+=3;
   if(key==='dashboard'&&/visualiz|report|informes|dashboard/i.test(title))score+=5;
   if(key==='query'&&/consultas|queries|querying/i.test(title))score+=5;
   return score;
 };
 return rows.filter(([uid,title,url,ts,min])=>{
   if(!learnTopics34[key]?.test(title)||seen.has(uid)||!(min>0&&ts<=now&&now-ts<=31536000))return false;
   if(!/^https:\/\/learn\.microsoft\.com\/[a-z-]+\/training\/(modules|paths)\/[\w-]+\/?$/.test(url))return false;
   if(new URL(lessons[key].url,location.origin).pathname===new URL(url).pathname)return false;
   seen.add(uid);return true;
 }).sort((a,b)=>priority(b)-priority(a)||b[3]-a[3]).slice(0,3);
}
async function showRecent34(){
 const loc=language==='en'?'en-us':'es-es';
 try{
   const response=await fetch('learn-'+loc+'.json',{cache:'no-cache'});
   if(!response.ok)return;
   const rows=await response.json();
   if(loc!==(language==='en'?'en-us':'es-es'))return;
   document.querySelectorAll('[data-learn34]').forEach(el=>{
     const list=related34(rows,el.dataset.learn34);
     if(!list.length)return;
     el.innerHTML='<details><summary style="cursor:pointer;padding:12px 0;color:var(--lime,#bcfb60)">Microsoft Learn · '+pick('Material actualizado en el último año','Updated in the past year')+' ('+list.length+')</summary>'+
       list.map(([,title,url,ts,min])=>'<p>'+extLink(url,title)+'<br><small>'+(/\/paths\//.test(url)?pick('Ruta','Path'):pick('Módulo','Module'))+' · '+Number(min)+' min · '+new Date(ts*1000).toLocaleDateString(loc,{timeZone:'UTC'})+'</small></p>').join('')+'</details>';
   });
 }catch{ /* Keep the curated plan usable offline. */ }
}
function freeSteps(id,m){
  if(m.pending.some(k=>learnTopics34[k]))queueMicrotask(showRecent34);
  const r=trainingRole(id),covered=m.done.map(k=>profileSkillLabel(k));
  return `<section class="routeBody">
    <h2>${m.pending.length?pick('Qué estudiar primero','What to study first'):pick('Llevá lo que sabés a la práctica','Put your skills to work')}</h2>
    <p>${covered.length?pick('Ya manejás ','Already covered: ')+covered.join(', ')+pick('. Lo descontamos del plan.','. Removed from your plan.'):pick('Marcá los temas que ya dominás para acortar la ruta.','Mark skills you already know to shorten your plan.')} ${pick('Las horas sirven para preparar un primer proyecto. No estiman cuánto falta para conseguir empleo.','These hours cover a first project. They do not predict when you will find a job.')}</p>
    <ol class="trail">
    ${m.pending.map((k,i)=>{
      const l=courseCopy(k);
      return `<li><div class="stepNo">${String(i+1).padStart(2,'0')}</div><div class="lesson">
        <div class="flexStudy"><h3>${l.name}</h3><strong>${l.hours} h</strong></div>
        <div class="by">${l.issuer} · ${language==='en'?(l.language==='Español'?'Spanish':'English'):l.language} · ${pick('Gratis','Free')}</div>
        <p>${l.goal}</p><p class="tiny">${l.note}</p>
        <div class="flexStudy">${extLink(l.url,pick('Abrir recurso','Open resource'))}<button class="textBtn" data-do="known" data-id="${k}">${icon('check',16)} ${pick('Ya lo manejo','I know this')}</button></div>
        <div data-learn34="${k}"></div>
      </div></li>`;
    }).join('')}
    <li><div class="stepNo">${icon('tool',18)}</div><div class="lesson">
      <div class="flexStudy"><h3>${pick('Tu proyecto de muestra','Your sample project')}</h3><strong>${m.practice} h</strong></div>
      <div class="by">${pick('JobTree · Para tu portfolio','JobTree · For your portfolio')}</div><p>${r.practice}</p>
      ${resourceLink(r)}
    </div></li></ol>
    <div class="hint"><h3>${pick('¿Conviene pagar un examen?','Is paying for an exam worth it?')}</h3><p>${adSignal(id,true)}</p><button class="textBtn" data-do="tab" data-id="cert">${pick('Revisar avisos y certificaciones','Review listings and certifications')} ${icon('right',16)}</button></div>
    <p class="tiny">${pick('La ruta usa contenidos gratuitos seleccionados. No otorga una certificación profesional. Podés resolver las consignas con los archivos locales. Algunos proveedores exigen registro o licencia para sus laboratorios.','This plan uses free resources and local practice files. It does not award a professional certification. Some labs require registration or a license.')}</p>
    ${sourceNote()}
  </section>`;
}
// La sugerencia se deriva de los avisos filtrados. Sin mención, no se prioriza un pago.
function examHint(id,found,order){
  const p=learning;
  if(!roleAds(id).length)return pick('Probá con otra región antes de decidir si vale la pena pagar un examen.','Try another region before deciding whether to pay for an exam.');
  if(id==='fde')return pick('En los dos ejemplos argentinos pesan las integraciones y el trabajo con clientes. Evaluá una certificación de nube solo si tu proyecto la requiere.','Both Argentine examples emphasize integrations and client work. Consider a cloud credential only if your project requires it.');
  if(!found.length)return pick('Son alternativas para profundizar. No hay evidencia en el filtro actual para recomendar pagarlas.','These are optional. Current results do not justify recommending a paid exam.');
  const held=p.held.filter(k=>found.includes(k));
  if(held.length)return pick('Ya declaraste ','You already listed ')+codeList(held)+pick('. Verificá su vigencia y qué alternativas acepta cada empresa antes de pagar otra credencial.','. Check validity and accepted alternatives before paying for another credential.');
  const lead=order.find(k=>found.includes(k));
  if(lead==='capm'){
    if(pmStatus('pmp').gap>0||p.months!==null&&p.months<24)
      return pick('Todavía te falta experiencia de dirección para PMP. Revisá CAPM si te interesa certificarte ahora.','You need more project leadership experience for PMP. Consider CAPM if you want to get certified now.');
    return pick('CAPM permite empezar sin acreditar experiencia de dirección. Revisá las horas de formación que exige.','CAPM does not require project leadership experience. Check the training hours required.');
  }
  if(lead==='pmp'){
    if(p.held.includes('capm'))return pick('Ya tenés CAPM. Revisá si tus meses de dirección te permiten avanzar a PMP.','You hold CAPM. Check if your leadership experience qualifies you for PMP.');
    return pick('Comprobá los meses de dirección y la formación elegible antes de pagar PMP.','Check your months of leadership and eligible training before paying for PMP.');
  }
  if(lead==='psm'&&found.includes('csm'))return pick('Para estudiar por tu cuenta, revisá PSM I. Si preferís rendir en español, compará CSM y su curso obligatorio.','Consider PSM I for self-study. For an exam in Spanish, compare CSM and its required course.');
  return pick('Revisá ','Review ')+exams[lead].code+pick(' y confirmá si el puesto que te interesa la valora.',' and check whether your target role values it.');
}

function examPanel(id,m){
  const ads=roleAds(id),found=matchedExams(id),order=examOrder(id);
  const key=order.includes(inspected)?inspected:m.key||order[0];
  const e=exams[key];
  const p=learning;
  const status=pmStatus(key);
  const held=p.held.includes(key);
  const mentions=ads.filter(a=>a.certs.includes(key));
  const chosen=m.key===key;
  const info=ads.length?found.length?adSignal(id,true):pick('Los avisos revisados no mencionan una certificación concreta. Priorizá la experiencia demostrable.','These listings mention no specific certification. Prioritize evidence of experience.'):pick('Sin avisos específicos para esta región. Podés cambiar el filtro para ver otras referencias.','No listings for this region. Change the filter to see other examples.');
  return `<div class="routeBody">
    <section class="adPanel">
      <div class="flexStudy"><h2>${pick('Qué piden las empresas','What employers ask for')}</h2><span class="microTag">${ads.length} ${ads.length===1?pick('aviso','listing'):pick('avisos','listings')}</span></div>
      <p>${info}</p>
      ${ads.map(a=>`<details class="ad"><summary><span>${a.company} <small>${studyText(a.location)}</small></span><span class="kind ${a.kind==='Requisito'?'must':''}">${trainingKind(a.kind)}</span></summary>
        <strong>${studyText(a.title)}</strong><p>${studyText(a.detail)}</p>${extLink(a.url,pick('Ver aviso original','View original listing'))}</details>`).join('')}
      <p class="tiny">${pick('Muestra independiente de ','Separate sample of ')}${jobExamples.length}${pick(' avisos de roles iguales o afines, incluidos puestos cerrados. Cada requisito corresponde a ese aviso. Abrí cada empresa para ver el puesto y la fuente.',' listings for this or related roles, including closed positions. Expand a company to see its requirements and source.')}</p>
    </section>
    ${e?`<section class="examPanel">
      <h2>${found.length?pick('Qué certificación evaluar','Which certification to consider'):pick('Opciones por afinidad','Related options')}</h2>
      <p>${examHint(id,found,order)}</p>
      <div class="examPick">${order.map(k=>`<button id="exam-${k}" data-do="inspect" data-id="${k}" aria-pressed="${k===key}">${p.held.includes(k)?icon('check',15):''}${exams[k].code}${k===m.key?pick(' · En plan',' · In plan'):''}</button>`).join('')}</div>
      <div class="examDetail">
        <div class="by">${e.issuer}</div><h3>${studyText(e.name)}</h3>
        <p class="origin">${mentions.length?mentions.map(a=>a.company+' · '+trainingKind(a.kind)).join(' / '):pick('Sugerencia editorial sin mención en estos avisos.','Editorial suggestion, not mentioned in these listings.')}</p>
        ${held?'<div class="hint">'+pick('La declaraste vigente. Comprobá el estado con el emisor antes de presentarla.','You marked it as current. Verify its status with the issuer before sharing it.')+'</div>':status.note?`<div class="hint"><strong>${pick('Según tu experiencia','Based on your experience')}</strong><p>${status.note}${pick(' La decisión final es de PMI.',' PMI makes the final decision.')}</p><button class="textBtn" id="profileExam" data-do="profile">${pick('Actualizar mi experiencia','Update experience')} ${icon('right',16)}</button></div>`:''}
        <dl class="examFacts">${[[pick('Precio','Price'),e.price],[pick('Para rendir','Eligibility'),e.requirements],[pick('Idioma','Language'),e.language],[pick('Examen','Exam'),e.exam],[pick('Resultado y emisión','Results and issuance'),e.delivery],[pick('Vigencia','Validity'),e.validity]].map(([t,d])=>`<div><dt>${t}</dt><dd>${studyText(d)}</dd></div>`).join('')}</dl>
        <div class="sourceRow">${extLink(e.url,pick('Ficha oficial','Official details'))}${extLink(e.validation,pick('Verificar credencial','Verify credential'))}${extLink(e.sourceExtra,pick('Más información','More information'))}</div>
        ${formalCourse[key]?extLink(formalCourse[key].url,studyText(formalCourse[key].label)):''}
        ${e.links?`<div class="sourceRow">${e.links.map(a=>extLink(a.url,studyText(a.label))).join('')}</div>`:''}
        <p class="tiny">${pick('Verificación manual con el emisor o con una insignia pública. Un perfil puede ser privado. JobTree no autentica credenciales.','Check with the issuer or use a public badge. Profiles may be private. JobTree does not authenticate credentials.')}</p>
        ${held?'':`<div class="inputs"><label>${pick('Repaso sugerido en horas','Suggested review hours')}<input type="number" min="1" max="300" id="review" data-exam="${key}" required value="${p.review[key]??e.hours}"></label>
          <label>${pick('Tu cotización en USD','Your quote in USD')}<input type="number" min="0" max="100000" id="price" data-exam="${key}" placeholder="${e.usd===null?pick('A cotizar','Quote required'):pick('Referencia ','Reference price ')+e.usd}" value="${p.price[key]??''}"></label></div>
          ${status.remaining?`<label class="fieldName">${pick('Costo del curso obligatorio en USD','Required course cost in USD')}<input type="number" min="0" max="100000" id="tuition" data-exam="${key}" placeholder="${pick('A cotizar por separado','Separate quote required')}" value="${p.tuition[key]??''}"></label>`:''}
          <p class="tiny">${pick('Las horas son una reserva editable para repasar. El estudio libre y los simulacros no cubren horas formales de PMI. Verificá impuestos y aranceles locales.','Adjust your review hours as needed. Self-study and practice exams do not count toward formal PMI training. Check local taxes and fees.')}</p>
          <div id="quoteInfo">${quoteInfo(key)}</div>
          <button class="${chosen?'secondary':'primary'}" id="addExam" data-do="addExam" data-id="${key}">${icon(chosen?'minus':'plus',16)} ${chosen?pick('Quitar ','Remove ')+e.code+pick(' del plan',' from plan'):m.key?pick('Reemplazar ','Replace ')+m.exam.code+pick(' por ',' with ')+e.code:pick('Simular plan con ','Simulate plan with ')+e.code}</button>
          <p class="tiny">${pick('La simulación no realiza compras ni implica que ya puedas rendir.','This simulation makes no purchases and does not confirm eligibility.')}</p>`}
      </div>
    </section>`:`<div class="hint"><h3>${pick('Primero, experiencia con clientes','Start with client experience')}</h3><p>${pick('Prepará una muestra de seguimiento y adopción. No encontramos respaldo suficiente para sugerir un examen pago.','Show how you track client adoption. We found insufficient evidence to recommend a paid exam.')}</p></div>`}
    ${sourceNote()}
  </div>`;
}
function weeklyPanel(id,m){
  return `<section class="routeBody">
    <div class="flexStudy"><h2>${pick('Tu plan semanal','Your weekly plan')}</h2><button class="secondary" id="weeksCSV" data-do="csv">${icon('download',16)} ${pick('Descargar CSV','Download CSV')}</button></div>
    <p>${pick('Desde el','From')} ${dateLabel(learning.start)} · ${pick('Bloques de siete días. Cada fila del archivo detalla el objetivo, la fuente y las horas de esa actividad.','Seven-day blocks. Each row lists the goal, source and hours for that activity.')}</p>
    ${m.exam?`<div class="hint"><strong>${m.exam.code} · ${m.key==='csm'?pick('Curso y examen','Course and exam'):pick('Examen','Exam')} · ${usdText(m.usd)}</strong>
      <p>${pmStatus(m.key).note} ${m.needed?m.tuition===null?pick('Cotizá el curso obligatorio por separado. ','Get a separate quote for the required course. '):pick('Curso adicional · ','Additional course · ')+usdText(m.tuition)+'. ':''}${m.key==='csm'?pick('Ajustá el calendario a las clases en vivo. ','Adjust your schedule to the live classes. '):''}${pick('Examen fuera del calendario · ','Exam outside this schedule · ')}${studyText(m.exam.exam)} ${studyText(m.exam.delivery)}</p>
      <button class="textBtn" data-do="tab" data-id="cert">${pick('Ver requisitos y costos','View requirements and costs')} ${icon('right',16)}</button>
    </div>`:`<div class="hint"><strong>${pick('Estudio y práctica · USD 0','Study and practice · USD 0')}</strong><p>${pick('Podés sumar el tiempo y el costo de preparar un examen desde Certificaciones.','Add exam preparation time and costs under Certifications.')}</p></div>`}
    <ol class="weeks">${m.weeks.map(w=>`<li>
      <div class="flexStudy"><h3>${pick('Semana','Week')} ${w.number} <small>${dateLabel(w.start)} – ${dateLabel(w.end)}</small></h3><strong>${w.hours} h</strong></div>
      ${w.items.map(t=>`<div class="slot"><div><small>${trainingKind(t.kind)}</small>${t.url?extLink(t.url,courseCopyByTitle(t.title)):resourceLink(trainingRole(id))}</div><span>${t.hours} h</span></div>`).join('')}
    </li>`).join('')}</ol>
    <p class="tiny">${pick('Las semanas son una propuesta. No incluyen espera de turnos, experiencia laboral pendiente ni plazos de emisión. Verificá los horarios de clases con el proveedor.','The schedule excludes booking delays, required work experience and processing times. Check classes with the provider.')}</p>
  </section>`;
}
function learningPage(){
  const id=learning.target,r=trainingRole(id),m=buildTraining(id);
  const opts=Object.fromEntries(trainingRoles().map(x=>[x.id,roleText(x.id)]));
  return `<div class="page shell trainingPage">
    <button id="back" class="textBtn back" data-do="back">${icon('left',17)} ${pick('Volver','Back')}</button>
    <div class="trainHead">
      <h1>${pick('Mi ruta de ','My ')}<em>${pick('formación','learning plan')}</em></h1>
      <div class="actions">${regionPicker()}<button class="primary" id="exportCSV" data-do="csv">${icon('download',17)} ${pick('Exportar plan','Export plan')}</button></div>
    </div>
    <div class="targetPick g${r.group}"><div class="roleIcon">${icon(id,24)}</div>
      <label><span>${pick('Quiero trabajar como','I want to work as')}</span><span class="targetText" aria-hidden="true">${roleText(id)} ${icon('down',18)}</span><select aria-label="${pick('Quiero trabajar como','I want to work as')}" id="target">${options(opts,id)}</select></label>
      <button class="textBtn" id="studyRole" data-do="role" data-id="${id}">${pick('Ver rol','View role')} ${icon('next',16)}</button>
      ${saveButton(r,true)}</div>
    ${state.goal&&state.goal!==id?`<div class="alternatePlan">
        <span>${pick('Tu objetivo sigue siendo ','Your goal is still ')}<strong>${roleText(state.goal)}</strong>.</span>
        <button class="textBtn" data-do="setGoal" data-id="${id}">${icon('target',16)} ${pick('Elegir este puesto como objetivo','Set this role as my goal')}</button>
        <button class="textBtn" data-do="route" data-id="${state.goal}">${pick('Volver a mi ruta','Return to my plan')}</button></div>`:''}
    <div class="workGrid">
      ${profilePanel(id,m)}
      <div class="studyPath">${routeSummary(id,m)}
        <div id="tabset" role="group" aria-label="${pick('Secciones del plan','Plan sections')}">${Object.entries(language==='en'?{free:'Free plan',cert:'Certifications',weeks:'Calendar'}:routeViews).map(([k,t])=>`<button data-do="tab" data-id="${k}" id="tab-${k}" aria-pressed="${k===learnTab}">${icon({free:'study',cert:'award',weeks:'calendar'}[k],18)}${t}</button>`).join('')}</div>
        ${{free:freeSteps,cert:examPanel,weeks:weeklyPanel}[learnTab](id,m)}
      </div>
    </div>
  </div>`;
}
function updateTraining(focus,msg){
  const persisted=persistTraining();
  const old=$(focus)?.getBoundingClientRect().top;
  $('main').innerHTML=learningPage();
  focusId(focus);
  if(old!==undefined&&$(focus))window.scrollBy(0,$(focus).getBoundingClientRect().top-old);
  say(msg+(persisted?'':pick(' Los cambios duran solo en esta pestaña.',' Changes apply only to this tab.')),true);
}
function trainingAction(a,id,b){
  const p=learning;
  switch(a){
    case 'side':
      sideOpen=!sideOpen;$('studySide').classList.toggle('expanded',sideOpen);
      b.setAttribute('aria-expanded',String(sideOpen));break;
    case 'seeExams':sideOpen=false;trackOpen(learning.target,'cert');break;
    case 'setGoal':
      if(role(id)){
        state.goal=id;save();paint();focusId('target');
        say(pick('Objetivo actualizado. ','Goal updated. ')+roleText(id),true);
      }
      break;
    case 'route':sideOpen=false;trackOpen(id);break;
    case 'profile':profileDialog();break;
    case 'detect':markSuggestions();break;
    case 'resetExperience':
      $('careerReport').hidden=true;$('careerReport').replaceChildren();$('pdfStatus')?.replaceChildren();
      $('profile').dataset.clearSpecific='true';
      for(const k of Object.keys(workFields)){$('profile').elements['work-'+k].value='';$('period-'+k).textContent='';}
      $('profile').querySelectorAll('input[type="checkbox"]').forEach(el=>el.checked=false);
      updateHeldCount();
      $('profile').elements.months.value='';$('profile').elements.training.value=0;$('profile').elements.degree.value='';
      $('skillsText').value='';$('detected').textContent=pick('Aplicá los cambios para borrar tu experiencia.','Apply these changes to clear your experience.');break;
    case 'known':
      p.known=p.known.includes(id)?p.known.filter(k=>k!==id):[...p.known,id];
      updateTraining('kn-'+id,p.known.includes(id)?profileSkillLabel(id)+pick(' se descontó del plan.',' removed from the plan.'):pick('Tema reincorporado al plan.','Topic added back to your plan.'));
      if(!b.id){focusId('tab-free');$('tabset').scrollIntoView();}break;
    case 'tab':
      learnTab=id;
      $('main').innerHTML=learningPage();focusId('tab-'+id);
      if(!b.id||$('tabset').getBoundingClientRect().top<0)$('tabset').scrollIntoView();
      say(pick(routeViews[id],{free:'Free plan',cert:'Certifications',weeks:'Calendar'}[id]));break;
    case 'inspect':inspected=id;updateTraining('exam-'+id,studyText(exams[id].name));break;
    case 'addExam':{
      const selected=p.chosen[p.target]===id;
      if(selected)delete p.chosen[p.target];else p.chosen[p.target]=id;
      inspected=id;learnTab='weeks';
      updateTraining('tab-weeks',selected?pick('Volviste al plan gratuito.','Back to the free plan.'):pick('Plan actualizado con ','Plan updated with ')+exams[id].code);
      document.querySelector('.timePanel').scrollIntoView();break;
    }
    case 'csv':downloadWeeks();break;
  }
}
document.addEventListener('change',ev=>{
  if(state.page!=='study')return;
  const field=ev.target,{id,value}=field;
  if(!['weekly','start','budget','review','price','tuition','target'].includes(id))return;
  if(!field.checkValidity()||(id==='start'&&!validDate(value))){
    field.value=field.dataset.exam?learning[id][field.dataset.exam]??(id==='review'?exams[field.dataset.exam].hours:''):learning[id]??'';
    say(pick('Valor fuera de rango. Se recuperó el anterior.','Value out of range. Previous value restored.'),true);return;
  }
  if(id==='target'){learning.target=value;inspected='';sideOpen=false;}
  else if(id==='start')learning.start=value;
  else if(id==='review'||id==='price'||id==='tuition'){
    const k=field.dataset.exam;inspected=k;
    if(value==='')delete learning[id][k];else learning[id][k]=Number(value);
  }else learning[id]=value===''?null:Number(value);
  if(id==='target'){updateTraining(id,pick('Plan actualizado','Plan updated'));return;}
  // Mantener el campo y el botón de destino durante el cambio de foco.
  const m=buildTraining(learning.target);
  const saved=persistTraining();
  document.querySelector('.timePanel').outerHTML=routeSummary(learning.target,m);
  $('editSide').querySelector('small').textContent=m.done.length+pick(' de ',' of ')+m.all.length+pick(' temas cubiertos · ',' topics covered · ')+learning.weekly+pick(' h por semana',' h per week');
  if($('quoteInfo'))$('quoteInfo').innerHTML=quoteInfo($('price').dataset.exam);
  if(learnTab==='weeks')document.querySelector('.routeBody').outerHTML=weeklyPanel(learning.target,m);
  say(saved?pick('Plan actualizado','Plan updated'):pick('El cambio dura solo en esta pestaña.','Change applies only to this tab.'));
});


function courseCopyByTitle(title){
 const key=Object.keys(courseEnglish).find(k=>lessons[k]?.name===title);
 return key?courseCopy(key).name:studyText(title);
}

const trainingEN={
 "180 preguntas en 240 min.": "180 questions in 240 minutes.",
 "Certificado sin plazo de emisión informado. Credly envía la invitación a la insignia entre 1 y 2 días hábiles después de obtener la certificación.": "No stated issuance deadline. Credly sends a badge invitation within one to two business days of certification.",
 "3 años. Para renovar se requieren 60 unidades de desarrollo profesional (PDU). La renovación tiene costo.": "Three years. Renewal requires 60 professional development units (PDUs) and a fee.",
 "Dirección de proyectos en los últimos 10 años, sin duplicar meses. Secundario, 60 meses. Título terciario corto reconocido, 48 meses. Grado o superior, 36. Grado o posgrado acreditado por GAC, 24. Verificá equivalencias con PMI. Además, 35 h de formación elegible o CAPM activa. Desde el 1/12/2026 las clases en vivo requieren proveedor o programa académico habilitado por PMI. La formación a demanda requiere evaluación final.": "Count non-overlapping months leading projects in the last 10 years. High school diploma, 60 months. Recognized short-cycle degree, 48. Bachelor’s degree or higher, 36. GAC-accredited degree, 24. Check equivalencies with PMI. You also need 35 hours of eligible training or an active CAPM. From December 1, 2026, live courses require a PMI-authorized provider or academic program. On-demand courses require a final assessment.",
 "150 preguntas en 180 min.": "150 questions in 180 minutes.",
 "3 años. Para renovar se requieren 15 unidades de desarrollo profesional (PDU). La renovación tiene costo.": "Three years. Renewal requires 15 PDUs and a fee.",
 "18 años cumplidos, secundario completo o equivalente y 23 h de formación en gestión de proyectos antes del examen. Sin experiencia laboral obligatoria.": "Age 18 or older, high school diploma or equivalent and 23 hours of project management training before the exam. No work experience required.",
 "80 preguntas en 60 min. Se aprueba con el 85 %.": "80 questions in 60 minutes. Passing score of 85%.",
 "PDF disponible en tu perfil de Scrum.org al aprobar.": "Download the PDF from your Scrum.org profile after passing.",
 "De por vida, sin renovación.": "Lifetime. No renewal required.",
 "Podés rendir sin curso obligatorio. Se evalúan los fundamentos de Scrum y su aplicación en equipos.": "No course required. The exam covers Scrum fundamentals and how teams apply them.",
 "Podés rendir sin curso obligatorio. Se evalúan Scrum y la capacidad de generar y entregar valor con un producto.": "No course required. The exam covers Scrum and how to create and deliver product value.",
 "50 preguntas en 60 min.": "50 questions in 60 minutes.",
 "Tras aprobar, aceptá el acuerdo en tu perfil. Sin plazo de emisión confirmado.": "After passing, accept the agreement in your profile. Issuance time is unconfirmed.",
 "2 años. Renovación con formación continua y arancel.": "Two years. Renewal requires continuing education and a fee.",
 "Curso en vivo autorizado de alrededor de 16 h, habitualmente en dos días, antes de rendir. Sumá ese tiempo al repaso personal.": "Allow about 16 hours for an authorized live course before the exam, usually over two days. Add this to your own review time.",
 "100 min.": "100 minutes.",
 "Resultado habitual al finalizar. Puede tardar hasta 24 h en aparecer en el perfil. Sin plazo de emisión garantizado.": "Results usually appear at the end. Allow up to 24 hours for your profile to update. Issuance time is not guaranteed.",
 "12 meses. Podés renovar con una evaluación gratuita en Microsoft Learn.": "12 months. Renew with a free assessment on Microsoft Learn.",
 "Conviene manejar Power Query, DAX, modelado y visualización.": "Familiarity with Power Query, DAX, modeling and visualization is recommended.",
 "45 min.": "45 minutes.",
 "Sin vencimiento según la política de certificaciones Fundamentals.": "No expiration under the Fundamentals certification policy.",
 "Nivel inicial. Repasá qué problemas de negocio resuelven las herramientas de Power Platform.": "Entry level. Review the business problems Power Platform tools solve.",
 "Nivel inicial. Conviene manejar nociones de tecnología y servicios en la nube.": "Entry level. Familiarity with cloud technology and services is helpful.",
 "Consultá la política vigente del emisor para este examen.": "Check the issuer’s current policy for this exam.",
 "Orientada a responsables de negocio que evalúan usos de la IA y dirigen su adopción.": "Designed for business leaders who evaluate AI use cases and manage adoption.",
 "65 preguntas en 130 min.": "65 questions in 130 minutes.",
 "El resultado puede tardar hasta 5 días hábiles. Sumá el tiempo necesario para recibir la insignia.": "Allow up to five business days for results and additional time for your badge.",
 "3 años.": "Three years.",
 "AWS recomienda al menos un año de experiencia diseñando soluciones en su plataforma.": "AWS recommends at least one year designing solutions on its platform.",
 "Examen estándar de 120 min.": "Standard exam of 120 minutes.",
 "Resultado provisional al finalizar y confirmación oficial en 7 a 10 días según Google Cloud.": "Provisional results at the end. Google Cloud indicates official confirmation in 7–10 days.",
 "2 años.": "Two years.",
 "Sin prerrequisitos formales. Se sugieren al menos 3 años en el sector, incluido 1 año o más diseñando y gestionando soluciones de datos en Google Cloud.": "No formal prerequisites. Three years in the field are recommended, including at least one year designing and managing data solutions on Google Cloud.",
 "Sin prerrequisitos formales. Se sugieren al menos 3 años en el sector, incluido 1 año o más diseñando y gestionando soluciones de aprendizaje automático en Google Cloud.": "No formal prerequisites. Three years in the field are recommended, including at least one year designing and managing machine learning solutions on Google Cloud.",
 "Español e inglés, entre 15 idiomas.": "Spanish and English among 15 languages.",
 "Español e inglés, entre otros idiomas.": "Spanish and English, among others.",
 "Inglés, japonés y chino simplificado (en Scrum.org.cn). Sin versión oficial en español.": "English, Japanese and Simplified Chinese (Scrum.org.cn). No official Spanish version.",
 "Disponible en español. Verificá también el idioma del curso.": "Available in Spanish. Check the course language too.",
 "Disponible en español e inglés, entre otros idiomas.": "Available in Spanish and English, among others.",
 "Disponible en español, inglés y otros idiomas.": "Available in Spanish, English and other languages.",
 "Inglés o japonés.": "English or Japanese.",
 "Referencia de PMI de USD 655 o USD 405 con membresía. Confirmá el importe para Argentina.": "PMI reference price of USD 655 or USD 405 for members. Check pricing for Argentina.",
 "Referencia de PMI de USD 300 o USD 225 con membresía. Confirmá el importe para Argentina.": "PMI reference price of USD 300 or USD 225 for members. Check pricing for Argentina.",
 "USD 200 por intento.": "USD 200 per attempt.",
 "El precio del curso depende del proveedor. Incluye dos intentos dentro del plazo inicial de 90 días.": "Course fees vary by provider and include two attempts within the first 90 days.",
 "Depende del país donde rindas. Consultá el valor local antes de reservar.": "Prices vary by exam country. Check local pricing before booking.",
 "USD 150 antes de impuestos.": "USD 150 before taxes.",
 "USD 200 más impuestos si corresponden.": "USD 200 plus applicable taxes.",
 "Curso oficial de PMI a tu ritmo · 35 h · Español LATAM · Pago": "Paid PMI self-paced course · 35 hours · Latin American Spanish",
 "Curso oficial de PMI a tu ritmo · 23 h · Español LATAM · Pago": "Paid PMI self-paced course · 23 hours · Latin American Spanish",
 "Buscar cursos CSM en vivo en Scrum Alliance · Pago": "Find paid live CSM courses on Scrum Alliance",
 "Requisitos y equivalencias · págs. 13–15": "Requirements and equivalencies · pp. 13–15",
 "Proveedores autorizados por PMI": "PMI-authorized providers",
 "Renovación y PDU": "Renewal and PDUs",
 "Práctica gratuita · 30 preguntas": "Free practice · 30 questions",
 "Cómo usar la traducción permitida": "How to use permitted translation tools",
 "Práctica gratuita · 15 preguntas": "Free practice · 15 questions",
 "Guía oficial de estudio": "Official study guide",
 "Vigencia": "Validity",
 "Valora PMP, PMI-ACP, CSM o PSM. Pide experiencia gestionando proyectos de software y liderando equipos.": "PMP, PMI-ACP, CSM or PSM preferred. Requires experience managing software projects and leading teams.",
 "CABA, Argentina": "Buenos Aires City, Argentina",
 "Project Manager - Híbrido": "Project Manager - Hybrid",
 "Valora CAPM o PMP para coordinar proyectos web. También busca experiencia llevando varios proyectos en simultáneo.": "CAPM or PMP preferred for coordinating web projects. Experience managing several projects at once is also valued.",
 "Argentina": "Argentina",
 "Website Project Manager": "Website Project Manager",
 "Exige PMP para este puesto de implementación. La certificación de Scrum Master se menciona como preferencia adicional.": "This implementation role requires PMP. Scrum Master certification is a plus.",
 "Atlanta, Estados Unidos": "Atlanta, United States",
 "Implementation Project Manager": "Implementation Project Manager",
 "Valora PSM, CSM o SAFe. Busca experiencia coordinando entregas de software y capacidad para conducir reuniones en inglés.": "PSM, CSM or SAFe preferred. Requires software delivery coordination and the ability to lead meetings in English.",
 "CABA o GBA, Argentina": "Buenos Aires City or Greater Buenos Aires, Argentina",
 "Scrum Master and Delivery Lead": "Scrum Master and Delivery Lead",
 "Valora CSM, PSM I, una credencial equivalente o la intención de certificarte. Pide entre 2 y 4 años gestionando proyectos tecnológicos o digitales.": "CSM, PSM I, an equivalent credential or plans to get certified are valued. Requires 2–4 years managing technology or digital projects.",
 "Ciudad de México, México": "Mexico City, Mexico",
 "Scrum Master Sr": "Scrum Master Sr",
 "En este puesto de Product Owner se valora PSPO, CSPO, PMP o equivalente. El inglés fluido sí es imprescindible.": "PSPO, CSPO, PMP or equivalent preferred for this Product Owner role. Fluent English is essential.",
 "Madrid, España": "Madrid, Spain",
 "ES- Product Owner + INGLÉS": "Product Owner · English required",
 "Pide experiencia en programación, integración de APIs y proyectos con agentes de IA. También busca trato directo con clientes e inglés avanzado.": "Requires programming, API integration and AI agent projects, direct client contact and advanced English.",
 "Córdoba, Argentina": "Córdoba, Argentina",
 "Senior Forward Deployed Engineer": "Senior Forward Deployed Engineer",
 "Busca unos cuatro años o más entregando software en producción, integraciones y trato con clientes. Cuenta la experiencia freelance. Requiere inglés y horario de EE. UU.": "About four years or more shipping production software, building integrations and working with clients. Freelance experience counts. Requires English and US working hours.",
 "Argentina y otros países de LATAM, remoto": "Argentina and other LATAM countries, remote",
 "Forward Deployed Engineer (Client-Facing) | LATAM, Remote (US time zones)": "Forward Deployed Engineer (Client-Facing) | LATAM, Remote (US time zones)",
 "Pide al menos tres años en informes, inteligencia de negocios o análisis y práctica con Power BI o similar. Acepta experiencia equivalente al título universitario.": "At least three years in reporting, BI or analytics plus hands-on Power BI or equivalent. Experience can substitute for a degree.",
 "Buenos Aires, Argentina": "Buenos Aires, Argentina",
 "Senior Reporting and BI Analyst (Power BI)": "Senior Reporting and BI Analyst (Power BI)",
 "Valora PL-300 para este puesto de ingeniería de datos. Pide al menos cuatro años en analítica o inteligencia de negocios, manejo de DAX, lenguaje M y modelado de datos.": "PL-300 preferred. This data engineering role requires four or more years in analytics or BI, DAX, M and data modeling.",
 "Jundiaí, Brasil": "Jundiaí, Brazil",
 "Sr Data Analytics Engineer": "Sr Data Analytics Engineer",
 "Aviso cerrado. Exigía AWS Certified Solutions Architect de nivel Associate como mínimo, con preferencia por Professional, y cinco años en DevOps, infraestructura o arquitectura de nube.": "Closed listing. Required AWS Certified Solutions Architect at Associate level or higher, preferably Professional, and five years in DevOps, infrastructure or cloud architecture.",
 "Guadalajara, México": "Guadalajara, Mexico",
 "Cloud Architect": "Cloud Architect",
 "Valora PL-900 y menciona PL-500, que Microsoft retiró el 30/06/2026. Pide práctica con Power Automate, conectores y automatización robótica.": "PL-900 preferred. Mentions PL-500, retired by Microsoft on June 30, 2026. Requires hands-on Power Automate, connectors and robotic process automation.",
 "Bengaluru, India": "Bengaluru, India",
 "Power Automate and Power Apps Developer": "Power Automate and Power Apps Developer",
 "Valora Google Cloud Professional Data Engineer. Aunque el título dice junior, pide dos años en ingeniería de datos y uno con Google Cloud.": "Google Cloud Professional Data Engineer preferred. Despite the junior title, it asks for two years in data engineering and one with Google Cloud.",
 "São Paulo, Brasil": "São Paulo, Brazil",
 "Engenheiro(a) de Dados Junior (Google Cloud)": "Junior Data Engineer (Google Cloud)",
 "Valora credenciales vigentes como Google Cloud Professional Data Engineer. Pide experiencia desde la definición del producto de datos hasta su puesta en producción y mantenimiento.": "Current credentials such as Google Cloud Professional Data Engineer are valued. Requires experience defining, deploying and maintaining data products.",
 "Campos Elíseos, Brasil": "Campos Elíseos, Brazil",
 "Engenheiro (a) de Dados Sênior": "Senior Data Engineer",
 "Prefiere Professional Machine Learning Engineer. Si ingresás sin certificación de Google Cloud, exige obtener una en dos meses y cubre el examen.": "Professional Machine Learning Engineer preferred. New hires without Google Cloud certification must earn one within two months. The employer covers the exam.",
 "Montreal, Canadá": "Montreal, Canada",
 "AI Applied Engineer": "AI Applied Engineer",
 "Valora PL-900, PMP, Prosci o PRINCE2 para guiar a clientes en la adopción de herramientas de Microsoft y coordinar la capacitación.": "PL-900, PMP, Prosci or PRINCE2 preferred for helping clients adopt Microsoft tools and coordinating training.",
 "Filipinas, híbrido": "Philippines, hybrid",
 "Adoption and Learning Lead Consultant": "Adoption and Learning Lead Consultant",
 "Valora varias certificaciones o el compromiso de obtenerlas en 90 días. AB-731 es una de tres opciones para acreditar IA en la nube.": "Values several credentials or a commitment to earn them in 90 days. AB-731 is one of three cloud AI options.",
 "San Francisco, Nueva York o Seattle, EE. UU.": "San Francisco, New York or Seattle, US",
 "AI Delivery Lead": "AI Delivery Lead",
 "Para modelar cómo cambian las donaciones, acepta maestría o doctorado afín, o al menos seis años de experiencia relevante en empresas digitales. Pide diseñar e interpretar experimentos.": "Model donation trends with a relevant master’s or doctorate, or at least six years of relevant experience at digital companies. Requires experiment design and interpretation.",
 "Buenos Aires, Argentina, entre otras sedes": "Buenos Aires, Argentina, among other locations",
 "Senior/Staff Data Scientist (Pricing)": "Senior/Staff Data Scientist (Pricing)",
 "Pide al menos tres años desarrollando software en producción, dominio de Python o TypeScript e inglés oral. Busca evidencia de una solución de IA en uso y de cómo se evaluó.": "At least three years developing production software, strong Python or TypeScript and spoken English. Show a deployed AI solution and how you evaluated it.",
 "AI Engineer (agents, MCP)": "AI Engineer (agents, MCP)",
 "Valora CAPM, PMP, PSM o Lean/Six Sigma. Pide de tres a cinco años en gestión de proyectos o procesos, experiencia mapeando circuitos de trabajo y Excel avanzado.": "CAPM, PMP, PSM or Lean/Six Sigma preferred. Requires three to five years in project or process management, workflow mapping and advanced Excel.",
 "Analista de Processos e Projetos II - São Paulo/SP": "Process and Project Analyst II · São Paulo/SP",
 "Busca experiencia acompañando a clientes después de la venta y capacidad para guiarlos en el uso de Git. Pide fluidez profesional en inglés, español y portugués.": "Requires post-sales client support, the ability to teach Git and professional fluency in English, Spanish and Portuguese.",
 "Brasil o México, remoto": "Brazil or Mexico, remote",
 "Customer Success LATAM": "Customer Success LATAM",
 "Proyecto de muestra": "Sample project",
 "Práctica": "Practice",
 "Estudio gratuito": "Free study",
 "Formación formal": "Formal training",
 "Repaso": "Review",
 "Pendiente": "Pending",
 "A cotizar": "Quote required",
 "Examen opcional": "Optional exam",
 "Verificar antes de pagar": "Check before paying",
 "Importe cargado manualmente.": "Price entered manually.",
 "AB-731 · Líder de transformación de IA": "AB-731 · AI Transformation Leader"
};
function studyText(text){
 if(language!=='en'||typeof text!=='string')return text;
 return trainingEN[text]??text.replace(/^Curso para /,'Course for ').replace(/^Preparar /,'Prepare for ');
}
