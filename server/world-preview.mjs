import {createMonitor} from './map-live.mjs';
import {createServer} from 'node:http';
import {realpath,stat,readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {gunzipSync,gzipSync} from 'node:zlib';
import {createReadStream} from 'node:fs';
import {resolve,relative,isAbsolute,extname,join,sep} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createNpcApi} from './npc-api.mjs';
import {createAsiProvider} from './asi-provider.mjs';
import {createInterviewApi} from './interview-api.mjs';
import {createLuxorAudit} from './luxor-audit.mjs';
const defaultRoot = fileURLToPath(new URL('../public/',import.meta.url));
const mime = Object.fromEntries(Object.entries({html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',mjs:'text/javascript; charset=utf-8',json:'application/json',svg:'image/svg+xml',webp:'image/webp',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',ico:'image/x-icon',webm:'video/webm',mp4:'video/mp4',mp3:'audio/mpeg',wav:'audio/wav',ogg:'audio/ogg',woff:'font/woff',woff2:'font/woff2',glb:'model/gltf-binary',gltf:'model/gltf+json',wasm:'application/wasm',csv:'text/csv',txt:'text/plain; charset=utf-8',pdf:'application/pdf',zip:'application/zip'}).map(([x,y])=>['.'+x,y]));
export async function createWorldServer({root=defaultRoot,apiKey,enabled=false,fetchImpl,agentBridge,luxorOptions,monitor=createMonitor()}={}) {
 const base=await realpath(root);
 const packFiles=new Map();
 const digest=x=>createHash('sha256').update(x).digest('hex');
 try{
  const dir=new URL('./luxor-sales/',import.meta.url);
  const manifest=JSON.parse(await readFile(new URL('manifest.json',dir),'utf8'));
  for(const name of ['index-C_3YZzyW.js','index-DFdr8MeU.css']){
   const m=manifest[name], route='/world/sales/assets/'+name;
   const [source,packed]=await Promise.all([readFile(join(base,'world','sales','assets',name)),readFile(new URL(name+'.gz',dir))]);
   if(m?.revision===m?.sourceSha256?.slice(0,16)&&digest(source)===m.sourceSha256&&digest(packed)===m.packedSha256&&source.equals(gunzipSync(packed))){
    packFiles.set(route,{rev:m.revision,packed,size:source.length});
   }
  }
 }catch{/* the original assets remain available */}
 // Local fallback for newer revisions; the Luxor proof remains untouched.
 for(const name of ['index-C_3YZzyW.js','index-DFdr8MeU.css']){
  const path='/world/sales/assets/'+name,file=join(base,'world','sales','assets',name);
  if(packFiles.has(path))continue;
  try{const [raw,meta]=await Promise.all([readFile(file),stat(file)]);
   packFiles.set(path,{rev:digest(raw).slice(0,16),packed:gzipSync(raw,{level:6}),size:raw.length,mtime:meta.mtimeMs});
  }catch{/* plain serving handles a missing asset */}
 }
 const officePack=new Map();
 try{
  const dir=new URL('./luxor-interview/',import.meta.url);
  const proof=JSON.parse(await readFile(new URL('manifest.json',dir),'utf8'));
  for(const [name,area] of [['interview-office.mjs','calle'],['mesh.mjs','deposito']]){
   const route='/world/predio/'+area+'/'+name, file=join(base,'world','predio',area,name);
   const [raw,packed,meta]=await Promise.all([readFile(file),readFile(new URL(name+'.gz',dir)),stat(file)]);
   if(digest(raw)===proof[name]?.sourceSha256&&digest(packed)===proof[name]?.packedSha256&&raw.equals(gunzipSync(packed))){
    officePack.set(route,{packed,size:raw.length,mtime:meta.mtimeMs});
   }
  }
 }catch{/* standard uncompressed modules still work */}
 const safe=p=>{const rel=relative(base,p);return rel!== '..' && !rel.startsWith('..'+sep) && !isAbsolute(rel);};
 const provider=createAsiProvider({apiKey,model:'asi1-mini',enabled,fetchImpl});
 const asi={...provider,chat:(...args)=>fetchImpl?provider.chat(...args):monitor.provider(()=>provider.chat(...args))};
 monitor.config.asi=provider.active;
 monitor.config.bridge=!!agentBridge;
 monitor.log('prepSalesGate','Paquetes verificados','done',packFiles.size);
 monitor.log('prepIntGate','Módulos verificados','done',officePack.size);
 const npc=createNpcApi({asi});
 const interview=createInterviewApi(asi);
 const luxor=createLuxorAudit({...luxorOptions,monitor});
 const no=(res,n)=>{ if(!res.headersSent){res.writeHead(n,{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'});res.end('No disponible');}else res.destroy(); };
 async function files(req,res){
  if(!['GET','HEAD'].includes(req.method))return no(res,405);
  try{
   const url=new URL(req.url,'http://127.0.0.1');
   const path=decodeURIComponent(url.pathname);
   if(path.includes('\\') || path.split('/').some(x=>x.startsWith('.'))) return no(res,404);
   let candidate=resolve(base,'.'+path);
   if(!safe(candidate))return no(res,404);
   let info=await stat(candidate);
   if(info.isDirectory()){candidate=join(candidate,'index.html');info=await stat(candidate);}
   candidate=await realpath(candidate);
   if(!info.isFile()||!safe(candidate))return no(res,404);
   const headers={'Content-Type':mime[extname(candidate).toLowerCase()]??'application/octet-stream','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Accept-Ranges':'bytes'};
   const pack=packFiles.get(path);
   const office=officePack.get(path);
   const versioned=pack&&pack.size===info.size&&(pack.mtime===undefined||pack.mtime===info.mtimeMs)&&url.searchParams.get('jtpack')===pack.rev;
   const compressed=versioned?pack:office&&office.size===info.size&&office.mtime===info.mtimeMs?office:null;
   if(compressed&&!req.headers.range){
    if(versioned)headers['Cache-Control']='public, max-age=31536000, immutable';
    headers.Vary='Accept-Encoding';
    const gzipAllowed=String(req.headers['accept-encoding']??'').split(',').some(x=>/^gzip(?:\s*;|\s*$)/i.test(x.trim())&&!/;\s*q\s*=\s*0(?:\.0+)?\s*$/i.test(x));
    if(gzipAllowed){
     headers['Content-Encoding']='gzip';headers['Content-Length']=compressed.packed.length;
     delete headers['Accept-Ranges'];
     res.writeHead(200,headers);
     return req.method==='HEAD'?res.end():res.end(compressed.packed);
    }
   }
   let from=0, to=info.size-1, code=200;
   if(req.headers.range){
    const part=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
    if(!part || (!part[1]&&!part[2]))return no(res,416);
    if(!part[1]) from=Math.max(0,info.size-Number(part[2]));
    else {from=Number(part[1]); if(part[2]) to=Math.min(to,Number(part[2]));}
    if(from>to || !Number.isSafeInteger(from) || !Number.isSafeInteger(to))return no(res,416);
    code=206;headers['Content-Range']='bytes '+from+'-'+to+'/'+info.size;
   }
   headers['Content-Length']=to-from+1;
   res.writeHead(code,headers);
   if(req.method==='HEAD' || !info.size)return res.end();
   const stream=createReadStream(candidate,{start:from,end:to});
   stream.on('error',()=>res.destroy());res.on('close',()=>stream.destroy());
   stream.pipe(res);
  }catch{return no(res,404);}
 }
 return createServer((req,res)=>{if(!/^(?:localhost|127\.0\.0\.1)(?::[0-9]{1,5})?$/i.test(req.headers.host??''))return no(res,403);
    return monitor.observe(req,res,()=>{
    if(agentBridge && (req.url||'').split('?')[0]==='/api/agent') return agentBridge(req,res);
    Promise.resolve(luxor(req,res,()=>interview(req,res,()=>npc(req,res,()=>files(req,res))))).catch(()=>no(res,500));});});
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
 const apiKey=process.env.ASI_JOBTREE;
 const enabled=process.env.JOBTREE_NPC_ASI_ONE!=='0' && !!apiKey?.trim();
 const server=await createWorldServer({apiKey,enabled});
 server.listen(4289,'127.0.0.1',()=>console.log('JobTree local en http://127.0.0.1:4289/ - Chat '+(enabled&&apiKey?'ASI:One habilitado':'no disponible (sin ASI:One)')));
}
