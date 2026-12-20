const el = id => document.getElementById(id);
const root=el('batanChat'), log=el('batanChatLog'), input=el('batanChatInput'),
      send=el('batanChatSend'), mode=el('batanChatMode'), notice=el('batanChatNotice');
let active=false, available=false, turn=null, history=[], statusSeq=0;
const clean = text => text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
function safe(text) {
  return text.length<=400 && !/[@0-9]|https?:|www\.|\b(?:dni|cuil|cuit|domicilio|password|contrasena|clave|token|api\s*key|correo|mail|telefono|celular|legajo|mi nombre|me llamo|vivo en)\b/i.test(clean(text));
}
function post(role, text) {
  const line=document.createElement('p'); line.dataset.role=role; line.textContent=(role==='you'?'Vos: ':role==='batan'?'Batán: ':'')+text;
  log.append(line); while (log.children.length>18) log.firstElementChild.remove();
  log.scrollTop=log.scrollHeight;
}
function showMode(value) {mode.textContent=value;}
function close() {
  statusSeq++; active=false; turn?.abort(); turn=null;
  root.hidden=true; send.disabled=true; input.value='';
}
async function open() {
  active=true; available=false; root.hidden=false; send.disabled=true;
  notice.hidden=false; showMode('Comprobando ASI:One…'); input.focus();
  const seq=++statusSeq;
  try {
    const r=await fetch('/api/npc/status',{cache:'no-store',signal:AbortSignal.timeout(2200)});
    const status=r.ok?await r.json():null;
    if(!active||seq!==statusSeq) return;
    available=status?.enabled===true;
  } catch { if(!active||seq!==statusSeq) return; }
  send.disabled=!available;
  showMode(available?'ASI:One listo':'Chat de Batán no disponible · ASI:One');
}
send.onclick=async()=>{
  const text=input.value.trim(); if(!active||!available||!text||turn)return;
  if(!safe(text)){showMode('No enviado. Quitá datos personales o claves.');input.focus();return;}
  const request=new AbortController();turn=request;send.disabled=true;showMode('Batán está escribiendo…');
  const timer=setTimeout(()=>request.abort(),8500);
  let result;
  try{
    const r=await fetch('/api/npc/chat',{method:'POST',cache:'no-store',signal:request.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({npcId:'batan',channel:'deposito',message:text,history})});
    result=await r.json();
  }catch{}finally{clearTimeout(timer);}
  if(turn!==request||!active)return;
  turn=null;send.disabled=false;
  const reply=result?.mode==='asi-one'&&typeof result.reply==='string'&&result.reply.trim()&&safe(result.reply)?result.reply.trim():null;
  if(reply){
    if(input.value.trim()===text) input.value='';
    history=[...history,{role:'user',content:text},{role:'assistant',content:reply}].slice(-4);
    post('you',text);post('batan',reply);showMode('Última: ASI:One');
  } else {
    showMode(result?.error==='private_input'?'No enviado. Reformulá sin datos sensibles o registros.':'ASI:One no respondió. Podés reintentar.');
  }
  input.focus();
};
window.JT_BATAN_CHAT={open,close};
