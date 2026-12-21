(()=>{
 const bar=document.createElement('div');
 bar.id='jt-world-tools';
 const link=document.createElement('a');
 link.id='jt-world-home';
 link.href='/#start';
 link.setAttribute('aria-label',location.pathname.includes('/en/')?'JobTree AI · Back to home':'JobTree AI · Volver al inicio');
 link.innerHTML='<img src="/marca.svg" alt="" width="26" height="26"><span>JobTree <b>AI</b></span>';
 if(location.pathname.includes('/sales/')) document.body.classList.add('jt-sales-home');
 for(const event of ['pointerdown','touchstart','mousedown','click','keydown']) link.addEventListener(event,e=>e.stopPropagation());
 bar.append(link);
 const sound=document.getElementById('audio');
 if(sound)bar.append(sound);
 for(const id of ['lens','cameraMode','skipCamera']){
   const control=document.getElementById(id);
   if(control)control.disabled=true;
 }
 function mount(){
   const modals=document.querySelectorAll('dialog[open]');
   const host=modals[modals.length-1]||document.body;
   if(bar.parentElement===host)return;
   if(bar.hidePopover&&bar.matches(':popover-open')) bar.hidePopover();
   host.append(bar);
   if(host!==document.body&&bar.showPopover){
     bar.popover='manual';
     bar.showPopover();
   }else bar.removeAttribute('popover');
 }
 mount();
 new MutationObserver(records=>{
   if(!bar.isConnected||records.some(r=>r.target.tagName==='DIALOG'||r.type==='childList'&&[...r.addedNodes,...r.removedNodes].some(n=>n.tagName==='DIALOG')))mount();
 }).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});
})();
;(()=>{
 const compact=matchMedia('(max-width:700px),(pointer:coarse) and (max-height:520px)');
 const en=location.pathname.includes('/en/');
 const labels={KeyA:'↶',KeyD:'↷',KeyW:'↑',KeyS:'↓',KeyE:en?'Use':'Usar',Space:en?'Light':'Luz'};
 for(const button of document.querySelectorAll('#controls button[data-key]')){
  const original=button.textContent, key=button.dataset.key;
  if(!labels[key])continue;
  if(!button.hasAttribute('aria-label'))button.setAttribute('aria-label',original);
  const adapt=()=>button.textContent=compact.matches?labels[key]:original;
  compact.addEventListener('change',adapt);adapt();
 }
})();

if(document.body.classList.contains('jt-sales-home')){
 const trigger=document.createElement('button');
 const en=location.pathname.includes('/en/');
 trigger.id='sales-actions';
 trigger.textContent=en?'Actions  +':'Acciones  +';
 const setOpen=open=>{
  document.body.classList.toggle('sales-expanded',open);
  trigger.setAttribute('aria-expanded',String(open));
  trigger.textContent=(en?'Actions':'Acciones')+(open?'  -':'  +');
 };
 setOpen(false);
 trigger.onclick=()=>setOpen(!document.body.classList.contains('sales-expanded'));
 document.addEventListener('click',e=>{if(!trigger.contains(e.target))setOpen(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')setOpen(false)});
 document.body.append(trigger);
 // The BI monitor is scaled and translated independently of the shift clock.
 const clock=document.getElementById('sales-day-clock');
 const root=document.getElementById('root');
 if(clock&&root){
  function attachMonitor(){
   const monitor=root.querySelector('div[role="region"].fixed');
   if(!monitor)return false;
   function positionAlerts(){
    if(monitor.hidden)return;
    const rect=monitor.getBoundingClientRect();
    const scale=rect.height/monitor.offsetHeight;
    if(!(scale>0))return;
    const bottom=clock.getBoundingClientRect().bottom;
    const offset=Math.max(12,Math.ceil((bottom+10-rect.top)/scale));
    root.style.setProperty('--sales-alert-top',offset+'px');
   }
   new MutationObserver(positionAlerts).observe(monitor,{attributes:true,attributeFilter:['style','hidden']});
   const sizes=new ResizeObserver(positionAlerts);
   sizes.observe(clock);sizes.observe(monitor);
   window.addEventListener('resize',positionAlerts);
   positionAlerts();
   return true;
  }
  if(!attachMonitor()){
   const mounted=new MutationObserver(()=>{if(attachMonitor())mounted.disconnect()});
   mounted.observe(root,{childList:true,subtree:true});
  }
 }
}

;(()=>{
 const path=location.pathname, en=path.includes('/en/');
 const track=path.includes('/sales/')?'Ventas':path.includes('/deposito/')?'Logistica':path.includes('/calle/')?'Entrevista':null;
 if(!track)return;
 const bar=document.getElementById('jt-world-tools');
 const box=document.createElement('details');
 box.id='jt-music';
 const label=en?'Music volume':'Volumen de música';
 box.innerHTML=`<summary aria-label="${label}" title="${label}">♫</summary><label>${label}<output></output><input type="range" min="0" max="100" step="1" aria-label="${label}"><small></small></label>`;
 bar.append(box);
 const slider=box.querySelector('input'),value=box.querySelector('output'),note=box.querySelector('small');
 let level=15;
 try{
  const stored=localStorage.getItem('jt-world-music-volume');
  if(stored!==null&&Number.isInteger(+stored)&&+stored>=0&&+stored<=100)level=+stored;
 }catch{}
 slider.value=level;
 const player=new Audio();
 player.loop=true;player.crossOrigin='anonymous';player.preload='none';
 player.src='https://res.cloudinary.com/hzohsf3f/video/upload/v1797743685/'+track+'.mp4';
 let zone=track==='Entrevista'?'outside':'room',muted=false,blocked=false,attempt=false,ctx,gain,failed=false;
 let speaking=false;
 if(track==='Ventas'){
  function updateSpeech(event){
   const audio=event.target;
   if(audio.id!=='sales-voice-track')return;
   const active=!audio.paused&&!audio.ended&&audio.readyState>=2;
   if(active!==speaking){speaking=active;sync()}
  }
  for(const event of ['playing','pause','ended','emptied','error'])document.addEventListener(event,updateSpeech,true);
 }
 function target(){
  if(muted||document.hidden||zone==='outside'||zone==='seated')return 0;
  return level/(zone==='office'?300:100)*(speaking?.25:1);
 }
 function display(){
  value.textContent=level+'%';
  note.textContent=failed?(en?'Track unavailable':'Pista no disponible'):blocked&&target()?(en?'Tap to play':'Tocá para escuchar'):muted?(en?'Sound off':'Sonido apagado'):zone==='seated'?(en?'Interview · 0%':'Entrevista · 0%'):zone==='office'?(en?'Office':'Oficina')+' · '+Math.round(target()*100)+'%':'';
  box.classList.toggle('needsTap',blocked&&!!target());
 }
 function setup(){
  if(!ctx && window.AudioContext){
   try{
    ctx=new AudioContext();gain=ctx.createGain();gain.gain.value=target();
    ctx.createMediaElementSource(player).connect(gain).connect(ctx.destination);
    ctx.onstatechange=()=>{blocked=ctx.state!=='running';display()};
   }catch{gain=null;ctx=null;player.volume=target()}
  }
  if(ctx&&ctx.state!=='running')ctx.resume().catch(()=>{blocked=true;display()});
  }
 function play(){
  if(!target()||attempt||failed)return;
  setup();
  if(!player.paused)return;
  attempt=true;
  player.play().then(()=>{blocked=!!ctx&&ctx.state!=='running'}).catch(e=>{
   if(e.name==='NotAllowedError')blocked=true;
   else if(e.name!=='AbortError')failed=true;
  }).finally(()=>{attempt=false;display()});
 }
 function sync(){
  const v=target();
  if(gain){
   const g=gain.gain,now=ctx.currentTime;
   g.cancelScheduledValues(now);g.setValueAtTime(g.value,now);
   if(v)g.linearRampToValueAtTime(v,now+.35);else g.setValueAtTime(0,now);
  }else if(!window.AudioContext||ctx)player.volume=v;
  if(!v)player.pause();else play();
  display();
 }
 if(track==='Entrevista')window.jtInterviewMusic=next=>{
  if(next===zone)return;
  zone=next;sync();
 };
 slider.oninput=()=>{
  level=Number(slider.value);
  try{localStorage.setItem('jt-world-music-volume',String(level))}catch{}
  sync();
 };
 const sound=bar.querySelector('#audio');
 function checkSound(){
  const sales=track==='Ventas'&&document.querySelector('#root header.top-0>div.flex button:nth-last-child(2)');
  const off=sound?sound.getAttribute('aria-pressed')==='false':!!sales&&/sound off|sonido no/i.test(sales.textContent);
  if(off!==muted){muted=off;sync()}
 }
 if(sound)new MutationObserver(checkSound).observe(sound,{attributes:true,attributeFilter:['aria-pressed']});
 if(track==='Ventas')new MutationObserver(checkSound).observe(document.getElementById('root'),{subtree:true,childList:true,characterData:true});
 for(const type of ['click','keydown','touchend','pointerup']){
  document.addEventListener(type,()=>{
   if(track==='Entrevista'&&!ctx)setup();
   if(ctx?.state==='suspended')ctx.resume().catch(()=>{});
   if(player.paused&&target())play();
  },true);
 }
 document.addEventListener('pointerdown',e=>{if(!box.contains(e.target))box.open=false},true);
 for(const event of ['pointerdown','pointerup','touchstart','mousedown','click','keydown','wheel'])box.addEventListener(event,e=>{e.stopPropagation();if(e.key==='Escape')box.open=false});
 document.addEventListener('visibilitychange',sync);
 window.addEventListener('pagehide',()=>player.pause());
 window.addEventListener('pageshow',sync);
 checkSound();sync();
})();
