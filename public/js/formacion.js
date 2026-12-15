'use strict';
let sideOpen=false;
const routeViews={free:'Ruta gratuita',cert:'Certificaciones',weeks:'Calendario'};
const usdText=usd=>usd===null?'A cotizar':'USD '+usd.toLocaleString('es-AR');
const codeList=ids=>ids.map(k=>exams[k].code).join(' · ');
const extLink=(url,title)=>`<a class="out" href="${html(url)}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">${html(title)}${icon('upRight',15)}<span class="sr">, abre un sitio externo en otra pestaña</span></a>`;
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
  const checks=(keys,items,field,title)=>keys.map(k=>`<label class="skillCheck"><input type="checkbox" name="${field}" value="${k}" ${p[field].includes(k)?'checked':''}>${field==='known'?profileSkillLabel(k):items[k][title]}</label>`).join('');
  const active=tracks[p.target][0];
  modal(`<form id="profile">
    ${pdfPicker()}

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
  const found=readIntro($('skillsText').value).known;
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
  return `<button class="sideToggle" data-do="side" id="editSide" aria-expanded="${sideOpen}" aria-controls="studySide">${icon('people',18)}<span>Experiencia y disponibilidad<small>${m.done.length} de ${m.all.length} temas cubiertos · ${p.weekly} h por semana</small></span>${icon('down',17)}</button>
    <aside class="studySide ${sideOpen?'expanded':''}" id="studySide">
    <section class="guided">
      <div class="flexStudy"><h2>${icon('people')} ${pick('Mi experiencia','My experience')}</h2><button id="profileEdit" class="textBtn" data-do="profile">Editar</button></div>
      <label class="fieldName" for="persona">Mi situación</label>
      <select id="persona">${options({'':'Elegí tu situación',...personas},state.persona)}</select>
      <p class="asideTip" data-tip="${id}">${state.persona?trainingRole(id)[state.persona]:p.known.length?'Las marcas se aplican a todos los roles.':'Contá qué tareas hiciste para adaptar el plan a tu experiencia.'}</p>
      <div class="skillMeter">${m.done.length} de ${m.all.length} temas cubiertos</div>
      <div class="meter" aria-hidden="true">${m.all.map((k,i)=>`<i class="${i<m.done.length?'filled':''}"></i>`).join('')}</div>
      <div class="skillList">${m.all.map(k=>`<button data-do="known" id="kn-${k}" data-id="${k}" aria-pressed="${p.known.includes(k)}">${icon(p.known.includes(k)?'check':'plus',14)}${lessons[k].skill}</button>`).join('')}</div>
      <button class="secondary profileCTA" id="profileOpen" data-do="profile">${icon('spark',17)} ${p.known.length?'Revisar experiencia':'Detectar mi experiencia'}</button>
      ${p.held.length?`<p class="tiny">Vigentes según tu declaración · ${codeList(p.held)}</p>`:''}
    </section>
    <section class="guided"><h2>${icon('calendar')} Mi disponibilidad</h2>
      <div class="inputs"><label>Horas por semana<input id="weekly" type="number" min="1" max="60" required value="${p.weekly}"></label><label>Inicio<input id="start" type="date" min="2000-01-01" max="2099-12-31" required value="${p.start}"></label></div>
      <label class="fieldName" for="budget">Tope para certificar en USD</label>
      <input id="budget" type="number" min="0" max="100000" placeholder="Sin definir" value="${p.budget??''}">
      <p class="tiny">El plan inicial tiene costo cero. Agregar un examen es opcional.</p>
    </section>
    ${links.length?`<section class="guided similar"><h2>${icon('tree')} También te sirve para</h2>${links.map(({r,n})=>`<button data-do="route" data-id="${r.id}"><span>${roleText(r.id,true)}<small>${n} ${n===1?'tema compartido':'temas compartidos'}</small></span>${icon('next',17)}</button>`).join('')}</section>`:''}
  </aside>`;
}
function sourceNote(){
  return `<p class="tiny">Corte del 15 dic 2026 · Los enlaces abren sitios externos solo al hacer clic. El contenido local puede quedar desactualizado.</p>`;
}
function routeSummary(id,m){
  const p=learning;
  const blocks=[[m.hours,'Estudio'],[m.practice,'Práctica'],[m.course,'Formación formal'],[m.review,'Repaso']];
  return `<section class="timePanel">
    <div class="stats">
      <div><span>Tiempo sugerido</span><strong>${m.total} h</strong></div>
      <div><span>A ${p.weekly} h por semana</span><strong>${m.weeks.length} ${m.weeks.length===1?'semana':'semanas'}</strong></div>
      <div><span>Fin del estudio</span><strong>${dateLabel(m.end).replaceAll(' de ',' ')}</strong></div>
      <div><span>${m.exam?m.tuition?'Total · '+m.exam.code:m.key==='csm'?'Curso y examen · CSM':'Examen · '+m.exam.code:'Aprendizaje'}</span><strong>${m.exam?usdText(m.usd===null?null:m.usd+(m.tuition||0)):'Gratis'}</strong></div>
    </div>
    <div class="timeScale" aria-hidden="true">${blocks.map(([n],i)=>n?`<span class="color${i}" style="flex:${n}"></span>`:'').join('')}</div>
    <div class="legend">${blocks.map(([n,t],i)=>n?`<span><i class="color${i}"></i>${t} · ${n} h</span>`:'').join('')}</div>
    ${m.exam?`<p class="tiny">La fecha cubre la preparación. Faltan coordinar examen y emisión.${m.needed?m.tuition===null?' Curso obligatorio a cotizar aparte.':' Incluye curso ('+usdText(m.tuition)+') y examen ('+usdText(m.usd)+').':''}</p>${budgetNote(m)}`:''}
  </section>`;
}
function budgetNote(m){
  const b=learning.budget;
  if(b===null||!m.exam)return '';
  const diff=m.usd+(m.tuition||0)-b;
  return `<p class="budgetNote">${m.usd===null?'Necesitás una cotización para comparar con tu tope.':diff>0?'Supera tu tope en '+usdText(diff)+'. Podés seguir con la ruta gratuita.':m.tuition===null?'El examen entra en tu tope. Falta cotizar el curso obligatorio.':'Dentro del tope declarado. Confirmá cargos e impuestos.'}</p>`;
}
function quoteInfo(key){
  const e=exams[key],p=learning,usd=p.price[key]??e.usd,tuition=pmStatus(key).remaining?p.tuition[key]??null:0;
  const total=usd===null||tuition===null?'Pendiente de cotización':usdText(usd+tuition);
  return `<p><strong>Total previsto · ${total}</strong></p>${budgetNote({usd,tuition,exam:e})}`;
}
function freeSteps(id,m){
  const r=trainingRole(id),covered=m.done.map(k=>lessons[k].skill);
  return `<section class="routeBody">
    <h2>${m.pending.length?'Qué estudiar primero':'Llevá lo que sabés a la práctica'}</h2>
    <p>${covered.length?'Ya manejás '+covered.join(', ')+'. Lo descontamos del plan.':'Marcá los temas que ya dominás para acortar la ruta.'} Las horas sirven para preparar un primer proyecto. No estiman cuánto falta para conseguir empleo.</p>
    <ol class="trail">
    ${m.pending.map((k,i)=>{
      const l=lessons[k];
      return `<li><div class="stepNo">${String(i+1).padStart(2,'0')}</div><div class="lesson">
        <div class="flexStudy"><h3>${l.name}</h3><strong>${l.hours} h</strong></div>
        <div class="by">${l.issuer} · ${l.language} · Gratis</div>
        <p>${l.goal}</p><p class="tiny">${l.note}</p>
        <div class="flexStudy">${extLink(l.url,'Abrir recurso')}<button class="textBtn" data-do="known" data-id="${k}">${icon('check',16)} Ya lo manejo</button></div>
      </div></li>`;
    }).join('')}
    <li><div class="stepNo">${icon('tool',18)}</div><div class="lesson">
      <div class="flexStudy"><h3>Tu proyecto de muestra</h3><strong>${m.practice} h</strong></div>
      <div class="by">JobTree · Para tu portfolio</div><p>${r.practice}</p>
      ${resourceLink(r)}
    </div></li></ol>
    <div class="hint"><h3>¿Conviene pagar un examen?</h3><p>${adSignal(id)}</p><button class="textBtn" data-do="tab" data-id="cert">Revisar avisos y certificaciones ${icon('right',16)}</button></div>
    <p class="tiny">La ruta usa contenidos gratuitos seleccionados. No otorga una certificación profesional. Podés resolver las consignas con los archivos locales. Algunos proveedores exigen registro o licencia para sus laboratorios.</p>
    ${sourceNote()}
  </section>`;
}
// La sugerencia se deriva de los avisos filtrados. Sin mención, no se prioriza un pago.
function examHint(id,found,order){
  const p=learning;
  if(!roleAds(id).length)return 'Probá con otra región antes de decidir si vale la pena pagar un examen.';
  if(id==='fde')return 'En los dos ejemplos argentinos pesan las integraciones y el trabajo con clientes. Evaluá una certificación de nube solo si tu proyecto la requiere.';
  if(!found.length)return 'Son alternativas para profundizar. No hay evidencia en el filtro actual para recomendar pagarlas.';
  const held=p.held.filter(k=>found.includes(k));
  if(held.length)return 'Ya declaraste '+codeList(held)+'. Verificá su vigencia y qué alternativas acepta cada empresa antes de pagar otra credencial.';
  const lead=order.find(k=>found.includes(k));
  if(lead==='capm'){
    if(pmStatus('pmp').gap>0||p.months!==null&&p.months<24)
      return 'Todavía te falta experiencia de dirección para PMP. Revisá CAPM si te interesa certificarte ahora.';
    return 'CAPM permite empezar sin acreditar experiencia de dirección. Revisá las horas de formación que exige.';
  }
  if(lead==='pmp'){
    if(p.held.includes('capm'))return 'Ya tenés CAPM. Revisá si tus meses de dirección te permiten avanzar a PMP.';
    return 'Comprobá los meses de dirección y la formación elegible antes de pagar PMP.';
  }
  if(lead==='psm'&&found.includes('csm'))return 'Para estudiar por tu cuenta, revisá PSM I. Si preferís rendir en español, compará CSM y su curso obligatorio.';
  return 'Revisá '+exams[lead].code+' y confirmá si el puesto que te interesa la valora.';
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
  const info=ads.length?found.length?adSignal(id):'Los avisos revisados no mencionan una certificación concreta. Priorizá la experiencia demostrable.':'Sin avisos específicos para esta región. Podés cambiar el filtro para ver otras referencias.';
  return `<div class="routeBody">
    <section class="adPanel">
      <div class="flexStudy"><h2>Qué piden las empresas</h2><span class="microTag">${ads.length} ${ads.length===1?'aviso':'avisos'}</span></div>
      <p>${info}</p>
      ${ads.map(a=>`<details class="ad"><summary><span>${a.company} <small>${a.location}</small></span><span class="kind ${a.kind==='Requisito'?'must':''}">${a.kind}</span></summary>
        <strong>${a.title}</strong><p>${a.detail}</p>${extLink(a.url,'Ver aviso original')}</details>`).join('')}
      <p class="tiny">Muestra independiente de ${jobExamples.length} avisos de roles iguales o afines, incluidos puestos cerrados. Cada requisito corresponde a ese aviso. Abrí cada empresa para ver el puesto y la fuente.</p>
    </section>
    ${e?`<section class="examPanel">
      <h2>${found.length?'Qué certificación evaluar':'Opciones por afinidad'}</h2>
      <p>${examHint(id,found,order)}</p>
      <div class="examPick">${order.map(k=>`<button id="exam-${k}" data-do="inspect" data-id="${k}" aria-pressed="${k===key}">${p.held.includes(k)?icon('check',15):''}${exams[k].code}${k===m.key?' · En plan':''}</button>`).join('')}</div>
      <div class="examDetail">
        <div class="by">${e.issuer}</div><h3>${e.name}</h3>
        <p class="origin">${mentions.length?mentions.map(a=>a.company+' · '+a.kind).join(' / '):'Sugerencia editorial sin mención en estos avisos.'}</p>
        ${held?'<div class="hint">La declaraste vigente. Comprobá el estado con el emisor antes de presentarla.</div>':status.note?`<div class="hint"><strong>Según tu experiencia</strong><p>${status.note} La decisión final es de PMI.</p><button class="textBtn" id="profileExam" data-do="profile">Actualizar mi experiencia ${icon('right',16)}</button></div>`:''}
        <dl class="examFacts">${[['Precio',e.price],['Para rendir',e.requirements],['Idioma',e.language],['Examen',e.exam],['Resultado y emisión',e.delivery],['Vigencia',e.validity]].map(([t,d])=>`<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>
        <div class="sourceRow">${extLink(e.url,'Ficha oficial')}${extLink(e.validation,'Verificar credencial')}${extLink(e.sourceExtra,'Más información')}</div>
        ${formalCourse[key]?extLink(formalCourse[key].url,formalCourse[key].label):''}
        ${e.links?`<div class="sourceRow">${e.links.map(a=>extLink(a.url,a.label)).join('')}</div>`:''}
        <p class="tiny">Verificación manual con el emisor o con una insignia pública. Un perfil puede ser privado. JobTree no autentica credenciales.</p>
        ${held?'':`<div class="inputs"><label>Repaso sugerido en horas<input type="number" min="1" max="300" id="review" data-exam="${key}" required value="${p.review[key]??e.hours}"></label>
          <label>Tu cotización en USD<input type="number" min="0" max="100000" id="price" data-exam="${key}" placeholder="${e.usd===null?'A cotizar':'Referencia '+e.usd}" value="${p.price[key]??''}"></label></div>
          ${status.remaining?`<label class="fieldName">Costo del curso obligatorio en USD<input type="number" min="0" max="100000" id="tuition" data-exam="${key}" placeholder="A cotizar por separado" value="${p.tuition[key]??''}"></label>`:''}
          <p class="tiny">Las horas son una reserva editable para repasar. El estudio libre y los simulacros no cubren horas formales de PMI. Verificá impuestos y aranceles locales.</p>
          <div id="quoteInfo">${quoteInfo(key)}</div>
          <button class="${chosen?'secondary':'primary'}" id="addExam" data-do="addExam" data-id="${key}">${icon(chosen?'minus':'plus',16)} ${chosen?'Quitar '+e.code+' del plan':m.key?'Reemplazar '+m.exam.code+' por '+e.code:'Simular plan con '+e.code}</button>
          <p class="tiny">La simulación no realiza compras ni implica que ya puedas rendir.</p>`}
      </div>
    </section>`:`<div class="hint"><h3>Primero, experiencia con clientes</h3><p>Prepará una muestra de seguimiento y adopción. No encontramos respaldo suficiente para sugerir un examen pago.</p></div>`}
    ${sourceNote()}
  </div>`;
}
function weeklyPanel(id,m){
  return `<section class="routeBody">
    <div class="flexStudy"><h2>Tu plan semanal</h2><button class="secondary" id="weeksCSV" data-do="csv">${icon('download',16)} Descargar CSV</button></div>
    <p>Desde el ${dateLabel(learning.start)} · Bloques de siete días. Cada fila del archivo detalla el objetivo, la fuente y las horas de esa actividad.</p>
    ${m.exam?`<div class="hint"><strong>${m.exam.code} · ${m.key==='csm'?'Curso y examen':'Examen'} · ${usdText(m.usd)}</strong>
      <p>${pmStatus(m.key).note} ${m.needed?m.tuition===null?'Cotizá el curso obligatorio por separado. ':'Curso adicional · '+usdText(m.tuition)+'. ':''}${m.key==='csm'?'Ajustá el calendario a las clases en vivo. ':''}Examen fuera del calendario · ${m.exam.exam} ${m.exam.delivery}</p>
      <button class="textBtn" data-do="tab" data-id="cert">Ver requisitos y costos ${icon('right',16)}</button>
    </div>`:`<div class="hint"><strong>Estudio y práctica · USD 0</strong><p>Podés sumar el tiempo y el costo de preparar un examen desde Certificaciones.</p></div>`}
    <ol class="weeks">${m.weeks.map(w=>`<li>
      <div class="flexStudy"><h3>Semana ${w.number} <small>${dateLabel(w.start)} – ${dateLabel(w.end)}</small></h3><strong>${w.hours} h</strong></div>
      ${w.items.map(t=>`<div class="slot"><div><small>${t.kind}</small>${t.url?extLink(t.url,t.title):resourceLink(trainingRole(id))}</div><span>${t.hours} h</span></div>`).join('')}
    </li>`).join('')}</ol>
    <p class="tiny">Las semanas son una propuesta. No incluyen espera de turnos, experiencia laboral pendiente ni plazos de emisión. Verificá los horarios de clases con el proveedor.</p>
  </section>`;
}
function learningPage(){
  const id=learning.target,r=trainingRole(id),m=buildTraining(id);
  const opts=Object.fromEntries(trainingRoles().map(x=>[x.id,roleText(x.id)]));
  return `<div class="page shell trainingPage">
    <button id="back" class="textBtn back" data-do="back">${icon('left',17)} Volver</button>
    <div class="trainHead">
      <h1>Mi ruta de <em>formación</em></h1>
      <div class="actions">${regionPicker()}<button class="primary" id="exportCSV" data-do="csv">${icon('download',17)} Exportar plan</button></div>
    </div>
    <div class="targetPick g${r.group}"><div class="roleIcon">${icon(id,24)}</div>
      <label><span>Quiero trabajar como</span><span class="targetText" aria-hidden="true">${roleText(id)} ${icon('down',18)}</span><select aria-label="Quiero trabajar como" id="target">${options(opts,id)}</select></label>
      <button class="textBtn" id="studyRole" data-do="role" data-id="${id}">Ver rol ${icon('next',16)}</button>
      ${saveButton(r,true)}</div>
    ${state.goal&&state.goal!==id?`<div class="alternatePlan">
        <span>Tu objetivo sigue siendo <strong>${roleText(state.goal)}</strong>.</span>
        <button class="textBtn" data-do="setGoal" data-id="${id}">${icon('target',16)} Elegir este puesto como objetivo</button>
        <button class="textBtn" data-do="route" data-id="${state.goal}">Volver a mi ruta</button></div>`:''}
    <div class="workGrid">
      ${profilePanel(id,m)}
      <div class="studyPath">${routeSummary(id,m)}
        <div id="tabset" role="group" aria-label="Secciones del plan">${Object.entries(routeViews).map(([k,t])=>`<button data-do="tab" data-id="${k}" id="tab-${k}" aria-pressed="${k===learnTab}">${icon({free:'study',cert:'award',weeks:'calendar'}[k],18)}${t}</button>`).join('')}</div>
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
  say(msg+(persisted?'':' Los cambios duran solo en esta pestaña.'),true);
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
        say('Objetivo actualizado. '+roleText(id),true);
      }
      break;
    case 'route':sideOpen=false;trackOpen(id);break;
    case 'profile':profileDialog();break;
    case 'detect':markSuggestions();break;
    case 'resetExperience':
      $('profile').dataset.clearSpecific='true';
      for(const k of Object.keys(workFields)){$('profile').elements['work-'+k].value='';$('period-'+k).textContent='';}
      $('profile').querySelectorAll('input[type="checkbox"]').forEach(el=>el.checked=false);
      updateHeldCount();
      $('profile').elements.months.value='';$('profile').elements.training.value=0;$('profile').elements.degree.value='';
      $('skillsText').value='';$('detected').textContent=pick('Aplicá los cambios para borrar tu experiencia.','Apply these changes to clear your experience.');break;
    case 'known':
      p.known=p.known.includes(id)?p.known.filter(k=>k!==id):[...p.known,id];
      updateTraining('kn-'+id,p.known.includes(id)?lessons[id].skill+' se descontó del plan.':'Tema reincorporado al plan.');
      if(!b.id){focusId('tab-free');$('tabset').scrollIntoView();}break;
    case 'tab':
      learnTab=id;
      $('main').innerHTML=learningPage();focusId('tab-'+id);
      if(!b.id||$('tabset').getBoundingClientRect().top<0)$('tabset').scrollIntoView();
      say(routeViews[id]);break;
    case 'inspect':inspected=id;updateTraining('exam-'+id,exams[id].name);break;
    case 'addExam':{
      const selected=p.chosen[p.target]===id;
      if(selected)delete p.chosen[p.target];else p.chosen[p.target]=id;
      inspected=id;learnTab='weeks';
      updateTraining('tab-weeks',selected?'Volviste al plan gratuito.':'Plan actualizado con '+exams[id].code);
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
    say('Valor fuera de rango. Se recuperó el anterior.',true);return;
  }
  if(id==='target'){learning.target=value;inspected='';sideOpen=false;}
  else if(id==='start')learning.start=value;
  else if(id==='review'||id==='price'||id==='tuition'){
    const k=field.dataset.exam;inspected=k;
    if(value==='')delete learning[id][k];else learning[id][k]=Number(value);
  }else learning[id]=value===''?null:Number(value);
  if(id==='target'){updateTraining(id,'Plan actualizado');return;}
  // Mantener el campo y el botón de destino durante el cambio de foco.
  const m=buildTraining(learning.target);
  const saved=persistTraining();
  document.querySelector('.timePanel').outerHTML=routeSummary(learning.target,m);
  $('editSide').querySelector('small').textContent=m.done.length+' de '+m.all.length+' temas cubiertos · '+learning.weekly+' h por semana';
  if($('quoteInfo'))$('quoteInfo').innerHTML=quoteInfo($('price').dataset.exam);
  if(learnTab==='weeks')document.querySelector('.routeBody').outerHTML=weeklyPanel(learning.target,m);
  say(saved?'Plan actualizado':'El cambio dura solo en esta pestaña.');
});

