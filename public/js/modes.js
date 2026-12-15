'use strict';
// Cada modo es una pantalla con historia propia. Pro mantiene sus cinco vistas.
Object.assign(paths,{
  speech:'<path d="M21 11.5c0 4.7-4 8.5-9 8.5-1.4 0-2.9-.3-4-.8L3 21l1.2-5A8.1 8.1 0 0 1 3 11.5C3 6.8 7 3 12 3s9 3.8 9 8.5Z"/><path d="M8 11h.1m3.9 0h.1m3.9 0h.1" stroke-width="2.6"/>',
  send:'<path d="M12 20V4m-7 7 7-7 7 7"/>',
  secure:'<rect x="5" y="10" width="14" height="11" rx="2.7"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
  time:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  dashboardMode:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  pen:'<path d="m14 6 4 4m-14 6 12-12a2.85 2.85 0 0 1 4 4L8 20l-5 1z"/>',
  person:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-1a7 6 0 0 1 7-6h2a7 6 0 0 1 7 6v1"/>',
  undo:'<path d="m9 5-6 6 6 6M3 11h11a6 6 0 0 1 6 6v2"/>'
});
function brandButton(){
  return `<button class="wordmark" data-do="modes" aria-label="JobTree AI · ${pick('Elegir modo','Choose mode')}"><img src="marca.svg" alt="">JobTree <span>AI</span></button>`;
}
function chooseLanguage(){
  return `<label class="locale">${icon('globe',16)}<select id="language" aria-label="Language / Idioma">${options({es:'Español',en:'English'},language)}</select>${icon('down',14)}</label>`;
}
function modeButton(label){
  return `<button class="modeSwitch" id="modeSwitch" data-do="modes" aria-label="${label} · ${pick('Cambiar de modo','Switch mode')}">${label} ${icon('down',15)}</button>`;
}
function welcomeHeader(){
  return `<div class="shell bar entranceBar">${brandButton()}<button class="privacyBtn" data-beta="info">Beta · ${pick("Privacidad","Privacy")}</button><div class="navTools">${chooseLanguage()}</div></div>`;
}
function entryScreen(){
  const draft=hasDraft();
  const card=(pro,title,description,caption)=>`<button type="button" data-do="${pro?'pro':'begin'}" id="${pro?'enterPro':'enterBeginner'}" class="modeCard ${pro?'violet':'lime'}">
    <span class="artwork"><canvas id="${pro?'bigTree':'sprout'}" aria-hidden="true"></canvas></span>
    <span class="modeTag">${icon(pro?'dashboardMode':draft?'speech':'time',15)}${caption}</span>
    <span class="modeDescription"><span class="modeTitle">${title}</span>
      <span class="modeSentence">${description}</span>
    </span><span class="roundArrow">${icon('right',24)}</span></button>`;
  return `<section class="entrance" aria-labelledby="chooseMode">
    <div class="gateway">
      <h1 id="chooseMode">${pick('¿Cómo querés empezar?','How would you like to start?')}</h1>
      <p>${pick('Elegí una experiencia. Podés cambiar de modo cuando quieras.','Choose an experience. You can switch modes at any time.')}</p>
    </div>
    <div class="modeGrid">
    ${card(false,'Beginner',draft?pick('Retomá la charla y terminá de armar tu perfil profesional.','Pick up the conversation and finish your career profile.'):pick('Armá tu perfil paso a paso con una conversación guiada.','Build your career profile one step at a time in a guided chat.'),draft?pick('Continuar chat','Resume chat'):pick('5 min aprox.','About 5 min'))}
    ${card(true,'Pro',pick('Explorá el árbol, compará puestos y planificá qué estudiar.','Explore the career tree, compare roles and plan what to learn.'),pick('Acceso directo','Direct access'))}
    </div>
    <p class="localNote">${icon('secure',16)}${pick('Tu perfil se guarda solo en este navegador.','Your profile stays in this browser.')}</p><button class="privacyBtn" data-beta="info">${pick("Privacidad y medición opcional","Privacy and optional usage measurement")}</button>
  </section>`;
}
function paintEntry(){
  const chat=state.page==='begin';
  $('header').innerHTML=chat?chatHeader():welcomeHeader();
  $('main').innerHTML=chat?chatPage():entryScreen();
  if(chat)settleChat();
  else{drawGarden($('sprout'));drawGarden($('bigTree'),true)}
  drawTray();document.title=(chat?'Beginner':pick('Elegí tu modo','Choose your mode'))+' · JobTree AI';
}
function modeAction(action){
  if(action==='modes'){go('modes');return true}
  if(action==='begin'){beginDraft();go('begin');return true}
  if(action==='pro'){go('explore');return true}
  return false;
}
function focusRoles(){
  const goal=state.goal||learning.target;
  const score=r=>(hasProfile&&r.id===goal?100:0)+baseRoute(r.id).done.length;
  return [...roles].sort((a,b)=>score(b)-score(a));
}
function proProfile(){
  if(!hasProfile)return profileSummary();
  const p=learning,r=role(state.goal||p.target);
  return `<div class="myGoal"><div><strong>${icon('target',17)} ${r.title}</strong><span>${p.weekly} ${pick('h por semana','h per week')} · ${p.known.length} ${pick(p.known.length===1?'tema confirmado':'temas confirmados',p.known.length===1?'confirmed skill':'confirmed skills')}</span></div>
    <div><button type="button" class="textBtn" data-do="profile" id="profileEntry">${icon('pen',15)}${pick('Mi perfil · LinkedIn','My profile · LinkedIn')}</button><button class="textBtn" id="goRoute" data-do="route" data-id="${r.id}">${pick('Mi ruta','My plan')} ${icon('right',16)}</button></div>
  </div>`;
}
