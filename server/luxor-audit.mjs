import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
const exec=promisify(execFile);
const worker=String.raw`import json,sys
rows=json.loads(sys.argv[1])
findings=[]
for lot,expected,arrived,attempts in rows:
    verdict="unconfirmed" if arrived<0 else "ok" if expected==arrived else "wrong"
    findings.append([lot,verdict,attempts])
print(json.dumps({"findings":findings,"ok":sum(x[1]=="ok" for x in findings),"contained":sum(x[2] for x in findings)}))
`;
const send=(res,status,body)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(body));};
function windowsCli(args,timeout){
 const path='exec "$HOME/.local/bin/luxor" "$@"';
 const env=Object.fromEntries(Object.entries(process.env).filter(([k])=>/^(SystemRoot|windir|SystemDrive|Path|TEMP|TMP|USERPROFILE|LOCALAPPDATA|APPDATA)$/i.test(k)));
 return exec('wsl.exe',['--exec','bash','-lc',path,'jobtree-luxor',...args],{timeout,maxBuffer:128000,windowsHide:true,encoding:'utf8',env}).then(r=>r.stdout);
}
const lotIds=[31,45,58,63,77];
function valid(rows){
 return Array.isArray(rows)&&rows.length===5&&new Set(rows.map(r=>r?.[0])).size===5&&rows.every(r=>Array.isArray(r)&&r.length===4&&r.every(Number.isInteger)&&lotIds.includes(r[0])&&r[1]>=0&&r[1]<4&&r[2]>=-1&&r[2]<4&&r[3]>=0&&r[3]<=100);
}
export function createLuxorAudit({session=process.env.JOBTREE_LUXOR_SESSION,cli=process.platform==='win32'?windowsCli:null,now=Date.now,monitor}={}){
 const enabled=typeof session==='string'&&/^[A-Za-z0-9-]{2,64}$/.test(session)&&typeof cli==='function';
 if(monitor){
  monitor.config.luxor=enabled;
  if(enabled){
   const execute=cli;
   cli=(args,timeout)=>monitor.task(({exec:'dl',pause:'luxPause'})[args[1]]||'cli','Luxor CLI · '+args[1],()=>execute(args,timeout));
  }
 }
 let busy=false,last=-Infinity;
 const safe=(req)=>req.socket.remoteAddress==='127.0.0.1'&&/^127\.0\.0\.1:\d+$/.test(req.headers.host??'')&&req.headers.origin==='http://'+req.headers.host&&req.headers['sec-fetch-site']==='same-origin';
 async function run(rows){
  const sessions=JSON.parse(await cli(['sandbox','list','--json'],4500));
  const matched=Array.isArray(sessions)?sessions.filter(s=>s.id===session||s.name===session):[];
  const sb=matched.length===1?matched[0]:null;
  if(!sb||sb.state!=='PAUSED'||!/^[-a-z0-9]{12,64}$/i.test(sb.id??''))throw Error('sandbox_not_paused');
  const id=sb.id;
  try{
   await cli(['sandbox','resume','--session',id,'--wait','--wait-timeout','20s'],24500);
   const proof=JSON.parse(await cli(['sandbox','exec','--session',id,'--timeout','8s','--json','--','python3','-c',worker,JSON.stringify(rows)],12000));
   if(proof.exit_code!==0||proof.status!=='SUCCEEDED')throw Error('execution_failed');
   const report=JSON.parse(proof.stdout);
   if(!Array.isArray(report?.findings)||report.findings.length!==5||!Number.isInteger(report.ok)||report.ok<0||report.ok>5||
      !Number.isInteger(report.contained)||report.contained<0||report.contained>500||
      !report.findings.every((f,i)=>Array.isArray(f)&&f.length===3&&f[0]===rows[i][0]&&['ok','unconfirmed','wrong'].includes(f[1])&&f[2]===rows[i][3]))throw Error('invalid_report');
   monitor?.log('dr','Informe validado','done');
   return {source:'luxor',...report};
  }finally{
   try{await cli(['sandbox','pause','--session',id,'--wait','--wait-timeout','22s'],26500);}
   catch{throw Error('pause_unconfirmed');}
  }
 }
 return async function luxorAudit(req,res,next){
  const path=(req.url??'').split('?')[0];
  if(path==='/api/luxor/dispatch/status'&&req.method==='GET')return send(res,200,{enabled});
  if(path!=='/api/luxor/dispatch')return next();
  if(!safe(req))return send(res,403,{error:'private_only'});
  if(req.method!=='POST')return send(res,405,{error:'method'});
  if(!enabled)return send(res,503,{error:'not_configured'});
  if(req.headers['content-type']!=='application/json')return send(res,415,{error:'json_required'});
  if(busy||now()-last<45000)return send(res,429,{error:'busy'});
  let rows;try{
   let raw='';for await(const chunk of req.iterator({destroyOnReturn:false})){raw+=chunk;if(raw.length>1024)return send(res,413,{error:'input_size'});}
   rows=JSON.parse(raw);
  }catch{return send(res,400,{error:'bad_input'});}
  if(!valid(rows))return send(res,400,{error:'bad_manifest'});
  if(busy||now()-last<45000)return send(res,429,{error:'busy'});
  busy=true;last=now();
  try{return send(res,200,await run(rows));}
  catch(e){return send(res,502,{error:['sandbox_not_paused','pause_unconfirmed'].includes(e.message)?e.message:'execution_failed'});}
  finally{busy=false;}
 };
}
