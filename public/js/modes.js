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
      <h1 id="chooseMode"><button class="introTrigger" aria-haspopup="dialog">${pick('¿Cómo querés empezar?','How would you like to start?')}${featuredInvite()}</button></h1>
      <p>${pick('Elegí una experiencia. Podés cambiar de modo cuando quieras.','Choose an experience. You can switch modes at any time.')}</p>
    </div>
    <div class="modeGrid">
    ${card(false,'Beginner',draft?pick('Retomá la charla y terminá de armar tu perfil profesional.','Pick up the conversation and finish your career profile.'):pick('Armá tu perfil paso a paso con una conversación guiada.','Build your career profile one step at a time in a guided chat.'),draft?pick('Continuar chat','Resume chat'):pick('5 min aprox.','About 5 min'))}
    ${card(true,'Pro',pick('Explorá el árbol, compará puestos y planificá qué estudiar.','Explore the career tree, compare roles and plan what to learn.'),pick('Acceso directo','Direct access'))}
    </div>
    ${/^[a-zA-Z0-9_-]{2,64}$/.test(window.JOBTREE_VERIFIED_FETCH_HANDLE||'') ? '<details class="localNote"><summary>'+pick('Usar JobTree AI desde ASI:One','Use JobTree AI in ASI:One')+'</summary><p>'+pick('Buscá y compará en español o inglés, o seguí acá.','Search and compare in English or Spanish, or stay here.')+'</p><p>Buscá analista de datos remoto en Argentina · Find remote logistics jobs in the US</p><a target="_blank" rel="noopener noreferrer" href="https://asi1.ai/ai/'+window.JOBTREE_VERIFIED_FETCH_HANDLE+'">JobTree AI ↗</a></details>' : ''}
    ${tutorials()}
    <p class="localNote">${icon('secure',16)}${pick('Tu perfil se guarda solo en este navegador.','Your profile stays in this browser.')}</p>
  </section>`;
}
function paintEntry(){
  const chat=state.page==='begin';
  $('header').innerHTML=chat?chatHeader():welcomeHeader().replace('<div class="navTools">','<div class="navTools"><button class="xpSwitch" data-do="express">⚡ Express</button>');
  $('main').innerHTML=chat?chatPage():entryScreen();
  if(chat)settleChat();
  else{drawGarden($('sprout'));drawGarden($('bigTree'),true)}
  drawTray();document.title=(chat?'Beginner':pick('Elegí tu modo','Choose your mode'))+' · JobTree AI';
}
function modeAction(action){
  if(action==='express'){go('express');return true}
  if(action==='start'){go('start');return true}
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
  if(p.coach?.custom&&!state.goal)return `<div class="myGoal"><div><strong>${icon('target',17)} ${html(p.coach.goal)}</strong><span>${pick('Explorando','Exploring')} · ${html(p.coach.custom)} · ${p.weekly} h</span></div><div><button type="button" class="textBtn" data-do="profile" id="profileEntry">${pick('Mi perfil','My profile')}</button><button type="button" class="textBtn" id="coachRoute">${pick('Mi ruta','My path')} →</button></div></div>`;
  return `<div class="myGoal"><div><strong>${icon('target',17)} ${r.title}</strong><span>${p.weekly} ${pick('h por semana','h per week')} · ${p.known.length} ${pick(p.known.length===1?'tema confirmado':'temas confirmados',p.known.length===1?'confirmed skill':'confirmed skills')}</span></div>
    <div><button type="button" class="textBtn" data-do="profile" id="profileEntry">${icon('pen',15)}${pick('Mi perfil · LinkedIn','My profile · LinkedIn')}</button><button class="textBtn" id="goRoute" data-do="route" data-id="${r.id}">${pick('Mi ruta','My plan')} ${icon('right',16)}</button></div>
  </div>`;
}

const releaseHistory=[{status:['Publicada','Published']},{status:['Publicada · 15 dic 2026','Published · Dec 15, 2026']}];
// News and release notes share topics, but have separate reading layouts.
const newsIds=['radar','profile','listings','guides','coming-soon','practice-time','agent-farm','combined-skills','closer-role'];
function upcomingStory(detail=false){
 const t=pick;
 const groups=[["Tu aventura Express","Your Express journey",[["Estación de llegada","Arrival station"],["Entrega animada del CV","Animated résumé handoff"],["Laboratorio de perfil","Profile lab"],["Encrucijada profesional","Career crossroads"],["Señales de destino","Destination signs"],["Expedición laboral","Job expedition"],["Centro de evaluación","Assessment center"],["Gestos de Bati Trucho","Bati Trucho’s gestures"],["Aventuras con tu compañero de viaje","Adventures with your travel companion"]]],
 ["Tu árbol profesional","Your career tree",[["Raíces de tu experiencia","Roots of your experience"],["Tronco de fortalezas","Trunk of strengths"],["Ramas de compatibilidad","Matching branches"],["Ramas de formación","Learning branches"],["Ramas de experiencia","Experience branches"],["Hojas con oportunidades","Job leaves"],["Flores de competencias","Skill blossoms"],["Frutos de aprendizaje","Learning fruits"],["Brotes de oportunidades futuras","Future opportunities"],["Crecimiento de tu árbol","Your tree in bloom"]]],
 ["Profesiones por descubrir","Careers to discover",[["Cruces de profesiones","Career intersections"],["Combinaciones de habilidades","Skill combinations"],["Especializaciones emergentes","Emerging specializations"],["Nuevos nombres de puestos","New job titles"],["Profesiones con varios nombres","Careers with multiple names"],["Puestos con distintos alcances","Roles with different responsibilities"],["Trayectorias multidisciplinarias","Multidisciplinary careers"],["Transiciones entre industrias","Industry transitions"],["Oficios que se transforman","Changing occupations"]]],
 ["Tu forma de trabajar","How you work",[["Producción creativa","Creative production"],["Implementación en clientes","Client implementation"],["Integración de soluciones","Solution integration"],["Formación de equipos","Team training"],["Acompañamiento del cambio","Change support"],["Adopción de nuevas prácticas","Adoption of new practices"],["Consultoría estratégica","Strategic consulting"],["Operación de servicios","Service operations"]]],
 ["Más allá de las fronteras","Across borders",[["Equivalencias internacionales","International role equivalents"],["Títulos locales de tu profesión","Local names for your role"],["Vocabulario profesional por mercado","Market-specific terminology"],["Destinos alternativos","Alternative destinations"],["Mercados atendidos","Markets served"],["Idiomas de trabajo","Working languages"],["Ventanas de colaboración horaria","Time zone overlap"],["Condiciones de acceso por destino","Destination-specific requirements"]]],
 ["Pasos hacia tu objetivo","Steps toward your goal",[["Empleos puente en el árbol","Stepping-stone jobs on your tree"],["Rutas de especialización","Specialization paths"],["Recorridos alternativos","Alternative routes"],["Metas intermedias","Milestones"],["Habilidades para practicar","Skills to practice"],["Aprendizaje por rama","Learning by branch"],["Itinerarios sin presupuesto","No-cost learning paths"],["Próximos pasos personalizados","Personal next steps"]]],
 ["Desafíos y proyectos","Challenges and projects",[["Retos por profesión","Role-specific challenges"],["Misiones de práctica","Practice missions"],["Casos de trabajo","Work scenarios"],["Proyectos individuales","Individual projects"],["Proyectos colaborativos","Team projects"],["Galería de logros","Achievement gallery"],["Historial de desafíos","Challenge history"],["Muestras de habilidades","Skill showcases"]]],
 ["Tu portfolio","Your portfolio",[["Espacio personal de proyectos","Personal project space"],["Selección de trabajos destacados","Featured work"],["Presentación profesional","Professional introduction"],["Portfolio por especialidad","Specialty portfolios"],["Vista previa de tu página","Personal site preview"],["Enlace para compartir","Shareable link"],["CV y portfolio juntos","Résumé and portfolio together"],["Tu siguiente árbol","Your next tree"]]]];
 if(detail)return `<article class="nextList"><small>${t('Próximamente · En preparación','Coming soon · In the works')}</small><h2 id="modalTitle">${t('Lo que viene en JobTree','What’s coming to JobTree')}</h2><div>${groups.map(([es,en,list],i)=>`<section><h3><span>0${i+1}</span> ${t(es,en)}</h3><ul>${list.map(pair=>'<li>'+t(...pair)+'</li>').join('')}</ul></section>`).join('')}</div></article>`;
 return `<header class="nextStage"><div><small>${t('Próximamente','Coming soon')}</small><h2>${t('Algo grande está por salir a escena.','Something big is waiting in the wings.')}</h2><p>${t('¿Viste lo que se esconde detrás del telón?','Did you catch what’s behind the curtain?')}</p><button class="primary" data-story="4">${t('Leer la noticia','Read story')} →</button></div><figure><video muted playsinline loop preload="none" poster="tutoriales/teatro-preview.webp" src="tutoriales/teatro-v4.webm" aria-label="${t('Bati Trucho intenta abrir el telón mientras el guardián vigila.','Bati Trucho tries to open the curtain while the guard stands watch.')}"></video><button type="button" class="stageToggle"></button></figure></header>`;
}
function jobTreeWorldNews(){
 const t=pick;
 const matrixTitle=t('Entrevista con Bat\u00e1n','Interview with Bat\u00e1n');
 const crawl=t('OFICINA 02 \u00b7 ENTREVISTA','OFFICE 02 \u00b7 INTERVIEW');
 const tickerGroup='<span class="wn-ticker-group">'+Array.from({length:5},()=>'<span>'+crawl+'</span>').join('')+'</span>';
 const matrixPanel='<section class="worldNewsSignal" aria-labelledby="worldNewsInterviewTitle"><label class="wn-motion"><input type="checkbox">'+t('Pausar efectos','Pause effects')+'</label><div class="wn-ticker" aria-hidden="true"><div class="wn-ticker-track">'+tickerGroup+tickerGroup+'</div></div><div class="wn-title-stage" tabindex="0"><span class="wn-matrix-code" aria-hidden="true">01 10 001 011 0100 02 101<br>010 10110 02 0110 01 1001<br>02 00 111 1010 001 101</span><small class="wn-signal-label">'+t('JOBTREE WORLD \u00b7 OFICINA 02','JOBTREE WORLD \u00b7 OFFICE 02')+'</small><h3 id="worldNewsInterviewTitle" class="wn-glitch-title" data-text="'+matrixTitle+'">'+matrixTitle+'</h3></div><div class="wn-blackout" aria-hidden="true"><div class="wn-blackout-eyes"><i></i><i></i></div><span class="wn-blackout-quote">'+t('Yo soy Bat\u00e1n.',"I\u2019m Bat\u00e1n.")+'</span></div></section>';

 return `<header class="nextStage worldNews"><div><small>${t('JobTree World · Corto','JobTree World · Short film')}</small><h2 id="modalTitle">${t('El turno imposible de Batán','Batán’s Impossible Shift')}</h2><p>${t('Cuatro experiencias laborales, un perro que sí ficha y un camarógrafo que no puede seguirle el ritmo.','Four workplace simulations, a dog that actually clocks in, and a camera operator who can’t keep up.')}</p><a class="primary worldNewsEntry" href="${jobTreeWorldEntry()}">${t('Entrar a JobTree World','Enter JobTree World')} →</a></div><figure><iframe class="worldNewsFrame" title="${t('El turno imposible de Batán','Batán’s Impossible Shift')}" src="${t('/world/teaser/es.html','/world/teaser/en.html')}" loading="lazy" allow="autoplay; fullscreen" allowfullscreen></iframe></figure>${matrixPanel}</header>`;
}
function startTheatre(root){
 const v=root.querySelector('video');
 if(!v)return;
 const btn=root.querySelector('.stageToggle');
 const update=()=>btn.textContent=v.paused?pick('▶ Reproducir','▶ Play'):pick('Ⅱ Pausar','Ⅱ Pause');
 const play=()=>v.play().catch(update);
 btn.onclick=()=>v.paused?play():v.pause();
 v.onplay=v.onpause=update;
 update();
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)play();
}
const newsArt=[
 '<circle cx="240" cy="142" r="106"/>'+[26,62,90].map(r=>`<ellipse cx="240" cy="142" rx="${r}" ry="106"/><ellipse cx="240" cy="142" rx="106" ry="${r}"/>`).join('')+'<ellipse cx="240" cy="142" rx="194" ry="52" transform="rotate(-21 240 142)" stroke-width="3"/><path d="M148 95 Q205 10 282 111 T339 173" stroke="white" stroke-dasharray="5 5" stroke-width="3"/><g fill="white"><circle cx="148" cy="95" r="6"/><circle cx="282" cy="111" r="7"/><circle cx="339" cy="173" r="5"/></g>',
 '<g transform="rotate(-10 230 140)"><rect x="100" y="56" width="253" height="160" rx="16" fill="#152b28"/><rect x="119" y="72" width="253" height="160" rx="16" fill="#122122" stroke-width="3"/><circle cx="188" cy="136" r="25" fill="currentColor"/><path d="M146 199a42 34 0 0 1 84 0" fill="currentColor"/><path d="M252 116h90M252 141h63M252 166h39" stroke-width="8"/></g><circle cx="341" cy="181" r="38" fill="#192422" stroke-width="3"/><path d="m323 181 13 13 25-28" stroke="white" stroke-width="6"/>',
 '<g stroke-width="3"><path d="M240 65v128M113 193v-43q0-24 24-24h206q24 0 24 24v43"/><circle cx="240" cy="62" r="31" fill="#241e30"/><path d="M227 57h26v16h-26zM234 57v-6h12v6"/>'+[113,240,367].map((x,i)=>`<rect x="${x-39}" y="171" width="78" height="62" rx="10" fill="#211e2e"/><text x="${x}" y="213" font-size="34" text-anchor="middle" stroke="none" fill="white" font-weight="700">${[2,8,1][i]}</text>`).join('')+'</g>',
 '<g transform="rotate(8 240 140)"><rect x="110" y="65" width="262" height="152" rx="12" fill="#241628"/></g><g transform="rotate(-7 240 140)"><rect x="102" y="57" width="276" height="166" rx="14" fill="#27192c" stroke-width="3"/><path d="M216 96v70l62-35z" fill="currentColor"/><path d="M128 197h224" stroke-width="4"/><circle cx="207" cy="197" r="7" fill="white"/></g>',
 '<g stroke-width="5"><path d="M100 75h280M100 140h280M100 205h280"/><g fill="#111821"><circle cx="173" cy="75" r="20"/><circle cx="311" cy="140" r="20"/><circle cx="213" cy="205" r="20"/></g></g>',
 '<g stroke-width="4"><path d="M240 237V96m0 99-80-63m80 33 75-70m-75 45-41-58"/><circle cx="240" cy="76" r="20"/><circle cx="150" cy="124" r="16"/><circle cx="328" cy="83" r="18"/><circle cx="190" cy="69" r="15"/><path d="M155 237h170"/></g>'
,
 '<g stroke-width="5"><circle cx="211" cy="121" r="78"/><path d="M267 177l68 68M169 123l29 29 55-61"/><path d="M334 45v48m-24-24h48"/></g>',
 '<g stroke-width="5"><path d="M186 61l30 159 36-48 54 55 22-22-54-55 59-23z" fill="#202035"/><path d="M148 39l-21-19m44 111-39 22m120-88 33-32M99 84h45m62-61v15"/></g>'
];
function pathsNews(full=false){
 const t=pick,title=t('¿Qué puesto está más cerca de tu perfil hoy?','Which role is closest to your profile today?');
 const credit=t('Gracias a @oned por sugerir que mostremos también un puesto más cercano a la experiencia de Alex.','Thanks to @oned for suggesting a role that better matches Alex’s experience.');
 const image='tutoriales/paths-v6-'+t('es','en')+'.png';
 const alt=t('Alex compara tres avisos archivados en Express','Alex compares three archived job listings in Express');
 const intro=t('Ahora Express te muestra por dónde empezar, qué podés practicar y qué puestos requieren más experiencia.','Express now shows where to start, what to practice and which roles call for more experience.');
 if(!full)return `<header class="pressCover practiceCover"><button type="button" data-story="8" aria-label="${title}" style="padding:0;border:2px solid #ec806f;border-radius:14px;overflow:hidden;background:#101419;cursor:pointer"><img class="newsPhoto" style="width:100%;height:auto;display:block" src="${image}" alt="${alt}"></button><div><small>V6 · Express · ${t('Comunidad','Community')}</small><h2>${title}</h2><p>${intro}</p><p><strong>${credit}</strong></p><button class="primary" data-story="8">${t('Leer la noticia','Read story')} →</button></div></header>`;
 return `<article class="pressRead"><a class="gapCapture" href="${image}" target="_blank" rel="noopener"><img src="${image}" alt="${alt}" style="width:100%;height:auto"></a><div class="pressCopy"><small>JobTree AI · V6 · Express</small><h2 id="modalTitle">${title}</h2><p class="pressLead">${credit}</p>
 <h3>${t('Lo que Alex ya puede aprovechar','What Alex can already use')}</h3>
 <p>${t('Alex lleva un año analizando ventas con Excel. En Palo Alto, el puesto de Business Operations Analyst (Human Data) de SpaceX pide un año de análisis y de trabajo con modelos o registros en Excel o Google Sheets. Alex alcanza el mínimo de tiempo. Todavía tiene que confirmar las tareas específicas y el título universitario.','Alex has a year of sales analysis experience with Excel. The SpaceX Business Operations Analyst (Human Data) role in Palo Alto asks for a year of analytics and a year building and maintaining models or trackers in Excel or Google Sheets. Alex meets the duration threshold. The specific duties and degree still need checking.')}</p>
 <p>${t('Los tres avisos son de archivo. En el puesto de aviación de SpaceX falta acreditar un año y en Stripe, cuatro. Simular SQL y Power BI cambia las coincidencias de herramientas y conserva esas diferencias.','All three listings are archived. Alex is one year short for the SpaceX aviation role and four years short for Stripe. Simulating SQL and Power BI changes the tool matches and preserves those gaps.')}</p>
 <h3>${t('Probalo con tu CV','Try your own résumé')}</h3>
 <p>${t('Subí un PDF o pegá tu experiencia. Express prioriza los avisos con habilidades respaldadas y un mínimo de tiempo que tu trayectoria podría cubrir. Hasta doce meses de diferencia aparecen como próximo paso. Más de doce, como objetivo a largo plazo. Si faltan datos, te indica qué confirmar.','Upload a PDF or paste your experience. Express prioritizes listings with evidence of relevant skills and a time requirement your work history could cover. A gap of up to twelve months is a next step. Larger gaps are longer-term goals. Unclear requirements are flagged for review.')}</p>
 <p>${t('Abrí «Simular habilidades» para probar una combinación sin modificar tu CV. Los meses totales no prueban experiencia en una especialidad. Revisá siempre las condiciones y la vigencia en la fuente.','Open “Simulate skills” to try a combination without editing your résumé. Total time worked does not prove experience in a specialty. Always check requirements and availability at the source.')}</p></div></article>`;
}
function skillNews(full=false){
 const t=pick;
 const title=t('¿Qué cambia si aprendés SQL y Power BI juntos?','What if you learn SQL and Power BI together?');
 const credit=t('Gracias a @rexchen1126 por sugerir esta mejora en Express.','Thanks to @rexchen1126 for suggesting this Express update.');
 const image='tutoriales/skills-v5-'+t('es','en')+'.png';
 const alt=t('Simulación de Alex con SQL y Power BI para SpaceX y Stripe','Alex’s SQL and Power BI simulation for SpaceX and Stripe');
 const intro=t('Ahora podés probar las dos herramientas a la vez y ver qué cambia en cada oferta.','You can now try both tools at once and see what changes for each role.');
 if(!full)return `<header class="pressCover practiceCover"><button type="button" data-story="7" aria-label="${title}" style="padding:0;border:2px solid #ec806f;border-radius:14px;overflow:hidden;background:#101419;cursor:pointer"><img class="newsPhoto" style="width:100%;height:auto;display:block" src="${image}" alt="${alt}"></button><div><small>V5 · Express · ${t('Comunidad','Community')}</small><h2>${title}</h2><p>${intro}</p><p><strong>${credit}</strong></p><button class="primary" data-story="7">${t('Leer la noticia','Read story')} →</button></div></header>`;
 return `<article class="pressRead"><a class="gapCapture" href="${image}" target="_blank" rel="noopener"><img src="${image}" alt="${alt}" style="width:100%;height:auto"></a><div class="pressCopy"><small>JobTree AI · V5 · Express</small><h2 id="modalTitle">${title}</h2><p class="pressLead">${credit}</p>
 <p>${t('Al probar el perfil de Alex, @rexchen1126 propuso combinar habilidades y facilitar la lectura de las condiciones de cada puesto.','After testing Alex’s sample profile, @rexchen1126 suggested combining skills and making job details easier to find.')}</p>
 <h3>${t('Dos herramientas, dos resultados','Two tools, two outcomes')}</h3>
 <p>${t('En Express, elegí «Probar con un perfil de ejemplo». En el paso 3, seleccioná SQL y Power BI y tocá «Simular el cambio». Alex pasa de 0 a 2 herramientas en común con SpaceX y de 1 a 2 con Stripe.','In Express, choose “Try a sample profile.” At step 3, select SQL and Power BI, then choose “Simulate change.” Alex goes from 0 to 2 tools in common with SpaceX and from 1 to 2 with Stripe.')}</p>
 <p>${t('Alex sigue teniendo un año de experiencia. Stripe pide cinco. La simulación mantiene esa diferencia a la vista.','Alex still has one year of experience. Stripe asks for five. The simulation keeps that gap visible.')}</p>
 <h3>${t('Antes de elegir un puesto','Before choosing a role')}</h3>
 <p>${t('Las dos ofertas del archivo muestran la ubicación y aclaran que falta el dato salarial. Abrí «Ver requisitos originales» para encontrar resaltadas las herramientas y los años de experiencia que menciona cada empresa.','Both archived listings show the location and flag missing salary data. Open “See original requirements” to find the tools and years of experience highlighted in each employer’s wording.')}</p></div></article>`;
}
function farmNews(full=false){
 const t=pick;
 const headline=t('Batán y Fetch.ai le dan más esperanza a la búsqueda de empleo.','Batán and Fetch.ai bring more hope to the job hunt.');
 const cover=`<header class="nextStage farmNews"><figure><video muted playsinline loop preload="none" poster="tutoriales/granja-cover.webp" src="tutoriales/granja.mp4" aria-label="${t('Batán y Luma revisan avisos en la granja de agentes. El perrito se lleva uno.','Batán and Luma check listings on the agent farm. Their dog steals one.')}"></video><button type="button" class="stageToggle"></button></figure><div>
 <small>${t('Detrás de JobTree · La granja de agentes','Behind JobTree · The agent farm')}</small>
 <h2>${headline}</h2>
 <p>${t('Luma ayuda a Batán a revisar cada aviso. El perrito ya eligió el suyo.','Luma helps Batán check each listing. The dog has already picked his favorite.')}</p>
 ${full?'':`<button class="primary" data-story="6">${t('Leer la noticia','Read story')} →</button>`}</div></header>`;
 if(!full)return cover;
 return `<article class="pressRead"><header class="farmFilm"><h2 id="modalTitle">${headline}</h2>
 <p>${t('La granja de agentes en acción · Grabación del panel · 30 s · En inglés','The agent farm in action · Dashboard recording · 30 sec · English')}</p>
 <video controls playsinline preload="metadata" poster="tutoriales/granja-panel.webp" src="tutoriales/granja-panel.mp4" aria-label="${t('Cómo preparamos las ofertas antes de tu búsqueda','How we prepare job listings before you search')}"></video></header><div class="pressCopy">
 <h3>${t('¿Y si ya tenés lo que hace falta?','What if you already qualify?')}</h3>
 <p>${t('Batán encuentra una oferta que dice “SQL deseable” y está a punto de dejarla pasar. Luma, la lechuza de la granja, le señala la palabra clave. Si SQL suma puntos pero no es obligatorio, quizás valga la pena postularse.','Batán almost skips a job that says “SQL preferred.” Luma, the farm owl, points to the word that matters. If SQL is a plus and the employer doesn’t require it, applying might be worth a shot.')}</p>
 <h3>${t('Una segunda mirada antes de descartar','A second look before ruling a job out')}</h3>
 <p>${t('En JobTree estamos integrando los modelos ASI de Fetch.ai al análisis de ofertas. Nuestros lectores consultan las publicaciones originales. Los agentes Mini buscan evidencia sobre fechas, modalidad y requisitos. El supervisor ASI1 contrasta cada conclusión con el texto del aviso. Ultra revisa los casos dudosos y puede pedir otra lectura si falta evidencia.','At JobTree we’re integrating Fetch.ai’s ASI models into listing analysis. Our readers retrieve original postings. Mini agents look for evidence about dates, work arrangements and requirements. An ASI1 supervisor checks conclusions against the listing. Ultra reviews unclear cases and can request another look when evidence is missing.')}</p>
 <h3>${t('Menos espera y un uso más cuidadoso de los tokens','Less waiting and more mindful token use')}</h3>
 <p>${t('Estamos preparando un índice para adelantar parte del trabajo antes de que llegues. Si dos personas encuentran el mismo aviso, queremos reutilizar lo que ya verificamos mientras siga vigente. Para ahorrar tokens, enviamos a cada agente los fragmentos que necesita y reservamos la revisión más profunda para las dudas. Así buscamos darte más tiempo para decidir dónde postularte.','We’re building an index so some work can happen before you arrive. When two people find the same listing, we want to reuse verified details while they’re still current. To save tokens we send each agent the excerpts it needs and reserve deeper review for uncertain cases. The goal is to give you more time to decide where to apply.')}</p>
 <button class="secondary" data-news="0">← ${t('Volver a Novedades','Back to updates')}</button></div></article>`;
}
function practiceNews(full=false){
 const t=pick, hours=k=>lessons[k].hours;
 const headline=t('¿Cuánto tiempo necesitás para empezar?','How much time should you set aside?');
 const intro=t('Al comparar SpaceX y Stripe con el perfil de ejemplo, ahora podés ver cuánto tiempo dedicarle a cada habilidad.','Compare SpaceX and Stripe with the sample profile to see how much practice to plan for each skill.');
 const credit=t('Gracias a @duc-34 por la sugerencia.','Thanks to @duc-34 for the feedback.');
 const cover=`<header class="pressCover practiceCover"><img class="newsPhoto" src="tutoriales/demo66-Horizontal-${t('ES','EN')}.jpg" alt=""><div>
 <small>JobTree Express · V3</small><h2 ${full?'id="modalTitle"':''}>${headline}</h2>
 <p>${intro}</p><p><strong>SQL · ${hours('query')} h &nbsp; / &nbsp; Power BI · ${hours('dashboard')} h</strong></p>
 <p>${credit}</p>${full?'':`<button class="primary" data-story="5">${t('Leer la noticia','Read story')} →</button>`}</div></header>`;
 if(!full)return cover;
 return `<article class="pressRead">${cover}<div class="pressCopy">
 <h3>${t('De la comparación a la práctica','From comparison to practice')}</h3>
 <p>${t('Elegí «Probar con un perfil de ejemplo» y avanzá hasta la comparación. Podés abrir los requisitos originales de cada aviso y elegir una habilidad para empezar.','Select “Try a sample profile” and continue to the comparison. Open the original requirements for each listing and choose a skill to practice.')}</p>
 <p>${t('Si reservás dos horas por sesión, podés repartir la práctica inicial así.','Here’s how to plan your first practice sessions in two-hour blocks.')}</p>
 <ul>${['query','dashboard'].map((k,i)=>`<li><strong>${i?'Power BI':'SQL'} · ${hours(k)} h</strong> · ${Math.ceil(hours(k)/2)} ${t('sesiones de 2 horas','two-hour sessions')}</li>`).join('')}</ul>
 <aside>${t('Los tiempos orientan tu primera práctica. El tiempo para dominar cada herramienta depende de tu experiencia.','These estimates cover introductory practice. Time to proficiency depends on your experience.')}</aside>
 <h3>${t('Acceso desde Merry Shipmas','Opening JobTree inside Merry Shipmas')}</h3>
 <p>${t('Durante la prueba, @duc-34 tuvo que abrir otra pestaña. Actualizamos los permisos para que Merry Shipmas pueda mostrar JobTree en la misma pantalla de evaluación.','During testing, @duc-34 had to open a new tab. We updated permissions so Merry Shipmas can display JobTree inside the evaluation page.')}</p>
 <button class="secondary" data-news="0">← ${t('Volver a noticias','Back to news')}</button></div></article>`;
}
function newsPhoto(n,article=false){
 const pose=(article?[3,2,3,2]:[2,1,2,1])[n],mobile=[1,3,1,3][n];
 return `<img class="newsPhoto" src="tutoriales/news-${n}.webp" width="764" height="508" alt="" decoding="async" ${n?'loading="lazy"':''}><picture class="newsCast"><source media="(max-width:760px)" srcset="tutoriales/pose-${n}-${article?pose:mobile}.webp"><img src="tutoriales/pose-${n}-${pose}.webp" alt="" decoding="async"></picture>`;
}
function newsIllustration(n){
 const stars=Array.from({length:88},(_,i)=>`<circle cx="${(i*113+27)%480}" cy="${i*i*31%277}" r="${i%5===0?1.7:.85}"/>`).join('');
 return `<svg class="pressArt art${n}" viewBox="0 0 480 280" aria-hidden="true"><g fill="currentColor" opacity=".45">${stars}</g><g class="pressGlow" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${newsArt[n]}</g></svg>`;
}
function pressData(){
 const t=pick;
 return [
 [t('Radar Global','Global Radar'),t('¿Remoto desde dónde?','Remote from where?'),
 t('Buscás editar videos desde Alemania. Una oferta dice “remoto”, pero exige vivir en otro país. Ahora podés definir ambos criterios antes de buscar.','You want to edit videos from Germany. A remote listing turns out to require living in another country. Now you can set both criteria before searching.'),
 t('Alemania · Remoto · Video Editor','Germany · Remote · Video Editor'),
 t('Elegí Alemania como ubicación y remoto como modalidad. Después buscá “Video Editor”. Al separar estos datos, podés cambiar el país sin tener que volver a contar lo que sabés hacer.','Select Germany as the location and remote as the work arrangement. Search for “Video Editor”. Keeping these settings separate lets you change countries without rewriting your goal.'),
 t('Cómo leer una búsqueda sin resultados','What an empty search means'),
 t('Revisá cuántas fuentes respondieron. Si una quedó fuera de línea, sus avisos no se pudieron comprobar. Probá ampliar la búsqueda a más empresas o comparar con otra modalidad.','Check how many sources responded. If one was offline, its listings could not be checked. Try more employers or compare results with another work arrangement.'),
 t('Antes de postularte, abrí el original y confirmá residencia, huso horario y permiso de trabajo.','Before applying, check the original for residency, time zone and work authorization.')],
 [t('Perfil profesional','Career profile'),t('Una palabra en tu CV puede cambiar de sentido','One word can change the whole search'),
 t('Una prueba nos llevó de la publicidad digital a un depósito. El origen del desvío fue una sola palabra en inglés, “inventory”.','A test took us from digital advertising to warehouse work. The detour started with a single word, “inventory”.'),
 t('Inventario publicitario ≠ stock físico','Ad inventory ≠ warehouse stock'),
 t('En publicidad, el inventario puede ser espacio disponible para anuncios. Si el sistema selecciona gestión de stock, empieza a recomendar puestos de logística. Ahora se tiene en cuenta la expresión completa antes de sugerir esa habilidad.','In advertising, inventory can mean available ad space. Selecting stock management could steer a search toward logistics. JobTree now checks the phrase before suggesting that skill.'),
 t('Qué hiciste vos y qué hacía tu empresa','Your work and your employer’s work'),
 t('“Mi empresa usa Python” y “automaticé reportes con Python” aportan evidencias distintas. En la lectura del PDF podés revisar los fragmentos, desmarcar habilidades y conservar las que reconocés como propias.','“My company uses Python” and “I built reports with Python” give different evidence. Review the passages from your PDF, uncheck skills and keep the ones you recognize as your own.'),
 t('Abrí Mi experiencia, importá el PDF de LinkedIn y revisá las sugerencias antes de generar el árbol.','Open My experience, import your LinkedIn PDF and review the suggestions before building your tree.')],
 [t('Análisis de avisos','Listing review'),t('Once avisos, un mismo cargo. ¿Cuántos eran empleos?','Eleven listings, one title. How many looked like jobs?'),
 t('Buscamos “Managing Director” en Alemania. El primer resultado proponía invertir entre 40.000 y 80.000 euros para entrar en el negocio.','We searched for “Managing Director” in Germany. The first result proposed investing €40,000 to €80,000 to buy into the business.'),
 t('Lo que el título dejaba afuera','What the title left out'),
 t('Ocho avisos compartían el mismo extracto. Pedían construir una práctica propia y conseguir clientes. Los separamos del árbol principal para que puedas decidir si te interesa trabajar de esa forma.','Eight listings shared the same excerpt. They asked applicants to build their own practice and win clients. We separated these from the main tree so you can decide whether that arrangement suits you.'),
 t('Los dos puestos que quedaron','The two roles left to review'),
 t('Uno pedía experiencia en salud animal. El otro buscaba a alguien capaz de ampliar una empresa de servicios profesionales. La experiencia en dirección era relevante para ambos, pero quedaban requisitos específicos por confirmar.','One sought animal health experience. The other needed someone who could scale a professional services business. Executive experience mattered for both, but specific qualifications still needed checking.'),
 t('Son resultados de una prueba puntual. La clasificación es orientativa. Usá “Analizar avisos” para revisar las citas y contrastalas con el original.','These are findings from one test. Classifications are tentative. Use “Review listings” to see quotes and compare them with the originals.')],
 [t('Experiencia de uso','Getting started'),t('Una bienvenida que habla tu idioma','A welcome in your language'),
 t('¿Querés ver cómo funciona JobTree antes de cargar tus datos? El personaje que se asoma en la portada señala dónde empezar.','Curious about JobTree before adding your details? The character peeking over the welcome screen points the way.'),
 t('Una pista en el título','A hint in the headline'),
 t('Pasá el mouse por el título para ver un adelanto silencioso. Hacé clic o tocá el botón para abrir la presentación. Podés retroceder diez segundos o ajustar la velocidad entre 0,5× y 2×.','Hover over the title for a silent preview. Click or tap to open the tour. Jump back ten seconds or set playback speed from 0.5× to 2×.'),
 t('Elegí la guía que necesitás','Pick the guide you need'),
 t('Beginner te acompaña si todavía no sabés qué buscar. Pro muestra cómo comparar puestos. Formación te ayuda a elegir qué estudiar después de identificar una brecha.','Beginner helps when you’re unsure what to search for. Pro shows how to compare roles. Learning helps you choose what to study after identifying a gap.'),
 t('Cambiá el idioma en la portada para ver las tres guías y la presentación en español o inglés.','Switch languages on the home screen to see all three guides and the tour in English or Spanish.')]];
}
function radarCredit(full=false){
 const title=pick('Gracias a @mr-rojin7','Thanks to @mr-rojin7');
 const detail=pick('Al buscar trabajo de edición de video en Pro, recibió resultados de Estados Unidos y pidió poder elegir Alemania y trabajo remoto antes de buscar. En la V2 podés combinar país y modalidad desde el inicio.','When searching for video editing work in Pro, @mr-rojin7 saw US results and asked to select Germany and remote work before searching. In V2 you can set both filters up front.');
 return full?`<aside class="radarCredit"><strong>${title}</strong><p>${detail}</p></aside>`:`<p class="creditLine">${title} · ${pick('Sugerencia de la comunidad','Community feedback')}</p>`;
}
function releaseDemo(idx,patch=-1){
 const t=pick;
 const filmTitle=[t('Alemania y remoto · 26 s','Germany and remote work · 26s'),t('Del PDF a una oferta · 54 s','From PDF to a listing · 54s'),t('Cómo leer los 11 avisos · 26 s','Reviewing 11 listings · 26s'),t('Tu primera visita · 20 s','Your first visit · 20s')][idx];
 const comparisons=[
 ['Video Editor','Video Editor','País sin definir','Any country','Alemania · Remoto','Germany · Remote'],
 ['Advertising inventory','Advertising inventory','Gestión de stock','Stock management','Publicidad digital','Digital advertising'],
 ['Managing Director','Managing Director','11 avisos juntos','11 mixed listings','2 empleos posibles','2 possible jobs'],
 ['Tutoriales','Tutorials','6 guías mezcladas','6 mixed guides','3 en tu idioma','3 in your language']
 ];
 const special={
 1:['Radar Global','Radar Global','Cobertura incierta','Unclear coverage','Fuentes consultadas','Sources checked'],
 3:['Perfil ejecutivo','Executive profile','Lista de habilidades','List of skills','Managing Director','Managing Director'],
 5:['ASI1 Mini','ASI1 Mini','Título coincidente','Matching title','Cita del aviso','Quoted evidence'],
 7:['JobTree AI','JobTree AI','Una aparición','One appearance','Tres posiciones','Three positions']
 };
 const [es,en,a,b,c,d]=special[patch]||comparisons[idx];
 const steps=[
 [t('Ubicación','Location'),t('Modalidad','Arrangement'),t('Fuentes','Sources')],
 [t('Perfil','Profile'),t('Evidencia','Evidence'),t('Cargos','Roles')],
 [t('Aviso','Listing'),t('Clasificación','Classification'),t('Revisión','Review')],
 [t('Idioma','Language'),t('Adelanto','Preview'),t('Guía','Guide')]
 ][idx];
 const before=t('Antes','Before'),after=t('Ahora','Now');
 return `<div class="releaseLab">
 <div class="labFlow">${steps.map(x=>'<span>'+x+'</span>').join('')}</div>
 <small>${t('Comparación ilustrativa','Illustrative comparison')}</small>
 <div class="labCompare"><div><b>${t(es,en)}</b><strong>${t(a,b)}</strong></div><div><b>${t(es,en)}</b><strong>${t(c,d)}</strong></div></div>
 <label class="labSlide">${before}<input type="range" min="0" max="100" value="100" aria-label="${before} / ${after}" aria-valuetext="${after}">${after}</label>
 ${idx===2?`<div class="labTry"><h4>${t('Probá cambiar una frase del aviso','Try changing one line in the listing')}</h4>
 <select aria-label="${t('Condición de ejemplo','Example condition')}">
 <option value="Full-time role">${t('Jornada completa','Full-time role')}</option>
 <option value="Build your own practice">${t('Desarrollá tu práctica independiente','Build your own practice')}</option>
 <option value="Personal investment required">${t('Se requiere inversión personal','Personal investment required')}</option>
 <option value="More information soon">${t('Más información próximamente','More information soon')}</option></select>
 <output aria-live="polite"></output><p>${t('Ejemplo con las reglas locales. No modifica tu perfil ni consume crédito.','Local rules demo. Your profile stays unchanged and no credit is used.')}</p></div>
 <details><summary>${t('Resultados de la prueba en Alemania','German test results')}</summary><p>${t('En una búsqueda respondieron 65 de 65 fuentes. Los 11 avisos devueltos venían de Himalayas. ASI1 Mini devolvió 11 citas localizadas en sus extractos.','In one search, 65 of 65 sources responded. All 11 listings came from Himalayas. ASI1 Mini returned 11 quotes found in their excerpts.')}</p><p>${t('La segunda revisión usó 4.962 tokens. Se verificó la presencia de las citas, no la precisión de todas las conclusiones.','The second review used 4,962 tokens. We checked the presence of the quotes, not the accuracy of every conclusion.')}</p></details>`:''}
 <div class="labFilm"><img src="tutoriales/peek.webp" alt=""><strong>${filmTitle}</strong> · ${language==='es'?'Español':'English'}</div>
 <video controls playsinline preload="metadata" aria-label="${filmTitle}" src="tutoriales/News-${idx}-${language.toUpperCase()}.mp4#t=0.4"></video></div>`;
}
function activateLab(lab){
 const slider=lab.querySelector('input');
 slider.oninput=()=>{
  const value=Number(slider.value);
  lab.querySelector('.labCompare').style.setProperty('--portion',value+'%');
  slider.setAttribute('aria-valuetext',value===100?pick('Ahora','Now'):value===0?pick('Antes','Before'):value+'% '+pick('actual','current'));
 };
 const select=lab.querySelector('select');
 if(select){
  select.onchange=()=>{
   const {kind}=validateOpportunity({title:'Managing Director',excerpt:select.value});
   lab.querySelector('output').textContent='Managing Director → '+pick(...opportunityKinds[kind]);
  };
  select.onchange();
 }
}
function beginnerRelease(){
 const t=pick,lang=t('ES','EN');
 const chapters=[[0,'Empezar con Enter','Start with Enter'],[17.2,'La meta','The goal'],[34.72,'Experiencia','Experience'],[50.24,'Nivel de Excel','Excel skills'],[69.08,'Primer puesto','First role'],[96.28,'Certificaciones','Certifications'],[120.8,'Horas de estudio','Study time'],[132.4,'Resumen','Summary'],[139.56,'Borrador','Draft'],[148.68,'Revisión','Review']];
 return `<section class="nicoFilm"><div><small>BEGINNER · ${t('ANTES Y DESPUÉS','BEFORE & AFTER')} · 2:40</small>
 <h3>${t('Nico quiere ser gerente de marketing. ¿Por dónde empieza?','Nico wants to be a marketing manager. Where does he start?')}</h3>
 <p>${t('Antes, al describir una tarea, Nico podía perder su objetivo. Ahora Beginner conserva la meta y usa su experiencia ayudando con redes para sugerir un primer puesto de asistente.','Describing a task used to send Nico away from his goal. Now Beginner keeps it in view and uses his social media experience to suggest an assistant role as a first step.')}</p>
 <p>${t('También puede corregir su nivel de Excel, consultar qué significa PMP y retomar el borrador en el mismo navegador.','He can also correct his Excel level, ask what PMP means and resume his draft in the same browser. The final specialist review is simulated.')}</p></div>
 <video controls playsinline preload="metadata" aria-label="${t('La historia de Nico','Nico’s story')}" poster="tutoriales/Nico-${lang}.jpg" src="tutoriales/Nico-${lang}.mp4"></video>
 <div class="nicoCuts">${chapters.map(([s,es,en])=>`<button type="button" data-seek="${s}"><b>${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}</b> ${t(es,en)}</button>`).join('')}</div></section>`;
}
function patchClip(n,title){
 const base='tutoriales/update-'+String(n).padStart(2,'0')+'-'+language.toUpperCase();
 return `<figure class="updateShot"><button type="button" aria-label="${pick('Ampliar','Enlarge')} · ${html(title)}" aria-expanded="false"><video muted playsinline preload="none" poster="${base}.webp" data-clip="${base}.mp4"></video><span>${pick('Ver en movimiento','Watch demo')} ↗</span></button></figure>`;
}
const releaseTips=[
 ["Abrí el globo en Pro, escribí una respuesta y tocá las flechas diagonales antes de enviarla. El texto te espera en Beginner.", "Open the bubble in Pro, type a reply and select the diagonal arrows before sending. Your draft follows you into Beginner."],
 ["Buscá Logística en Explorar y alterná las dos vistas del árbol. Volvé al árbol completo para comparar los requisitos antes de postularte.", "Search for Logistics in Explore and switch between the two tree views. Return to the full tree to compare requirements before applying."],
 ["Desde el inicio, elegí Express para cargar tu CV. Si preferís responder preguntas, entrá por Inmersiva y elegí Beginner.", "Choose Express on the home screen to upload a résumé. For guided questions, choose Immersive and then Beginner."],
 ["Si podés ir a la oficina algunos días, probá combinar híbrido y remoto. Dejá presencial sin marcar para excluir esa modalidad.", "If you can commute some days, select both hybrid and remote. Leave on-site unchecked to exclude it."],
 ["Elegí una región para explorar varios mercados o un país para acotar la búsqueda. Revisá el destino antes de cargar el CV.", "Select a region to explore several markets or a country to narrow your search. Check your destination before uploading."],
 ["Si el PDF es una imagen escaneada, elegí Pegar texto del perfil e incluí el puesto, las tareas y las herramientas que usaste.", "For a scanned PDF, choose Paste profile text and include your role, responsibilities and tools."],
 ["En Explorar, elegí Alemania y Remoto. Buscá Video Editor y revisá si el empleador pide residencia en una zona concreta.", "In Explore, choose Germany and Remote. Search for Video Editor and check whether the employer requires residence in a specific area."],
 ["En Express, abrí el detalle por fuente para distinguir una consulta fallida de una que devolvió cero avisos. Ampliá la búsqueda si quedan fuentes.", "In Express, open the source breakdown to distinguish failed requests from searches with zero listings. Expand the search if sources remain."],
 ["Compará una herramienta mencionada en un curso con una usada en un proyecto. Buscá la tarea concreta que respalda la habilidad.", "Compare a tool mentioned in a course with one used on a project. Look for the task that supports the skill."],
 ["Elegí un camino y usá Volver a los caminos para probar otro con el mismo CV. Compará qué puestos aparecen en cada búsqueda.", "Choose a path and use Back to paths to try another with the same résumé. Compare the jobs each search returns."],
 ["Si una oferta pide capital propio, revisá la inversión y la remuneración antes de tratarla como un empleo asalariado.", "If a posting requires your own capital, check the investment and compensation before treating it as a salaried job."],
 ["Contrastá la cita destacada con el texto original. Una frase sobre coordinar proyectos no demuestra por sí sola experiencia en un sector específico.", "Check the highlighted quote against the original listing. Coordinating projects alone does not establish experience in a specific industry."],
 ["Cambiá el idioma en la pantalla de modos y revisá los tutoriales debajo de Beginner y Pro. Los videos siguen el idioma del sitio.", "Switch languages on the mode screen and check the tutorials below Beginner and Pro. The videos follow the site language."],
 ["Pasá el cursor sobre la pregunta de inicio, retiralo y esperá unos segundos. También podés abrir la introducción con el botón de reproducción.", "Hover over the opening question, move away and wait a few seconds. You can also open the introduction with the play button."],
 ["En Explorar, abrí Radar Global para revisar las fuentes disponibles. Un enlace de consulta manual requiere que abras el portal.", "Open Global Radar in Explore to review available sources. Manual links require you to open the job board yourself."],
 ["En el árbol completo, abrí Requisitos y fuente. Compará qué pide la empresa con la experiencia que figura en tu perfil.", "In the full tree, open Requirements and source. Compare the employer’s requirements with your profile."],
 ["En Beginner, escribí una meta y presioná Enter para enviarla. Usá Mayús + Enter para agregar otra línea.", "Type a goal in Beginner and press Enter to send it. Use Shift + Enter for a new line."],
 ["Probá escribir «Quiero ser gerente de marketing». Revisá que la guía conserve esa meta cuando le cuentes qué estás estudiando.", "Try typing “I want to be a marketing manager.” Check that the guide keeps this goal when you describe your studies."],
 ["Separá la duración de cada tarea. Por ejemplo, seis meses en ventas y dos ayudando con redes. Revisá los períodos detectados.", "Give each task its own duration. Try six months in sales and two helping with social media. Review the periods the guide picked up."],
 ["Si todavía necesitás ayuda con las fórmulas, indicá ese nivel. Revisá qué práctica queda pendiente en tu plan.", "If you still need help with formulas, choose that level. Check which practice tasks remain in your plan."],
 ["Si dudás entre varios puestos, describí una tarea que te gustaría hacer, como crear campañas. Compará el paso sugerido con tu meta.", "If you are unsure about job titles, describe a task you would enjoy, such as creating campaigns. Compare the suggested step with your goal."],
 ["Preguntá «¿Qué significa PMP?» en el chat. Después de leer la explicación podés seguir respondiendo la pregunta pendiente.", "Ask “What does PMP mean?” in chat. After reading the explanation you can continue with the pending question."],
 ["Si tu disponibilidad cambia de cinco a tres horas por semana, editá esa respuesta y revisá el resumen antes de confirmar.", "If your availability drops from five to three hours a week, edit that answer and review the summary before confirming."],
 ["En el resumen de Nico, compará la meta de gerencia con el primer paso en redes sociales. Cada uno responde a un momento de su carrera.", "In Nico’s summary, compare the management goal with the first step in social media. Each belongs to a different stage of his career."],
 ["Abrí Chats y elegí Nuevo chat para explorar otra meta. Volvé a Chats y seleccioná la conversación anterior para continuar sin modificar tu perfil confirmado.", "Open Chats and choose New chat to explore a different goal. Select the earlier conversation in Chats to continue without changing your confirmed profile."],
 ["Antes de solicitar la revisión, comprobá tus horas y presupuesto. Contrastá las sugerencias con esos límites antes de seguir el plan.", "Before requesting a review, check your available hours and budget. Compare the suggestions with those limits before following the plan."],
 ["En Beginner podés responder paso a paso. Desde Pro podés explorar el mapa y consultar tu perfil cuando lo necesites.", "Answer questions step by step in Beginner. In Pro you can explore the map and review your profile whenever needed."],
 ["Guardá dos roles que te interesen y compará sus requisitos. Empezá por una habilidad que te sirva para ambos.", "Save two roles that interest you and compare their requirements. Start with a skill that helps you with both."]
];
const releaseExamples=[
 [
  "beginner",
  "Estás comparando puestos y te preguntás si tu experiencia alcanza para cambiar de área. Antes de salir del árbol, abrí la guía y contale qué tareas hacés hoy. Podés seguir mirando las ofertas mientras pensás la respuesta.",
  "You’re comparing roles and wondering if your experience is enough to change fields. Open the guide alongside the tree and describe what you do today. You can still read the listings while you think about your answer."
 ],
 [
  "compact-tree",
  "Una búsqueda de logística puede repartir puestos entre Gestión y Operaciones. Para distinguir un puesto de coordinación de uno de dirección, primero te conviene ver varios títulos juntos. Cuando uno te interesa, recién ahí necesitás leer la descripción completa.",
  "A logistics search can span Management and Operations. Seeing several titles together helps you distinguish coordination roles from management positions before you spend time reading the full descriptions."
 ],
 [
  "start",
  "Si tenés el CV a mano y querés ver oportunidades, empezá por Express. Si es tu primer empleo y todavía no sabés cómo describir tu experiencia, Beginner te permite empezar por lo que estudiás o lo que querés aprender.",
  "If your résumé is ready and you want to see openings, start with Express. If this is your first job and you’re still finding the words for your experience, Beginner lets you start with your studies or learning goals."
 ],
 [
  "arrangements",
  "Una persona que vive lejos de la oficina puede aceptar un encuentro semanal, pero no un viaje diario. Las combinaciones permiten expresar esa preferencia sin repetir la búsqueda. La frecuencia de los días presenciales depende de cada empresa.",
  "Someone living far from the office might accept a weekly meeting but not a daily commute. Combining work arrangements lets you express that preference in one search. Check the employer’s listing for the actual office schedule."
 ],
 [
  "destination",
  "Dónde querés trabajar y desde dónde se permite trabajar son preguntas distintas. Elegir una región sirve para explorar posibilidades. Si una oferta remota restringe la residencia a un país, esa condición sigue siendo importante.",
  "Your preferred market and where you’re allowed to work from are different questions. A region helps you explore possibilities. A remote employer may still require you to live in a specific country."
 ],
 [
  "express-profile",
  "El idioma del documento ayuda a interpretar el perfil. No demuestra que puedas trabajar en ese idioma. Si tu CV está en inglés y buscás trabajo en Argentina, podés conservar ambas elecciones sin cambiar el idioma de la interfaz.",
  "A résumé’s language helps interpret the document. It does not establish professional fluency. An English résumé and a job search in Argentina can coexist without changing the interface language."
 ],
 [
  "location",
  "Al buscar edición de video, @mr-rojin7 encontró un puesto real, pero los resultados se limitaban a Estados Unidos. Quería decidir antes de buscar si le servían oportunidades en Alemania o a distancia. Ese ejemplo motivó la separación de los dos filtros.",
  "When looking for video editing work, @mr-rojin7 found a real position but only saw US results. They wanted to choose Germany or remote work before starting the search. That feedback helped shape the two separate filters."
 ],
 [
  "coverage",
  "Un portal puede responder sin ofrecer puestos para tu zona. Otro puede tardar demasiado y quedar sin revisar. En el primer caso hay una respuesta. En el segundo, la cobertura queda incompleta y todavía puede haber oportunidades allí.",
  "One board might return no jobs for your area. Another may time out before it can be reviewed. The first gave an answer. The second leaves a gap in coverage and could still have opportunities."
 ],
 [
  "profile",
  "En publicidad digital, «inventory» puede referirse al espacio disponible para anuncios. En logística puede referirse a existencias físicas. La actividad descrita alrededor de esa palabra es la pista que permite distinguir ambos recorridos.",
  "In digital advertising, “inventory” can refer to available ad space. In logistics, it can mean physical stock. The surrounding task is what helps distinguish the two careers."
 ],
 [
  "paths",
  "Una misma persona puede dirigir proyectos, automatizar informes y coordinar proveedores. Buscar esas tres frases juntas oculta puestos que se anuncian con un título corto. Elegir un camino permite comparar cómo cambia el mercado para cada función.",
  "One person might manage projects, automate reporting and coordinate suppliers. Searching all three phrases together can miss jobs advertised under short titles. Choosing a path lets you compare demand for each function."
 ],
 [
  "opportunities",
  "En una prueba con once avisos de Managing Director en Alemania, dos parecían empleos, ocho proponían una actividad independiente y uno pedía inversión. Es un ejemplo concreto de por qué conviene mirar quién asume el riesgo económico.",
  "In a test of eleven Managing Director listings in Germany, two looked like jobs, eight proposed independent work and one required an investment. This example shows why it matters who carries the financial risk."
 ],
 [
  "review",
  "Dos ofertas de Project Manager pueden pedir experiencia muy distinta. Una puede exigir implementar un sistema de gestión y otra coordinar campañas. La cita te permite comprobar cuál de esas responsabilidades aparece realmente en el aviso.",
  "Two Project Manager listings can ask for very different experience. One might require implementing an enterprise system and the other coordinating campaigns. A quote lets you verify which responsibility actually appears in the posting."
 ],
 [
  "tutorials",
  "Si estás aprendiendo a usar Pro, es más fácil seguir el tutorial cuando los nombres de los botones coinciden con los que ves en pantalla. El selector de idioma también cambia las guías que aparecen en la portada.",
  "When learning Pro, a tutorial is easier to follow if its button names match your screen. The language selector also changes which guides appear on the welcome page."
 ],
 [
  "intro",
  "Es fácil pasar el cursor por el título mientras vas hacia otra opción. Si no abriste la introducción en ese momento, la pista visual vuelve a invitarte a verla cuando regresás a la pregunta de inicio.",
  "You might move across the title on your way to another option. If you skip the introduction then, the visual hint invites you to watch it again when you return to the opening question."
 ],
 [
  "sources",
  "Un portal generalista y la página de empleo de una empresa pueden publicar oportunidades diferentes. Revisar el directorio te permite decidir dónde vale la pena continuar, incluso cuando la empresa requiere una consulta manual.",
  "An aggregator and an employer’s own careers page can carry different openings. The directory helps you decide where to look next, even when a company requires a manual search."
 ],
 [
  "evidence",
  "Una vacante puede pedir tres años coordinando equipos y mencionar una certificación como deseable. Separar ambos datos ayuda a decidir si conviene explicar mejor una experiencia previa o investigar una formación adicional.",
  "A vacancy might require three years leading teams and list a certification as desirable. Separating the two helps you decide whether to explain prior work more clearly or investigate additional training."
 ],
 [
  "enter",
  "Nico escribió su objetivo y apretó Enter esperando una respuesta. En cambio se abrió otra ventana. Ahora el mensaje se procesa dentro de la conversación y la guía puede seguir preguntando por su punto de partida.",
  "Nico typed his goal and pressed Enter expecting a response. Another window opened instead. Now the message stays in the conversation so the guide can ask about his starting point."
 ],
 [
  "goal",
  "Decir «quiero dirigir un equipo» describe una aspiración, aunque todavía no sepas qué cargo buscar. La guía puede usar esa idea para conversar sobre tu situación actual antes de que elijas un puesto concreto.",
  "“I want to lead a team” describes an ambition even if you don’t know the job title yet. The guide can use that idea to discuss your current situation before you choose a specific role."
 ],
 [
  "experience",
  "Nico trabajó en un local de ropa durante seis meses y ayudó con redes durante dos. Si esas tareas se superponen, no equivalen a ocho meses de empleo. Importa revisar cuánto tiempo dedicó a cada actividad.",
  "Nico spent six months in a clothing store and two helping with social media. If the tasks overlapped, that doesn’t mean eight months of employment. It matters how long he spent on each activity."
 ],
 [
  "excel",
  "Cargar ventas en una planilla y decidir qué productos conviene reponer requieren distintos grados de autonomía. Indicar qué podés resolver sin asistencia ayuda a conservar en tu plan lo que todavía necesitás practicar.",
  "Entering sales in a spreadsheet and deciding which products to restock require different levels of independence. Describing what you can do without help keeps the right practice tasks in your plan."
 ],
 [
  "next-step",
  "Nico quería hacer publicidad y terminó mirando puestos de éxito del cliente. Al explicar que le interesaba crear campañas, pudo distinguir la tarea que quería probar de la responsabilidad que esperaba asumir en el futuro.",
  "Nico wanted to work in advertising but ended up looking at customer success jobs. Explaining his interest in campaigns helped separate the task he wanted to try from the responsibility he hoped to take on later."
 ],
 [
  "help",
  "Encontrar una sigla desconocida en medio de la guía puede hacerte pensar que necesitás una certificación para avanzar. Podés consultar su significado y después indicar si ya la tenés o si sigue siendo una opción para el futuro.",
  "An unfamiliar acronym during the interview can make a credential feel mandatory. Ask what it means, then indicate whether you already have it or might pursue it later."
 ],
 [
  "time",
  "Nico pensó que podría estudiar cinco horas por semana. Al revisar su agenda, le quedaban tres. Corregir ese dato le permite conservar lo que ya contó sobre sus estudios y su experiencia.",
  "Nico thought he could study five hours a week. After checking his calendar he found room for three. Editing that answer keeps the education and experience he already shared."
 ],
 [
  "management",
  "Ayudar con redes sociales puede ser un primer paso hacia una carrera en marketing. La gerencia sigue siendo la meta de Nico. Un puesto inicial le permite reunir ejemplos de campañas y resultados que podrá mostrar más adelante.",
  "Helping with social media can be a first step into marketing. Management remains Nico’s goal. An entry role gives him a chance to gather examples of campaigns and results he can share later."
 ],
 [
  "chats",
  "Podés explorar una carrera en análisis de datos y abrir otra conversación para evaluar logística. Cada charla conserva sus propias respuestas. Cambiar de chat te permite comparar ideas antes de decidir qué perfil aplicar en Pro.",
  "Explore data analysis in one conversation and consider logistics in another. Each chat keeps its own answers so you can compare directions before deciding which profile to apply in Pro."
 ],
 [
  "specialists",
  "Una formación puede encajar con tu objetivo y aun así ser inviable con tu presupuesto. La revisión conjunta ayuda a detectar tensiones entre el puesto que te interesa, las capacidades que ya tenés y el tiempo disponible para aprender.",
  "A course may fit your goal but exceed your budget. Reviewing the plan from several perspectives can surface conflicts between your target role, existing skills and study time."
 ],
 [
  "modes",
  "La guía sirve para ordenar tu experiencia cuando todavía no tenés claro por dónde empezar. El árbol sirve para recorrer opciones si ya conocés el área. Al confirmar tu perfil, podés continuar desde Pro.",
  "The guide helps organize your experience when you’re unsure where to start. The tree lets you explore if you already know your field. Confirm your profile to continue in Pro."
 ],
 [
  "learning",
  "Si dos puestos comparten un requisito, una misma actividad de formación puede ayudarte a explorar ambos. Guardarlos te permite volver a comparar las diferencias cuando hayas avanzado en tus estudios.",
  "When two roles share a requirement, one learning activity can help you explore both. Save the roles so you can compare their differences again as you progress."
 ]
];
function communityReleases(){
 const t=pick;
 return [{
  version:4,slug:'experience-gap',poster:'tutoriales/experience-gap-'+language+'.webp',
  title:t('¿Qué falta cuando ya tenés 2 de 2 herramientas?','What’s missing when you match 2 out of 2 tools?'),
  problem:t('@muse señaló que el 2/2 podía hacer pensar que Alex ya cumplía todos los requisitos de Stripe.','@muse pointed out that a 2/2 tool match could make Alex look fully qualified for Stripe.'),
  change:t('La comparación muestra en rojo cuánto tiempo de experiencia falta documentar. La simulación mantiene esa diferencia visible aunque sumes una herramienta.','The comparison highlights undocumented experience in red. That gap stays visible when you simulate adding a tool.'),
  example:t('Alex tiene un año de experiencia y Stripe pide cinco. Al simular SQL, las herramientas en común pasan de una a dos. Siguen faltando cuatro años por acreditar. Las seis horas de práctica sirven para empezar. Para demostrar SQL avanzado, probá optimizar consultas y usar funciones de ventana sin ayuda.','Alex has one year of experience and Stripe asks for five. Simulating SQL brings the tool count from one to two. Four years remain undocumented. Six hours of practice are a starting point. To demonstrate advanced SQL, try optimizing queries and using window functions independently.'),
  tip:t('@shi destacó el antes y el después. Conservamos el desglose de lo que tenés, lo que falta y lo que queda por confirmar. Con tu propio CV, si faltan fechas o el aviso admite alternativas, revisá los requisitos originales.','@shi valued the before-and-after view. We kept the breakdown of what you have, what’s missing and what needs confirmation. If your résumé lacks dates or a listing allows alternatives, check the original requirements.')
 },{
  version:3,slug:'practice-and-embed',poster:'tutoriales/demo66-Horizontal-'+t('ES','EN')+'.jpg',
  title:t('Planificá tu primera práctica','Plan your first practice session'),
  problem:t('@duc-34 tuvo que abrir JobTree en otra pestaña y pidió una estimación por habilidad.','@duc-34 had to open JobTree in another tab and asked for time estimates per skill.'),
  change:t('Actualizamos los permisos de integración con Merry Shipmas y agregamos tiempos estimados de práctica inicial.','We updated embedding permissions for Merry Shipmas and added starter practice estimates.'),
  example:t('En Express, el ejemplo propone tres sesiones de dos horas para SQL o cuatro para Power BI.','The Express sample suggests three two-hour sessions for SQL or four for Power BI.'),
  tip:t('Podés consultar los requisitos originales antes de elegir qué practicar.','You can check the original requirements before choosing what to practice.')
 }];
}
function releaseStatus(version){
 return version===4?pick('Publicada','Published'):version===3?pick('Publicada','Published'):pick(...releaseHistory[2-version].status);
}
function releaseArticle(item){
 const {title,problem,change,tip,example,version,poster,video,slug}=item,t=pick;
 return `<article class="releaseArticle">
 ${version===4?'':`<div class="patchHero"><img src="${poster}" alt="${html(title)}"></div>`}
 <div class="pressCopy"><small>JOBTREE AI · V${version} · ${releaseStatus(version)}</small>
 <h2 id="modalTitle">${title}</h2>
 <p class="pressLead">${change}</p>
 ${version===4?`<a class="gapCapture" href="${poster}" target="_blank" rel="noopener"><img src="${poster}" alt="${t('Simulación de SQL. A SpaceX le falta acreditar un año y a Stripe cuatro, incluso con 2/2 herramientas.','SQL simulation. One year remains undocumented for SpaceX and four for Stripe, even with 2/2 tools.')}"><span>${t('Ampliar captura','Enlarge screenshot')} ↗</span></a>`:''}
 <h3>${t('En la práctica','In practice')}</h3><p>${example}</p>
 <h3>${version>=2?t('Qué cambió','What changed'):t('Cómo empezar','Getting started')}</h3><p>${problem} ${tip}</p>
 ${slug==='location'?radarCredit(true):''}
 ${video?`<h3>${t('Mirá la demostración','Watch the demo')}</h3><video controls playsinline preload="none" poster="${poster}" src="${video}" aria-label="${html(title)}"></video>`:''}
 <button class="secondary" data-news="1">← ${t('Volver a versiones','Back to releases')}</button></div></article>`;
}
function patchList(slug){
 const t=pick;
 const fixes=[
 [4,0,t('Ubicación y modalidad','Location and work arrangement'),t('“Remoto” dejaba abierta la pregunta de desde qué país se podía trabajar.','Remote work left the country of residence unclear.'),t('Elegí región y modalidad por separado antes de buscar. Confirmá las condiciones en el aviso.','Set region and work arrangement separately before searching. Confirm eligibility in the listing.')],
 [0,0,t('Cobertura de Radar Global','Global Radar coverage'),t('Una fuente sin respuesta podía pasar por una búsqueda sin vacantes.','An unavailable source could look like a search with no jobs.'),t('El resumen distingue fuentes consultadas y respuestas. Podés ampliar la búsqueda a más empresas.','The summary separates sources checked from responses. You can search additional employers.')],
 [1,1,t('Lectura del perfil','Profile review'),t('Las palabras sueltas podían atribuirte habilidades de otra industria.','Isolated keywords could suggest skills from an unrelated industry.'),t('La expresión “advertising inventory” deja de activar gestión de stock. Las menciones sin evidencia se muestran para revisión.','“Advertising inventory” no longer triggers stock management. Mentions without evidence are flagged for review.')],
 [5,1,t('Del perfil a un cargo','From profile to role'),t('La búsqueda podía recibir una lista de habilidades como si fuera el nombre de un puesto.','Search could interpret a list of skills as a job title.'),t('Cuando hay cargos compatibles, podés elegir uno antes de consultar el mercado y ver nombres equivalentes en otros idiomas.','When matching roles are available, choose one before searching and see equivalent titles in other languages.')],
 [2,2,t('Tipo de oportunidad','Opportunity type'),t('Una propuesta de inversión podía encabezar una búsqueda de empleo.','A buy-in could lead the job results.'),t('Las prácticas independientes, emprendimientos e inversiones tienen secciones propias. Los vínculos dudosos quedan por confirmar.','Independent work, ventures and investments have their own sections. Unclear arrangements remain available for review.')],
 [1,2,t('Segunda opinión con ASI1 Mini','ASI1 Mini review'),t('Compartir un título no garantiza que tengas la especialización pedida.','A matching title does not establish specialist experience.'),t('Analizá hasta 12 avisos por vez. Se envían categorías del perfil y extractos, y se comprueba que cada cita figure en el texto. Consume crédito de IA.','Review up to 12 listings at a time. Profile categories and excerpts are sent, and each quote is checked against the text. Uses AI credit.')],
 [3,3,t('Tutoriales por idioma','Tutorial language'),t('Las guías duplicadas en dos idiomas ocupaban espacio en la portada.','Duplicate guides in two languages took up room on the home screen.'),t('Se muestran las tres guías del idioma activo. El diseño se adapta a la altura de la pantalla.','Only the three guides in the selected language appear. The layout adapts to screen height.')],
 [3,3,t('La pista vuelve a aparecer','The hint returns'),t('Después de pasar el mouse, el personaje desaparecía definitivamente.','The character disappeared permanently after the first hover.'),t('Alterna tres posiciones y vuelve después del adelanto o de cerrar la presentación.','It cycles through three positions and returns after previewing or closing the tour.')]];
 fixes.push(
 [0,0,t('Elegí las fuentes','Choose your sources'),t('No podías priorizar portales ni empresas.','You could not prioritize sources.'),t('Explorá el directorio de 700 entradas o priorizá hasta seis tableros compatibles. El directorio incluye enlaces de consulta manual.','Browse 700 directory entries or prioritize up to six supported job boards. Some sources are manual links.')],
 [2,2,t('Del aviso a la evidencia','From listing to evidence'),t('El título no explicaba qué te faltaba.','A title alone did not show your gaps.'),t('Abrí los requisitos y contrastá estudios, experiencia, habilidades y datos pendientes con los extractos originales.','Open requirements to compare education, experience, skills and missing information against the original excerpts.')],
 [5,1,t('Enter continúa la charla','Enter keeps the conversation going'),t('Escribir una meta podía abrir una búsqueda.','Typing a goal could open a search.'),t('Beginner registra la meta y pregunta por tu situación.','Beginner records your goal and asks where you are starting from.')],
 [5,1,t('Una meta en tus palabras','A goal in your own words'),t('La aspiración podía quedar limitada al catálogo.','Your goal could be limited to the catalog.'),t('Podés decir a qué puesto aspirás aunque no sepas por dónde empezar.','Describe your dream role even if you are unsure where to start.')],
 [1,1,t('Tu experiencia, dato por dato','Your experience in detail'),t('Del relato de Nico solo quedaba Excel.','Only Excel survived Nico’s introduction.'),t('Revisá estudios, meses por tarea y herramientas. Quitá lo que no corresponda.','Review studies, months per task and tools. Remove incorrect details.')],
 [1,1,t('¿Qué podés hacer en Excel?','What can you do in Excel?'),t('Mencionar Excel podía darlo por aprendido.','Mentioning Excel could count as mastery.'),t('Elegí entre cargar datos, usar fórmulas con ayuda o analizar sin ayuda. Solo el último nivel cuenta como dominio.','Choose data entry, assisted formulas or independent analysis. Only the last counts as mastery.')],
 [5,1,t('Cambiar de idea sin perder la meta','Refine your next step'),t('Un «no sé» podía dejar otras opciones por delante.','An uncertain answer could leave unrelated suggestions first.'),t('Al aclarar la tarea se actualiza la sugerencia. Para Nico, publicidad en Instagram lleva a explorar redes sociales.','Clarifying the task refreshes the suggestion. Instagram ads lead Nico toward social media work.')],
 [1,1,t('Ayuda dentro de la guía','Help inside the guide'),t('PMP llevaba a Pro y las acciones secundarias desplazaban las respuestas.','PMP sent you to Pro and secondary actions crowded out replies.'),t('La guía explica PMP en tu idioma. Podés seguir sin certificados y desplegar Más opciones cuando quieras.','PMP is explained in your language. Continue without certifications and expand More options when needed.')],
 [3,3,t('Tiempo y progreso','Time and progress'),t('Las marcas no indicaban cuántas respuestas faltaban.','Stage markers did not show remaining answers.'),t('Ves la etapa y el total pendiente. Podés ajustar tus horas y seguir con los demás datos.','See your stage and remaining total. Edit weekly hours without losing other answers.')],
 [5,1,t('Una ruta hacia la gerencia','A path toward management'),t('El puesto explorado reemplazaba la aspiración.','The role you explored replaced the original goal.'),t('El resumen distingue meta y primer paso. En marketing propone practicar una campaña y verificar experiencia de coordinación.','Review shows both goal and first step. The marketing path suggests a campaign and asks you to check coordination experience.')],
 [1,1,t('Un chat para cada objetivo','A chat for each goal'),t('Para explorar otra meta tenías que reiniciar la charla.','Exploring another goal meant restarting the conversation.'),t('En Chats, elegí Nuevo chat o retomá otro en la pregunta donde lo dejaste. El navegador guarda las respuestas estructuradas. Los mensajes originales duran hasta que recargues o cierres la pestaña.','Open Chats to start a new conversation or pick up at the last question. Your browser saves structured answers. Original messages last until you reload or close the tab.')],
 [2,1,t('Revisión con especialistas','Specialist review'),t('La ruta no tenía una revisión conjunta.','The plan lacked a joint review.'),t('Opcionalmente, perfil, mercado y formación revisan la ruta y un supervisor contrasta sus propuestas. Usa IA. La demo ilustra el proceso.','Optionally, profile, market and learning specialists review the plan before a supervisor checks it. Uses AI. The demo illustrates the process.')]
 );
 const released=[[5,1,'Beginner + Pro',t('Podés empezar con preguntas guiadas o ir directo al árbol.','Start with guided questions or go straight to the tree.'),t('Ambos modos comparten tu perfil en el navegador.','Both modes share your profile in the browser.')],[1,1,t('Comparación y formación','Comparison and learning'),t('Compará requisitos entre roles y guardá los que te interesan.','Compare role requirements and save your favorites.'),t('Usá las brechas detectadas para elegir qué estudiar.','Use skill gaps to decide what to learn next.')]];
 const entry=[
  ['guide',0,t('Beginner flota sobre Pro','Beginner floats over Pro'),t('Si te surgía una duda al mirar ofertas, tenías que salir de Pro para seguir la charla guiada.','If a question came up while browsing jobs, you had to leave Pro to continue the guided chat.'),t('Abrí el globo de la esquina inferior derecha y conversá con la guía junto al árbol. Minimizalo para seguir mirando ofertas o usá las flechas diagonales para abrir Beginner sin perder lo que estás escribiendo.','Open the bubble at the bottom right to chat alongside the tree. Minimize it to keep browsing or use the diagonal arrows to open Beginner without losing what you’re typing.')],
  ['compact',0,t('Árbol contraído','Compact tree'),t('Las fichas completas ocupaban tanto espacio que costaba comparar varios puestos de una misma rama.','Full job cards took up so much room that it was hard to compare roles on the same branch.'),t('En los resultados de Explorar, elegí Árbol contraído entre Árbol y Lista. Cada tarjeta muestra el puesto, la empresa, la ubicación, la modalidad y la fuente. Tocá cualquier parte para abrir el aviso original en otra pestaña.','In Explore results, choose Compact tree between Tree and List. Each card shows the role, employer, location, work arrangement and source. Select anywhere on the card to open the original listing in a new tab.')],
  [0,0,t('Una nueva entrada a JobTree','A new way into JobTree'),t('La primera decisión era entre Beginner y Pro.','The first choice was between Beginner and Pro.'),t('Elegí Express para empezar con tu perfil o Inmersiva para entrar a Beginner y Pro. También podés probar un perfil de ejemplo.','Choose Express to start with your profile or Immersive to open Beginner and Pro. You can also try a sample profile.')],
  [1,0,t('Siete formas de viajar','Seven ways to travel'),t('El selector permitía una sola modalidad o todas.','You could select one work arrangement or all of them.'),t('Combiná presencial, híbrido y remoto. Bati Trucho cambia de vehículo según tu elección.','Combine on-site, hybrid and remote work. Bati Trucho changes vehicles to match your choice.')],
  [2,0,t('Primero, el destino','Choose your destination first'),t('Era fácil pasar por alto el país al subir el CV.','It was easy to miss the country selector while uploading a résumé.'),t('Elegí un país, una región o todo el mundo antes de cargar tu perfil. La búsqueda conserva tu combinación de modalidades.','Pick a country, a region or the whole world before adding your profile. Search keeps your chosen work arrangements.')],
  [3,0,t('Tu perfil en Express','Your profile in Express'),t('Los filtros ocupaban espacio junto a la carga del archivo.','Search filters took up space next to the upload area.'),t('Revisá tu destino y modalidad en una línea. Usá Cambiar para editarlos y elegí entre cargar un PDF o pegar tu experiencia.','Review your destination and work arrangements in one line. Select Change to edit them, then upload a PDF or paste your experience.')]
 ];
 const groups=[[...entry,...fixes],released];
 const articles=groups.map((rows,i)=>rows.map(([art,id,title,problem,change],n)=>{
  const index=i?groups[0].length+n:n;
  const [key,es,en]=releaseExamples[index];
  const base='tutoriales/update-'+String(n-entry.length).padStart(2,'0')+'-'+language.toUpperCase();
  const poster=i?'tutoriales/news-'+id+'.webp':n<entry.length?'tutoriales/entry-'+art+'-'+language+'.webp':base+'.webp';
  return {title,problem,change,slug:key,version:2-i,tip:t(...releaseTips[index]),example:t(es,en),poster,video:!i&&n>=entry.length?base+'.mp4':''};
 }));
 const latest=communityReleases();
 if(slug)return latest.concat(articles.flat()).find(item=>item.slug===slug);
 return latest.map(r=>`<details class="releaseEntry" ${r.version===4?'open':''}><summary><span>V${r.version}</span> ${releaseStatus(r.version)} · ${t('Comunidad','Community')}</summary>
 <article class="patch isFix"><header><small>${r.version===4?'@muse · @shi':'@duc-34'}</small></header>
 <a class="patchLink" href="#updates/releases/${r.slug}" data-patch="${r.slug}"><img class="entryShot" src="${r.poster}" alt="${html(r.title)}"></a>
 <div><h3>${r.title}</h3><p>${r.problem}</p><p>${r.change}</p>
 <a class="patchLink" href="#updates/releases/${r.slug}" data-patch="${r.slug}">${t('Ver detalles','View details')} →</a></div></article></details>`).join('')+groups.map((rows,i)=>`<details class="releaseEntry"><summary><span>V${2-i}</span> ${t(...releaseHistory[i].status)} · ${rows.length+(i?0:1)} ${t('cambios','changes')}</summary>
 ${i?'':beginnerRelease()}
 ${rows.map(([art,id,title,problem,change],n)=>{
  const oldIndex=n-entry.length;
  const fix=!i&&[2,3,7].includes(oldIndex);
  const kind=i?t('Lanzamiento','Launch'):fix?t('Corrección','Fix'):t('Mejora','Improvement');
  return `<article class="patch ${fix?'isFix':i?'isLaunch':''}">
   <header><small>${kind} &nbsp; / &nbsp; ${String(n+1).padStart(2,'0')}</small></header>
   ${i?newsIllustration(art):oldIndex<0?`<figure class="updateShot"><button type="button" aria-expanded="false" aria-label="${html(title)}"><img class="entryShot" loading="lazy" src="tutoriales/entry-${art}-${language}.webp" alt="${html(title)}"><span>${t('Ampliar','Enlarge')} ↗</span></button></figure>`:patchClip(oldIndex,title)}
   <div><h3>${title}</h3>
   <p>${i?'':'<b>'+t('Antes','Before')+'</b> '}${problem}</p>
   <p>${i?'':'<b>'+t('Ahora','Now')+'</b> '}${change}</p>${!i&&oldIndex===0?radarCredit():''}
   <a class="patchLink" href="#updates/releases/${articles[i][n].slug}" data-patch="${articles[i][n].slug}">${t('Ver detalles','View details')} →</a></div>
  </article>`;
 }).join('')}</details>`).join('');
}
let updatesOrigin=null;
function showUpdates(route=location.hash){
 if(!updatesOrigin)updatesOrigin={title:document.title,y:scrollY,fromApp:!location.hash.startsWith('#updates')||history.state?.updatesOverlay===state.page};
 const d=$('dialog'),t=pick,items=pressData();
 const idx=newsIds.findIndex(slug=>route==='#updates/'+slug);
 const detail=route.startsWith('#updates/releases/')&&patchList(route.split('/')[2]);
 const versions=route==='#updates/releases'||!!detail;
 const overview=idx<0&&!versions;
 const label=t('Noticias','News'),notes=t('Versiones','Release notes');
 const back=versions?'#updates/releases':'#updates';
 const link=detail?route:idx>=0?'#updates/'+newsIds[idx]:back;
 const tabs=`<div class="newsTabs"><button data-news="0" aria-pressed="${overview}">${label}</button><button data-news="1" aria-pressed="${versions}">${notes}</button></div>`;
 const returnButton=detail?`<button type="button" class="newsClose newsBack" data-news="1">← ${t('Versiones','Releases')}</button>`:idx<0?'':`<button type="button" class="newsClose newsBack" data-news="0" aria-label="${t('Volver a noticias','Back to news')}"><span aria-hidden="true">←</span> ${t('Volver','Back')}<span class="backDestination">${t('a noticias','to news')}</span></button>`;
 const mast=`<div class="newsBar"><div class="newsBrand"><img src="marca.svg" width="26" alt=""><span class="newsName">JobTree AI /</span> ${t('Novedades',"What's new")}</div>${returnButton}</div>`;
 const title=detail?detail.title:idx===8?t('Caminos de Express','Express paths'):idx===7?t('Habilidades combinadas','Combined skills'):idx===6?t('La granja de agentes','The agent farm'):idx===5?t('Tiempo de práctica','Practice time'):idx===4?t('Lo que viene en JobTree','What’s coming to JobTree'):idx>=0?items[idx][1]:versions?notes:label;
 let body='';
 if(overview){
  body=`<header class="pressCover">${newsPhoto(0)}<div><small>V2 · ${t(...releaseHistory[0].status)}</small><h2 id="modalTitle">${items[0][1]}</h2><p>${items[0][2]}</p>${radarCredit()}<button class="primary" data-story="0">${t('Leer la noticia','Read story')} →</button></div></header>
  <div class="pressGrid">${items.slice(1).map(([cat,name],i)=>`<button class="pressCard" data-story="${i+1}">${newsPhoto(i+1)}<span><small>${cat} · V2</small><strong>${name}</strong><em>${t('Leer la nota','Read story')} →</em></span></button>`).join('')}</div>`;
  body=jobTreeWorldNews()+upcomingStory()+farmNews()+pathsNews()+skillNews()+`<header class="pressCover practiceCover"><img class="newsPhoto" src="${communityReleases()[0].poster}" alt=""><div><small>V4 · @muse · @shi</small><h2>${communityReleases()[0].title}</h2><p>${communityReleases()[0].change}</p><a class="primary" href="#updates/releases/experience-gap" data-patch="experience-gap">${t('Leer la noticia','Read story')} →</a></div></header>`+`<h3 class="pastNews">${t('Noticias anteriores','Previous stories')}</h3>`+practiceNews()+body.replace(' id="modalTitle"','');
  body+=beginnerRelease();
 }else if(idx===8){body=pathsNews(true);}else if(idx===7){body=skillNews(true);}else if(idx===6){
  body=farmNews(true);
 }else if(idx===5){
  body=practiceNews(true);
 }else if(idx===4){
  body=upcomingStory(true);
 }else if(detail){
  body=releaseArticle(detail);
 }else if(versions){
  body=`<h2 id="modalTitle">${t('Historial de versiones','Release history')}</h2>${patchList()}`;
 }else{
  const [cat,name,intro,h1,p1,h2,p2,tip]=items[idx];
  const figures=idx===2?`<div class="pressStats">${[t('Posibles empleos','Likely jobs'),t('Prácticas independientes','Independent practices'),t('Con inversión','Buy-in')].map((s,i)=>`<div><strong>${[2,8,1][i]}</strong>${s}</div>`).join('')}</div>`:'';
  body=`
  <article class="pressRead"><header class="pressCover">${newsPhoto(idx,true)}<div><small>${label} / ${cat} · V2 · ${t(...releaseHistory[0].status)}</small><h2 id="modalTitle">${name}</h2></div></header>
  <div class="pressCopy"><p class="pressLead">${intro}</p>${idx===0?radarCredit(true):''}${figures}${releaseDemo(idx)}<h3>${h1}</h3><p>${p1}</p>
  ${idx===3?`<video controls playsinline preload="none" poster="tutoriales/Intro-${language.toUpperCase()}.jpg" src="tutoriales/Intro-${language.toUpperCase()}.mp4"></video>`:''}
  <h3>${h2}</h3><p>${p2}</p><aside>${tip}</aside><button class="secondary" data-news="1">${t('Ver todos los cambios','See all changes')} →</button></div></article>`;
 }
 d.querySelectorAll('video').forEach(v=>v.pause());

 modal(mast+(idx<0&&!detail?tabs:'')+body,'releaseLog');
 const close=$('closeDialog'),closeText=t('Cerrar novedades','Close updates');
 close.className='newsClose';
 close.setAttribute('aria-label',closeText);
 close.innerHTML=icon('close',17)+'<span>'+closeText+'</span>';
 d.querySelector('.newsBar').append(close);
 d.querySelectorAll('.releaseLab').forEach(activateLab);
 const bodyNode=d.querySelector('.modalBody');
 bodyNode.querySelectorAll('.nextStage').forEach(startTheatre);
 for(const button of bodyNode.querySelectorAll('.updateShot button')){
  const clip=button.querySelector('video');
  if(!clip){
   button.onclick=()=>{
    const big=button.closest('.patch').classList.toggle('expandedClip');
    button.setAttribute('aria-expanded',String(big));
    button.querySelector('span').textContent=big?t('Reducir','Collapse'):t('Ampliar','Enlarge')+' ↗';
    button.scrollIntoView({block:'nearest'});
   };
   continue;
  }
  function play(){
   if(!clip.src)clip.src=clip.dataset.clip;
   clip.muted=true;clip.play().catch(()=>{});
  }
  button.onpointerenter=e=>{if(e.pointerType==='mouse'&&!matchMedia('(prefers-reduced-motion: reduce)').matches)play()};
  button.onpointerleave=()=>{if(!clip.controls)clip.pause()};
  button.onclick=e=>{
   if(clip.controls&&e.target===clip)return;
   const big=button.closest('.patch').classList.toggle('expandedClip');
   button.setAttribute('aria-expanded',String(big));
   button.querySelector('span').textContent=big?pick('Reducir','Collapse'):pick('Ver en movimiento','Watch demo')+' ↗';
   clip.controls=big;
   if(big){clip.currentTime=0;play();button.scrollIntoView({block:'nearest'})}else clip.pause();
  };
 }
 const film=bodyNode.querySelector('.nicoFilm');
 if(film)film.onclick=e=>{
  const cut=e.target.closest('[data-seek]');if(!cut)return;
  const video=film.querySelector('video');
  video.currentTime=Number(cut.dataset.seek);
  video.play().catch(()=>video.focus());
  video.scrollIntoView({block:'nearest'});
 };
 bodyNode.addEventListener('play',e=>bodyNode.querySelectorAll('video').forEach(v=>{if(v!==e.target&&!(v.closest('.nextStage')&&e.target.closest('.nextStage')))v.pause()}),true);
 bodyNode.addEventListener('toggle',e=>{if(e.target.matches('details:not([open])'))e.target.querySelectorAll('video').forEach(v=>v.pause())},true);
 document.title=title+' · JobTree AI';
 if(location.hash!==link){
  const nested=!!detail&&location.hash==='#updates/releases';
  const method=!nested&&location.hash.startsWith('#updates')?'replaceState':'pushState';
  history[method]({nested,page:state.page,updatesOverlay:updatesOrigin.fromApp?state.page:null},'',link);
 }
 d.querySelector('.modalBody').addEventListener('click',e=>{
  const a=e.target.closest('[data-patch]');
  if(a){
   if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   e.preventDefault();
   updatesOrigin.patch={slug:a.dataset.patch,offset:a.getBoundingClientRect().top,open:[...d.querySelectorAll('.releaseEntry')].map(x=>x.open)};
   showUpdates(a.hash);return;
  }
  const b=e.target.closest('[data-news],[data-story]');if(!b)return;
  if(detail&&history.state?.nested&&b.dataset.news==='1'){history.back();return}
  if(overview&&b.hasAttribute('data-story'))updatesOrigin.newsScroll=d.scrollTop;
  showUpdates(b.hasAttribute('data-story')?'#updates/'+newsIds[b.dataset.story]:b.dataset.news==='1'?'#updates/releases':'#updates');
 });
 d.scrollTop=overview?(updatesOrigin.newsScroll||0):0;
 if(versions&&!detail){
  const saved=updatesOrigin.patch;
  if(saved){
   d.querySelectorAll('.releaseEntry').forEach((el,i)=>el.open=saved.open[i]);
   const target=d.querySelector('[data-patch="'+saved.slug+'"]');
   if(target){target.focus({preventScroll:true});d.scrollTop+=target.getBoundingClientRect().top-saved.offset}
  }
 }
 }
function restoreUpdatesOrigin(){
 const origin=updatesOrigin;
 updatesOrigin=null;
 document.title=origin.title;
 window.scrollTo(0,origin.y);
}
document.addEventListener('click',e=>{if(e.target.closest('#updatesBtn'))showUpdates('#updates')});

// Home chat invitation
(()=>{
 let close,cast;
 function show(link){
  if(close||!window.JT?.Cast)return;
  const scene=document.createElement('aside');
  scene.className='asiStage';
  scene.innerHTML=`<div class="asiActor"><span>${pick('¡Mirá lo que podés preguntar!','Try asking me this!')}</span><canvas width="520" height="520" aria-hidden="true"></canvas></div>
  <button aria-label="${pick('Cerrar','Close')}">×</button>`;
  const action=link.cloneNode(true);
  action.classList.remove('jtAsiHome');
  action.removeAttribute('title');
  action.insertAdjacentHTML('beforeend',`<small>${pick('Se abre en una pestaña nueva.','Opens in a new tab.')}</small>`);
  scene.append(action);
  const rect=link.getBoundingClientRect();
  scene.style.bottom=Math.max(8,Math.min(innerHeight*.25,innerHeight-rect.bottom))+'px';
  const shade=document.createElement('div');
  shade.className='asiShade';
  document.body.append(shade,scene);
  const ctx=scene.querySelector('canvas').getContext('2d');
  cast ||= new JT.Cast();
  let frame;
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches,start=performance.now();
  const bounds=scene.getBoundingClientRect();
  const timing={duration:still?0:350,easing:'cubic-bezier(.22,.8,.32,1)',fill:'both'};
  const motion=scene.animate([
   {transform:`translateY(${rect.bottom-bounds.bottom}px) scaleY(${Math.min(.28,rect.height/bounds.height)})`,opacity:0},
   {transform:'none',opacity:1}
  ],timing);
  const fade=shade.animate([{opacity:0},{opacity:1}],timing);
  let closing=false;
  function draw(now){
   if(!link.isConnected)return close();
   const t=(now-start)/1000;
   ctx.clearRect(0,0,520,520);
   cast.draw(ctx,{t,lang:document.documentElement.lang},{x:192,y:450,scale:1.48,face:'front',country:'AR',dog:1,gesture:!still&&t%5>3.4?'15':'05',u:still?.5:t%5>3.4?(t%5-3.4)/1.6:Math.min(.65,.2+t%5*.55)+Math.max(0,t%5-3)*.875});
   if(!still)frame=requestAnimationFrame(draw);
  }
  const key=e=>{if(e.key==='Escape'||e.key==='Tab')close()};
  const outside=e=>{if(!scene.contains(e.target)&&!link.contains(e.target))close()};
  close=()=>{
   if(closing)return;
   closing=true;
   cancelAnimationFrame(frame);
   const finish=()=>{scene.remove();shade.remove();close=null};
   if(still||motion.currentTime===0)finish();
   else{
    motion.reverse();fade.reverse();
    motion.finished.then(finish,finish);
   }
   document.removeEventListener('keydown',key);document.removeEventListener('pointerdown',outside);window.removeEventListener('hashchange',keyClose)};
  const keyClose=close;
  document.addEventListener('keydown',key);
  document.addEventListener('pointerdown',outside);
  window.addEventListener('hashchange',keyClose);
  scene.onpointerleave=e=>{if(e.pointerType==='mouse')keyClose()};
  scene.querySelector('button').onclick=keyClose;
  action.onclick=keyClose;
  let touchY;
  scene.addEventListener('touchstart',e=>{touchY=e.touches[0].clientY},{passive:true});
  scene.addEventListener('touchend',e=>{
   if(scene.scrollTop<=0&&e.changedTouches[0].clientY-touchY>75)keyClose();
  },{passive:true});
  draw(start);
 }
 document.addEventListener('pointerover',e=>{
  const link=e.target.closest('.jtAsiHome');
  if(link&&e.pointerType==='mouse')show(link);
 });
 document.addEventListener('focusin',e=>{if(e.target.matches('.jtAsiHome:focus-visible'))show(e.target)});
 document.addEventListener('click',e=>{
  const link=e.target.closest('.jtAsiHome');
  if(link&&(e.pointerType==='touch'||matchMedia('(hover:none)').matches)){e.preventDefault();if(!close)show(link)}
 });
})();
