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
 async function load(loc){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),6500);
  try{
   const res=await fetch('https://dtcczgogkgpvqiukgoff.supabase.co/rest/v1/rpc/jobtree_learn',{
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
   entry={until:Date.now()+900000,rows:load(loc)};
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
  const seen=new Set();
  return rows.filter(row=>{
   if(!Array.isArray(row))return false;
   const [uid,title,url,ts,min]=row;
   if(!uid||!re.test(title)||!Number.isInteger(min)||min<=0||!(ts<=now&&now-ts<=31536000)
     ||!url?.startsWith?.('https://learn.microsoft.com/'+loc+'/training/')
     ||!/^https:\/\/learn\.microsoft\.com\/[a-z-]+\/training\/(modules|paths)\/[\w-]+\/?$/.test(url)
     ||url===item.resource?.url||seen.has(uid)||seen.has(url))return false;
   seen.add(uid);seen.add(url);return true;
  }).sort((a,b)=>score(b)-score(a)||b[3]-a[3]).slice(0,3);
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
   add('small',t('Microsoft Learn · La práctica no acredita experiencia ni reemplaza títulos.','Microsoft Learn · Practice does not establish experience or replace credentials.'),block);
   for(const [,title,url,ts,min] of hits){
    link(title,url,block);
    add('small',(url.includes('/paths/')?t('Ruta','Path'):t('Módulo','Module'))+' · '+min+' min · '+t('Actualizado ','Updated ')+new Date(ts*1000).toISOString().slice(0,10),block);
   }
  });
  return block;
 }
 return {catalog,render,match,supported};
})();
