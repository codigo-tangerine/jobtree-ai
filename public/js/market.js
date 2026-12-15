'use strict';
// Extra profile signals are local and do not imply completed coursework.
const marketSkills={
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
 const {same,review}=marketFit(r);
 const tags=(keys)=>keys.slice(0,5).map(k=>html(profileSkillLabel(k))).join(' · ');
 return `<article class="liveCard ${main?'liveRoot':''}">
 <small>${html(companyName(r.company))} · ${html(r.loc)}</small>
 <h3>${html(r.title)}</h3>
 ${distancePanel(r)}
 ${same.length?`<p class="liveFit">${pick('En común','In common')} · ${tags(same)}</p>`:''}
 ${review.length?`<p>${pick('Para revisar','Check against your profile')} · ${tags(review)}</p>`:''}
 ${!same.length&&!review.length?`<p>${pick('Sin coincidencias claras en los temas detectados.','No clear matches in the detected skills.')}</p>`:''}
 <button class="textBtn" data-live="${r.id}">${pick('Ver requisitos y fuente','Requirements and source')} ${icon('right',16)}</button></article>`;
}
function liveTree(tree){
 const root=tree.rows.find(r=>r.group===0);
 const groups=[1,3,2].map((n,i)=>({i,items:tree.rows.filter(r=>r.group===n).sort((a,b)=>marketFit(b).same.length-marketFit(a).same.length||bridges(b).length-bridges(a).length||b.score-a.score)})).filter(g=>g.items.length);
 const labels=pick(['Gestión','Operaciones','Análisis y tecnología'],['Management','Operations','Analysis and technology']);
 const list=state.view==='list';
 return `<div class="market">
 <div class="matched"><span>${html(state.query)} · ${tree.boards} ${pick('bolsas consultadas','job boards checked')} · ${new Date(tree.checked).toLocaleDateString()} · ${pick('Cobertura parcial','Partial coverage')}</span><button class="textBtn" data-do="all">${pick('Volver al catálogo','Back to catalog')}</button></div>
 <p class="noExact">${pick('Cada rama cuenta avisos que cubrís sobre los que se pueden comparar. — indica datos insuficientes. Las preferencias detectadas se separan.','Branch counts show covered criteria out of comparable postings. — means insufficient data. Detected preferences are shown separately.')}</p>
 <div class="liveTarget">${pick('Objetivo','Target')} · ${html(tree.target)}</div>
 ${root?liveCard(root,true):`<p class="noExact">${pick('Sin aviso con ese título exacto. Mostramos alternativas relacionadas.','No exact title found. Showing related positions.')}</p>`}
 ${groups.length?`<div class="${list?'asList':'tree'} n${groups.length}">${list?'':trunk(groups)}
 <div class="branches">${groups.map(({i,items})=>`<div class="liveCol g${i}"><h3>${labels[i]}</h3>${branchSummary(items)}${items.map(r=>liveCard(r)).join('')}</div>`).join('')}</div></div>`:''}
 <p class="noExact">${pick('Orden dentro de cada rama por temas compartidos. Una mención no demuestra dominio ni equivale a un requisito obligatorio.','Each branch is ordered by shared skills. A mention does not establish proficiency or a requirement.')}</p></div>`;
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-live]');
 if(b){
  const r=currentAdvice()?.tree?.rows.find(x=>String(x.id)===b.dataset.live);if(!r)return;
  const names=pick({education:'Formación y posibles equivalencias',experience:'Experiencia',preferred:'Menciones de preferencias'},{education:'Education and possible equivalents',experience:'Experience',preferred:'Preference mentions'});
  const {same,review}=marketFit(r);
  modal(`<div class="eyebrow">${html(companyName(r.company))} · ${html(r.loc)}</div><h2 id="modalTitle">${html(r.title)}</h2>
  <p>${pick('Fragmentos originales del aviso. Revisá el contexto completo en la fuente.','Original extracts. Check the full posting for context.')}</p>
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
 modal(`<h2 id="modalTitle">${pick('¿Qué habilidades querés usar?','Which skills should guide your tree?')}</h2>
 <p>${pick('Elegí hasta cinco. ASI recibe solo los temas seleccionados para proponer un puesto. No se envía el PDF.','Choose up to five. ASI receives only these skills to suggest a role. Your PDF stays local.')}</p>
 <form id="buildFromSkills"><div class="checks">${learning.known.map((k,i)=>`<label class="skillCheck"><input name="focus" type="checkbox" value="${k}" ${i<3?'checked':''}>${html(profileSkillLabel(k))}</label>`).join('')}</div>
 <p id="focusError" role="status"></p><button type="submit" class="primary">${pick('Generar árbol','Build tree')}</button></form>`,'profileModal');
});
document.addEventListener('submit',e=>{
 if(e.target.id!=='buildFromSkills')return;
 e.preventDefault();
 const keys=new FormData(e.target).getAll('focus');
 if(!keys.length||keys.length>5){$('focusError').textContent=pick('Elegí entre uno y cinco temas.','Choose one to five skills.');return}
 const q=pick('Puesto sugerido para: ','Role based on: ')+keys.map(profileSkillLabel).join(', ');
 closeModal();submitQuery(q);
});
