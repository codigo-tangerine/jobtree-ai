const ref='dtcczgogkgpvqiukgoff';
function clean(row){
 const {jobs,courses,markets,measured,latest}=row;
 if(![jobs,courses,markets].every(n=>Number.isSafeInteger(n)&&n>=0)||
    !Number.isFinite(Date.parse(measured))||Date.parse(measured)>Date.now()+60000||
    (latest!==null&&!Number.isFinite(Date.parse(latest))))throw Error('Invalid statistics');
 return {jobs,courses,markets,measured,latest};
}
async function readStats(){
 const key=process.env.JT_PUBLISHABLE?.trim();
 if(!key)throw Error('Missing publishable key');
 const res=await fetch('https://'+ref+'.supabase.co/rest/v1/rpc/jobtree_public_stats_v1',{
  method:'POST',redirect:'error',signal:AbortSignal.timeout(4200),
  headers:{apikey:key,'Content-Type':'application/json'},body:'{}'
 });
 if(!res.ok)throw Error('Statistics unavailable');
 return clean((await res.json())[0]);
}
export function createImpact(read=readStats,clock=Date.now){
 let cache,pending,retry=0;
 async function refresh(){
  try{
   cache=clean(await read());
   retry=clock()+300000;
   return 'supabase';
  }catch{
   retry=clock()+30000;
   if(!cache)throw Error('No cached stats');
   return 'fallback';
  }
 }
 let source;
 return async function impact(res){
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Content-Type','application/json');
  try{
   if(clock()>=retry||pending){
    pending??=refresh().finally(()=>{pending=null});
    source=await pending;
   }
   if(!cache||clock()-Date.parse(cache.measured)>=86400000)throw Error();
   res.setHeader('X-JobTree-Source',source);
   res.end(JSON.stringify(cache));
  }catch{res.writeHead(503);res.end('{}')}
 };
}
export const impact=createImpact();
