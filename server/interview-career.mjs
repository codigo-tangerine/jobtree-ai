const fold=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/\s+/g,' ').trim();
const rolePattern=/\b(?:analista|auxiliar|asistente|coordinador[ae]?|supervisor[ae]?|gerente|jef[ea]|director[ae]?|consultor[ae]?|responsable|especialista|vendedor[ae]?|tecnic[oa]|operari[oa]|manager|analyst|coordinator|supervisor|engineer|specialist|assistant|lead|developer|technician|consultant)\b/;
const locale=lang=>lang?.split('-')[0]||'es';
export function readJobs(cv,proposed=[],sample=false){
 const normalized=fold(cv), clean=t=>typeof t==='string'&&t.trim().length>=2&&t.trim().length<=105&&!/[@\r\n<>]|https?:|\b(?:\d[ .()-]?){7,}\b/i.test(t);
 const result=[],seen=new Set();
 function add(company,role,area=0){
  if(!clean(company)||!clean(role)||!normalized.includes(fold(company))||!normalized.includes(fold(role)))return;
  company=company.trim();role=role.trim();const key=fold(company);if(seen.has(key))return;
  seen.add(key);result.push({company,role,area});
 }
 if(sample){
  for(const [company,position,area] of [
   ['Nexo Sur Distribuciones','Analista de Operaciones',0],
   ['Ronda Clara Servicios','Coordinadora de Operaciones Administrativas',3],
   ['Ruta Litoral Operaciones','Auxiliar de Inventario y Despacho',5]
  ])add(company,position,area);
 }
 if(!result.length){
  for(const item of Array.isArray(proposed)?proposed.slice(0,8):[]){
   if(!item||typeof item.anchor!=='string')continue;
   const anchor=fold(item.anchor);
   if(anchor.length<8||!normalized.includes(anchor))continue;
   if(typeof item.company!=='string'||typeof item.role!=='string'||!anchor.includes(fold(item.company))||!anchor.includes(fold(item.role)))continue;
   add(item.company,item.role);
  }
 }
 if(!result.length){
  for(const line of cv.split(/\r?\n/)){
   if(/^[•*-]|^(?:cv|perfil|formacion|experiencia|resumen|herramientas|educacion)\b/.test(fold(line)))continue;
   const p=line.split(/\s+(?:[·|—–]|-)\s+/);if(p.length<2)continue;
   const left=rolePattern.test(fold(p[0])),right=rolePattern.test(fold(p[1]));
   if(left===right||/\d{4}/.test(p[0]+p[1]))continue;
   add(left?p[1]:p[0],left?p[0]:p[1]);
  }
 }
 return result.slice(0,6);
}
const text={
 es:{open:j=>'En '+j.company+' tu puesto era '+j.role+'. ¿Cuál era tu mayor responsabilidad ahí?',generic:'En tu trabajo más reciente, ¿cuál era tu mayor responsabilidad?',daily:'¿Cómo era un día normal en ese puesto?',tool:t=>'¿Para qué usabas '+t+' en ese trabajo?',study:'¿Estás estudiando algo actualmente?',studyWhat:'¿Qué estás estudiando?',aim:'¿A qué tipo de puesto te gustaría apuntar ahora?',switch:'Claro, pasemos a otra experiencia.',pause:'Claro, lo dejamos acá por ahora.',leave:'Está bien, no hace falta hablar de eso. Si querés seguir, vos elegís por dónde.',wait:'Tomate tu tiempo.',done:'Gracias por contarme tu recorrido. Si querés, podemos cerrar y ver la devolución.'},
 en:{open:j=>'At '+j.company+', your role was '+j.role+'. What was your main responsibility there?',generic:'What was your main responsibility in your most recent job?',daily:'What did a typical day look like in that role?',tool:t=>'What did you use '+t+' for in that job?',study:'Are you studying anything at the moment?',studyWhat:'What are you studying?',aim:'What kind of role would you like to move into next?',switch:'Sure, let’s talk about a different role.',pause:'Of course. We can stop here for now.',leave:'No problem, we can leave that out. If you want to continue, you can choose what to talk about.',wait:'Take your time.',done:'Thanks for walking me through your experience. We can wrap up and review your feedback whenever you’re ready.'},
 pt:{open:j=>'Na empresa '+j.company+', seu cargo era '+j.role+'. Qual era a sua principal responsabilidade?',generic:'Qual era a sua principal responsabilidade no trabalho mais recente?',daily:'Como era um dia normal nesse cargo?',tool:t=>'Para que você usava '+t+' nesse trabalho?',study:'Você está estudando alguma coisa atualmente?',studyWhat:'O que você está estudando?',aim:'Que tipo de cargo você gostaria de buscar agora?',switch:'Claro, vamos falar de outra experiência.',pause:'Claro, podemos parar por aqui.',leave:'Tudo bem, não precisamos falar disso. Se quiser continuar, você pode escolher o próximo assunto.',wait:'Pode ir com calma.',done:'Obrigado por contar sua trajetória. Quando quiser, podemos encerrar e ver os comentários.'}
};
export function careerText(lang,key,item){const t=(text[locale(lang)]||text.es)[key];return typeof t==='function'?t(item):t;}
export function needsCareerTranslation(lang){return !Object.hasOwn(text,locale(lang));}
export function nextCareerMove({state,jobs,answer,intent,estimatedReady=false,previousIntent,pause=false}){
 const {stage,index,probe}=state;const next={...state};
 function go(){
  if(stage==='work'&&index+1<jobs.length){next.index++;next.probe=false;return {next,key:'open',item:jobs[next.index]};}
  if(stage==='work'){next.stage='study';next.probe=false;return {next,key:'study'};}
  if(stage==='study'){next.stage='aim';return {next,key:'aim'};}
  next.stage='done';return {next,key:'done'};
 }
 if(intent==='marca_limite'){
  if(pause){next.stage='hold';return {next,key:'pause'};}
  if(previousIntent==='marca_limite'){next.stage='hold';return {next,key:'leave'};}
  return {...go(),preface:'switch'};
 }
 if(stage==='done'||stage==='hold')return {next,key:'done'};
 if(stage==='study'&&!state.studyProbe&&/^(?:si|si dale|yes|sim|oui)[.! ]*$/i.test(fold(answer))){next.studyProbe=true;return {next,key:'studyWhat'};}
 if(['saludo','nervios'].includes(intent)||intent==='conversacional'&&stage==='work')return {next,key:'wait'};
 if(stage==='work'&&!probe&&!estimatedReady){
  const tool=answer.match(/\b(?:Power\s*BI|Power\s*Query|Power\s*Automate|Excel|SQL|SAP|Oracle|Tableau|Python|Teams|SharePoint|AutoCAD|Salesforce|Odoo)\b/i)?.[0];
  const obviousUse=/\b(?:para|with it|to create|to track|for|pour)\b/i.test(answer)&&answer.trim().split(/\s+/).length>=8;
  if(tool&&!obviousUse){next.probe=true;return {next,key:'tool',item:tool};}
  if((answer.trim().split(/\s+/).length<=10||['no_recuerda','no_sabe','vago'].includes(intent))&&(!jobs.length||jobs[index])){next.probe=true;return {next,key:'daily'};}
 }
 return go();
}
