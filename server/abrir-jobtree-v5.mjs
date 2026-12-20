
import {spawn} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {request} from 'node:http';
import {parseEnv} from 'node:util';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {existsSync} from 'node:fs';

const root=new URL('../',import.meta.url);
const env=await readFile(new URL('.env.local',root),'utf8').catch(error=>{if(error.code==='ENOENT')return '';throw error});
const port=Number(process.env.JOBTREE_V5_PORT??parseEnv(env).JOBTREE_V5_PORT??4289);
if(!Number.isInteger(port)||port<1||port>65535)throw new Error('Puerto de JobTree no válido.');
const home='http://127.0.0.1:'+port+'/';
const path='world/predio/calle/index.html';
const expected=await readFile(new URL('public/'+path,root));
const checkOnly=process.argv.includes('--check');
const noOpen=checkOnly||process.argv.includes('--no-open');

function probe(){return new Promise(resolve=>{
 const req=request(home+path,{agent:false},res=>{
  if(res.statusCode!==200){res.resume();resolve('occupied');return;}
  const body=[];let size=0;
  res.on('data',chunk=>{size+=chunk.length;if(size>expected.length){resolve('occupied');res.destroy();return;}body.push(chunk);});
  res.on('end',()=>resolve(Buffer.concat(body).equals(expected)?'jobtree':'occupied'));
  res.on('error',()=>resolve('occupied'));
 });
 req.setTimeout(2200,()=>{resolve('occupied');req.destroy();});
 req.on('error',error=>resolve(error.code==='ECONNREFUSED'?'free':'occupied'));
 req.end();
});}
const existing=await probe();
const launchPage=home+path;
async function openStreet(){
 console.log('Entrada al predio: '+launchPage);
 if(noOpen||process.platform!=='win32')return true;
 const locations=[
   [process.env['ProgramFiles(x86)'],'Microsoft','Edge','Application','msedge.exe'],
   [process.env.ProgramFiles,'Microsoft','Edge','Application','msedge.exe'],
   [process.env.ProgramFiles,'BraveSoftware','Brave-Browser','Application','brave.exe'],
   [process.env.LOCALAPPDATA,'Google','Chrome','Application','chrome.exe']
 ];
 for(const [base,...inside] of locations){
  if(!base)continue;
  const browserPath=join(base,...inside);
  if(!existsSync(browserPath))continue;
  const started=await new Promise(ok=>{
   const browser=spawn(browserPath,['--new-window',launchPage],{detached:true,stdio:'ignore'});
   browser.once('error',()=>ok(false));
   browser.once('spawn',()=>{browser.unref();ok(true)});
  });
  if(started)return true;
 }
 console.error('No pude lanzar un navegador. Copiá el enlace de la calle en tu navegador.');
 return false;
}
if(existing==='jobtree'){
 console.log('JobTree V5 ya está abierto. '+home);
 if(!await openStreet())process.exitCode=1;
}else if(existing==='occupied'){
 console.error('El puerto '+port+' está ocupado y no corresponde a esta copia de JobTree V5. No se cerró ningún otro programa.');
 process.exitCode=1;
}else if(checkOnly){
 console.log('Puerto libre: '+port);
}else{
 const file=fileURLToPath(new URL('server/jobtree-v5.mjs',root));
 const child=spawn(process.execPath,[file],{cwd:fileURLToPath(root),stdio:'inherit'});
 child.on('error',error=>{console.error('No pude arrancar JobTree V5: '+error.message);process.exitCode=1});
 child.on('exit',(code,signal)=>{process.exitCode=code??(signal?1:0)});
 // Ctrl+C is forwarded by the Windows console; on other systems forward a direct signal as well.
 for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>{if(process.platform!=='win32')child.kill(signal)});
 if(!noOpen){
  const until=Date.now()+10000;
  while(Date.now()<until&&child.exitCode===null){
   if(await probe()==='jobtree'){await openStreet();break;}
   await new Promise(resolve=>setTimeout(resolve,200));
  }
  if(Date.now()>=until)console.error('No pude confirmar el arranque. Cuando esté listo, abrí '+launchPage);
 }
}
