import {createMonitor} from './map-live.mjs';
import {spawn,spawnSync} from 'node:child_process';
import {randomBytes} from 'node:crypto';
import {request} from 'node:http';
import {createInterface} from 'node:readline';
import {fileURLToPath} from 'node:url';
import {createWorldServer} from './world-preview.mjs';

const localEnv = fileURLToPath(new URL('../.env.local', import.meta.url));
try { process.loadEnvFile(localEnv); } catch (error) {
  if (error.code !== 'ENOENT') throw Error('No se pudo cargar la configuración local de V5.');
}
let apiKey=process.env.ASI_JOBTREE?.trim();
let credentialSource=apiKey?'configuración V5':'';
if(!apiKey&&process.platform==='win32'){
  const helper=fileURLToPath(new URL('./local-asi-credential.py',import.meta.url));
  const answer=spawnSync('python',['-B',helper],{windowsHide:true,stdio:['ignore','pipe','ignore'],timeout:3500,maxBuffer:8192});
  try{
    if(answer.status===0&&Buffer.isBuffer(answer.stdout)){
      apiKey=answer.stdout.toString('utf8').trim();
      if(apiKey)credentialSource='credencial local de JobTree';
    }
  }finally{answer.stdout?.fill(0);}
}
const token = randomBytes(32).toString('hex');
const worker = spawn('python', ['-B','-u',fileURLToPath(new URL('./agent-preview.py',import.meta.url))],{
  stdio:['pipe','pipe','ignore'],windowsHide:true,
  env:{...process.env,...(apiKey?{ASI_JOBTREE:apiKey}:{}),JT_LOCAL_WORKER_TOKEN:token}
});
const lines=createInterface({input:worker.stdout});
const pyPort=await new Promise((resolve,reject)=>{
  const timeout=setTimeout(()=>reject(Error('Tiempo de inicio de la API de JobTree agotado.')),8000);
  const fail=()=>{clearTimeout(timeout);reject(Error('No arrancó la API de JobTree. Revisá Python.'));};
  worker.once('error',fail);worker.once('exit',fail);
  lines.once('line',line=>{
    clearTimeout(timeout);
    const port=Number(line.trim());
    if(Number.isInteger(port)&&port>0&&port<65536)resolve(port);else fail();
  });
}).catch(error=>{worker.kill();throw error;});
const fail=(res,status,error)=>{
  if(res.headersSent){res.destroy();return;}
  res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
  res.end(JSON.stringify({error}));
};
function agentBridge(req,res){
  const host=req.headers.host;
  if(req.method!=='POST') return fail(res,405,'method');
  if(req.socket.remoteAddress!=='127.0.0.1' || req.headers.origin!=='http://'+host ||
     req.headers['sec-fetch-site']!=='same-origin')return fail(res,403,'private_only');
  const size=req.headers['content-length'];
  if(typeof size!=='string'||!/^[1-9][0-9]{0,5}$/.test(size)||Number(size)>225000) return fail(res,413,'invalid_body');
  const contentType=req.headers['content-type']||'';
  if(!/^application\/json(?:\s*;|$)/i.test(contentType))return fail(res,415,'json_required');
  // The public handler keeps its HTTPS/same-origin guard. Only already-validated
  // loopback requests reach the private adapter with these internal headers.
  const upstream=request({host:'127.0.0.1',port:pyPort,method:'POST',path:req.url,timeout:120000,headers:{
    ...(req.url==='/api/agent?op=express' && req.headers.accept==='application/x-ndjson'?{Accept:'application/x-ndjson'}:{}),
    'Content-Type':contentType,'Content-Length':size,'Host':host,
    'Origin':'https://'+host,'Sec-Fetch-Site':'same-origin','X-JT-Local-Worker':token
  }}, body=>{
    res.writeHead(body.statusCode??502,{'Content-Type':body.headers['content-type']??'application/json','Cache-Control':'no-store'});
    body.on('error',()=>res.destroy());body.pipe(res);
  });
  upstream.on('timeout',()=>upstream.destroy());
  upstream.on('error',()=>fail(res,502,'agent_unavailable'));
  res.on('close',()=>{if(!res.writableEnded)upstream.destroy();});
  req.on('aborted',()=>upstream.destroy());req.pipe(upstream);
}
const enabled=!!apiKey;
const monitor=createMonitor(), running=new Map();
lines.on('line',line=>{
 const m=/^JT (radar|batch|feeds|jd|advice|ja|chatweb|chatradar|geo|verify|kwmatch|chatgate) (\d+) (start|done|error)$/.exec(line);
 if(!m)return;
 const [,key,id,state]=m;
 if(state==='start')running.set(id,monitor.start(key,'Python · '+(['advice','ja','chatweb'].includes(key)?'HTTP ASI1':['jd','chatgate'].includes(key)?'HTTP Supabase':'función')));
 else{running.get(id)?.(state==='done');running.delete(id)}
});
const server=await createWorldServer({apiKey,enabled,agentBridge,monitor});
const port=Number(process.env.JOBTREE_V5_PORT||4289);
server.on('error',err=>{console.error(err.code==='EADDRINUSE'?'Ese puerto ya está en uso. Cerrá el servidor anterior y volvé a abrir PROBAR-V5.bat.':'No se pudo levantar JobTree V5.');worker.kill();process.exitCode=1;});
server.on('close',()=>worker.stdin.end());
worker.on('exit',()=>{if(server.listening){console.error('Se cerró la API de JobTree V5.');server.close();process.exitCode=1;}});
for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>{worker.kill();server.close();});
server.listen(port,'127.0.0.1',()=>{
  const url='http://127.0.0.1:'+server.address().port+'/';
  console.log('JobTree V5: '+url+' | ASI:One '+(enabled?'configurado ('+credentialSource+')':'no configurado'));
  if(process.argv.includes('--open')&&process.platform==='win32'){
    const browser=spawn('rundll32.exe',['url.dll,FileProtocolHandler',url],{stdio:'ignore',windowsHide:true});
    browser.on('error',()=>{});browser.unref();
  }
});
