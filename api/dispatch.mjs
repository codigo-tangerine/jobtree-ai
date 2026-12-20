import {LuxorSandbox} from '@luxorai/sandbox';
import {worker,valid} from '../server/dispatch-contract.mjs';

export const config={api:{bodyParser:false}};
const {LUXOR_API_KEY:key,JOBTREE_LUXOR_SESSION:id,VERCEL_ENV,VERCEL_URL}=process.env;
const host=VERCEL_ENV==='production'?'jobtree-ai.vercel.app':VERCEL_URL;
const enabled=!!(host&&key&&id);
let busy=false;

function verify(rows,report){
 const expected=rows.map(([lot,to,at,n])=>[lot,at<0?'unconfirmed':to===at?'ok':'wrong',n]);
 return JSON.stringify(report.findings)===JSON.stringify(expected)
  && report.ok===expected.filter(x=>x[1]==='ok').length
  && report.contained===expected.reduce((n,x)=>n+x[2],0);
}

async function pause(s){
 for(let i=0;i<3;i++){
  try{
   await s.refresh();
   if(s.state==='PAUSED')return;
   if(s.state==='RUNNING')await s.pauseAsync();
   await s.waitPaused(6500);
   if(s.state==='PAUSED')return;
  }catch{}
  await new Promise(resolve=>setTimeout(resolve,600));
 }
 throw Error('pause_unconfirmed');
}

export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');
 const reply=(code,error)=>res.status(code).json({error});
 if(req.method==='GET')return res.status(200).json({enabled:enabled&&req.headers.host===host});
 if(req.method!=='POST')return reply(405,'method');
 if(!enabled)return reply(503,'not_configured');
 if(req.headers.host!==host||req.headers.origin!=='https://'+host||req.headers['sec-fetch-site']!=='same-origin')return reply(403,'origin');
 if(req.headers['content-type']!=='application/json')return reply(415,'json_required');
 let rows;
 try{
  let raw='';
  for await(const chunk of req){raw+=chunk;if(raw.length>1024)return reply(413,'input_size');}
  rows=JSON.parse(raw);
 }catch{return reply(400,'bad_input');}
 if(!valid(rows))return reply(400,'bad_manifest');
 if(busy)return reply(429,'busy');
 busy=true;
 let client,stage='get';
 try{
  client=new LuxorSandbox({apiKey:key,timeoutMs:5000});
  const s=await client.get(id);
  if(s.name!=='aurora-prueba'||s.sticky||s.state!=='PAUSED'||!s.pausedAt)return reply(409,'sandbox_not_paused');
  if(Date.now()-s.pausedAt.getTime()<90000)return reply(429,'busy');
  stage='cost';
  const cost=await s.cost();
  // Lifetime counters include the original demo. Never allocate a second VM.
  if(cost.status!=='ACCRUING'||!cost.totalUsd||!(Number(cost.totalUsd)<0.10)||!(cost.billedRunningSeconds<1492))return reply(503,'budget');
  let report;
  try{
   stage='resume';
   await s.resumeAsync();
   await s.waitResumed(16000);
   stage='exec';
   const result=await s.exec(['python3','-c',worker,JSON.stringify(rows)],{timeoutMs:6000,signal:AbortSignal.timeout(9000),maxOutputBytes:4096});
   if(result.exitCode!==0)throw Error('exec_failed');
   stage='validate';
   report=JSON.parse(Buffer.from(result.stdout).toString('utf8'));
   if(!verify(rows,report))throw Error('invalid_report');
  }finally{await pause(s);}
  console.info('luxor_dispatch_verified',report.ok,'paused');
  return res.status(200).json({source:'luxor',ok:report.ok,findings:report.findings,contained:report.contained});
 }catch(e){
  console.error('luxor_dispatch_failed',stage,e.name,Number(e.code)||0);
  return reply(502,e.message==='pause_unconfirmed'?e.message:'execution_failed');
 }finally{busy=false;client?.close();}
}
