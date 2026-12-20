import {AsyncLocalStorage} from 'node:async_hooks';
import {readFile} from 'node:fs/promises';

const paths={
 '/':'home','/index.html':'home','/world/predio/calle/':'serveStreet',
 '/world/predio/calle/index.html':'serveStreet','/world/predio/calle/interview-office.mjs':'ins',
 '/world/predio/calle/interview-room.js':'intOfficeModule',
 '/world/predio/deposito/index.html':'d1','/world/sales/index.html':'si',
 '/api/npc/status':'salesStatus','/api/npc/chat':'sn',
 '/api/interview/status':'intStatus','/api/interview/start':'ia',
 '/api/interview/answer':'intTurn','/api/interview/finish':'intFinish',
 '/api/luxor/dispatch/status':'depLiveStatus','/api/luxor/dispatch':'dw'
};
export function createMonitor(){
 let farm=null,last=0;
 async function sampleFarm(){
  if(Date.now()-last<3000)return;
  last=Date.now();
  try{
   const res=await fetch('http://127.0.0.1:44012/health',{redirect:'error',signal:AbortSignal.timeout(1300)});
   if(!res.ok)throw Error();
   const data=await res.json();
   if(!Array.isArray(data.rows)||!(Math.abs(Date.now()-data.ts*1000)<6000))throw Error();
   const ids=new Map(Object.entries({'Indexación':'index','Enriquecimiento':'enrich','Lectores':'read','Mini de calidad':'quality',ASI1:'super',Ultra:'ultra','Recorrido de portales':'scan',Supabase:'sync'}));
   farm={at:data.ts*1000,rows:data.rows.filter(r=>ids.has(r.name)).map(r=>({key:ids.get(r.name),active:r.active===true,alert:r.alert===true,paused:r.reason==='Pausa manual o de protección'}))};
  }catch{farm=null}
 }
 const context=new AsyncLocalStorage(),live=new Map(),events=[],since=Date.now();
 let seq=0;
 function log(key,source,state,code=0){
  events.unshift({id:++seq,key,source,state,code,at:Date.now()});
  events.length=Math.min(events.length,120);
 }
 function start(key,source){
  const id=Symbol();
  live.set(id,{key,source,at:Date.now()});
  log(key,source,'start');
  return (ok,code)=>{if(live.delete(id))log(key,source,ok?'done':'error',code)};
 }
 async function task(key,source,fn){
  const end=start(key,source);
  try{const v=await fn();end(true);return v}catch(e){end(false);throw e}
 }
 function observe(req,res,next){
  const u=new URL('http://localhost'+req.url),p=u.pathname.replace(/^\/world\/en\//,'/world/');
  if(p==='/mapa'||p==='/mapa/'){
   res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type','text/html;charset=utf-8');
   res.setHeader('Content-Security-Policy',"frame-ancestors 'none'; connect-src 'self'");
   return readFile(new URL('./mapa.html',import.meta.url)).then(x=>res.end(x),()=>{res.writeHead(404);res.end()});
  }
  if(p==='/__jt/live'){
   if(req.method!=='GET'||req.headers['x-jt-map']!=='1'||req.headers['sec-fetch-site']!=='same-origin'){res.writeHead(403);return res.end()}
   void sampleFarm();res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store','Cross-Origin-Resource-Policy':'same-origin'});
   return res.end(JSON.stringify({farm:farm&&Date.now()-farm.at<6500?farm:null,since,now:Date.now(),active:[...live.values()],events,config:api.config}));
  }
  let key=Object.hasOwn(paths,p)?paths[p]:null;
  if(p.startsWith('/world/sales/assets/index-'))key=p.endsWith('.css')?'ss':p.endsWith('.js')?'salesJS':null;
  if(p==='/api/agent')key=new Map([['express','jn'],['discover','kwapi'],['chat','chatin']]).get(u.searchParams.get('op'))||'local';
  if(key){
   const end=start(key,p.startsWith('/api/')?'HTTP · API':'HTTP · archivo');
   res.once('finish',()=>end(res.statusCode<400,res.statusCode));res.once('close',()=>end(false));
  }
  return context.run(key,next)
 }
 const api={observe,task,config:{},log, start,
  provider(fn){
   const key={sn:'sf',ia:'ifetch',intTurn:'intFetchTurn',intFinish:'intFetchFinish'}[context.getStore()];
   return key?task(key,'ASI1 Mini · proveedor',fn):fn()
  }};
 return api;
}
