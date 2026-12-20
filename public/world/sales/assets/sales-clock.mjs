/* The same simulated clock feeds the HUD, office monitors and BI terminal. */
const STAGES=[
 {id:'arrival',start:430,short:'Llegada',label:'Llegada'},
 {id:'matinal',start:450,short:'Matinal',label:'Matinal por mesas'},
 {id:'jdv',start:495,short:'JDV',label:'Reunión con Batán'},
 {id:'prep',start:510,short:'Preparar',label:'Preparación de salida'},
 {id:'route',start:515,short:'Ruta',label:'Salida a ruta'},
 {id:'analyst',start:527,short:'Analista',label:'Turno Analista'}
];
const SLIDES=[1060,1065,1070,450,455,460,465,472,480,487,495,500,505,515,526];
export const salesHHMM=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
const whole=(sec,rate,limit)=>Math.min(limit,Math.floor(Math.max(0,sec)/rate));
export function salesTime(phase,role,step,seconds,departed){
 const prior=phase==='jornada'&&role!=='analista'&&step<3;
 let index=0,minutes=430,day='Hoy · turno comercial';
 if(role==='analista'){index=5;minutes=527+whole(seconds,11,20);}
 else if(phase==='llegada'){minutes=430+whole(seconds,3.32,17);}
 else if(phase==='llamado'){minutes=448+whole(seconds,5.0,1);}
 else if(phase==='preparacion'){index=3;minutes=510+whole(seconds,2.6,4);}
 else if(prior){index=-1;minutes=SLIDES[step]+whole(seconds,9,4);day='D−1 · tarde previa';}
 else if(step===13){index=4;minutes=515+Math.min(10,Math.max(departed,whole(seconds,5,10)));}
 else if(step>=14){index=4;minutes=526;}
 else{
  index=step>=10?2:1; const from=SLIDES[step]??450,to=step===12?510:SLIDES[step+1]??from+5;
  minutes=from+whole(seconds,step>=10?7:8,Math.max(0,to-from-1));
 }
 const next=index<5?STAGES[index+1]:null;
 const clock=salesHHMM(minutes);
 return {minutes,clock,index,day,next,stage:STAGES[index]?.id??'previous'};
}
export function paintSalesTimeline(root,t){
 if(!root)return;
 const time=root.querySelector('time'),day=root.querySelector('[data-sales-day]'),next=root.querySelector('[data-sales-next]');
 if(time.textContent!==t.clock){time.textContent=t.clock;time.dateTime=t.clock;}
 if(day.textContent!==t.day)day.textContent=t.day;
 const label=t.next?(t.index<0?'Mañana · ':'Sigue · ')+salesHHMM(t.next.start)+' '+t.next.label:'En curso · Turno Analista';
 if(next.textContent!==label)next.textContent=label;
 if(root.dataset.stage!==t.stage){
  root.dataset.stage=t.stage;jtMapStep(({arrival:'salesArrival',matinal:'salesMorning',jdv:'salesJdv',prep:'salesRoute',route:'salesRoute',analyst:'salesDesk'})[t.stage]);
  const prior=root.querySelector('[data-sales-jump=d1]');
  if(t.index<0)prior?.setAttribute('aria-current','step');else prior?.removeAttribute('aria-current');
  root.querySelectorAll('[data-sales-stage]').forEach((dot,i)=>{
   dot.dataset.status=i===t.index?'current':i<t.index?'done':'later';
   const button=dot.querySelector('button');
   if(i===t.index)button?.setAttribute('aria-current','step');else button?.removeAttribute('aria-current');
  });
 }
}

function jtMapStep(key){
 if(!key||!['127.0.0.1','localhost'].includes(location.hostname))return;
 try{const ch=new BroadcastChannel('jt-v5-map');ch.postMessage(key);ch.close()}catch{}
}
