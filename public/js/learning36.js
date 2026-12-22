// Only the locale leaves the browser. Match listing evidence locally.
const learnTopics34={
 query:/\b(?:transact.sql|t-sql)\b|\b(?:query|queries|consulta\w*)\b.*\bsql\b/i,
 dashboard:/\bpower\s*bi\b/i,clean:/\bpower query\b/i,python:/\bpython\b/i,
 models:/predictive|predictivo|regression|regresión/i,basics:/machine learning|aprendizaje automático/i,
 version:/\bgit(?:hub)?\b/i,api:/\bapis?\b/i,cloud:/azure.*(?:fundament|concept)|(?:fundament|concept).*azure/i,
 fabric:/microsoft fabric/i,infra:/\baws\b/i,llm:/generative ai|ia generativa|\bllms?\b/i,
 platform:/power platform/i,flows:/power automate/i,mining:/process mining|minería de procesos/i
};
const learning36=(()=>{
 const cache=new Map();
 const patterns={
  excel:/\bexcel\b/i,analysis:/data analysis|análisis de datos/i,
  project:/project management|gestión de proyectos/i,erp:/\berp\b/i,
  teaching:/educator|docentes?|educadores/i,videoEditing:/clipchamp|video editing|edición de vídeo/i,
  design:/graphic design|diseño gráfico/i
 };
 const supported=k=>Object.hasOwn(patterns,k)||Object.hasOwn(learnTopics34,k);
 const portals={"AR":"www.educ.ar","FR":"www.fun-mooc.fr","PT":"www.nau.edu.pt","US":"pll.harvard.edu","ES":"iedra.uned.es","AR-CAP":"www.argentina.gob.ar","MX":"universidadducens.edu.mx","BR":"www.ev.org.br","AR-TT":"talentotech.bue.edu.ar","AR-MZA":"campus.ciudaddemendoza.gob.ar","MX-UNAM":"aprendomasplus.cuaed.unam.mx","CO":"campusvirtual.icde.gov.co","CL":"campus.mma.gob.cl","PE":"aulavirtual.cenepred.gob.pe"};
 const names={'AR-TT':'Talento Tech','AR-CAP':'Capacitar','AR':'Educ.ar','AR-MZA':'Ciudad de Mendoza','FR':'FUN MOOC','PT':'NAU','ES':'UNED Abierta','MX':'Ducens','MX-UNAM':'UNAM','US':'Harvard','BR':'Bradesco','CL':'Academia MMA','CO':'ICDE','PE':'CENEPRED'};
 async function load(loc,external=false){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),6500);
  try{
   const res=await fetch('https://dtcczgogkgpvqiukgoff.supabase.co/rest/v1/rpc/'+(external?'jobtree_courses44':'jobtree_learn'),{
    method:'POST',credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal,
    headers:{apikey:'sb_publishable_14v71r9C_mRNJN5pQn9QZA_wmuZ1_U_','Content-Type':'application/json'},body:JSON.stringify({loc})});
   if(!res.ok)return [];
   const rows=await res.json();
   return Array.isArray(rows)?rows:[];
  }catch{return []}finally{clearTimeout(timer)}
 }
 function catalog(){
  const loc=language==='en'?'en-us':'es-es';
  let entry=cache.get(loc);
  if(!entry||entry.until<Date.now()){
   entry={until:Date.now()+900000,rows:Promise.all([load(loc),load(loc.slice(0,2),true)]).then(parts=>parts.flat())};
   entry.rows.then(rows=>{if(!rows.length)entry.until=Date.now()+60000});
   cache.set(loc,entry);
  }
  return entry.rows;
 }
 function match(rows,item){
  const {key,state}=item,loc=language==='en'?'en-us':'es-es',now=Date.now()/1000;
  const code=!key&&!item.license&&item.name?.trim().match(/^(?:AZ|PL|DP|AI|SC|MS|MB)-?\d{2,4}$/i);
  const re=code?new RegExp('\\b'+code[0].replace(/-?(\d+)/,'-?$1')+'\\b','i'):
    supported(key)?patterns[key]||learnTopics34[key]:null;
  if(!re)return [];
  const score=([,title,url])=>{
   const basic=/introduc|fundament|primeros pasos|get started|getting started|principiant/i.test(title);
   const advanced=/advanced|avanzad|administration|administración/i.test(title);
   const project=/project|proyecto|guided|guiado|lab\b/i.test(title);
   const specialized=/copilot|prerequisites|requisitos previos|optimization|optimización/i.test(title);
   const applied=/reports?|informes|dashboard|visualiz|subqueries|subconsultas|joins?|modelado|modeling/i.test(title);
   const contextual=applied&&/reports?|informes|dashboard|visualiz|queries|consultas|joins?|modelado|modeling/i.test(item.quote||'');
   return (state==='work'?project*8-basic*3:basic*6-advanced*5)-specialized*7+
    (state==='check'||state==='transfer'?applied*5:0)+(contextual?3:0)+
    (url.includes('/paths/')?2:0)+(key==='dashboard'&&/visualiz|report|informes/i.test(title)?3:0)
    +(key==='query'&&/consultas|queries|querying/i.test(title)?4:0);
  };
  const seen=new Set(),titles=new Set();
  const valid=rows.filter(row=>{
   if(!Array.isArray(row))return false;
   const [uid,title,url,ts,min,portal,end,langs]=row;
   if(!uid||typeof title!=='string'||!re.test(title)||typeof url!=='string'||url===item.resource?.url||seen.has(uid)||seen.has(url))return false;
   if(portal){
    if(!Object.hasOwn(portals,portal)||!url.startsWith('https://'+portals[portal]+'/')||
       !Number.isFinite(ts)||ts>now+60||now-ts>=86400||typeof langs!=='string'||
       (end!==null&&(!Number.isFinite(end)||end<=now)))return false;
   }else if(!Number.isInteger(min)||min<=0||!(ts<=now&&now-ts<=31536000)
     ||!url.startsWith('https://learn.microsoft.com/'+loc+'/training/')
     ||!/^https:\/\/learn\.microsoft\.com\/[a-z-]+\/training\/(modules|paths)\/[\w-]+\/?$/.test(url))return false;
   const norm=title.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
   if(!norm||titles.has(norm))return false;
   titles.add(norm);seen.add(uid);seen.add(url);return true;
  });
  const rank=r=>score(r)+(key==='python'&&/programming with python|programaci.n con python|introducci.n a python/i.test(r[1])?4:0)+(r[5]&&!r[7].split(',').includes(loc.slice(0,2))?-20:0);
  valid.sort((a,b)=>rank(b)-rank(a)||b[3]-a[3]);
  const hits=valid.slice(0,3);
  const extra=valid.find(r=>r[5]&&r[7].split(',').includes(loc.slice(0,2)));
  if(extra&&!hits.some(r=>r[5])&&rank(extra)>=rank(hits[2])-8)hits[2]=extra;
  return hits;
 }
 function render(item,d,add,link){
  const block=document.createElement('section'),t=pick;
  block.setAttribute('aria-live','polite');d.append(block);
  if(item.state==='work')block.hidden=true;
  const lang=language;
  catalog().then(rows=>{
   if(!block.isConnected||language!==lang)return;
   if(!rows.length){
    add('small',t('Catálogo no disponible por el momento.','Course catalog temporarily unavailable.'),block);return;
   }
   const hits=match(rows,item);
   if(!hits.length){
    add('small',t('Sin curso vigente vinculado en el catálogo.','No matching current course in the catalog.'),block);return;
   }
   add('h3',item.state==='work'?t('Práctica opcional','Optional practice'):t('Formación sugerida','Suggested training'),block);
   add('small',t('La práctica no acredita experiencia ni reemplaza títulos.','Practice does not establish experience or replace credentials.'),block);
   for(const [,title,url,ts,min,portal,end,langs] of hits){
    if(portal){
     link(names[portal]+' · '+title,url,block);
     const status=portal==='AR-CAP'?t('Preinscripción','Pre-registration'):t('Verificá requisitos y cupos','Check eligibility and places');
     add('small',langs.toUpperCase()+' · '+status+' · '+t('Revisado ','Checked ')+new Date(ts*1000).toISOString().slice(0,10),block);
     continue;
    }
    link(title,url,block);
    add('small','Microsoft Learn · '+(url.includes('/paths/')?t('Ruta','Path'):t('Módulo','Module'))+' · '+min+' min · '+t('Actualizado ','Updated ')+new Date(ts*1000).toISOString().slice(0,10),block);
   }
  });
  return block;
 }
 return {catalog,render,match,supported};
})();
