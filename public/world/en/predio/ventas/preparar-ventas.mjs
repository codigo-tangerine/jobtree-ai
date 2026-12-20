const files = ["/world/en/sales/assets/index-C_3YZzyW.js", "/world/en/sales/sales-en.js", "/world/en/sales/sales-en-world.js", "/world/en/sales/sales-en-terminal.js", "/world/en/sales/sales-en-dialogues.js", "/world/sales/assets/index-DFdr8MeU.css?jtpack=bb5d2a4e36771c3f"];
let pending;
export function prepareSales(){
 const net=navigator.connection;
 if(document.visibilityState==='hidden'||net?.saveData||/^(slow-2g|2g)$/.test(net?.effectiveType??''))return Promise.resolve(false);
 return pending??=Promise.all(files.map(async url=>{
  const res=await fetch(url,{cache:'force-cache',priority:'low',signal:AbortSignal.timeout(10000)});
  if(!res.ok)return false;
  await res.arrayBuffer();
  return true;
 })).then(results=>results.every(Boolean)).catch(()=>false);
}
