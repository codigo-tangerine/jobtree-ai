function countryOptions(){
 const names=new Intl.DisplayNames([language],{type:'region'});
 return Object.fromEntries(radarCountries.filter(c=>!['US','AR'].includes(c)).map(c=>[c,names.of(c)]).sort((a,b)=>a[1].localeCompare(b[1],language)));
}
function arrangements(){
 return {'':pick('Cualquier modalidad','Any work arrangement'),remote:pick('Remoto','Remote'),hybrid:pick('Híbrido','Hybrid'),onsite:pick('Presencial','On-site')};
}
function radarFilters(){
 if(!connectedEdition)return '';
 return `<div class="radarFilters">
 <div><span>${pick('País o región','Country or region')}</span>${regionPicker()}</div>
 <div><span>${pick('Modalidad','Work arrangement')}</span><label class="region">${icon('bag',17)}<select id="workMode" aria-label="${pick('Modalidad','Work arrangement')}">${options(arrangements(),state.workMode)}</select>${icon('down',15)}</label></div>
 </div>`;
}
function locationLine(r){
 let loc=r.loc||pick('Sin restricción de país indicada','No country restriction listed');
 if(r.source==='Himalayas'&&state.region)loc=regions[state.region];
 return html([companyName(r.company),loc,r.mode?arrangements()[r.mode]:'',r.source].filter(Boolean).join(' · '));
}
function featuredInvite(){
 const file='tutoriales/Intro-'+language.toUpperCase();
 return `<span class="tourIcon">▶</span><span class="heroCycle" aria-hidden="true"><img class="tourHero above" src="tutoriales/peek.webp" alt=""><img class="tourHero left" src="tutoriales/peek-left.webp" alt=""><img class="tourHero right" src="tutoriales/peek-right.webp" alt=""></span><span class="tourPeek"><video muted loop playsinline preload="none" poster="${file}.jpg" src="${file}.mp4"></video><span>▶ &nbsp;${pick('Ver la presentación en pantalla completa','Watch the full-screen tour')}</span></span>`;
}
function peekTour(btn,on){
 const clip=btn.querySelector('video');
 btn.classList.toggle('peeking',on);
 if(on&&!matchMedia('(prefers-reduced-motion: reduce)').matches){clip.muted=true;clip.play().catch(()=>{})}
 else clip.pause();
}
for(const type of ['mouseover','mouseout','focusin','focusout'])document.addEventListener(type,e=>{
 const btn=e.target.closest('.introTrigger');
 if(!btn||btn.contains(e.relatedTarget)||document.querySelector('.tourPlayer'))return;
 if(type.startsWith('mouse')&&!matchMedia('(hover:hover)').matches)return;
 peekTour(btn,type==='mouseover'||type==='focusin'&&btn.matches(':focus-visible'));
});
document.addEventListener('click',e=>{
 const btn=e.target.closest('.introTrigger');
 if(!btn)return;
 peekTour(btn,false);
 const d=document.createElement('dialog');
 d.className='tourPlayer';d.setAttribute('aria-label','JobTree AI');
 d.innerHTML=`<div class="tourTop"><strong>JobTree <b>AI</b></strong><button data-exit>✕ &nbsp;${pick('Salir','Exit')}</button></div>
 <video src="tutoriales/Intro-${language.toUpperCase()}.mp4" playsinline></video>
 <div class="tourFoot"><input type="range" min="0" value="0" step=".1" aria-label="${pick('Posición','Seek')}">
 <div class="tourBar"><button data-toggle></button><button data-back aria-label="${pick('Retroceder 10 segundos','Back 10 seconds')}">↶ 10 s</button>
 <span class="tourTime"></span><button data-slower aria-label="${pick('Disminuir velocidad','Slower')}">−</button><output>1×</output><button data-faster aria-label="${pick('Aumentar velocidad','Faster')}">+</button>
 <button data-mute></button></div></div>`;
 document.body.append(d);
 const get=q=>d.querySelector(q),v=get('video'),bar=get('input'),toggle=get('[data-toggle]');
 const time=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
 function sync(){
  toggle.textContent=v.paused?'▶ '+pick('Reproducir','Play'):'Ⅱ '+pick('Pausar','Pause');
  get('[data-mute]').textContent=v.muted?pick('Activar sonido','Unmute'):pick('Silenciar','Mute');
  bar.max=v.duration||0;bar.value=v.currentTime;
  get('.tourTime').textContent=time(v.currentTime)+' / '+time(v.duration||0);
 }
 toggle.onclick=v.onclick=()=>v.paused?v.play().catch(sync):v.pause();
 get('[data-exit]').onclick=()=>d.close();
 get('[data-back]').onclick=()=>v.currentTime=Math.max(0,v.currentTime-10);
 get('[data-mute]').onclick=()=>{v.muted=!v.muted;sync()};
 for(const step of [-.25,.25])get(step<0?'[data-slower]':'[data-faster]').onclick=()=>{
  v.playbackRate=Math.min(2,Math.max(.5,v.playbackRate+step));get('output').value=v.playbackRate+'×';
 };
 bar.oninput=()=>v.currentTime=Number(bar.value);
 v.ontimeupdate=v.onloadedmetadata=v.onpause=v.onplay=sync;
 d.onclose=()=>{v.pause();d.remove();peekTour(btn,false)};
 d.showModal();sync();v.play().catch(sync);
});
let tutorialOffset=0;
function tutorialList(){
 return ['Beginner','Pro','Learning'].map(mode=>({lang:language,mode,id:mode+'-'+language.toUpperCase()}));
}
function tutorials(){
 const list=tutorialList();
 return `<section class="tuts" aria-labelledby="tutTitle"><div class="tutHeading"><h2 id="tutTitle">${pick('Empecemos a aprender','Start learning')}</h2>
 <div>${[-1,1].map(n=>`<button type="button" data-slide="${n}" aria-label="${n<0?pick('Anterior','Previous'):pick('Siguiente','Next')}" aria-controls="tutTrack">${icon('right',18)}</button>`).join('')}</div></div>
 <div id="tutTrack" aria-live="polite">${list.map((_,n)=>{
 const {mode,lang,id}=list[(tutorialOffset+n)%list.length],pro=mode==='Pro',study=mode==='Learning';
 return `<button class="tutCard" data-tutorial="${id}" lang="${lang}"><span class="tutThumb"><img alt="" width="400" height="225" src="tutoriales/${id}.jpg"><span>▶</span></span>
 <span class="tutText"><small>${mode} · ${lang==='en'?'English':'Español'}</small><strong>${study?(lang==='es'?'Armá tu plan de formación':'Plan what to learn next'):lang==='es'?(pro?'Explorá tu árbol profesional':'Creá tu perfil paso a paso'):(pro?'Explore your career tree':'Build your profile step by step')}</strong><span>Video · 0:${study?'54':pro?'50':'47'}</span></span></button>`;
 }).join('')}</div></section>`;
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-slide],[data-tutorial]');if(!btn)return;
 if(btn.dataset.slide){
  tutorialOffset=(tutorialOffset+Number(btn.dataset.slide)+tutorialList().length)%tutorialList().length;
  btn.closest('.tuts').outerHTML=tutorials();
  document.querySelector('[data-slide="'+btn.dataset.slide+'"]').focus({preventScroll:true});return;
 }
 const item=tutorialList().find(x=>x.id===btn.dataset.tutorial);if(!item)return;
 btn.id='play-'+item.id;
 modal(`<h2 id="modalTitle">${item.mode} · ${item.lang==='en'?'English':'Español'}</h2><video lang="${item.lang}" src="tutoriales/${item.id}.mp4" autoplay controls playsinline></video>`,'tutorialPlayer');
});
let swipeX;
document.addEventListener('touchstart',e=>{swipeX=e.target.closest('#tutTrack')?e.touches[0].clientX:null},{passive:true});
document.addEventListener('touchend',e=>{
 if(swipeX==null)return;
 const delta=swipeX-e.changedTouches[0].clientX;swipeX=null;
 if(Math.abs(delta)>45)document.querySelector('[data-slide="'+(delta>0?1:-1)+'"]')?.click();
},{passive:true});

