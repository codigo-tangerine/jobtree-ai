function brandButton(){
  return `<button class="wordmark" data-do="start" aria-label="JobTree AI · ${pick('Elegir modo','Choose mode')}"><img src="marca.svg" alt="">JobTree <span>AI</span></button>`;
}
function chooseLanguage(){
  return `<button type="button" class="langToggle" id="language" data-do="toggle-language" aria-label="${pick('Cambiar a inglés','Switch to Spanish')}" title="${pick('Cambiar a inglés','Switch to Spanish')}"><span lang="es" class="${language==='es'?'selected':''}">ES</span><span lang="en" class="${language==='en'?'selected':''}">EN</span></button>`;
}
function modeButton(label){
  return `<button class="modeSwitch" id="modeSwitch" data-do="modes" aria-label="${label} · ${pick('Cambiar de modo','Switch mode')}">${label} ${icon('down',15)}</button>`;
}
function asiInvite(home=false){
 const title=pick('Chateá con JobTree en ASI:One','Chat with JobTree on ASI:One');
 return `<a class="jtAsi ${home?'jtAsiHome jtAsiV3':'jtAsiNav'}" href="https://asi1.ai/ai/agent1qv6mwx3zlaqlpr2m6u4lavcxa2x2ff5jjhsyt9ewmcuw6ne9syxwyvzclaq" target="_blank" rel="noopener noreferrer" aria-label="${title}" title="${title}">
 ${home?"":`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 17a9 9 0 1 1 4 3l-6 1z"/><path d="M7 10h10M7 14h6"/></svg>`}
 ${home?`<span><strong>${pick('¿Todavía no tenés CV?','No résumé yet?')}</strong>
 <small>${pick('Buscá y compará ofertas por chat con JobTree.','Find and compare jobs in a chat with JobTree.')}</small></span>
 <span class="jtAsiExample">${pick('“Sé usar Excel. ¿Hay trabajo remoto en logística en Argentina?”','“I know Excel. Any remote logistics jobs in Argentina?”')}</span>
 <b>${pick('Chatear en ASI:One','Chat on ASI:One')} ↗
 <svg class="jtClickHand" aria-hidden="true" width="38" height="42" viewBox="0 0 38 42" fill="white" stroke="#000" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
 <path d="M13 23V8a3 3 0 0 1 6 0v10-3a3 3 0 0 1 6 0v4-2a3 3 0 0 1 6 0v4-1a2.8 2.8 0 0 1 5.6 0v6q0 5-4 10v4H16v-4L5 25q-3-5 2-6 2 0 6 4Z"/>
 <path d="M4 11h4M7 3l3 3M23 6l3-3" stroke="#c5ff71"/>
 </svg></b>`:'<span>ASI:One ↗</span>'}</a>`;
}
function updatesButton(){
 const label=pick('Novedades',"What's new");
 const page=location.pathname.split('/').pop().replace(/\.html$/, '');
 const ship=page==='merryshipmas'?'':`<a class="shipLink" aria-label="MerryShipmas" href="merryshipmas.html?lang=${pick('es','en')}" target="_blank" rel="noopener" title="${pick('Detrás de cámaras · Abrir en otra pestaña','Behind the scenes · Open in a new tab')}"><span aria-hidden="true">✦</span>MerryShipmas</a>`;
 const historyLabel=pick('Evolución','Evolution');
 const evolution=page==='evolution'?'':`<a class="shipLink evolutionLink" href="/evolution.html?lang=${language}&path=express#v1" target="_blank" rel="noopener" aria-label="${historyLabel}" title="${pick('Cómo evolucionó JobTree','How JobTree evolved')}"><svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l4 2"/></svg><strong>${historyLabel}</strong></a>`;
 return `${asiInvite()}${ship}${evolution}<button type="button" class="releaseBtn" id="updatesBtn" aria-label="${label}" title="${label}" aria-haspopup="dialog"><i></i><svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M4 10v5l15 5V4L4 10ZM6 16l2 6h4l-2-5M22 10v4"/></svg><span>${label}</span></button>`;
}
function welcomeHeader(){
  return `<div class="shell bar entranceBar">${brandButton()}<button class="privacyBtn" data-beta="info">Beta · ${pick("Privacidad","Privacy")}</button><div class="navTools">${updatesButton()}${chooseLanguage()}</div></div>`;
}
