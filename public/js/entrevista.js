'use strict';
// El historial persistente conserva respuestas estructuradas por conversación.
// El texto escrito existe sólo en la pestaña. El perfil de Pro cambia al confirmar.
const draftKey='jt-beginner-2';
const flowKeys=['persona','interest','known','target','region','degree','held','months','training','weekly','budget'];
let chat=null, thread=[],notice='',extraOptions=false,chatInput='',editQuestion='';
let chatHelp=null,showWork=false,chatMessages=[];
let hasProfile=false,canDraft=true,editSnapshot=null;
const unsureReply=t=>/^(no se|no lo se|no tengo idea|ni idea|no estoy segur[oa]|i don t know|not sure|omitir|saltar|skip|paso|no se todavia)$/.test(t);
const joinIds=(...arrays)=>[...new Set(arrays.flat())];
const pathNames={
 persona:['Situación','Starting point'],interest:['Quiero llegar a','My goal'],known:['Habilidades','Skills'],
 target:['Voy a explorar','Exploring'],region:['Región','Region'],degree:['Estudios','Education'],held:['Certificados','Certificates'],
 months:['Dirección de proyectos','Leading projects'],training:['Horas para PMI','PMI training'],
 weekly:['Tiempo disponible','Study time'],budget:['Presupuesto','Budget'],review:['Tu perfil','Your profile']
};
const localeName=k=>pick(...pathNames[k]);
const interestSets=[
  ['Analizar datos','Analyze data',['data','analytics','science']],
  ['Organizar proyectos','Manage projects',['pm','scrum','product']],
  ['Automatizar tareas','Automate tasks',['auto','process','impl']],
  ['Implementar IA','Apply AI',['fde','ai','ml']],
  ['Ayudar a clientes','Help customers',['success','impl','fde']],
  ['Mejorar procesos','Improve processes',['process','change','auto']],
  ['Conectar sistemas','Connect systems',['arch','impl','analytics']],
  ['Crear productos','Build products',['product','change','pm']],
  ['Acompañar a un equipo','Support a team',['scrum','change','success']]
];
function chatFlow(c=chat){
  const pm=c.target&&tracks[c.target]?.[2].includes('pmp');
  return flowKeys.filter(k=>{
    if(k==='months')return pm&&!c.held.includes('pmp');
    if(k==='training')return pm&&!c.held.includes('capm')&&!c.held.includes('pmp');
    return true;
  });
}
function currentQuestion(){
  return editQuestion||chatFlow().find(k=>!chat.done.includes(k))||'review';
}
function normalizedDraft(o){
  if(!o||typeof o!=='object'||o.version!==2)return null;
  const p=loadTraining(o);
  const c={version:2,coach:coachState(o.coach),persona:typeof o.persona==='string'&&Object.hasOwn(personas,o.persona)?o.persona:'',
    region:typeof o.region==='string'&&Object.hasOwn(regions,o.region)?o.region:'',
    target:role(o.target)?o.target:'',known:p.known,held:p.held,months:p.months,degree:p.degree,
    training:p.training,weekly:p.weekly,budget:p.budget,start:p.start,
    unsure:o.unsure===true,candidates:validKeys(o.candidates,tracks),done:validKeys(o.done,pathNames).filter(k=>k!=='review')};
  if(!c.target&&!c.coach.custom)c.done=c.done.filter(k=>k!=='target');
  if(!c.candidates.length&&!c.coach.goal)c.done=c.done.filter(k=>k!=='interest');
  return c;
}
function restoreDraft(){
  try{return normalizedDraft(JSON.parse(localStorage.getItem(draftKey)))}catch{return null}
}
function hasDraft(){return !!(chat?.done.length||restoreDraft()?.done.length||chatInput)}
function keepDraft(){
  if(editQuestion)return;
  try{localStorage.setItem(draftKey,JSON.stringify(normalizedDraft(chat)));canDraft=true;}catch{canDraft=false}
}
function blankChat(fromPro){
  const p=fromPro?learning:loadTraining();
  return normalizedDraft({...p,coach:fromPro?p.coach:coachState(),version:2,persona:fromPro?state.persona:'',region:fromPro?state.region:'',
    target:fromPro&&hasProfile?(state.goal||p.target):'',done:[],candidates:[]});
}
function beginDraft(){
  if(chat)return;
  chat=restoreDraft()||blankChat(true);thread=[];editQuestion='';chatInput='';extraOptions=false;notice='';
  // Reconstruimos las respuestas de una sesión anterior sin guardar conversaciones.
  for(const key of chatFlow())if(chat.done.includes(key))thread.push({key,restored:true});
}
function clearDraft(){
  chatMessages=[];
  try{localStorage.removeItem(draftKey)}catch{}
  chat=null;thread=[];chatInput='';editQuestion='';editSnapshot=null;chatHelp=null;showWork=false;extraOptions=false;notice='';
}
function finishChat(){
  if(!chat||currentQuestion()!=='review'||(!role(chat.target)&&!chat.coach.custom))return;
  const p=chat;
  // Mantener precios, repasos y preferencias de otros puestos. Cada nueva credencial
  // declarada vigente queda automáticamente fuera de los costos pendientes.
  learning=loadTraining({...learning,...p,target:p.target||learning.target});
  if(p.budget===0)delete learning.chosen[p.target];
  hasProfile=true;state.goal=p.target;state.region=p.region;state.persona=p.persona;
  state.query='';state.draft=p.coach.custom||'';state.expanded=[];state.view='tree';
  state.filters=defaults();inspected='';sideOpen=false;learnTab='free';
  stopAdvice();
  const saved=persistTraining();save();
  if(saved&&persistent&&archiveConversation())clearDraft();go('explore');
  if(!saved||!persistent)say(pick('Perfil aplicado solo para esta sesión.','Profile applied for this session only.'),true);
}
function degreeNames(){
  return {'':pick('Prefiero omitirlo','Skip this'),secondary:pick('Secundario completo','High school'),
   tertiary:pick('Terciario o tecnicatura','Technical or vocational degree'),short:pick('Terciario reconocido por PMI','PMI-recognized short degree'),degree:pick('Grado o superior','Bachelor’s or higher'),
   gac:pick('Título acreditado por GAC','GAC-accredited degree')};
}
function chatValue(k){
  const v=chat[k];
  switch(k){
    case 'persona':return personas[v]||pick('Explorando','Exploring');
    case 'interest':return chat.coach.goal|| (chat.unsure?pick('Todavía no sé','I’m not sure'):chat.candidates.length?chat.candidates.slice(0,2).map(id=>role(id).task).join(' · '):'');
    case 'target':return chat.coach.custom||role(v)?.title||'';
    case 'degree':return v?degreeNames()[v]:pick('Sin informar','Not specified');
    case 'region':return regions[v];
    case 'weekly':return v+' '+pick('h por semana','h per week')+' · '+dateChat(chat.start);
    case 'months':return v===null?pick('Sin informar','Not specified'):v+' '+pick('meses','months');
    case 'training':return v+' h';
    case 'held':return codeList(v)||pick('Sin acreditar','None selected');
    case 'known':return v.map(profileSkillLabel).join(', ')||pick('Desde cero','Starting fresh');
    case 'budget':return v===null?pick('Sin definir','Undecided'):v===0?pick('Solo gratis','Free only'):'USD '+v;
  }
  return '';
}
function dateChat(d){
  return new Date(d+'T00:00:00Z').toLocaleDateString(pick('es-AR','en-US'),{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
}
function chatChoices(){
  const scored=roles.map((r,i)=>({id:r.id,n:baseRoute(r.id,chat).done.length,i})).sort((a,b)=>b.n-a.n||a.i-b.i);
  const related=scored.filter(x=>x.n>0).map(x=>x.id);
  const family=interestSets.find(([, ,ids])=>ids.includes(chat.candidates[0]));
  const suggested=chat.unsure?[]:chat.candidates.length===1&&family?joinIds(chat.candidates,family[2]):chat.candidates;
  const head=suggested.length?suggested.slice(0,1):related.slice(0,1);
  const next=related.filter(k=>suggested.includes(k));
  return joinIds(head,next,suggested,related,['data','auto','pm'],roles.map(r=>r.id));
}
function chatQuestion(k){
  switch(k){
    case 'persona':return pick('¿En qué momento estás?','Where are you in your career?');
    case 'interest':return pick('¿Qué te gustaría hacer en tu próximo trabajo?','What would you like to do in your next job?');
    case 'known':return pick('¿Qué cosas ya sabés hacer por tu cuenta?','What can you already do on your own?');
    case 'target':return pick('¿Cuál de estos puestos te interesa explorar?','Which role would you like to explore?');
    case 'region':return pick('¿Dónde querés buscar oportunidades?','Where would you like to look for work?');
    case 'degree':return pick('¿Qué nivel de estudios completaste?','What’s your highest completed level of education?');
    case 'held':return pick('¿Tenés alguna certificación vigente?','Do you hold any current certifications?');
    case 'months':return pick('¿Cuánto tiempo dirigiste proyectos?','How long have you led projects?');
    case 'training':return pick('¿Cuántas horas de formación en proyectos podés acreditar?','How many hours of project management training can you document?');
    case 'weekly':return pick('¿Cuántas horas por semana podés dedicarle?','How many hours a week can you set aside?');
    case 'budget':return pick('¿Cuánto destinarías a una certificación?','How much would you spend on certification?');
    case 'review':return pick('Tu perfil está listo para revisar.','Your profile is ready to review.');
  }
}
function chatHint(k){
  const r=role(chat.target);
  switch(k){
    case 'persona':return pick('Contame un poco sobre vos o elegí una opción.','Tell me about yourself or choose an option.');
    case 'interest':{
      const facts=[chat.done.includes('region')&&regions[chat.region],chat.done.includes('weekly')&&chat.weekly+pick(' h por semana',' h per week'),...chat.known.slice(0,2).map(profileSkillLabel)].filter(Boolean);
      if(facts.length&&thread.some(t=>t.key==='persona'&&t.words))return pick('Ya anoté ','I’ve noted ')+facts.join(' · ')+'. '+pick('Podés contarme una tarea.','You can describe a task.');
      return chat.persona==='switcher'?pick('Pensá en una tarea que te gustaría conservar al cambiar de área.','Think about a task you’d like to keep in your new field.'):pick('Contame una tarea. No hace falta que sepas el nombre del puesto.','Describe a task. You don’t need to know the job title.');
    }
    case 'known':if(chat.coach.tools.length)return pick('Revisá los datos y quitá los que no correspondan.','Review the details and remove anything incorrect.');return chat.known.length?pick('Revisá los temas marcados. Los voy a descontar de tu plan de estudio.','Review your selection. I’ll skip these skills in your study plan.'):chat.persona==='starter'?pick('También cuenta lo que practicaste en clase o en proyectos propios.','Classwork and personal projects count too.'):pick('Contame qué herramientas usás o marcá lo que ya manejás.','Tell me which tools you use or select the skills you have.');
    case 'target':if(chat.coach.goal)return pick('Tu meta sigue guardada. Podés probar otro puesto o describir una tarea.','Your goal stays in place. Try another role or describe a task.');return chat.unsure&&chat.known.length&&relatedRoles(chat).length?
      pick('Puse primero los puestos que aprovechan más de lo que ya sabés.','I put the roles that use more of your skills first.'):
      pick('Podés cambiar tu objetivo más adelante.','You can change your goal later.');
    case 'region':if(chat.coach.custom)return pick('Elegí el mercado donde vas a explorar este paso.','Choose where to explore this step.');return pick('Voy a filtrar los avisos de referencia para ','I’ll filter the sample job listings for ')+r.title+'.';
    case 'degree':return pick('Es opcional. Si todavía estudiás, elegí el último nivel que terminaste.','Optional. If you’re studying, choose the last level you completed.');
    case 'held':return pick('Podés continuar sin certificados. Marcá solo las que ya obtuviste. Así evito incluirlas como gasto.','Choose only credentials you’ve earned so I can leave them out of the cost estimate.');
    case 'months':return pick('Para orientar la ruta PMP, contá los últimos 10 años sin superponer meses.','For the PMP path, count non-overlapping months in the last 10 years.');
    case 'training':return pick('Contá solo horas elegibles para PMI. Si tenés dudas, podés omitirlas.','Count only hours eligible for PMI. You can skip this if unsure.');
    case 'weekly':return pick('Con ese dato voy a distribuir el estudio y la práctica en tu calendario.','I’ll use that to schedule study and practice sessions.');
    case 'budget':return pick('El plan inicial es gratuito. Este tope en USD sirve para evaluar opciones pagas.','Your initial plan is free. This USD limit helps compare optional paid credentials.');
    case 'review':return pick('Podés corregir cualquier respuesta antes de pasar a Pro.','Edit any answer before moving on to Pro.');
  }
}
function answerChat(key,value,words=''){
  const oldTarget=chat.target;
  if(key==='interest'){
    chat.candidates=validKeys(value,tracks);
    chat.unsure=unsureReply(normalizar(words));
    if(!chat.candidates.length&&!chat.coach.goal)return;
    if(!chat.candidates.includes(oldTarget)){
      chat.coach.custom='';
      chat.target='';chat.done=chat.done.filter(k=>k!=='target');
    }
  }else chat[key]=value;
  if(!chat.done.includes(key))chat.done.push(key);
  const i=thread.findIndex(t=>t.key===key);
  if(i>=0)thread.splice(i,1);
  thread.push({key,words});
  // A change of role can add or remove the PMP questions.
  const active=chatFlow();
  thread=thread.filter(t=>active.includes(t.key)&&chat.done.includes(t.key));
  editQuestion='';editSnapshot=null;chatInput='';notice='';extraOptions=false;chatHelp=null;showWork=false;
  keepDraft();
}
function inferEarly(text,k){
  const info=readIntro(text);
  for(const name of ['persona','region','weekly','budget','degree','months','training']){
    if(k!==name&&!chat.done.includes(name)&&info[name]!==null&&info[name]!==''){
      chat[name]=info[name];chat.done.push(name);
    }
  }
  if(!chat.done.includes('known'))chat.known=joinIds(chat.known,info.known);
  if(!chat.done.includes('held'))chat.held=joinIds(chat.held,info.held);
  if(k!=='interest'&&info.target&&!chat.done.includes('interest')){
    chat.candidates=[info.target];chat.done.push('interest');
  }
  return info;
}
function parseChat(text){
  const k=currentQuestion(),t=normalizar(text),q=readIntro(text);
  chatHelp=null;
  // A stated goal can be followed by a request for guidance in the same turn.
  const start=text.match(/^(.+?)[,.!;\s]+¿?(?:por d[oó]nde (?:empiezo|empezar)|c[oó]mo empiezo|where (?:do|should|can) i (?:start|begin)|how do i start)\?*$/i);
  if(start&&/\b(?:quiero|mi meta es|me gustar[ií]a|i want|my goal is)\b/i.test(start[1])&&goalAgent(start[1])&&coachReply(start[1],k))return;
  if(answerLocalQuestion(text,t,q)||coachReply(text,k))return;
  const zero=/^(ningun[ao]s?|todavia no|nada|no tengo|no|ninguno por ahora|none|not yet|nothing|cero|0|sin experiencia)$/.test(t);
  const unsure=unsureReply(t);
  const reply=(value)=>answerChat(k,value,text);
  const invalid=(es,en)=>{notice=pick(es,en);chatInput=text;};
  if(/^(atras|volver|back|go back|deshacer)$/.test(t)&&thread.length){changeChatAnswer(thread.at(-1).key);return}
  if(/^(perfil|mi perfil|my profile|review)$/.test(t)){chatReview();return}
  if(/^(hola|ayuda|help|hi|hello|buenas|que podes hacer|how does this work)$/.test(t)){
    invalid('Te ayudo a elegir un puesto y organizar tu formación. Podés responder con tus palabras o usar las opciones.','I can help you choose a role and plan your learning. Type a reply or use the options.');return;
  }
  switch(k){
    case 'persona':{
      if(!q.persona&&!q.target&&!q.known.length&&!q.held.length&&!unsure&&!zero){
        inferEarly(text,k);
        if(chat.done.length)keepDraft();
        invalid('¿Estás estudiando, ya trabajaste o querés cambiar de área? Elegí la opción más cercana.','Are you studying, working or changing fields? Choose the closest option.');return;
      }
      inferEarly(text,k);
      if(!q.persona&&!zero&&!unsure){
        keepDraft();
        invalid('Anoté lo que pude reconocer. Para adaptar mis sugerencias, elegí tu situación.','I noted what I could recognize. Choose your starting point to adapt my suggestions.');return;
      }
      reply(q.persona||(zero?'starter':''));return;
    }
    case 'interest':{
      if(unsure){reply(relatedRoles(chat).length?relatedRoles(chat).slice(0,3).map(x=>x.r.id):['data','auto','pm']);return;}
      const ids=joinIds(q.target?[q.target]:[],buscarTarea(text).map(r=>r.id));
      if(!ids.length||/^(no quiero|no me interesa|no me gusta|i don t want)/.test(t)){
        invalid('Para investigar otro puesto, escribilo y usá Crear árbol con mi respuesta.','Type the role and choose Build tree from my answer.');return;
      }
      inferEarly(text,k);reply(ids);return;
    }
    case 'target':{
      const id=q.target||buscarTarea(text)[0]?.id;
      if(!id||/^(no |i don t )/.test(t)){extraOptions=true;invalid('Elegí un puesto de la lista o describí otra tarea.','Choose a role from the list or describe a different task.');return}
      reply(id);return;
    }
    case 'known':
    case 'held':{
      const keys=k==='known'?q.known:joinIds(q.held, /^(?:pmp|capm|psm(?: i| 1)?|pspo(?: i| 1)?|csm|az ?900|pl ?900|pl ?300|ab ?731|saa)(?: (?:y |and )?(?:pmp|capm|psm(?: i| 1)?|pspo(?: i| 1)?|csm|az ?900|pl ?900|pl ?300|ab ?731|saa))*$/.test(t)?readIntro('Tengo '+text).held:[]);
      if(zero||/^(desde cero|ninguna vigente|no tengo (?:ninguna|certificaciones|experiencia)|todavia no tengo (?:experiencia|ninguna)|starting from scratch|no experience|i don t have any)$/.test(t)){reply([]);return}
      if(unsure||/^(listo|continuar|siguiente|seguir|done|next|continue|ok|si|yes)$/.test(t)){reply(chat[k]);return}
      if(!keys.length){extraOptions=true;invalid('No reconocí una opción del catálogo. Podés marcarla directamente o seguir sin seleccionar.','I couldn’t identify a match. Select an option or continue without one.');return}
      chat[k]=joinIds(chat[k],keys);
      if(k==='known')chat.held=joinIds(chat.held,q.held);
      keepDraft();chatInput='';
      notice=pick('Marqué ','I marked ')+(k==='known'?keys.map(profileSkillLabel).join(', '):codeList(keys))+pick('. Revisá y confirmá para seguir.','. Review and confirm to continue.');return;
    }
    case 'region':{
      if(q.region||unsure||/^(todas?|cualquier lugar|todo el mundo|remoto|all|anywhere|remote|worldwide)/.test(t)){reply(q.region||'');return}
      invalid('Indicá una de las regiones de la lista. También podés verlas todas.','Choose a listed region or see them all.');return;
    }
    case 'degree':{
      const d=q.degree||(/^(?:terciario|tecnicatura)(?: completa| completo)?$/.test(t)?'tertiary':'')||(/^(secundario|secundaria|high school)$/.test(t)?'secondary':'');
      if(d||unsure||zero){reply(d);return}
      invalid('Elegí tu último nivel completo o dejalo sin informar.','Choose your highest completed level or skip it.');return;
    }
    case 'months':
    case 'training':{
      let n=q[k];
      const m=chatReading.numeric(text).match(/^(?:(?:hace|fueron|tengo|durante|por|about|for) )?(\d+)(?: (meses?|anos?|months?|years?|horas?|hs?|hours?))?$/);
      if(m&&(!m[2]||(k==='months'?/^(mes|ano|month|year)/:/^h/).test(m[2])))n=Number(m[1])*(/^(ano|year)/.test(m[2])?12:1);
      if(zero)n=0;
      if(unsure){reply(k==='months'?null:0);return}
      const max=k==='months'?120:500;
      if(numOk(n,max)&&!/[-.,]\d/.test(text)){reply(n);return}
      invalid('Usá un número entero entre 0 y '+max+'.','Use a whole number between 0 and '+max+'.');return;
    }
    case 'weekly':
    case 'budget':{
      const time=k==='weekly',n=time?readWeekly(text):readBudget(text);
      if(unsure){reply(time?chat.weekly:null);return}
      if(!time&&zero){reply(0);return}
      if(n===null){invalid(time?'Elegí entre 1 y 60 horas enteras por semana.':'Indicá un monto entero en dólares o elegí «Solo gratis».',time?'Choose 1 to 60 whole hours per week.':'Enter a whole USD amount or choose “Free only”.');return}
      if(time&&q.budget!==null&&!chat.done.includes('budget')){chat.budget=q.budget;chat.done.push('budget')}
      reply(n);return;
    }
  }
}
function cancelChatEdit(){
  if(editSnapshot){
    chat=editSnapshot.chat;
    chatInput=editSnapshot.input;
    extraOptions=editSnapshot.more;
    notice=editSnapshot.notice;
  }
  editQuestion='';editSnapshot=null;
}
function changeChatAnswer(k){
  if(!chatFlow().includes(k))return;
  if(editSnapshot)cancelChatEdit();
  editSnapshot={chat:normalizedDraft(chat),input:chatInput,more:extraOptions,notice};
  chatInput='';extraOptions=false;notice='';editQuestion=k;chatHelp=null;showWork=false;
}
// Preguntas cortas de orientación. La respuesta usa sólo el material del catálogo
// y nunca confirma un puesto, una habilidad o un título en nombre de la persona.
function answerLocalQuestion(text,t,q){
  const task=/\b(?:que (?:hace|hacen|es|significa|hace cada uno)|en que (?:consiste|trabaja|se diferencian)|diferencia entre|comparar|que diferencia|what (?:is|does|do)|difference between|compare|tell me about|explicame)\b/.test(t);
  const learn=/\b(?:que (?:necesito |tengo que |deberia |debo |puedo |hay que |me conviene )?(?:estudiar|estudio|aprender|aprendo|practicar|practico)|cuantas horas (?:lleva|necesito)|cuanto (?:tarda|lleva|tiempo lleva)|what (?:should i|do i need to) (?:study|learn|practice)|how long (?:will|does))\b/.test(t);
  if(!task&&!learn)return false;
  if(!text.includes('?')&&/^(?:quiero|me gusta|busco|i want|i like) /.test(t))return false;
  const respond=words=>{chatHelp={text,words};chatInput='';notice='';return true};
  const mentions=label=>label&&(' '+t+' ').includes(' '+normalizar(label)+' ');
  const names=rolesES.filter(r=>mentions(r.title)||mentions(r.alias)||(r.id==='fde'&&mentions('fde'))||(r.id==='pm'&&mentions('pm'))).map(r=>r.id);
  const cert=Object.values(exams).find(e=>mentions(e.code));
  if(task&&/\bpmp\b/.test(t))return respond(pick('PMP es una certificación de dirección de proyectos. No hace falta para seguir esta guía. Si no tenés certificados, elegí «No tengo ninguna».','PMP is a project management certification. You can continue without it. Choose “None” if you hold no certificates.'));
  if(cert&&task&&!names.length){
    return respond(cert.name+' · '+cert.issuer+'. '+pick('Podés ver los requisitos, el costo y la vigencia en Pro, dentro de Formación.','See requirements, cost and validity in the Training section of Pro.'));
  }
  let ids=names;
  if(!ids.length&&/\b(?:diferencia|diferencian|cada uno|compare|difference|these roles)\b/.test(t)&&chat.candidates.length)ids=chatChoices().slice(0,2);
  if(!ids.length&&q.target)ids=[q.target];
  if(!ids.length&&chat.target&&chat.done.includes('target'))ids=[chat.target];
  if(!ids.length&&chat.candidates.length===1)ids=chat.candidates;
  if(!ids.length)return respond(pick('Decime qué puesto te interesa. Por ejemplo, «¿Qué hace un analista de datos?» o «¿Qué estudiar para ser Project Manager?».','Name a role. Try “What does a data analyst do?” or “What should I study to be a Project Manager?”'));
  return respond(ids.slice(0,2).map(id=>{
    const r=role(id),m=baseRoute(id,chat);
    if(!learn)return r.title+'. '+r.does;
    const first=m.pending[0],h=m.hours+m.practice;
    return r.title+'. '+(first?pick('Empezá con ','Start with ')+profileSkillLabel(first)+' ('+lessons[first].issuer+'). ':pick('Podés pasar a la práctica. ','You can start the practice project. '))+pick('Con lo que marcaste, la ruta gratuita lleva unas ','Based on your selections, the free path takes about ')+h+pick(' h, incluida la práctica.',' h including practice.');
  }).join('\n\n'));
}
