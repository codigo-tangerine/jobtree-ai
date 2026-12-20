// Analyze only in this browser. Evidence excerpts and dates live on the open form.
const careerSignals={
 executive:['Dirección ejecutiva','Executive leadership',/ceo|chief executive officer|managing director|director[a]? general|geschaftsfuhrer(?:in)?/],
 opslead:['Dirección de operaciones','Operations leadership',/coo|chief operating officer|director[a]? de operaciones|head of operations|operations director/],
 venture:['Creación de empresas','Venture building',/co ?founder|fundador[a]?|cofundador[a]?|founded|mitgrunder|emprendimiento|entrepreneurship|entrepreneur/],
 governance:['Gobierno corporativo','Corporate governance',/board member|member of (?:the )?(?:executive )?board|executive board|miembro del directorio|consejo de administracion|vorstand/],
 productdev:['Desarrollo de productos','Product development',/product development|desarrollo de productos?|produktentwicklung|head of product|product director/],
 ecommerce:['Comercio electrónico','E-commerce',/e commerce|ecommerce|comercio electronico/],
 adtech:['Publicidad programática','Programmatic advertising',/programmatic advertising|digital advertising|publicidad programatica|adtech/],
 mobilityAI:['Movilidad autónoma','Autonomous mobility',/autonomous (?:driving|vehicles?|cars?)|conduccion autonoma|vehiculos? autonomos?|autonomes fahren/],
 aiDomain:['IA aplicada','Applied AI',/artificial intelligence|inteligencia artificial|ai products?|applied ai|kunstliche intelligenz/],
 operations:['Gestión operativa','Operations management',/operations manager|operations management|gestion operativa|jefe de operaciones|gerente de operaciones/],
 analysis:['Análisis de datos','Data analysis',/data analysis|data analyst|analisis de datos|analista de datos|datenanalyst/],
 development:['Desarrollo de software','Software development',/software engineer|software development|software developer|desarrollador de software|ingenieria de software|softwareentwickler/],
 commercial:['Desarrollo de negocios','Business development',/business development|desarrollo de negocios|desarrollo comercial/]
};
Object.assign(marketSkills,careerSignals);
for(const [key,[skill,,pattern]] of Object.entries(careerSignals))lessons[key]={skill,pattern};

const careerRoles=[
 ['Chief Executive Officer','Director general','Geschäftsführer',['executive','venture','governance']],
 ['Chief Operating Officer','Director de operaciones','Operative Geschäftsführung',['opslead','operations','executive']],
 ['Co-Founder','Cofundador','Mitgründer',['venture','executive','productdev']],
 ['Managing Director','Director general','Geschäftsführer',['executive','opslead','governance']],
 ['Head of Product','Responsable de producto','Leitung Produktmanagement',['productdev','product','executive','venture']],
 ['Director of Product','Director de producto','Direktor Produktmanagement',['productdev','product','teams']],
 ['Business Development Manager','Gerente de desarrollo de negocios','Business Development Manager',['commercial','venture','ecommerce']],
 ['Operations Manager','Gerente de operaciones','Betriebsleiter',['operations','opslead','teams']],
 ['AI Product Manager','Gerente de producto de IA','Produktmanager KI',['product','productdev','aiDomain','llm']],
 ['Product Manager','Gerente de producto','Produktmanager',['product','productdev','po']],
 ['Project Manager','Gerente de proyectos','Projektleiter',['project','scrum','risk']],
 ['Logistics Analyst','Analista de logística','Logistikanalyst',['logistics','stock','warehouse','excel']],
 ['Video Editor','Editor de video','Videoeditor',['videoEditing','premiere','effects']],
 ['Data Analyst','Analista de datos','Datenanalyst',['analysis','query','dashboard','excel']],
 ['Software Engineer','Ingeniero de software','Softwareentwickler',['development','version','api']],
 ['Data Scientist','Científico de datos','Data Scientist',['models','basics','python']],
 ['Marketing Manager','Gerente de marketing','Marketingleiter',['marketing','adtech','ecommerce']],
 ['Customer Service Specialist','Especialista en atención al cliente','Kundenberater',['service']],
 ['Automation Specialist','Especialista en automatización','Automatisierungsspezialist',['flows','platform','api']],
 ['UX Designer','Diseñador UX','UX Designer',['ux','visual']]
];
function careerOptions(keys){
 const has=k=>keys.includes(k);
 return careerRoles.map(([title,es,de,signals],index)=>{
  const support=signals.filter(has);
  let score=support.reduce((n,k)=>n+[6,4,2,1][signals.indexOf(k)],0);
  if(index===8&&(!has('aiDomain')&&!has('llm')||!has('productdev')&&!has('product')))score=0;
  if(index!==8&&!signals.slice(0,2).some(has))score=0;
  if([0,1,3].includes(index)&&!has('executive')&&!has('opslead'))score=0;
  if(index===2&&!has('venture'))score=0;
  if([4,5].includes(index)&&!['executive','opslead','teams','governance'].some(has))score=0;
  if(index===3&&has('executive')&&has('opslead'))score++;
  if(index===9&&has('executive'))score--;
  return {index,title,es,de,support,score};
 }).filter(r=>r.score>0).sort((a,b)=>b.score-a.score||a.index-b.index).slice(0,7);
}
const careerSectors=[
 ['Movilidad y automoción','Mobility and automotive',/autonomous driving|automotive|automocion|mobility|movilidad|conduccion autonoma/],
 ['IA y software','AI and software',/artificial intelligence|inteligencia artificial|neural networks|software|machine learning/],
 ['Publicidad digital','Digital advertising',/advertising|publicidad|adtech/],
 ['Comercio electrónico','E-commerce',/e commerce|ecommerce|comercio electronico/],
 ['Logística','Logistics',/logistic|warehous|almacen|supply chain/],
 ['Producción audiovisual','Video production',/video editing|edicion de video|postproduccion|video editor/],
 ['Finanzas','Finance',/banking|banca|fintech|financial services|servicios financieros/],
 ['Salud','Healthcare',/healthcare|hospital|salud|medicina/],
 ['Educación','Education',/teacher|docente|profesor|school teacher|education technology/]
];
function interpretCareer(text){
 const lines=text.slice(0,80000).replace(/\u00a0/g,' ').split(/\n|[.!?;]\s+/).map(s=>s.trim()).filter(Boolean);
 const known=new Map(),mentions=new Map(),claims=new Map(),timeline=[],sectors=new Set();
 const leadership=['executive','opslead','governance','operations','venture'];
 let section='',declared=0,rank=null;
 lines.forEach((line,i)=>{
  const t=normalizar(line);
  if(/^(?:top skills|aptitudes principales|aptitudes|skills|competencias|kenntnisse)$/.test(t)){declared=3;return}
  if(/^(?:experience|experiencia|berufserfahrung|summary|acerca de|education|educacion|formacion academica|ausbildung)$/.test(t)){section=t;declared=0;return}
  const skillLine=declared>0;if(declared)declared--;
  if(/^(?:education|educacion|formacion academica|ausbildung)$/.test(section))return;
  if(!t||/\b(?:quiero|busco|aspiring|looking for|want to|would like|sin experiencia|never|no tengo|not familiar|not experienced|nunca|learning to|me gustaria|quisiera|aspire to|hope to|i have no|no experience|no se|without experience|no soy|not a|aprender)\b/.test(t))return;
  careerSectors.forEach(([,,p],n)=>{if(p.test(t))sectors.add(n)});
  const action=/\b(?:i am|i was|lider[eoa]|gestione|desarrolle|implemente|use|utilice|construi|analice|coordine|disene|cree|dirigi|built|managed|developed|led|implemented|designed|maintained|used|trained|deployed|created|responsible for|responsable de|worked with|experience with|worked as|soy|fui|trabaje)\b/.test(t);
  const period=lines.slice(i+1,i+3).find(l=>/(?:19|20)\d{2}\s*[-–—]\s*(?:[a-záéíóúäöüß.]+\s+)?(?:19\d\d|20\d\d|present|actualidad|hoy|heute)/i.test(l));
  if(!rank&&!skillLine&&(period||action||/^(?:senior|junior|sr|jr|principal|staff|trainee|pasante)\b/.test(t))&&!/\b(?:mentor|mentored|hired|managed|supervised|supervise)\b/.test(t)){
   if(/\b(?:senior|sr|principal|staff engineer)\b/.test(t))rank=['Perfil sénior','Senior professional'];
   else if(/\b(?:junior|jr|trainee|entry level|pasante)\b/.test(t))rank=['Perfil inicial','Early career'];
  }
  const titleLine=!!period&&lines[i+1]===period||/^(?:senior|junior|sr|jr|principal|staff|trainee) (?:software engineer|software developer|data analyst|analista de datos|video editor|logistics analyst|product manager|project manager)$/.test(t)||/^(?:ceo|coo|chief executive officer|chief operating officer|managing director|head of product|director general|founder|co founder|data analyst|video editor|software engineer|logistics analyst|analista de datos|analista de logistica|editor de video|project manager|gerente de proyectos|operations manager)(?:$| (?:of|and|at|en|de) )/.test(t);
  if(period&&line.length<100&&!/\d{4}/.test(line)&&lines[i+1]===period){
   const years=period.match(/(?:19|20)\d{2}/g);
   timeline.push({role:line,period:period.slice(0,65),year:Number(years[0])});
  }
  const cleaned=t.replace(/\b(?:digital advertising|advertising|ad|publicidad|publicitario) inventory\b|inventario publicitario/g,'adtech');
  for(const k of signalKeys(cleaned)){
   if(leadership.includes(k)&&/\b(?:report(?:s|ing|ed)? to|assistant to|assisted|advised|asistente de|reportaba al|asesore al|worked with|partnered with|apoye al|trabaje con)\b/.test(t))continue;
   if(k==='stock'&&/advertising|ad inventory|publicitario/.test(t))continue;
   const proof=skillLine||action||titleLine&&(!['models','basics','aiDomain','mobilityAI'].includes(k)||t.length<42);
   const isContext=/(?:rather than|instead of|not using|en lugar de|a diferencia de|no uso|not reliant on|no utilice|did not|didn t|no use|not used|not with)/.test(t);
   const evidence=proof&&!isContext&&!/\b(?:customers?|clients?|clientes|empresa|company|team) (?:use|uses|utiliza|developed)\b/.test(t);
   if(evidence){
    if(!known.has(k)||claims.has(k)&&!skillLine){known.set(k,line.slice(0,145));if(skillLine)claims.set(k,true);else claims.delete(k);}
   }else if(!mentions.has(k))mentions.set(k,line.slice(0,145));
  }
 });
 for(const k of known.keys())mentions.delete(k);
 const keys=[...known.keys()].sort((a,b)=>Number(leadership.includes(b))-Number(leadership.includes(a)));
 const level=keys.some(k=>['executive','opslead'].includes(k))?['Dirección ejecutiva','Executive leadership']:
 keys.some(k=>['teams','operations'].includes(k))?['Gestión de equipos u operaciones','Team or operations management']:
 keys.includes('governance')?['Gobierno corporativo','Board oversight']:
 rank||['Nivel por confirmar','Seniority unconfirmed'];
 const transfers=[
  [['executive','opslead','venture'],'Dirigir operaciones y desarrollar negocios','Lead operations and grow businesses'],
  [['governance','executive'],'Coordinar decisiones con el directorio','Coordinate decisions with a board'],
  [['productdev','product','ux'],'Convertir necesidades en productos','Translate needs into products'],
  [['logistics','warehouse','operations'],'Mejorar procesos operativos','Improve operational workflows'],
  [['analysis','dashboard','query'],'Usar datos para tomar decisiones','Use data for decisions'],
  [['project','teams','scrum'],'Coordinar equipos y entregas','Coordinate teams and delivery'],
  [['videoEditing','premiere'],'Comunicar ideas mediante video','Communicate through video']
 ].filter(([ks])=>ks.some(k=>keys.includes(k)));
 return {keys,known,claims,mentions,sectors,level,transfers,timeline:timeline.sort((a,b)=>a.year-b.year)};
}
function previewCareer(text){
 const form=$('profile'),result=interpretCareer(text),{keys,known,claims,mentions,sectors,level,timeline,transfers}=result;
 const view=$('careerReport');
 if(!view)return keys;
 const field=k=>form.querySelector('[name=known][value="'+k+'"]');
 for(const k of form.autofilled||[])if(field(k))field(k).checked=false;
 form.autofilled=keys.filter(k=>field(k)&&!field(k).checked);
 for(const k of keys)if(field(k))field(k).checked=true;
 const business=keys.filter(k=>['executive','opslead','venture','governance','productdev','product','ecommerce','adtech','commercial','operations','marketing','project','teams','strategy','sales','risk','service','scrum','adoption'].includes(k));
 const block=(heading,body)=>body?'<section><h4>'+heading+'</h4>'+body+'</section>':'';
 const explain=(ks,map)=>ks.map(k=>'<details><summary>'+html(profileSkillLabel(k))+(map===known&&claims.has(k)?pick(' · declarada',' · self-reported'):'')+'</summary><small>'+html(map.get(k))+'</small></details>').join('');
 view.hidden=false;
 view.innerHTML='<div class="eyebrow">'+pick('Lectura del perfil · local','Profile review · local')+'</div><h3>'+pick(...level)+'</h3>'+
 block(pick('Trayectoria','Career history'),timeline.map(x=>'<div>'+html(x.role)+' · '+html(x.period)+'</div>').join(''))+
 block(pick('Sectores detectados','Industry signals'),[...sectors].map(i=>pick(...careerSectors[i])).join(' · '))+
 block(pick('Negocio y gestión','Business and management'),explain(business,known))+
 block(pick('Competencias técnicas y de dominio','Technical and domain skills'),explain(keys.filter(k=>!business.includes(k)),known))+
 block(pick('Solo menciones · sin seleccionar','Mentions only · not selected'),explain([...mentions.keys()],mentions))+
 block(pick('Posibles habilidades transferibles','Potential transferable skills'),transfers.map(([,es,en])=>pick(es,en)).join(' · '))+
 block(pick('Puestos para explorar','Roles to explore'),careerOptions(keys).map(r=>html(r.title)).join(' · '))+
 '<p>'+pick('Abrí cada tema para ver la evidencia. Revisá la selección antes de aplicarla. Los cargos no demuestran por sí solos dominio técnico.','Expand a skill to see evidence. Review suggestions before applying. A title alone does not establish technical proficiency.')+'</p>';
 return keys;
}
function careerTile(r,first){
 const title=language==='es'?r.es:r.title;
 const variants=[r.title,r.es,r.de].filter(x=>x!==title);
 return `<label class="careerTile"><input type="radio" name="pathRole" value="${r.index}" ${first?'checked':''}><span><strong>${html(title)}</strong>
 <small>${variants.map(html).join(' · ')}</small><span>${r.support.map(k=>html(profileSkillLabel(k))).join(' · ')}</span></span></label>`;
}
function careerChooser(choices){
 const signals=[...new Set(choices.flatMap(c=>c.support))];
 modal(`<form id="buildFromSkills"><h2 id="modalTitle">${pick('Puestos según tu trayectoria','Roles based on your experience')}</h2>
 <p>${html(regions[state.region])} · ${html(arrangements()[state.workMode])}</p>
 <p>${pick('Elegí una ruta para buscar ofertas. Los nombres en otros mercados son orientativos.','Pick a path to find job openings. Local titles are approximate equivalents.')}</p>
 <div id="roleOptions">${choices.map((r,i)=>careerTile(r,!i)).join('')}</div>
 ${choices.length>1?`<details class="careerAI"><summary>${pick('Segunda opinión con ASI1 Mini','Second opinion with ASI1 Mini')}</summary>
 <p>${pick('Se envían únicamente los títulos sugeridos y estas categorías. Consume crédito incluido de IA.','Only the suggested titles and these categories are sent. Uses included AI credit.')}</p>
 <small>${signals.map(k=>html(profileSkillLabel(k))).join(' · ')}</small>
 <button id="orderRoles" class="secondary" type="button">${pick('Reordenar con IA','Reorder with AI')}</button></details>`:''}
 <p id="focusError" role="status"></p><div class="profileActions"><button class="primary" type="submit">${pick('Generar árbol','Build tree')}</button></div></form>`,'profileModal');
 const btn=$('orderRoles'),form=$('buildFromSkills');
 if(!btn)return;
 btn.onclick=async()=>{
  const status=$('focusError');
  const submit=form.querySelector('[type=submit]');
  submit.disabled=true;
  setTimeout(()=>{submit.disabled=false},2100);
  btn.disabled=true;status.textContent=pick('Comparando trayectorias…','Comparing paths…');
  try{
   const res=await fetch('/api/agent?op=career-order',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({roles:choices.map(r=>r.index),tags:signals}),signal:AbortSignal.timeout(27000)});
   if(!res.ok)throw Error();
   const {order}=await res.json();
   if(!form.isConnected)return;
   if(order.length!==choices.length||new Set(order).size!==choices.length||!order.every(i=>choices.some(r=>r.index===i)))throw Error();
   $('roleOptions').innerHTML=order.map((id,n)=>careerTile(choices.find(r=>r.index===id),!n)).join('');
   status.textContent=pick('Orden sugerido por ASI1 Mini. Revisá la selección.','ASI1 Mini suggested this order. Review the selection.');
  }catch{status.textContent=pick('No se pudo reordenar. Podés usar la selección local.','Could not reorder. Your local results are available.');btn.disabled=false}
 };
}
