(()=>{
const icons=['M3 7h18v14H3z M8 7V3h8v4 M3 12q9 4 18 0 M12 12v4','M1 9l11-5 11 5-11 5z M5 11v6q7 5 14 0v-6 M22 10v7','M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M2 12h20 M12 2q-9 10 0 20 9-10 0-20'];
let request;
customElements.define('jt-impact',class extends HTMLElement{
 connectedCallback(){
  const es=this.lang==='es',labels=es?['Empleos recientes','Formaciones','Mercados']:['Recent jobs','Courses','Markets'];
  this.innerHTML='<div class="motto">'+(es?'Miles de empleos. Miles de formas de crecer. <strong>Un solo árbol.</strong>':'Thousands of jobs. Thousands of ways to grow. <strong>One tree.</strong>')+'<small></small></div><div class="figures">'+labels.map((s,i)=>'<div><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="'+icons[i]+'"/></svg><b>—</b><span>'+s+'</span></div>').join('')+'</div>';
  this.refresh();
  this.timer=setInterval(()=>this.refresh(),300000);
 }
 disconnectedCallback(){clearInterval(this.timer);cancelAnimationFrame(this.frame)}
 async refresh(){
  const es=this.lang==='es',loc=es?'es-AR':'en-US',note=this.querySelector('small');
  try{
   request??=fetch('/api/impact',{cache:'no-store',signal:AbortSignal.timeout(10000)}).then(r=>r.json()).finally(()=>request=null);
   const d=await request,values=[d.jobs,d.courses,d.markets],age=Date.now()-Date.parse(d.measured);
   if(!values.every(n=>Number.isSafeInteger(n)&&n>=0)||!(age>=-60000&&age<86400000))throw Error();
   if(!note.isConnected)return;
   this.toggleAttribute('recent',Date.now()-Date.parse(d.latest)<900000);
   note.textContent=(es?'Datos al ':'As of ')+new Date(d.measured).toLocaleString(loc,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
   this.title=es?'Empleos de los últimos 30 días sin vencimiento conocido anterior al corte. Cursos únicos por identificador. Mercados con ofertas recientes.':'Jobs posted in the past 30 days with no known expiry before the snapshot. Unique course IDs. Markets with recent listings.';
   const fmt=new Intl.NumberFormat(loc),nums=this.querySelectorAll('b'),start=performance.now();
   const animate=!matchMedia('(prefers-reduced-motion: reduce)').matches&&nums[0].textContent==='—';
   const render=now=>{
    const t=animate?Math.min(1,(now-start)/300):1;
    nums.forEach((el,i)=>el.textContent=fmt.format(Math.round(values[i]*(1-(1-t)**3))));
    if(t<1)this.frame=requestAnimationFrame(render);
   };
   render(start);
  }catch{
   this.removeAttribute('recent');
   note.textContent=es?'Cifras no disponibles':'Figures unavailable';
   this.querySelectorAll('b').forEach(el=>el.textContent='—');
  }
 }
});
})();
