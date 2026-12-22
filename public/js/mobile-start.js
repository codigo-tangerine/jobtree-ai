let language='en';
try { if(localStorage.getItem('jt-language')==='es') language='es'; } catch {}
const tr=text=>language==='en' && Object.hasOwn(translations,text)?translations[text]:text;
const pick=(es,en)=>language==='en'?en:es;
const jobTreeWorldEntry=()=>pick('/world/predio/calle/index.html','/world/en/predio/calle/index.html')+'?precarga=ventas';

function homeCards(){
 const t=pick;
 const sampleButton=`<button type="button" class="xpSample" aria-label="${t('Probar con un perfil de ejemplo','Try a sample profile')}"><span class="sampleShort">${t('Ejemplo','Sample')}</span><span class="sampleLong">${t('Probar con un perfil de ejemplo','Try a sample profile')}</span> <span aria-hidden="true">→</span></button>`;
 const card=(code,title,desc,outcome,cta)=>`<button type="button" class="xpCard xpV5Card" data-path="${code}">
 <span class="xpV5Stage"><picture aria-hidden="true"><source media="(prefers-reduced-motion: no-preference)" type="image/webp" srcset="tutoriales/start-${code}1.webp"><img alt="" width="480" height="480" src="tutoriales/start-${code}1-poster.webp"></picture></span>
 <span class="xpV5Title">${title}</span><span class="xpV5Desc">${desc}</span><small class="xpV5Outcome">${outcome}</small>
 <span class="xpV5CTA">${cta}<span aria-hidden="true">→</span></span></button>`;
 return ` <div class="xpHeroContent"><div class="jtHistory"><a class="journeyLink" href="/evolution.html?lang=${t('es','en')}"><em><small>V1 → V6</small>${t('Cómo evolucionó JobTree','How JobTree evolved')}<span aria-hidden="true">›</span></em></a></div>
  <div class="xpV5Intro"><div><p class="xpV5Eyebrow">${t('jobtree ai, empezá por acá','jobtree ai, start here')}</p><h1>${t('Tu próximo <span>empleo</span>','Find your <span>next job</span>')}</h1></div>
   </div>
  <jt-impact lang="${t('es','en')}"></jt-impact>
  <div class="xpPaths xpV5Paths">
   ${card('E','Express',t('Subí tu CV. Encontrá empleos que encajan.','Find jobs that match your résumé.'),t('En segundos','In seconds'),t('Usar mi CV','Use my résumé'))}
   ${card('I',t('Inmersiva','Immersive'),t('Completá tu perfil. Explorá tu árbol profesional.','Build your profile and explore career paths.'),t('Beginner o Pro','Beginner or Pro'),t('Construir mi perfil','Build my profile'))}
   <a class="xpHeroTeaser xpV5Card xpV5World" data-jobtree-world-entry href="${jobTreeWorldEntry()}" aria-label="${t('Entrar a JobTree World','Enter JobTree World')}">
    <span class="xpV5Stage"><canvas class="xpTeaserPilot" width="336" height="336" aria-hidden="true"></canvas><canvas class="xpTeaserDog" width="208" height="208" aria-hidden="true"></canvas><span class="xpTeaserBark" aria-hidden="true">${t('¡Guau!','Woof!')}</span></span>
    <span class="xpV5Title">${t('Mundo 3D','3D World')}</span><span class="xpV5Desc">${t('Practicá una entrevista o un turno de trabajo.','Practice a job interview or work a shift.')}</span><small class="xpV5Outcome">${t('Conocelos adentro','Meet them inside')}</small>
    <span class="xpTeaserEntry xpV5CTA">${t('Entrar al mundo','Enter the world')}<span aria-hidden="true">→</span></span>
   </a></div>
  <div class="sampleRow">${sampleButton}</div></div>
`;
}
'use strict';
const jtBoot=(()=>{
 const mobile=matchMedia('(max-width:760px), (pointer:coarse) and (max-height:520px)').matches;
 const scripts=[...document.querySelector('#jtScripts').content.querySelectorAll('script')];
 const packages={express:[],immersive:[],base:[]};
 const eager=new Set(['events','model','gestures','dog','bati-trucho']);
 const immersive=new Set(['vistas','guardados','evidencia','formacion','garden','beginner','lectura']);
 for(const s of scripts){
  const name=s.getAttribute('src').split('/').pop().split('.')[0];
  const group=!mobile?'base':s.src.includes('/adventure/')&&!eager.has(name)?'express':immersive.has(name)?'immersive':'base';
  packages[group].push(s);
 }
 const promises=new Map(),ready=new Set();
 function load(group){
  if(!promises.has(group)){
   const tasks=packages[group].map(src=>new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.async=false;script.src=src.src;script.onload=resolve;script.onerror=reject;
    document.body.append(script);
   }));
   promises.set(group,Promise.all(tasks).then(()=>ready.add(group)));
  }
  return promises.get(group);
 }
 const main=document.getElementById('main');
 function message(group,error=false){
  const text={express:'Express',immersive:pick('Inmersiva','Immersive'),world:pick('Mundo 3D','3D World'),base:'JobTree AI'};
  main.innerHTML=`<section class="mobileWait ${group}" role="status"><img src="marca.svg" alt=""><strong>${text[group]}</strong>${error?`<button class="primary">${pick('Reintentar','Retry')}</button>`:`<span>${pick('Cargando…','Loading…')}</span><progress></progress>`}</section>`;
  if(error)main.querySelector('button').onclick=()=>location.reload();
 }
 let ticket=0;
 function pending(page){
  const id=++ticket;
  if(!mobile||['start','sample'].includes(page))return false;
  const group=page==='express'?'express':'immersive';
  if(ready.has(group))return false;
  document.body.dataset.screen='start';
  document.getElementById('header').innerHTML=welcomeHeader();
  message(group);
  load(group).then(()=>{if(ticket===id)paint()},()=>{if(ticket===id)message(group,true)});
  return true;
 }
 function start(){
  if(mobile&&['','#start'].includes(location.hash)){
   document.body.dataset.screen='start';
   document.getElementById('header').innerHTML=welcomeHeader();
   main.innerHTML='<section class="xpStart"><section class="xpHero xpHeroV5">'+homeCards()+'</section></section>';
   // Keep the two canvases visible until the interactive scene takes over.
   for(const name of ['Pilot','Dog']){
    main.querySelector('.xpTeaser'+name).style.background='center / contain no-repeat url("teaser-'+name+'.png")';
   }
   let queued=false;
   const early=e=>{
    const b=e.target.closest('button');
    if(!b)return;
    const selector=b.dataset.path?'[data-path="'+b.dataset.path+'"]':b.id?'#'+b.id:b.matches('.xpSample')?'.xpSample':b.matches('.privacyBtn')?'.privacyBtn':null;
    if(selector){
     e.stopImmediatePropagation();
     if(queued)return;
     queued=true;
     if(b.dataset.path)message(b.dataset.path==='E'?'express':'immersive');
     load('base').then(()=>document.querySelector(selector)?.click(),()=>{});
    }
   };
   document.addEventListener('click',early,true);
   load('base').then(()=>document.removeEventListener('click',early,true),()=>document.removeEventListener('click',early,true));
  }
  if(mobile){
   document.addEventListener('click',e=>{
    if(!e.defaultPrevented&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&e.target.closest('[data-jobtree-world-entry]')){
     document.body.insertAdjacentHTML('beforeend','<div id="worldWait" class="mobileWait world" role="status"><img src="marca.svg" alt=""><strong>'+pick('Mundo 3D','3D World')+'</strong><progress></progress></div>');
     setTimeout(()=>document.getElementById('worldWait')?.remove(),8000);
    }
   });
   window.addEventListener('pageshow',()=>document.getElementById('worldWait')?.remove());
  }
  load('base').catch(()=>message('base',true));
 }
 return {pending,start};
})();
jtBoot.start();


