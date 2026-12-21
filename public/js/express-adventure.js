'use strict';
let adventure, adventureRun, adventureSerial=0;
let adventureJobs=new Map(), adventureTopics=new Map();
function disposeAdventure(){
 document.getElementById('xpLearningDetail')?.remove();
 adventure?.destroy();
 adventure=null;
 adventureRun=null;
 adventureJobs.clear();
 adventureTopics.clear();
}
function mountAdventure(){
 const form=$('xpSetup').parentElement;
 const host=document.createElement('section');
 host.id='xpAdventure';
 host.style.cssText='max-width:1440px;margin:auto;padding:12px';
 form.before(host);
 const home=document.createElement('button');
 home.className='xpSwitch';
 home.textContent=pick('← Inicio','← Home');
 home.onclick=()=>go('start');
 host.before(home);
 const picker=$('xpForm').querySelector('input');
 const paste=$('xpPaste');
 const code=expressRegion==='Argentina'?'AR':expressRegion||'WORLD';
 const filters=xpReady?{modalities:expressMode?expressMode.split('+'):['onsite','hybrid','remote'],
  destination:{code,type:code==='WORLD'?'world':xpAreas()[code]?'region':'country'}}:undefined;
 $('xpSetup').hidden=true;
 form.hidden=true;
 const journey=adventure=new JobTreeJourney({container:host,language,filters,scene:filters?'upload':'travel',
  mountUpload(slot){
   slot.append($('xpLanguage').parentElement,paste,document.querySelector('.xpAgent'),$('xpContextBox'));
   if(!slot.querySelector('.xpPrivacy')){
    const info=document.createElement('small');
    info.className='xpPrivacy';info.style.display='block';
    info.textContent=pick('PDF local · 8 MB · 20 páginas. Los portales reciben puesto y filtros.','Local PDF · 8 MB · 20 pages. Boards receive the role and filters.');
    slot.prepend(info);
   }
  }
 });
 journey.ui.root.querySelector('.jt-header').hidden=true;
 journey.on('country-selected',({destination,modalities})=>{
  expressRegion=destination.code==='WORLD'?'':destination.code==='AR'?'Argentina':destination.code;
  expressMode=modalities.length===3?'':['onsite','hybrid','remote'].filter(k=>modalities.includes(k)).join('+');
  xpReady=true;
 });
 journey.on('upload-requested',()=>picker.click());
 picker.oncancel=()=>journey.signal('cancel-file');
 picker.addEventListener('change',()=>journey.signal('file'));
 journey.on('paste-requested',()=>{paste.hidden=false;paste.open=true;$('xpBio').focus()});
 journey.on('sample-requested',()=>{sampleStep=0;sampleTopics=new Set(['query']);go('sample')});
 journey.on('route-selected',({id})=>{
  const role=expressRun?.profile?.routes?.[Number(id)];
  if(role&&expressRun.awaiting)searchRoute(expressRun,role);
 });
 function resetProfile(){
  expressRun?.controller.abort();expressRun=null;
  journey.resetAnalysis();journey.setScene('upload');$('xpBio').value='';
  paste.hidden=false;paste.open=false;form.hidden=true;$('xpOutput').replaceChildren();
 }
 function returnPaths(){
  if($('xpBackProfile'))$('xpBackProfile').click();
  else resetProfile();
 }
 journey.on('cancel-requested',e=>e.task==='analysis'?resetProfile():returnPaths());
 journey.on('back-requested',e=>{
  if(e.to==='crossroads'||e.reason==='profession')returnPaths();
  else if(e.to==='upload'||e.reason==='profile')resetProfile();
 });
 journey.on('expand-requested',()=>{
  const btn=$('xpMoreSources');
  if(btn&&!btn.disabled){
   btn.click();
   journey.updateSearch({runId:journey.runId,status:'running',expanded:true});
  }else say(pick('Ya recorrimos las fuentes disponibles.','All available sources have been checked.'));
 });
 journey.on('job-selected',({id})=>{
  const job=adventureJobs.get(id);
  if(!job)return;
  const ev=job.evidence||{};
  const items=job.signals.map(key=>({id:key,title:profileSkillLabel(key),
   status:job.same.includes(key)&&adventureRun.profile.proof?.[key]?'compatible':job.transfers.some(pair=>pair.to===key)?'transferable':'confirm'}));
  if(!items.length)items.push({id:'role',title:job.title,status:'unknown'});
  journey.setEvaluation({runId:journey.runId,jobId:id,title:job.title,items,status:'completed',
   evidence:job.aiProof?.quote||'',mandatory:[job.requirement,ev.education,ev.experience].filter(q=>q&&!/equival|prefer|optional|deseable|opcional|no se requiere|not required/i.test(q)),desirable:ev.preferred||''});
  comparison.innerHTML=compareEvidence(adventureRun.profile,job,adventureRun.history);
  for(const quote of credentialLines(job)){
   const note=document.createElement('p');
   note.textContent=pick('Certificación mencionada · ','Certification mentioned · ')+quote;
   comparison.append(note);
  }
  $('xpOffer').href=job.url;
  $('xpOffer').textContent=job.title+' ↗';
  journey.setScene('evaluation');
 });
 function learn({id}){
  const topic=adventureTopics.get(id);
  if(topic)showTreeLearning(topic);
 }
 journey.on('learning-selected',learn);
 journey.on('skill-selected',learn);
 const link=document.createElement('a');
 link.id='xpOffer';link.target='_blank';link.rel='noreferrer';link.className='jt-primary';link.hidden=true;
 journey.ui.root.querySelector('.jt-panel').append(link);
 const back=document.createElement('button');
 back.className='jt-secondary';
 back.textContent=pick('Volver al árbol','Back to tree');
 back.hidden=true;
 back.onclick=()=>journey.setScene('results');
 const comparison=document.createElement('div');
 comparison.hidden=true;
 comparison.style.cssText='margin:12px 0;overflow-wrap:anywhere;font-size:14px';
 link.before(comparison);
 link.after(back);
 journey.on('scene-changed',({scene})=>{comparison.hidden=back.hidden=link.hidden=scene!=='evaluation'});
}
function syncAdventure(run,loading,choosing,searching){
 const form=$('xpOutput').closest('.xpForm');
 const j=adventure;
 form.hidden=true;
 $('xpSetup').hidden=true;
 $('xpAdventure').hidden=false;
 if(loading){
  $('xpLocalMarkets')?.remove();
  $('xpOutput').replaceChildren();
  if(j.scene!=='analysis'){j.resetAnalysis();j.setScene('analysis')}
  j.updateAnalysis({status:run.retry?'retrying':run.thinking?'analyzing':'reading',local:!run.thinking,ai:!!run.thinking,
   pagesTotal:run.coverage?.length,pagesWithText:run.coverage?.filter(x=>x.length).length,
   experiences:run.history?.positions?.length,skills:run.aiLabels?.length});
  return true;
 }
 if(run.error){
  j.setScene('upload');
  j.updateAnalysis({status:'failed'});
  form.hidden=false;
  return false;
 }
 if(run.profile.manual&&choosing){
  $('xpAdventure').hidden=true;form.hidden=false;return false;
 }
 if(choosing||searching&&adventureRun!==run){
  if(searching){
   $('xpOutput').replaceChildren();
   $('xpLocalMarkets')?.remove();
  }
  j.setRoutes((run.profile.routes||[run.profile.role]).map((role,i)=>({id:String(i),title:{en:role[0],es:role[1]},evidence:role[4]})));
  if(choosing){
   $('xpOutput').replaceChildren();
   $('xpLocalMarkets')?.remove();
   j.setScene('crossroads');
   return true;
  }
  adventureRun=run;
  adventureJobs.clear();adventureTopics.clear();
  j.beginSearch('run-'+(++adventureSerial),{status:'running'});
  if(j.scene!=='expedition')j.setScene('expedition');
 }
 form.hidden=false;
 return false;
}
function credentialLines(job){
 // Reuse the same clause and polarity checks as the tree, including on restricted job details.
 const rows=treeLearning({profile:{role:['','','',[]]},jobs:[{...job,signals:[],access:false,specialty:false,founder:false}]});
 return [...new Set(rows.filter(r=>r.group==='credentials').map(r=>r.quote))];
}

const treeEvidenceCache=new WeakMap();
// A portfolio exercise is a profile suggestion, never a market requirement.
function portfolioOptions(run){
 const t=pick,p=run.profile,role=p.role.slice(0,2).join(' ');
 const creative=/creativ|art director|director[a]? de arte|visual|designer|diseñ|audiovisual|video/i.test(role);
 const options=[
  ['llm',creative&&/generativ|genai|\b(ai|ia)\b/i.test(role),/ia generativa|generative ai|midjourney|firefly/i,
   t('Consistencia visual con IA','Visual consistency with AI'),
   t('Serie de tres imágenes','Three-image series'),
   t('Usá un producto ficticio. Creá tres escenas con la misma paleta y encuadre. Guardá las instrucciones y compará los cambios de iluminación, identidad y texto. Explicá qué corregiste a mano.','Create three scenes for a fictional product using the same palette and framing. Save prompts, compare lighting, identity and lettering, and explain your manual corrections.'),
   {issuer:'Adobe Firefly',name:t('Cómo escribir instrucciones para imágenes','Writing effective image prompts'),url:'https://helpx.adobe.com/firefly/web/work-with-images/generate-images/writing-effective-text-prompts.html'}],
  ['creative',creative,/director[a]? de arte|dirección (?:de arte|creativa)|art direction|art director/i,
   t('Dirección de arte','Art direction'),t('Caso de campaña','Campaign case study'),
   t('Partí de un brief ficticio. Compará dos conceptos visuales para el mismo público, justificá la elección y adaptá el elegido a una pieza horizontal y una vertical. Mostrá qué criterio mantuviste.','Compare two visual concepts for one fictional audience. Justify your choice, adapt it to landscape and portrait, and explain what remained consistent.')],
  ['videoEditing',creative,/edición de v[ií]deo|producción audiovisual|video editing/i,
   t('Narrativa audiovisual','Visual storytelling'),t('Montaje de 15 segundos','15-second edit'),
   t('Armá un corte de 15 segundos con material propio. Exportá una versión sin sonido y comprobá si tres personas identifican el mensaje. Documentá el cambio de montaje que harías.','Cut 15 seconds of your own footage. Test the muted version with three viewers and document the edit you would make based on their feedback.')],
  ['teaching',/trainer|formador|docente|profesor|instructor|teacher/i.test(role),/imparto|docente|formador|profesor|teaching/i,
   t('Diseño de una clase','Lesson design'),t('Microclase evaluable','Assessed mini-lesson'),
   t('Diseñá una clase de diez minutos. Definí la tarea inicial, mostrá un ejemplo y pedí resolver otro sin ayuda. Compará ambos resultados con la misma rúbrica.','Design a ten-minute lesson. Set a baseline task, demonstrate one example and assess a second independent attempt using the same rubric.')]
 ];
 const result=[];
 for(const [key,applies,pattern,skill,deliverable,goal,resource] of options){
  if(!applies)continue;
  const line=run.coverage?.flat().find(l=>['work','profile','projects'].includes(l.section)&&pattern.test(l.text)&&!/\b(sin experiencia|nunca|no experience)\b/i.test(l.text));
  if(!line)continue;
  const base={scope:t('Basado en tu CV · Práctica opcional','Based on your résumé · Optional practice'),portfolio:true,group:'study',key,skill,goal,resource,state:'check',proof:line.text,sources:new Map(),companies:new Set()};
  result.push({...base,id:'portfolio-skill-'+key,title:skill,kind:'flower'},
   {...base,id:'portfolio-task-'+key,title:t('Portfolio · ','Portfolio · ')+deliverable,kind:'fruit'});
 }
 return result;
}
function treeLearning(run){
 const p=run.profile,t=pick,output=[],seen=new Set();
 const groups=[['direct',run.jobs||[],t('Con respaldo','CV evidence')],
  ['review',(run.related||[]).filter(j=>!j.branch),t('Por confirmar','To confirm')],
  ...['step','parallel'].map(b=>[b,(run.related||[]).filter(j=>j.branch===b),
   b==='step'?t('Puente','Stepping stone'):t('Paralelo','Parallel')])];
 const negative=/\b(?:not mandatory|not necessary|no es requisito|no hace falta|no obligatoria|no se necesita|no (?:se )?(?:requiere|exige|es necesaria|es obligatorio|certification|experience)|not (?:required|needed|necessary)|without certification|no .{0,45} required|sin necesidad|não exigid[ao]|certified employer|company certification|empresa certificada)\b/i;
 const codes=/\b(?:PMP|CAPM|PRINCE2|ITIL|CISSP|CSM|PSM(?: I{1,3})?|(?:PL|AZ|DP|AI|AB|SC|MS|MB)-\d{3}|ISO(?:\/IEC)? \d{4,5}(?: Lead (?:Implementer|Auditor))?|AWS Certified [\w -]+)\b/gi;
 const label=q=>/equival|in lieu|en su lugar/i.test(q)?t('Admite alternativa','Alternative accepted'):
  /prefer|deseable|valora|nice to have|optional|a plus|opcional/i.test(q)?t('Deseable','Preferred'):
  /required|mandatory|must have|obligatori|excluyente|se requiere|indispensable/i.test(q)?t('Exigido en el aviso','Required in listing'):t('Confirmar requisito','Check requirement');
 for(const [bucket,rows,scope] of groups){
  const topics=new Map(),refs=new Map();
  const jobs=rows.filter(j=>{
   if(j.access||j.specialty||j.founder||seen.has(j.url))return false;
   seen.add(j.url);return true;
  });
  for(const job of jobs){
   const ev=job.evidence||{};
   const lines=[...new Set([job.requirement,ev.preferred,ev.education,job.core,job.excerpt].filter(Boolean)
    .flatMap(x=>String(x).split(/\n|(?<=[.!?;])\s+|,\s+(?=(?:PMP|CAPM|CISSP|ITIL|PRINCE2|CSM|PSM)\b)|\s+(?:but|pero)\s+/i))
    .map(x=>x.trim()).filter(q=>q&&!negative.test(q)))];
   function record(map,key,quote,data){
    if(!map.has(key))map.set(key,{...data,quote,sources:new Map(),companies:new Set()});
    const row=map.get(key);
    if(!row.sources.has(job.url))row.sources.set(job.url,{job,quote});
    const company=job.company?.trim().toLowerCase().replace(/\s+/g,' ');
    if(company&&!['unknown','—','n/a'].includes(company))row.companies.add(company);
   }
   for(const q of lines){
    if(/\b(?:we (?:are|hold)|our company|somos|empresa|company|organization)\b.{0,50}\b(?:certified|certificad[ao]s?|ISO)\b/i.test(q))continue;
    const names=q.match(codes)||[];
    const license=/\b(?:matrícula|habilitación|licencia profesional|professional licen[cs]e|licensed electrician|registro profesional)\b/i.test(q);
    if(!names.length&&(license||/certificaci[oó]n|certification|certificaç[ãõ]o/i.test(q)))names.push(q);
    if(!names.length&&ev.education?.includes(q))names.push(q);
    for(const name of names){
     const group=license||!ev.education?.includes(q)||name!==q?'credentials':'education';
     const status=ev.preferred?.includes(q)&&!ev.education?.includes(q)?t('Deseable','Preferred'):label(q);
     record(refs,status+'-'+name.toLowerCase(),q,{name,status,group,license});
    }
   }
   const signals=new Set(job.signals||[]);
   let evidence=treeEvidenceCache.get(job);
   if(!evidence){
    evidence=new Map();
    for(const q of lines){
     if(evidence.size===signals.size)break;
     for(const key of expressSkills(q))if(signals.has(key)&&!evidence.has(key))evidence.set(key,q);
    }
    treeEvidenceCache.set(job,evidence);
   }
   for(const key of signals){
    if(['venture','executive','governance'].includes(key))continue;
    const quote=evidence.get(key);
    if(!quote)continue;
    record(topics,key,quote||'',{key});
   }
  }
  const rank=(a,b)=>b.companies.size-a.companies.size||b.sources.size-a.sources.size;
  const prefix=bucket==='direct'?'':scope+' · ';
  for(const r of [...refs.values()].sort(rank)){
   const id='ref-'+bucket+'-'+Array.from(r.status+r.name).reduce((h,c)=>(Math.imul(h,31)+c.codePointAt(0))>>>0,0);
   output.push({...r,id,scope,kind:'fruit',title:prefix+r.status+' · '+(r.name.length>85?r.name.slice(0,82)+'…':r.name)});
  }
  const ranked=[...topics.values()].filter(r=>r.companies.size>=2||p.role[3].includes(r.key)||r.quote&&/required|must have|excluyente|obligatori/i.test(r.quote))
   .sort((a,b)=>rank(a,b)||a.key.localeCompare(b.key));
  for(const r of ranked){
   const key=r.key,skill=profileSkillLabel(key),proof=p.proof?.[key];
   const state=proof&&!proof.title?'work':proof||p.mentioned?.includes(key)||p.keys?.includes(key)?'check':
    [...r.sources.values()].some(({job})=>job.transfers?.some(x=>x.to===key))?'transfer':'unknown';
   const id=bucket+'-'+key;
   const lesson=typeof lessons!=='undefined'&&lessons[key];
   const resource=lesson?.goal&&lesson.name&&lesson.issuer&&/^https:\/\//.test(lesson.url)?lesson:null;
   const base={...r,scope,skill,state,group:'study',proof:proof?.text,resource};
   output.push({...base,id:'skill-'+id,kind:'flower',title:prefix+skill+' · '+r.companies.size+' '+(r.companies.size===1?t('empresa','employer'):t('empresas','employers'))});
   if(!resource&&!(typeof learning36!=='undefined'&&learning36.supported(key))&&!['dashboard','query','python','excel','project','erp'].includes(key))continue;
   const action=state==='work'?t('Demostrar','Show evidence'):t('Práctica','Practice');
   output.push({...base,resource,id:'practice-'+id,kind:'fruit',title:prefix+action+' · '+skill});
  }
 }
 if(run.done&&run.coverage){
  for(const option of portfolioOptions(run)){
   if(!output.some(x=>x.key===option.key&&x.kind===option.kind))output.push(option);
  }
 }
 return output;
}

function showTreeLearning(item){
 const t=pick,d=document.createElement('dialog');
 d.id='xpLearningDetail';d.style.padding='24px';
 d.setAttribute('aria-labelledby','xpLearningTitle');
 const add=(tag,text,parent=d)=>{
  const el=document.createElement(tag);el.textContent=text;parent.append(el);return el;
 };
 const link=(title,url,parent=d)=>{
  if(!/^https:\/\//i.test(url))return;
  const a=add('a',title+' ↗',parent);
  a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.style.cssText='display:block;color:#bcfa58;margin:12px 0';
 };
 const button=(text,fn)=>{
  const b=add('button',text);b.type='button';b.onclick=fn;
  b.style.cssText='background:#25361a;color:#c6ff67;padding:10px 14px;border-radius:18px;margin:4px';return b;
 };
 button(t('← Volver al árbol','← Back to tree'),()=>d.close());
 add('h2',item.title).id='xpLearningTitle';
 if(item.portfolio)add('p',item.scope+t(' · No es una exigencia del mercado.',' · Not a market requirement.'));
 else add('p',item.scope+' · '+item.sources.size+t(' avisos · ',' listings · ')+item.companies.size+t(' empresas identificadas',' known employers'));
 const courses=item.kind==='fruit'&&typeof learning36!=='undefined'?learning36.render(item,d,add,link):null;
 if(item.skill){
  const {skill,state,resource,key}=item;
  add('p',({
   work:t('Hay una tarea en tu CV. Prepará una muestra antes de pagar por formación.','Your résumé describes a task. Prepare a sample before paying for training.'),
   check:t('El CV menciona el tema. Falta confirmar qué hiciste por tu cuenta.','Your résumé mentions this topic. Check what you did independently.'),
   transfer:t('Hay una habilidad relacionada. Probá si podés aplicarla en este contexto.','Try applying your related skill in this context.'),
   unknown:t('Falta evidencia en el CV. Eso no implica que necesites un curso.','Missing résumé evidence alone does not mean you need a course.')
  })[state]);
  if(item.proof)add('blockquote',item.proof);
  const goals={
   dashboard:t('Armá un tablero de ventas por región con dos indicadores. Contrastá los totales con el archivo original y explicá una diferencia.','Build a regional sales dashboard with two measures. Reconcile totals against the source file and explain a difference.'),
   query:t('Uní clientes y pedidos. Mostrá ventas por zona y verificá que no duplicaste importes.','Join customers and orders. Report sales by region and check for duplicate amounts.'),
   python:t('Procesá dos archivos de pedidos, registrá filas inválidas y comprobá el total con tres casos de prueba.','Process two order files, log invalid rows and check the total with three test cases.'),
   project:t('Planificá una entrega con alcance, responsables y fechas. Simulá una demora y justificá qué cambiarías.','Plan a delivery with scope, owners and dates. Simulate a delay and explain your trade-off.'),
   excel:t('Resumí ventas por producto en una tabla dinámica y comprobá el total contra la fuente.','Summarize sales by product in a pivot table and reconcile the total with the source.'),
   erp:t('Documentá un pedido desde el alta hasta la factura en un entorno de prueba. Identificá dónde corregir una cantidad incorrecta.','Trace a test order through invoicing. Identify where to correct a quantity error.')
  };
  const goal=item.goal||goals[key]||t(resource?.goal||'Con datos ficticios, describí una tarea del aviso que use '+skill+', el resultado esperado y cómo detectarías un error.','Use a fictional example from the listing to describe a task involving '+skill+', its expected outcome and how to spot an error.');
  if(item.kind==='flower'&&item.quote)add('p',item.quote);
  add('h3',item.kind==='flower'?t('Comprobá tu nivel','Check your level'):t('Ejercicio sugerido','Suggested exercise'));
  add('p',goal);
  add('strong',t('¿Podés hacerlo sin seguir un tutorial?','Can you do this without a tutorial?'));
  add('br','');
  const result=document.createElement('div');result.setAttribute('aria-live','polite');
  function answer(text,study=false){
   result.replaceChildren();add('p',text,result);
   if(study&&resource)link(resource.issuer+' · '+resource.name,resource.url,result);
   if(courses)courses.hidden=!study;
   if(study&&!resource&&!courses)add('p',t('Sin material específico validado. Evitá pagar por ahora.','No vetted material for this task. Hold off on spending.'),result);
  }
  button(t('Sí, con evidencia','Yes, with proof'),()=>answer(t('Incluí la muestra y el resultado en tu postulación. Podés avanzar sin estudiar esto ahora.','Include the sample and outcome in your application. You can move ahead without studying this now.')));
  button(t('Sí, sin muestra','Yes, no sample'),()=>answer(t('Prepará un caso anónimo con el problema, tu decisión y un resultado verificable.','Prepare an anonymized case with the problem, your decision and a checkable result.')));
  button(t('Con ayuda','With help'),()=>answer(t('Practicá el ejercicio y repetilo sin guía con un caso distinto.','Practice the exercise, then repeat it without guidance on a different case.'),true));
  button(t('Todavía no','Not yet'),()=>answer(t('Empezá por un paso del ejercicio y comprobá el resultado antes de avanzar.','Learn one step of the exercise and verify the result before moving on.'),true));
  d.append(result);
  if(item.kind==='fruit'&&state!=='work'&&resource)answer(t('Material de consulta opcional. Comprobá vigencia y condiciones con el proveedor.','Optional reference. Check availability and terms with the provider.'),true);
 }else{
  const exam=typeof exams!=='undefined'&&Object.hasOwn(exams,item.name.toLowerCase().replace(/-/g,''))&&exams[item.name.toLowerCase().replace(/-/g,'')];
  add('p',item.license?t('Antes de ejercer, consultá a la autoridad de la jurisdicción del puesto. Un curso por sí solo no demuestra habilitación.','Check with the local licensing authority before practicing. A course alone does not establish authorization.'):
   t('Revisá si aceptan experiencia equivalente o una credencial que ya tengas. Antes de pagar, confirmá elegibilidad, vigencia y costo en tu país.','Check whether experience or an existing credential is accepted. Confirm eligibility, validity and local costs before paying.'));
  if(exam?.url)link(exam.issuer+' · '+exam.name,exam.url);
  else add('p',t('Sin fuente oficial vinculada. Confirmalo con la empresa.','No official source linked. Confirm with the employer.'));
 }
 if(item.sources.size)add('h3',t('Evidencia en los avisos','Listing evidence'));
 for(const {job,quote} of item.sources.values()){
  add('p',quote);link([job.company,job.title].filter(Boolean).join(' · '),job.url);
 }
 document.body.append(d);d.onclose=()=>d.remove();d.showModal();
}
function updateExpedition(run){
 const j=adventure;
 if(!j||run!==adventureRun||run.controller.signal.aborted)return;
 const runId=j.runId;
 const jobs=[...run.jobs||[],...run.related||[],...run.founders||[]];
 const stats=run.tasks.map(t=>t.stats);
 const completed=stats.reduce((sum,s)=>sum+(s?.finished||0),0);
 const total=stats.every(s=>s?.total)?stats.reduce((sum,s)=>sum+s.total,0):null;
 const failed=run.offline||run.timeout||run.tasks.some(t=>t.error);
 j.updateSearch({runId,completed,total,matches:jobs.length,status:run.done?failed&&!jobs.length?'failed':'completed':'running'});
 if(run.treeJobs===run.jobs&&run.treeRelated===run.related&&run.treeDone===run.done&&run.treeSession===runId&&run.treeFounders===run.founders&&run.treeLanguage===language)return;
 run.treeSession=runId;run.treeFounders=run.founders;run.treeLanguage=language;run.treeJobs=run.jobs;run.treeRelated=run.related;run.treeDone=run.done;
 const labels={
  direct:[pick('Con respaldo','CV evidence'),0,.96],
  review:[pick('Por confirmar','To confirm'),-.19,.39],
  parallel:[pick('Paralelos','Parallel'),-.62,.7],
  step:[pick('Puestos puente','Stepping stones'),.65,.68],
  restricted:[pick('Restricciones','Restrictions'),.22,.3],
  founder:[pick('Cofundación','Co-founding'),.84,.35],
  credentials:[pick('Certificaciones mencionadas','Certifications mentioned'),-.45,.91],
  education:[pick('Formación mencionada','Education mentioned'),.43,.9],
  study:[pick('Práctica y evidencia','Practice and evidence'),-.86,.36]
 };
 const branches=new Map();
 function branch(id){
  const [title,x,y]=labels[id];
  branches.set(id,{id,title,x,y,status:['review','restricted'].includes(id)?'unknown':'ready'});return id;
 }
 const lookup=new Map();
 run.nodeIds??=new Map();
 const leaves=jobs.map(job=>{
  if(!run.nodeIds.has(job.url))run.nodeIds.set(job.url,'job'+run.nodeIds.size);
  const id=run.nodeIds.get(job.url);
  lookup.set(id,job);
  let group='review';
  if(run.jobs?.includes(job))group='direct';
  else if(job.founder)group='founder';
  else if(Object.hasOwn(labels,job.branch))group=job.branch;
  return {id,status:group==='review'||group==='restricted'?'unknown':'ready',title:job.title,company:job.company,location:job.loc,branchId:branch(group),evidence:job.aiProof?.quote||job.same.map(profileSkillLabel).join(', '),requirements:job.requirement||''};
 });
 adventureJobs=lookup;
 const flowers=[],fruits=[];
 adventureTopics.clear();
 for(const item of treeLearning(run)){
  const {id,title,kind,group,quote}=item;
  const node={id,title,branchId:branch(group),status:'unknown',evidence:quote};
  (kind==='flower'?flowers:fruits).push(node);
  adventureTopics.set(id,item);
 }
 j.setTree({runId,branches:[...branches.values()],leaves,flowers,fruits,status:jobs.length||flowers.length||fruits.length?'ready':run.done?failed?'failed':'empty':'searching'},{runId,replace:true});
 let live=$('xpTreeLive');
 if(!live){
  live=document.createElement('p');live.id='xpTreeLive';live.className='jt-muted';
  live.setAttribute('role','status');
  j.ui.root.querySelector('.jt-panel').prepend(live);
  j.on('scene-changed',({scene})=>{live.hidden=scene!=='results'});
 }
 const destination=run.done?xpPlace():'';
 const totalLabel=jobs.length===1?pick(' oferta',' listing'):pick(' ofertas',' listings');
 live.textContent=jobs.length+totalLabel+(run.done?
  (failed?pick(' · Búsqueda incompleta',' · Incomplete search'):''):
  pick(' · Buscando más cada 5 s…',' · Checking for more every 5s…'));
 if(run.done&&!run.jobs?.length){
  live.textContent+=pick(' · Sin coincidencias directas en las fuentes consultadas para ',' · No direct matches in the sources checked for ')+destination+' · '+xpModes()+'. '+pick('Los enlaces manuales se revisan por separado.','Manual links are checked separately.');
 }
 if(!jobs.length&&flowers.length)live.textContent+=pick(' Las prácticas salen de tu CV, sin demanda verificada.',' Exercises are based on your résumé only.');
 live.hidden=j.scene!=='results';
 if((run.done||jobs.length)&&j.scene==='expedition'&&j.tree.status!=='searching')j.setScene('results');
}
