const URL_ATLAS = new URL('./luxor-floor-metal.bd90dce8.webp',import.meta.url).href;
const CACHE = 'jt-depot-floor-metal-raw-v2-bd90dce8';
const RAW = URL_ATLAS + '?decoded=rgba';
const packedBytes = 137610, rawBytes = 576*384*4;
let pending=null;
export function prepareDepotTextures(){
 const net=navigator.connection;
 if(!globalThis.caches || !globalThis.createImageBitmap || net?.saveData || /^(slow-2g|2g)$/.test(net?.effectiveType??''))return Promise.resolve(false);
 if(pending)return pending;
 pending=(async()=>{try{
  const store=await caches.open(CACHE);
  if(await store.match(RAW))return true;
  const response=await fetch(URL_ATLAS,{cache:'force-cache',signal:AbortSignal.timeout(5000)});
  if(!response.ok||response.type==='opaque')return false;
  const data=await response.blob();
  if(data.size!==packedBytes||!data.type.startsWith('image/webp'))return false;
  const bitmap=await createImageBitmap(data,{colorSpaceConversion:'none'});
  try{
   if(bitmap.width!==576||bitmap.height!==384)return false;
   const canvas=document.createElement('canvas');canvas.width=576;canvas.height=384;
   const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(bitmap,0,0);
   await store.put(RAW,new Response(ctx.getImageData(0,0,576,384).data,{headers:{'Content-Type':'application/octet-stream'}}));
   return true;
  }finally{bitmap.close();}
 }catch{return false;}})();
 return pending;
}
export async function warmDepotTexture(){
 if(!globalThis.caches || new URLSearchParams(location.search).get('texturas')!=='luxor')return null;
 let timer;
 try{
  const job=(async()=>{const r=await (await caches.open(CACHE)).match(RAW);const arr=r&&await r.arrayBuffer();return arr?.byteLength===rawBytes?new Uint8ClampedArray(arr):null;})().catch(()=>null);
  return await Promise.race([job,new Promise(ok=>{timer=setTimeout(ok,65,null);})]);
 }finally{clearTimeout(timer);}
}

let act2Pending;
export function loadDepotAct2Texture(){
 if(act2Pending)return act2Pending;
 const net=navigator.connection;
 if(net?.saveData||/^(slow-2g|2g)$/.test(net?.effectiveType??''))return Promise.resolve(null);
 performance.mark('jt-depot-act2-textures-requested');
 act2Pending=(async()=>{try{
  const existing=globalThis.caches&&await (await caches.open(CACHE)).match(RAW);
  const decoded=existing&&await existing.arrayBuffer();
  if(decoded?.byteLength===rawBytes)return new Uint8ClampedArray(decoded);
  const response=await fetch(URL_ATLAS,{cache:'force-cache',signal:AbortSignal.timeout(5000)});
  if(!response.ok)return null;
  const data=await response.blob();
  if(data.size!==packedBytes||!data.type.startsWith('image/webp'))return null;
  const bmp=await createImageBitmap(data,{colorSpaceConversion:'none'});
  try{
   if(bmp.width!==576||bmp.height!==384)return null;
   const canvas=document.createElement('canvas');canvas.width=576;canvas.height=384;
   const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(bmp,0,0);
   return ctx.getImageData(0,0,576,384).data;
  }finally{bmp.close();}
 }catch{return null;}})();
 return act2Pending;
}
