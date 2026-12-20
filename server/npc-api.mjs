import {worldConversation} from './world-asi-policy.mjs';
import {createAsiProvider} from './asi-provider.mjs';

const loopback = new Set(['127.0.0.1','::1','::ffff:127.0.0.1']);
const exact = (o, keys) => o && typeof o === 'object' && !Array.isArray(o) &&
  Object.keys(o).length === keys.length && keys.every(k => Object.hasOwn(o,k));
function allowed(req) {
 if(process.env.VERCEL==='1'){
  const {host,origin}=req.headers;
  return ['jobtree-ai.vercel.app',process.env.VERCEL_URL].filter(Boolean).includes(host)
   && req.headers['sec-fetch-site']==='same-origin'
   && (origin==='https://'+host || (req.method==='GET' && !origin));
 }

  const {host,origin} = req.headers;
  if (!loopback.has(req.socket?.remoteAddress) ||
      typeof host !== 'string' || !/^(?:localhost|127\.0\.0\.1|\[::1\])(?::[0-9]{1,5})?$/i.test(host) ||
      req.headers['sec-fetch-site'] === 'cross-site') return false;
  return origin === undefined ? req.method === 'GET' :
    origin === 'http://' + host || origin === 'https://' + host;
}
const plainText = v => v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function npcPrivateText(text){
 const s=plainText(text);
 return !/[0-9@%$]|https?:|www\./i.test(s) && !/\b(?:dni|cuil|cuit|pasaporte|domicilio|mail|correo|email|telefono|celular|contrasena|password|token|clave|secret\w*|api\s*key|cv|adjunto|archivo|mi\s+nombre|me\s+llamo|vivo\s+en|my\s+name|i\s+live\s+at|home\s+address|passport|social\s+security|credentials|factur\w*|stock|inventari\w*|pago\w*|saldo\w*|precio\w*|pedido\w*|lote\w*|despach\w*|erp|dax|sql)\b/.test(s) && !/\b(?:soy|conozco\s+a|hable\s+con)\s+[A-ZÁÉÍÓÚÑ]/.test(text);
}
// The strict input screening is not a reply vocabulary blacklist.
function safeReply(text){
 return !/@|https?:|www\.|\b(?:\d[ .()-]?){7,}\b|\b(?:sk-[a-z0-9]|api\s*key|password|contrasena|pasaporte|cuil|cuit|dni)\b/i.test(plainText(text));
}
function send(res,status,data) {
  res.statusCode = status;
  res.setHeader('Content-Type','application/json; charset=utf-8');
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.end(JSON.stringify(data));
}
export function createNpcApi(options={}) {
  const asi=options.asi??createAsiProvider(options);
  const {active,modelConfigured}=asi;
  let slots=0, minute=0, shortCount=0, day=0, longCount=0;
  return async function npcApi(req,res,next) {
    const path = (req.url || '').split('?')[0];
    if (path !== '/api/npc/chat' && path !== '/api/npc/status') return next?.();
    if (!allowed(req)) return send(res,403,{error:'private_only'});
    if (path === '/api/npc/status') return req.method === 'GET'
      ? send(res,200,{enabled:active,modelConfigured,provider:"asi-one"}) : send(res,405,{error:'method'});
    if (req.method !== 'POST') return send(res,405,{error:'method'});
    if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || ''))
      return send(res,415,{error:'json_required'});
    const now=Date.now();
    if (now-minute >= 60_000) {minute=now;shortCount=0;}
    if (now-day >= 86_400_000) {day=now;longCount=0;}
    if (slots >= 2 || shortCount >= 10 || longCount >= 120)
      return send(res,429,{error:'busy'});
    slots++;shortCount++;longCount++;
    try {
      let size=0, chunks=[];
      const limit=8192;
      const read = new Promise((resolve,reject)=>{
        if (Number(req.headers['content-length']) > limit) return reject(413);
        req.on('data',chunk=>{
          size+=Buffer.byteLength(chunk);
          if (size > limit) { chunks=[]; reject(413); return; }
          chunks.push(Buffer.from(chunk));
        });
        req.once('end',()=>resolve(Buffer.concat(chunks).toString('utf8')));
        req.once('error',()=>reject(400));
        req.once('aborted',()=>reject(400));
      });
      let timer, body;
      try {
        const raw=await Promise.race([read,new Promise((_,reject)=>{timer=setTimeout(()=>reject(408),4000);})]);
        body=JSON.parse(raw);
      } catch(e) {
        return send(res,typeof e==='number'?e:400,{error:'invalid_body'});
      } finally {clearTimeout(timer);}
      const base=['npcId','channel','message','history'];
      const lang=exact(body,base)?'es':exact(body,[...base,'lang'])&&['en','es'].includes(body.lang)?body.lang:null;
      if (!lang ||
          typeof body.message !== 'string' || !body.message.trim() || body.message.length > 600 ||
          !Array.isArray(body.history) || body.history.length > 6 ||
          !body.history.every(turn=>exact(turn,['role','content']) &&
            ['user','assistant'].includes(turn.role) && typeof turn.content==='string' &&
            !!turn.content.trim() && turn.content.length <= 400))
        return send(res,400,{error:'invalid_input'});
      const context=worldConversation(body.npcId,body.channel,lang);
      if(!context)return send(res,403,{error:'character_channel'});
      if (!active) return send(res,503,{error:'asi_unavailable'});
      if (!npcPrivateText(body.message) || body.history.some(turn=>!npcPrivateText(turn.content))) return send(res,422,{error:'private_input'});
      try {
        const reply=await asi.chat([{role:'system',content:context.prompt},...body.history,{role:'user',content:body.message}]);
        if(reply.length<=650&&safeReply(reply))return send(res,200,{reply,mode:'asi-one'});
      }catch{ /* Never expose upstream details. */ }
      return send(res,502,{error:'asi_unavailable'});
    } finally {slots--;}
  };
}
