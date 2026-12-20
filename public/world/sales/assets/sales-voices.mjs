import {createJdvRound,JDV_ROUNDS} from "./sales-jdv.mjs?v=b4d98b781ad52c00";
import { SALES_MEETING } from './sales-meeting-script.mjs?v=2106a7873314eccb';
/* One foreground voice and two low-volume, genuinely overlapping background channels. */
const lines={
 spv:{name:'SPV · Mesa Sur',color:'#e1b981',text:[
  'Buen día, equipo. Miren los seis focos de ayer. Antes de salir, quiero saber qué nos frenó y qué podemos corregir hoy.',
  'Tomás, Puente abre temprano. Si hay un comercio sin visita, primero aseguramos cobertura. Si ya lo visitaste y no compró, anotá el motivo.',
  'Cierren con una acción y un responsable. Lo que quede pendiente vuelve a la vespertina, no a una lista de mensajes sueltos.'
 ]},
 ines:{name:'Inés · SPV Centro',color:'#bbdfb0',text:[
  'Buen día, Mesa Centro. Separamos resultados de medios. Que baje el volumen no quiere decir que todos hayan hecho mal la ruta.',
  'Martín, revisemos un caso de exhibición. Rocío, mirá qué comercios ya tuvieron visita. A esos no les mandamos otra visita sin entender qué pasó.',
  'Anoten lo que cada uno se lleva. Si ven un desvío en la ruta, me avisan con el nombre del comercio y lo que encontraron.'
 ]}
};
const announcement={
 llegada:'Buen día. La sala se está armando. Hay café y mate en la cocina. A las siete y media arrancamos la matinal.',
 llamado:'¡Arrancamos! Cada uno a su mesa. El monitor se enciende cuando estén todos sentados.'
};
lines.batan={name:'Batán · JDV',color:'#d8b8ff',text:[]};
const KITCHEN=[{"file":"cocina-lucia-0","id":"lucia","name":"Lucía","seconds":6.58,"text":"¿Viste el calendario de Batán? Reservó quince minutos para ver si una reunión pudo ser un mail."},{"file":"cocina-eva-0","id":"eva","name":"Eva","seconds":6.87,"text":"Sí. Le puso repetición semanal. Ahora es una reunión."},{"file":"cocina-lucia-1","id":"lucia","name":"Lucía","seconds":3.06,"text":"Y el café figura como recurso crítico."},{"file":"cocina-eva-1","id":"eva","name":"Eva","seconds":6.87,"text":"Shh. Si pregunta, decile que estamos haciendo una prueba de carga."}];
const JDV=[{"id":"batan","clip":"jdv-10","expected":"08:15","text":"Son las ocho y cuarto. Todas las mesas al frente. Tenemos quince minutos: resultados, novedades y plan de salida.","length":10.28},{"id":"batan","clip":"jdv-live-11-intro","expected":"08:20","text":"Ocho y veinte. Miremos las novedades que cambian la ruta de hoy. Una promo no sirve si prometemos lo que no podemos entregar.","length":8.1065},{"id":"batan","clip":"jdv-12","expected":"08:25","text":"Ocho y veinticinco. Cerramos los compromisos. A las ocho y media, mochila y hoja de ruta. A las ocho y treinta y cinco salimos.","length":11.82}];
const BATAN_EXTRA={
 confirm:{id:'batan',clip:'jdv-confirm',length:9.1,text:'Bien, Mesa Sur. Puente primero y Above con exhibición en frío. Ahora sí tenemos un plan, no una lista de deseos.'},
 prep:{id:'batan',clip:'batan-prep',length:9.7,text:'Ocho y media. Plan consolidado y compromisos registrados. Agarren la hoja de ruta. Y sí, las llaves también.'},
 route:{id:'batan',clip:'batan-ruta',length:10.4,text:'Son las ocho y treinta y cinco. Compromisos registrados. Ahora sí, a la ruta, en orden. Que no me salgan todos juntos.'}
};
const speakerNames={lucia:'Lucía · Ventas',eva:'Eva · Ventas',tomas:'Tomás · Ventas',martin:'Martín · Ventas',rocio:'Rocío · Ventas',bruno:'Bruno · Ventas'};
for(const [id,name] of Object.entries(speakerNames))lines[id]={name,color:id==='eva'||id==='ines'||id==='martin'?'#bce5cc':'#e2cbe9',text:[]};
const sellers={lucia:2,eva:2,tomas:1,martin:1,rocio:1,bruno:1};
const near=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function url(path){return new URL(path,import.meta.url).href;}
function element(id){
 const a=document.createElement('audio');a.id=id;a.preload='none';a.hidden=true;document.body.appendChild(a);return a;
}
export function createSalesVoices(panel){
 const english=location.pathname.includes('/en/');
 const dialogue=clip=>url((english?'/world/en/sales/assets/':'./')+'sales-dialogue/'+clip+'.ogg');
 const track=element('sales-voice-track');
 const enable=document.createElement('button');
 enable.type='button';enable.hidden=true;
 enable.textContent=english?'▶ Enable voices':'▶ Activar voces';
 enable.style.cssText='position:fixed;left:50%;top:calc(50% - 22px);transform:translateX(-50%);z-index:150;background:#121823;color:#c5ff71;border:1px solid currentColor;border-radius:24px;padding:12px 18px;font:700 14px system-ui;cursor:pointer;white-space:nowrap';
 document.body.appendChild(enable);
 const rooms=[0,1].map(i=>({media:element('sales-room-chatter-'+i),name:'',id:'',ticket:0}));
 const alive=new Set(),portraits={};
 for(const id of Object.keys(lines)){const image=new Image();image.src=url(id==='batan'?'../../predio/calle/batan-retrato-puerta.webp':'./sales-portrait-'+id+'.webp');portraits[id]=image.src;}
 let round=null, jdState=null;const heading=panel?.querySelector('strong'),copy=panel?.querySelector('p'),badge=panel?.querySelector('b'),photo=panel?.querySelector('img');
 let phase='',phaseAt=0,heard='',cueKey='',spoken='',unlockAudio=false,autoplayBlocked=false,allowed=false,live=null,serial=0;
 let meetingAt=-1,roomWindow='',presenterKey='',presenterAt=0,kitchenAt=-1,jdvAt=-1,jdvStep=-1,deskSlot=-1,autoStamp='',pausedAt=-1,confirmAt=-1,routeAt=-1;
 function foregroundStop(){if(!track.paused)track.pause();if(spoken){spoken='';serial++;}}
 function stopOne(slot){if(!slot.media.paused)slot.media.pause();if(slot.name){slot.name='';slot.id='';slot.ticket++;}}
 function quietRoom(){rooms.forEach(stopOne);roomWindow='';}
 function unlock(ev){
  if(!ev.isTrusted||unlockAudio)return;
  enable.hidden=true;unlockAudio=true;autoplayBlocked=false;if(live&&allowed)say(live,true);
 }
 for(const key of ['pointerdown','keydown','touchend','click'])window.addEventListener(key,unlock,{capture:true,passive:true});
 function draw(entry){
  if(!panel)return;
  panel.dataset.jdv=jdState?.phase??'';
  if(!entry){panel.hidden=true;cueKey='';return;}
  if(cueKey!==entry.key){
   cueKey=entry.key;heading.textContent=entry.name??lines[entry.id].name;copy.textContent=entry.text;badge.textContent=entry.badge;
   panel.style.setProperty('--jt-voice-accent',(lines[entry.id]?.color??'#d3e5b1'));panel.dataset.speaker=entry.id;
   panel.classList.toggle('voice-no-portrait',!portraits[entry.id]);
   if(portraits[entry.id])photo.src=portraits[entry.id];else photo.removeAttribute('src');
  }
  panel.hidden=false;
 }
 function say(entry,sound){
  live=entry;allowed=sound;enable.hidden=!autoplayBlocked||!sound;
  if(!entry||entry.silent||!sound||document.hidden){foregroundStop();return;}
  if(autoplayBlocked)return;
  if(spoken===entry.key){
   if(Math.abs(track.volume-entry.vol)>.005)track.volume=entry.vol;
   return;
  }
  foregroundStop();spoken=entry.key;const n=++serial;
  const src=dialogue(entry.clip);
  if(track.src!==src)track.src=src;
  const at=entry.offset??0;try{track.currentTime=at<.1?0:at;}catch{}
  track.volume=entry.vol;
  track.play().catch(error=>{if(n!==serial)return;if(error.name==='NotAllowedError'){spoken='';unlockAudio=false;autoplayBlocked=true;enable.hidden=false;}});
 }
 function ambient(mood,age,windowKey,listener,people){
  if(!unlockAudio||document.hidden){quietRoom();return;}
  // Select two audible people once per quiet window, rather than swapping voices mid-sentence.
  if(roomWindow!==windowKey){
   quietRoom();roomWindow=windowKey;
   const cast=Object.keys(sellers).map(id=>({id,p:people.get(id)})).filter(i=>i.p?.visible&&!i.p.exited&&i.p.exitStage==='office')
    .map(i=>({...i,d:near(listener,i.p.pos)})).filter(i=>i.d<6.1)
    .sort((a,b)=>(a.d+(Math.sin(a.p.pos.x+Math.floor(mood)*a.p.pos.z)*.95))-(b.d+(Math.sin(b.p.pos.x+Math.floor(mood)*b.p.pos.z)*.95)));
   for(let i=0;i<Math.min(2,cast.length);i++){
    const slot=rooms[i],advisor=cast[i];slot.id=advisor.id;slot.name=advisor.id+'-'+(Math.floor(mood+i)%sellers[advisor.id]);
    slot.started=false;
   }
  }
  rooms.forEach((slot,i)=>{
   if(!slot.id)return;
   const media=slot.media,p=people.get(slot.id),d=p?near(listener,p.pos):999;
   media.volume=Math.max(0,Math.min(.22,.28-d*.038))*(i===0?1:.81);
   if(d>7.6){stopOne(slot);return;}
   if(!slot.started&&age>=(i===0?.15:1.42)&&age<(i===0?3:3.4)){
    slot.started=true;const n=++slot.ticket;
    const src=dialogue(slot.name);if(media.src!==src)media.src=src;
    try{media.currentTime=0;}catch{}
    media.play().catch(()=>{if(n===slot.ticket)stopOne(slot);});
   }
   if(!media.paused&&!media.ended)alive.add(slot.id);
  });
 }
 function tick(clock,state,listener,people){
  let advance=null;
  alive.clear();
  if(phase!==state.phase){phase=state.phase;phaseAt=clock;meetingAt=-1;kitchenAt=-1;jdvAt=-1;jdvStep=-1;deskSlot=-1;autoStamp='';confirmAt=-1;routeAt=-1;heard='';foregroundStop();quietRoom();}
  const jdvOpen=phase==='jornada'&&!!JDV_ROUNDS[state.step];
  if(state.analista||state.terminal&&!jdvOpen||document.hidden){if(pausedAt<0)pausedAt=clock;round?.pause(clock);quietRoom();draw(null);say(null,false);return null;}
  if(pausedAt>=0){const d=Math.max(0,clock-pausedAt);if(meetingAt>=0)meetingAt+=d;if(jdvAt>=0)jdvAt+=d;if(kitchenAt>=0)kitchenAt+=d;pausedAt=-1;}
  if(phase!=='jornada'||!JDV_ROUNDS[state.step]){round=null;jdState=null;}
  const age=clock-phaseAt;let entry=null,gap=null;
  if((phase==='llegada'&&age<11.25)||(phase==='llamado'&&age<8.6)){
   alive.add('ines');
   entry={id:'ines',key:phase,clip:phase+'-ines',badge:'Aviso a la sala',text:announcement[phase],vol:.84};
  }else if(phase==='llegada'){
   const here=listener.x<-7.20&&listener.z>33.69&&listener.z<39.35;
   const ready=KITCHEN.slice(0,2).every(row=>{const p=people.get(row.id);return p?.visible&&!p.path.length&&p.pos.x<-10.40;});
   if(here&&ready){
    if(kitchenAt<0)kitchenAt=clock;
    let at=clock-kitchenAt;
    for(let i=0;i<KITCHEN.length;i++){
     const row=KITCHEN[i],full=row.seconds+.24;
     if(at<full){
      if(at<row.seconds){alive.add(row.id);entry={id:row.id,name:row.name,key:row.file,clip:row.file,text:row.text,badge:'Cocina · charla al paso',vol:.72,offset:Math.max(0,at)};}break;
     }
     at-=full;
    }
   }else if(!here){const t=age-11.25,n=Math.floor(t/11);gap={age:t%11,key:'l-'+n,mood:n};}
  }else if(phase==='jornada'&&JDV_ROUNDS[state.step]){
   if(!round||round.step!==state.step||round.epoch!==state.jdvEpoch)round=createJdvRound({step:state.step, data:JDV_ROUNDS[state.step], intro:JDV[state.step-10], epoch:state.jdvEpoch, now:clock});
   jdState=round.tick(clock,state.observer?'seller':'supervisor');
   const row=jdState.audio, second=Math.ceil(jdState.remain??0);
   if(row){alive.add(row.id);entry={...row,key:row.clip,badge:'JDV · '+(row.expected??(row.id==='ines'?'Mesa Centro':row.id==='spv'?'Mesa Sur':'Reunión comercial')),vol:.94};}
   else if(jdState.prompt){
    entry={...jdState.prompt,key:'jdv-wait-'+second,badge:'Elegí una fila · '+second+' s',vol:0,silent:true};
   }
   if(jdState.advance)advance=state.step;
  }else if(phase==='preparacion'){
   const row=BATAN_EXTRA.prep,span=age-3.6;if(span>=0&&span<row.length){alive.add('batan');entry={...row,key:row.clip,badge:'JDV · Preparación',vol:.91,offset:span};}
  }else if(phase==='jornada'&&state.step===13){
   if(routeAt<0)routeAt=clock;const row=BATAN_EXTRA.route,span=clock-routeAt-2;
   if(span>=0&&span<row.length){alive.add('batan');entry={...row,key:row.clip,badge:'JDV · Salida a ruta',vol:.92,offset:span};}
  }else if(state.observer&&phase==='jornada'&&state.step>=3&&state.step<=9){
   if(deskSlot!==state.step){deskSlot=state.step;meetingAt=clock;autoStamp='';heard='';}
   const data=SALES_MEETING[state.step];
   if(data){
    const elapsed=clock-meetingAt;
    function segment(items){
      let at=elapsed-.55;
      for(const row of items){if(at<0)return null;if(at<row.seconds-.055)return {row,at};
       at-=row.seconds+.28;
      }return null;
    }
    const now={sur:segment(data.sur),centro:segment(data.centro)};
    const desks=[['sur','spv'],['centro','ines']].filter(([_,id])=>people.get(id)?.visible)
     .map(([desk,id])=>({desk,d:near(listener,people.get(id).pos)})).sort((a,b)=>a.d-b.d);
    for(const n of Object.values(now)){if(n?.row)alive.add(n.row.id);}
    const old=desks.find(x=>x.desk===heard),first=desks[0];
    const activeDesk=old&&old.d<5.5&&(!first||old.d<first.d+.66)?old:first?.d<5.5?first:null;
    heard=activeDesk?.desk??'';
    const turn=now[heard],duration=items=>items.reduce((n,row)=>n+row.seconds+.28,.55);
    const longest=Math.max(duration(data.sur),duration(data.centro));
    if(turn&&activeDesk){
      // Both tables keep their own time. Only the nearest table feeds the dialogue channel.
      const row=turn.row,dist=activeDesk.d;
      entry={...row,key:row.clip,badge:heard==='sur'?'Mesa Sur · Matinal':'Mesa Centro · Matinal',offset:turn.at,vol:.94*Math.min(1,(5.5-dist)/3.5)};
    }
    if(elapsed>=longest+5.4&&autoStamp!=='mesa-'+state.step){autoStamp='mesa-'+state.step;advance=state.step;}
   }
  }else if(phase==='jornada'&&state.step>=3&&state.step<=9){
   if(deskSlot!==-1||meetingAt<0){deskSlot=-1;meetingAt=clock;}
   if(presenterKey!==state.step+'-'+state.cue){presenterAt=clock;presenterKey=state.step+'-'+state.cue;}
  }else{meetingAt=-1;deskSlot=-1;presenterKey='';heard='';}
  // Hard gate: the background stops before foreground can start (no crossfade over the supervisor).
  if(!gap||entry||!state.sound)quietRoom();
  draw(state.terminal?null:entry);say(state.terminal&&entry?{...entry,vol:entry.vol*.36}:entry,state.sound);
  if(gap&&!entry&&state.sound)ambient(gap.mood,gap.age,gap.key,listener,people);
  return advance;
 }
 function dispose(){
  enable.remove();
  for(const key of ['pointerdown','keydown','touchend','click'])window.removeEventListener(key,unlock,true);
  quietRoom();foregroundStop();for(const a of [track,...rooms.map(s=>s.media)]){a.removeAttribute('src');a.load();a.remove();}draw(null);
 }
 return {tick,dispose,has:id=>alive.has(id),jdvInfo:()=>jdState,jdvPick:(row,t)=>!document.hidden&&!!round?.pick(row,t)};
}
