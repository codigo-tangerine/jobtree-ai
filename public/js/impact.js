(()=>{
const icons=['M3 7h18v14H3z M8 7V3h8v4 M3 12q9 4 18 0 M12 12v4','M1 9l11-5 11 5-11 5z M5 11v6q7 5 14 0v-6 M22 10v7','M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M2 12h20 M12 2q-9 10 0 20 9-10 0-20'];
const key='jt-impact-v2';
let request,last;
function valid(d){
 return d && [d.jobs,d.courses,d.markets].every(n=>Number.isSafeInteger(n)&&n>=0)
  && typeof d.measured==='string' && Date.parse(d.measured)<=Date.now()+60000
  && (d.latest===null||typeof d.latest==='string'&&Number.isFinite(Date.parse(d.latest)));
}
function restore(){
 try{
  const saved=JSON.parse(localStorage.getItem(key));
  if(valid(saved)&&(!last||Date.parse(saved.measured)>Date.parse(last.measured)))last=saved;
 }catch{}
 return last;
}
async function load(){
 const response=await fetch('/api/impact',{cache:'no-store',signal:AbortSignal.timeout(10000)});
 if(!response.ok)throw Error();
 const d=await response.json();
 restore();
 if(!valid(d))throw Error();
 if(last&&Date.parse(d.measured)<Date.parse(last.measured))
  return {data:last,stale:Date.now()-Date.parse(last.measured)>600000};
 const {jobs,courses,markets,measured,latest}=d;
 last={jobs,courses,markets,measured,latest};
 try{localStorage.setItem(key,JSON.stringify(last))}catch{}
 return {data:last,stale:response.headers.get('X-JobTree-Source')==='fallback'||Date.now()-Date.parse(measured)>600000};
}
customElements.define('jt-impact',class extends HTMLElement{
 connectedCallback(){
  const es=this.lang==='es',labels=es?['Empleos recientes','Formaciones','Mercados']:['Recent jobs','Courses','Markets'];
  this.innerHTML='<div class="motto">'+(es?'Miles de empleos. Miles de formas de crecer. <strong>Un solo árbol.</strong>':'Thousands of jobs. Thousands of ways to grow. <strong>One tree.</strong>')+'<small></small></div><div class="figures">'+labels.map((s,i)=>'<div><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="'+icons[i]+'"/></svg><b>—</b><span>'+s+'</span></div>').join('')+'</div>';
  this.resume=()=>{if(!document.hidden&&!this.loading)this.refresh()};
  window.addEventListener('online',this.resume);
  document.addEventListener('visibilitychange',this.resume);
  this.delay=30000;
  if(restore())this.show(last,'checking');
  this.refresh();
 }
 disconnectedCallback(){window.removeEventListener("online",this.resume);document.removeEventListener("visibilitychange",this.resume);clearTimeout(this.timer);cancelAnimationFrame(this.frame)}
 async refresh(){
  clearTimeout(this.timer);
  this.loading=true;
  const note=this.querySelector('small');
  let result;
  try{
   request??=load().finally(()=>request=null);
   result=await request;
  }catch{result={data:restore(),stale:true}}
  if(!note.isConnected)return;
  this.loading=false;
  if(result.data)this.show(result.data,result.stale);
  else note.textContent=this.lang==='es'?'Reintentando...':'Retrying...';
  this.timer=setTimeout(()=>this.refresh(),result.stale?this.delay:300000);
  this.delay=result.stale?Math.min(300000,this.delay*2):30000;
 }
 show(d,stale){
   const es=this.lang==='es',loc=es?'es-AR':'en-US',values=[d.jobs,d.courses,d.markets];
   this.toggleAttribute('recent',!stale&&Date.now()-Date.parse(d.latest)<900000);
   const label=es?'Última actualización':'Last updated';
   this.toggleAttribute('data-cached',stale===true);
   this.querySelector('small').textContent=label+' '+new Date(d.measured).toLocaleString(loc,{dateStyle:'short',timeStyle:'short'})+(stale===true?(es?' · En caché':' · Cached'):'');
   cancelAnimationFrame(this.frame);
   this.title=es?'Empleos de los últimos 30 días sin vencimiento conocido anterior al corte. Cursos únicos por identificador. Mercados con ofertas recientes.':'Jobs posted in the past 30 days with no known expiry before the snapshot. Unique course IDs. Markets with recent listings.';
   const fmt=new Intl.NumberFormat(loc),nums=this.querySelectorAll('b'),start=performance.now();
   const animate=!matchMedia('(prefers-reduced-motion: reduce)').matches&&nums[0].textContent==='—';
   const render=now=>{
    const t=animate?Math.min(1,(now-start)/300):1;
    nums.forEach((el,i)=>el.textContent=fmt.format(Math.round(values[i]*(1-(1-t)**3))));
    if(t<1)this.frame=requestAnimationFrame(render);
   };
   render(start);
 }
});
})();
