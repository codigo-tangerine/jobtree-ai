const files = ["/world/sales/assets/index-C_3YZzyW.js?jtpack=92e0166e68866e6e", "/world/sales/assets/index-DFdr8MeU.css?jtpack=bb5d2a4e36771c3f"];
let pending;
export function prepareSales(){
 const net=navigator.connection;
 if(document.visibilityState==='hidden'||net?.saveData||/^(slow-2g|2g)$/.test(net?.effectiveType??''))return Promise.resolve(false);
 return pending??=Promise.all(files.map(async url=>{
  const res=await fetch(url,{cache:'force-cache',priority:'low',signal:AbortSignal.timeout(10000)});
  if(!res.ok||!res.headers.get('Cache-Control')?.includes('immutable'))return false;
  await res.arrayBuffer();
  return true;
 })).then(results=>results.every(Boolean)).catch(()=>false);
}
