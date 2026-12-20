'use strict';
// Modelo local independiente de la vista. Las fechas representan bloques de siete días.
const pmDegrees={'':'Sin informar',secondary:'Secundario completo',tertiary:'Terciario o tecnicatura',short:'Terciario corto reconocido por PMI',degree:'Grado o superior',gac:'Grado o posgrado con acreditación GAC'};
const pmThreshold={secondary:60,short:48,degree:36,gac:24};
const dateKey=d=>d.toISOString().slice(0,10);
const shiftDate=(iso,days)=>dateKey(new Date(Date.parse(iso+'T00:00:00Z')+days*86400000));
function comingMonday(){
  const d=new Date();
  const iso=dateKey(new Date(d.getTime()-d.getTimezoneOffset()*60000));
  return shiftDate(iso,(8-d.getDay())%7);
}
function validDate(s){
  return typeof s==='string' && /^20\d\d-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&shiftDate(s,0)===s;
}
function dateLabel(iso){
  return new Date(iso+'T00:00:00Z').toLocaleDateString(language==='en'?'en-US':'es-AR',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
}
const numOk=(n,max,min=0)=>Number.isInteger(n)&&n>=min&&n<=max;
const validKeys=(a,obj)=>Array.isArray(a)?[...new Set(a.filter(k=>typeof k==='string'&&Object.hasOwn(obj,k)))]:[];
function loadTraining(data={}){
  const p={target:'pm',work:{},specific:{},known:[],held:[],degree:'',months:null,training:0,
    weekly:5,start:comingMonday(),budget:null,chosen:{},review:{},price:{},tuition:{}};
  if(!data||typeof data!=='object')return p;
  p.coach=coachState(data.coach);
  if(typeof data.target==='string'&&Object.hasOwn(tracks,data.target))p.target=data.target;
  for(const k of Object.keys(workFields))if(numOk(data.work?.[k],840))p.work[k]=data.work[k];
  for(const [key,n] of Object.entries(data.specific||{}))if(/^\d{1,16}$/.test(key)&&numOk(n,840))p.specific[key]=n;
  p.known=validKeys(data.known,lessons);
  p.held=validKeys(data.held,exams);
  if(typeof data.degree==='string'&&Object.hasOwn(pmDegrees,data.degree))p.degree=data.degree;
  if(numOk(data.months,120))p.months=data.months;
  if(numOk(data.training,500))p.training=data.training;
  if(numOk(data.weekly,60,1))p.weekly=data.weekly;
  if(validDate(data.start))p.start=data.start;
  if(numOk(data.budget,100000))p.budget=data.budget;
  for(const [k,t] of Object.entries(tracks)){
    const e=data.chosen?.[k];
    if(t[2].includes(e)&&!p.held.includes(e))p.chosen[k]=e;
  }
  for(const k of Object.keys(exams)){
    if(numOk(data.review?.[k],300,1))p.review[k]=data.review[k];
    if(numOk(data.tuition?.[k],100000))p.tuition[k]=data.tuition[k];
    if(numOk(data.price?.[k],100000))p.price[k]=data.price[k];
  }
  return p;
}
migrateProfile();
let learning=loadTraining();
let learnTab='free', inspected='';
function persistTraining(fields=[]){
  syncDraft(fields);
  try{localStorage.setItem('jt-aprender-1',JSON.stringify(learning));return true}catch{return false}
}
try{learning=loadTraining(JSON.parse(localStorage.getItem('jt-aprender-1')))}catch{}
function detectExperience(text){
  const parts=text.slice(0,80000).split(/[\n.;,!?]+/).map(normalizar)
    .filter(s=>s&&!/\b(without|want to|learning to|no|sin|nunca|quiero|busco|me gustaria|me falta|aprender|desconozco|estudiar|quisiera)\b/.test(s));
  return Object.keys(lessons).filter(k=>parts.some(s=>new RegExp('\\b(?:'+lessons[k].pattern.source+')\\b').test(s)));
}
function roleAds(id){
  return jobExamples.filter(j=>{
    const us=/Estados Unidos|EE\. UU\./.test(j.location);
    return j.role===id&&regionMatch({Region:us?'Estados Unidos':j.region,USA:us?'1':'0'});
  });
}
function matchedExams(id){
  return [...new Set(roleAds(id).flatMap(j=>j.certs))];
}
function baseRoute(id,p=learning){
  const [all,practice,examIds]=tracks[id];
  const done=all.filter(k=>p.known.includes(k));
  const pending=all.filter(k=>!p.known.includes(k));
  const hours=pending.reduce((h,k)=>h+lessons[k].hours,0);
  return {all,done,pending,hours,practice,examIds};
}
function relatedRoles(p=learning){
  return trainingRoles().map(r=>({r,n:baseRoute(r.id,p).done.length}))
    .filter(x=>x.n>0).sort((a,b)=>b.n-a.n || baseRoute(a.r.id,p).pending.length-baseRoute(b.r.id,p).pending.length);
}
function pmStatus(k,p=learning){
  const required=pmThreshold[p.degree];
  const capm=p.held.includes('capm');
  if(k==='pmp'){
    const remaining=capm?0:Math.max(0,35-p.training);
    const gap=required&&p.months!==null?Math.max(0,required-p.months):null;
    let note=p.degree==='tertiary'?pick('Confirmá con PMI qué equivalencia reconoce para tu título antes de calcular los meses.','Check your degree equivalency with PMI before counting months.'):gap===null?pick('Completá tu nivel educativo y meses de dirección en Mi experiencia.','Enter your education and months of project leadership in My experience.'):gap?
      pick('Te faltarían ','You need ')+gap+pick(' meses de dirección para el mínimo de ',' more months of leadership to reach the minimum of ')+required+'.':pick('Alcanzás el mínimo de ','You meet the minimum of ')+required+pick(' meses declarado para tu nivel.',' months for your education level.');
    if(remaining)note+=pick(' Faltarían ',' You need another ')+remaining+pick(' h de formación elegible.',' hours of eligible training.');
    else note+=capm?pick(' Declaraste CAPM vigente.',' You reported a current CAPM.'):pick(' Declaraste al menos 35 h de formación elegible.',' You reported at least 35 hours of eligible training.');
    return {remaining,gap,note};
  }
  if(k==='capm'){
    const remaining=Math.max(0,23-p.training);
    return {remaining,note:(remaining?pick('Faltarían ','You need another ')+remaining+pick(' h de formación elegible.',' hours of eligible training.'):pick('Declaraste las 23 h o más de formación elegible.','You reported at least 23 hours of eligible training.'))+pick(' Comprobá también edad y estudios.',' Check age and education requirements too.')};
  }
  return {remaining:0,note:''};
}
function examOrder(id,p=learning){
  const {examIds}=baseRoute(id,p);
  const matches=matchedExams(id);
  const status=pmStatus('pmp',p);
  const beginner=(status.gap>0||p.months!==null&&p.months<24||state.persona==='starter'&&status.gap===null);
  const score=k=>Number(matches.includes(k))*4+Number(k==='capm'&&beginner)*2-Number(p.held.includes(k))*8-Number(k==='capm'&&p.held.includes('pmp'))*5;
  return [...examIds].sort((a,b)=>score(b)-score(a));
}
function buildTraining(id,p=learning){
  const {pending,practice,...base}=baseRoute(id,p);
  const key=p.chosen[id];
  const exam=exams[key];
  const usd=exam?p.price[key]??exam.usd:0;
  const review=exam?p.review[key]??exam.hours:0;
  const needed=pmStatus(key,p).remaining;
  const course=key==='csm'?16:needed;
  const tuition=needed?p.tuition[key]??null:0;
  const tasks=pending.map(k=>{
    const l=courseCopy(k);
    return {kind:'Estudio gratuito',title:l.name,hours:l.hours,goal:l.goal,url:l.url,provider:l.issuer,note:l.note};
  });
  tasks.push({kind:'Práctica',title:'Proyecto de muestra',hours:practice,goal:trainingRole(id).practice,url:'',provider:'JobTree',note:pick('Datos ficticios · ','Sample data · ')+practiceFile(trainingRole(id))+'.csv'});
  if(course)tasks.push({kind:'Formación formal',title:'Curso para '+exam.code,hours:course,goal:key==='csm'?pick('Reservá un curso autorizado. Confirmá el horario real con quien lo dicta.','Book an authorized course and confirm the schedule with the provider.'):pick('Verificá que el proveedor acredite las horas ante PMI.','Check that the provider documents eligible PMI hours.'),url:formalCourse[key]?.url||exam.url,provider:exam.issuer,note:key==='csm'?pick('Reserva orientativa. Precio incluido en la cotización de CSM.','Estimated time. Price included in the CSM quote.'):tuition===null?pick('Costo pendiente de cotizar por separado.','Separate quote pending.'):pick('Importe cargado manualmente, contabilizado una vez.','Manually entered cost, counted once.')});
  if(exam)tasks.push({kind:'Repaso',title:'Preparar '+exam.code,hours:review,goal:pick('Revisá el temario y practicá las áreas pendientes antes de rendir.','Review the syllabus and practice remaining topics before the exam.'),url:exam.url,provider:exam.issuer,note:pick('Repaso personal estimado. No acredita horas formales.','Estimated self-study time. Does not count as formal training.')});
  const weeks=[];
  let total=0;
  for(const t of tasks){
    let left=t.hours;
    while(left>0){
      const i=Math.floor(total/p.weekly);
      const start=shiftDate(p.start,i*7);
      const w=weeks[i]??={number:i+1,start,end:shiftDate(start,6),hours:0,items:[]};
      const hours=Math.min(left,p.weekly-w.hours);
      w.items.push({...t,hours}); w.hours+=hours;left-=hours;total+=hours;
    }
  }
  return {...base,pending,practice,key,exam,usd,review,course,tuition,needed,weeks,total,end:weeks.at(-1).end};
}
function csvPlan(id,p=learning){
  const m=buildTraining(id,p),e=m.exam;
  const rows=language==='en'?[['Role','Week','Start','End','Activity','Resource','Provider','Goal','Hours','Study USD','Certification USD','Source','Notes','Status']]:[['Puesto','Semana','Inicio','Fin','Actividad','Recurso','Proveedor','Objetivo','Horas','Estudio USD','Certificación USD','Fuente','Notas','Estado']];
  const name=trainingRole(id).title;
  let charged=false;
  for(const w of m.weeks)for(const item of w.items){
    const payCourse=item.kind==='Formación formal' && m.needed && !charged;
    if(payCourse)charged=true;
    rows.push([name,w.number,w.start,w.end,item.kind,item.title,item.provider,item.goal,item.hours,payCourse?m.tuition??'A cotizar':0,0,item.url,item.note,'Pendiente']);
  }
  if(e)rows.push([name,'','','','Examen opcional',e.name,e.issuer,e.requirements,'',0,m.usd??'A cotizar',e.url,
    [p.price[m.key]===undefined?e.price:'Importe cargado manualmente.',e.exam,e.delivery,e.validity,pmStatus(m.key,p).note].map(studyText).join(' '),'Verificar antes de pagar']);
  return '\uFEFF'+rows.map(row=>row.map(val=>'"'+String(studyText(val)).replaceAll('"','""')+'"').join(';')).join('\r\n')+'\r\n';
}
function downloadWeeks(){
  const id=learning.target;
  const link=document.createElement('a');
  link.download='JobTree-'+id+pick('-semanas.csv','-weeks.csv');
  link.href=URL.createObjectURL(new Blob([csvPlan(id)],{type:'text/csv;charset=utf-8'}));
  document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  say('Se solicitó la descarga del calendario.',true);
}

// Migrate once. Keep both pre-migration snapshots intact.
function migrateProfile(){
 try{
  if(localStorage.getItem('jt-unified-1'))return;
  const values={};
  for(const key of ['local','aprender']){
   const old='jt-'+key+'-1',modern='jt-modes-'+key+'-1';
   const original=localStorage.getItem(old);
   if(original&&!localStorage.getItem('jt-legacy-'+key))localStorage.setItem('jt-legacy-'+key,original);
   const legacy=JSON.parse(original||'{}')||{},next=JSON.parse(localStorage.getItem(modern)||'{}')||{};
   const merged={...legacy,...next};
   for(const field of key==='local'?['saved']:['known','held']){
    merged[field]=[...new Set([legacy,next].flatMap(o=>Array.isArray(o[field])?o[field]:[]))];
   }
   if(key==='local')merged.paths={...legacy.paths,...next.paths};
   values[old]=merged;
  }
  for(const [k,v] of Object.entries(values))localStorage.setItem(k,JSON.stringify(v));
  localStorage.setItem('jt-unified-1','1');
 }catch{}
}


// Only structured profile fields enter the local draft. Never store the conversation.
function coachState(x={}){
 const safe=s=>typeof s==='string'&&!/@|https?:|\d{7,}/i.test(s)?s.trim().slice(0,120):'';
 return {goal:safe(x?.goal),next:safe(x?.next),custom:safe(x?.custom),
  tools:validKeys(x?.tools,{Canva:1,Instagram:1,TikTok:1,WhatsApp:1,Excel:1}),
  sales:numOk(x?.sales,600)?x.sales:null,social:numOk(x?.social,600)?x.social:null,
  study:safe(x?.study),excel:['basic','practice','independent'].includes(x?.excel)?x.excel:''};
}
