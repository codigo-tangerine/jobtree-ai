let language=new URLSearchParams(location.search).get('lang')==='en'?'en':'es';
const findEl=s=>document.querySelector(s);
let current=0;
const original=[
['El primer árbol','The first tree','¿Qué te gustaría resolver?','What would you like to solve?',
'Un pedido llega tarde. ¿Preferís anticipar el retraso o automatizar una alerta? En el primer explorador elegías tareas y el árbol te mostraba quién las hacía. Podías descubrir un oficio sin saber cómo se llamaba.',
'An order is late. Would you rather predict the delay or automate an alert? In the early explorer, you chose tasks and the tree showed who did them. You could discover a job without knowing its title.',
'Prototipo local del 15 de diciembre','Local prototype from December 15 · Spanish','explorer-dec15.png'],
['El lugar','Location','¿Remoto desde dónde?','Remote from where?',
 '@mr-rojin7 buscó trabajo de edición de video y solo encontró resultados de Estados Unidos. Separamos el país de la modalidad. Ahora podés buscar un puesto remoto desde Argentina y comprobar las condiciones de cada aviso.',
 '@mr-rojin7 searched for video editing jobs and only saw US results. We separated location from work arrangement. Now you can search for remote jobs from Argentina and check each listing’s conditions.',
'Pro · País y modalidad','Pro · Location and work arrangement','update-00-LANG.webp'],
['La práctica','Practice','¿Cuánto tiempo necesito?','How much time will it take?',
 '@duc-34 quería saber cuánto dedicarle a cada habilidad. Agregamos estimaciones de práctica y corregimos el acceso desde Merry Shipmas para que pudieras probar JobTree dentro del evento.',
 '@duc-34 wanted to know how much time to set aside for each skill. We added practice estimates and fixed access from Merry Shipmas so you could try JobTree inside the event.',
'Fotograma del recorrido · Plan de práctica','Tour frame · Practice plan','practice-v3-LANG.jpg'],
['La experiencia','Experience','Dos herramientas, cuatro años por cubrir','Two tools, four years to go',
'Alex ya conoce Excel. Simular SQL completa las dos herramientas de Stripe, pero el puesto pide cinco años y Alex tiene uno. @muse señaló el riesgo de confundir esos datos. Mantuvimos el antes y después que destacó @shi y dejamos la experiencia a la vista.',
'Alex knows Excel. Adding SQL covers both tools Stripe asks for, but the role requires five years and Alex has one. @muse spotted the potential confusion. We kept the before-and-after view @shi liked and made the experience gap visible.',
'Express · Brecha de experiencia','Express · Experience gap','experience-gap-lang.webp'],
['La simulación','Simulation','¿Y si aprendo las dos?','What if I learn both?',
'Por sugerencia de @rexchen1126, ahora podés combinar SQL y Power BI y ver qué cambia en cada oferta. También abrimos JobTree World para practicar una entrevista o un turno en 3D.',
'Thanks to @rexchen1126, you can combine SQL and Power BI and see what changes for each job. We also opened JobTree World to practice an interview or a shift in 3D.',
'Express · Habilidades combinadas','Express · Combined skills','skills-v5-lang.png'],
['El punto de partida','Starting point','¿A qué puesto me acerco hoy?','Which role is within reach today?',
 '@oned vio que las dos ofertas de Alex pedían más experiencia. Sumamos una tercera opción más cercana. Con tu propio CV, Express también destaca los puestos que ya se acercan a tu experiencia cuando los encuentra.',
 '@oned noticed both roles required more experience than Alex had. We added a closer third option. When you use your own résumé, Express also highlights closer matches when it finds them.',
'Express · Tres caminos para Alex','Express · Three paths for Alex','paths-v6-lang.png']
];
const tracks={
world:[
 ['Despacho','Dispatch','Una caja, una decisión','One box, one decision',
 'Podías recorrer el depósito, pero ¿para qué estabas ahí? Te dimos un turno de despacho. Batán deja la caja en la cinta y recién entonces se habilita el control. La cámara sigue tu decisión. El lote 27 va al camión 04 y el 72 queda retenido.',
 'You could walk around the warehouse, but what was your job? We gave you a dispatch shift. The controls unlock once Batán sets the box on the conveyor. The camera follows your choice. Batch 27 goes to truck 04. Batch 72 stays on hold.',
 'Planilla de despacho · Captura local del 19 de diciembre','Dispatch sheet · Local screenshot, December 19','01-Deposito-Planilla.jpg'],
 ['Ventas','Sales','Una reunión que no te espera','A meeting that starts without you',
 'Convertimos los indicadores sueltos en una reunión de las 08:15. En cada mesa hay un supervisor y tres vendedores. Podés escuchar como vendedor o asumir la supervisión y defender una prioridad. Si se agota tu tiempo, Batán explica la respuesta y sigue.',
 'We turned isolated metrics into an 8:15 a.m. briefing. Each table has a supervisor and three sales reps. Listen as a rep or take charge and defend a priority. If you run out of time, Batán explains the answer and moves on.',
 'Matinal de Ventas · Escena recreada el 20 de diciembre con la V5 local','Sales briefing · Scene recreated December 20 using the local V5 build','Ventas-Escena-Especial-0.jpg'],
 ['Aurora','Aurora','Tres caminos en un edificio','Three paths through one building',
 'Antes, cada escena parecía otro edificio. Unimos los recorridos en Aurora. Entrá desde la calle y buscá la puerta del depósito o la escalera de Ventas. Si venís a una entrevista, primero hablá con Lucía en recepción para pasar a la oficina de Batán.',
 'Each scene used to feel like a different building. We connected the routes inside Aurora. Enter from the street and find the warehouse door or the stairs to Sales. Here for an interview? Check in with Lucía at reception before heading to Batán’s office.',
 'Entrada desde la calle · 19 de diciembre','Street entrance · December 19','03-Entrada-Desde-La-Calle.jpg'],
 ['Análisis','Analytics','El informe lo armás vos','You build the report',
 'El monitor antes mostraba la respuesta. Ahora Batán te pide un informe. En el escritorio simulado elegís una fuente, probás una medida DAX y armás un gráfico. Antes de compartirlo con Ventas, revisá la fecha. En el chat también circulan datos de ayer.',
 'The monitor used to show the answer. Now Batán asks you for a report. On the simulated desktop, choose a source, try a DAX measure and build a chart. Check the date before sharing it with Sales. Yesterday’s numbers are still circulating in the chat.',
 'WhatsApp simulado en la terminal de Analista · 19 de diciembre','Simulated WhatsApp on the analyst’s desktop · December 19','04-Ordenador-Con-WhatsApp.jpg'],
 ['Entrevista','Interview','Batán aprende a repreguntar','Batán learns to follow up',
 'Batán pasaba a la siguiente pregunta aunque necesitaras una aclaración. Con ASI:One trabajamos para que retome un dato del CV y te pida un ejemplo concreto. Probá contarle cómo resolviste un problema o pedile que reformule la pregunta.',
 'Batán used to move on even when you needed clarification. With ASI:One, we worked on having him pick up a detail from your résumé and ask for a specific example. Describe a problem you solved or ask him to rephrase the question.',
 'Oficina 02 · Batán espera al candidato, 19 de diciembre','Office 02 · Batán waits for the candidate, December 19','05-Oficina-De-Batan.jpg'],
 ['Integración','Integration','Un mundo en dos idiomas','One world in two languages',
 'Al integrar World en JobTree V5, hicimos que se cargue solo el idioma elegido. El navegador controla la partida. Luxor preparó texturas y, en una prueba local aparte, revisó cinco lotes ficticios. Cuatro coincidieron y el lote 63 quedó sin confirmar.',
 'When we integrated World into JobTree V5, we made it load only the selected language. The browser runs the game. Luxor prepared textures and, in a separate local test, checked five fictional batches. Four matched and batch 63 remained unconfirmed.',
 'Entrada a World · Captura local del 19 de diciembre','World entrance · Local screenshot, December 19','03-Entrada-Desde-La-Calle.jpg']
],
 express:[
 ['El acceso','Getting started','¿Tenés tu CV a mano?','Have your résumé handy?',
 'Antes había que elegir entre Beginner y Pro. Con Express sumamos una entrada directa para quienes ya tenían un CV. También incorporamos el perfil de Alex para que cualquiera pudiera probar el recorrido sin compartir datos personales.',
 'Originally, you had to choose between Beginner and Pro. Express added a direct path for people with a résumé. Alex’s sample profile lets anyone try it without sharing personal details.',
 'Express · La primera elección','Express · Choosing a path','entry-0-lang.webp'],
 ['El perfil','Your profile','Del archivo a una búsqueda','From a file to a search',
 'Los filtros competían por espacio con la carga del CV. Los resumimos en una línea editable. Podés confirmar dónde y cómo querés trabajar antes de subir el PDF o pegar tu experiencia.',
 'Search filters competed with the résumé upload for space. We condensed them into one editable line. You can check where and how you want to work before uploading a PDF or pasting your experience.',
 'Express · Destino y modalidad','Express · Location and work arrangement','entry-3-lang.webp'],
 ...original.slice(2)],
 immersive:[
 original[0],original[1],
 ['Dos caminos','Two paths','¿Preferís una guía o explorar por tu cuenta?','Guidance or independent exploration?',
 'La misma pantalla tenía que servirle a quien recién empezaba y a quien ya sabía qué buscar. Beginner abrió una conversación paso a paso. Pro mantuvo el acceso directo a la búsqueda y al árbol.',
 'One screen had to work for newcomers and people who already knew what to look for. Beginner introduced a guided conversation. Pro kept direct access to search and the tree.',
 'Inmersiva · Beginner y Pro','Immersive · Beginner and Pro','update-06-LANG.webp'],
 ['La meta','Your goal','Una meta en tus palabras','A goal in your own words',
 'Elegir un cargo del catálogo era difícil si todavía no conocías su nombre. En Beginner podés describir qué te gustaría hacer. La guía usa esa respuesta para orientar las preguntas siguientes.',
 'Picking a role from a catalog was hard if you didn’t know its name yet. Beginner lets you describe what you want to do and uses that answer to guide the next questions.',
 'Beginner · Orientación','Beginner · Career guidance','update-11-LANG.webp'],
 ['Las habilidades','Skills','¿Qué hacés con Excel?','What do you do with Excel?',
 'En la prueba de Nico, mencionar Excel podía dar la habilidad por aprendida. La guía empezó a preguntar qué tareas podés resolver sin ayuda y a dejarte corregir el nivel.',
 'In Nico’s test, mentioning Excel could count as mastering it. We changed the guide to ask which tasks you can do independently and let you correct your level.',
 'Beginner · Nivel de autonomía','Beginner · Working independently','update-13-LANG.webp'],
 ['La ruta','Your path','Explorar sin perder tu objetivo','Explore without losing your goal',
 'Si aspirabas a una gerencia, explorar un puesto intermedio podía reemplazar tu meta. Ahora la guía conserva la aspiración y te deja revisar los pasos para acercarte a ella.',
 'If you wanted to become a manager, exploring an intermediate role could overwrite that goal. The guide now keeps your ambition visible while you review the steps toward it.',
 'Beginner · Revisión del camino','Beginner · Reviewing your path','update-17-LANG.webp']]
};
const urlParams=new URLSearchParams(location.search);
let track=['world','immersive'].includes(urlParams.get('path'))?urlParams.get('path'):'express';
const positions={express:0,immersive:0,world:0};
const trackButtons=document.querySelectorAll('.tracks button');
trackButtons.forEach(b=>b.onclick=()=>{
 positions[track]=current;
 track=b.dataset.path;
 show(positions[track]);
});
function renderJourney(){
 const chapters=tracks[track];
 const en=language==='en', i=Number(en), ch=chapters[current], choose=(es,eng)=>en?eng:es;
 document.documentElement.lang=language;
 findEl('#home').textContent=choose('← Volver al inicio','← Back home');
 findEl('h1').innerHTML=choose('Cómo evolucionó <em>JobTree</em>','How <em>JobTree</em> evolved');
 findEl('#intro').textContent=choose('Elegí una experiencia y abrí sus seis hitos.','Choose a path and open its six milestones.');
 trackButtons.forEach(b=>b.setAttribute('aria-pressed',b.dataset.path===track));
 trackButtons[1].textContent=choose('Inmersiva','Immersive');
 trackButtons[2].textContent=choose('Mundo 3D','3D World');
 const nav=findEl('nav');
 nav.setAttribute('aria-label',choose('Hitos','Milestones'));
 if(!nav.children.length)chapters.forEach((_,n)=>{
 const b=document.createElement('button');
 b.innerHTML='<i aria-hidden="true"><u></u></i><b>0'+(n+1)+'</b><span></span>';
 b.onclick=()=>show(n);nav.append(b);
 });
 [...nav.children].forEach((b,n)=>{b.lastChild.textContent=chapters[n][i];b.setAttribute('aria-pressed',n===current)});
 const story=findEl('#story');
 story.innerHTML='<small>'+findEl('.tracks [aria-pressed=true]').textContent+' · 0'+(current+1)+' / 6 &nbsp; · &nbsp; '+ch[i]+'</small><h2>'+ch[2+i]+'</h2><p>'+ch[4+i]+'</p>';
 function shot(file,caption){
  const src='/tutoriales/'+file.replace('LANG',language.toUpperCase()).replace('lang',language);
  const button=document.createElement('button');
  button.className='capture';
  if(!story.querySelector('.capture'))button.id='shot';
  button.innerHTML='<img src="'+src+'" alt="'+caption+'"><span>⤢ '+choose('Ampliar','Enlarge')+'</span>';
  button.onclick=()=>{const img=findEl('dialog img');img.src=src;img.alt=caption;findEl('dialog').showModal()};
  const label=document.createElement('div');label.textContent=caption;
  story.append(button,label);
 }
 shot(ch[8],ch[6+i]);
 if(track==='world'){
  if(current===2)shot('03b-Registro-En-Recepcion.jpg',choose('Registro con Lucía · 19 de diciembre','Checking in with Lucía · December 19'));
  if(current===5){
   const report=document.createElement('a');
   report.href='/reports/Merry-Shipmas-JobTree-Luxor'+(en?'.en':'')+'.html';
   report.textContent=choose('Ver la prueba de Luxor →','Read the Luxor test report →');
   story.append(report);
  }
 }
 findEl('#prev').disabled=!current;findEl('#prev').ariaLabel=choose('Anterior','Previous');
 const next=findEl('#next');
 next.textContent=current===5?(track==='express'?choose('Probar con Alex →','Try Alex’s profile →'):choose('Abrir Beginner →','Open Beginner →')):choose('Abrir hito ','Open milestone ')+(current+2)+' →';
 next.href=current===5?(track==='express'?'/#sample':'/#begin'):'#v'+(current+2);
 if(current===5&&track==='world'){
  next.textContent=choose('Entrar a Mundo 3D →','Enter 3D World →');
  next.href='/world/'+(en?'en/':'')+'predio/calle/index.html?precarga=ventas';
 }
 next.onclick=current===5?null:e=>{e.preventDefault();show(current+1)};
 history.replaceState(null,'','?lang='+language+ '&path='+track+'#v'+(current+1));
}
function show(n){current=n;renderJourney()}
findEl('#prev').onclick=()=>show(current-1);
findEl('dialog').onclick=e=>{if(e.target.tagName==='DIALOG')e.target.close()};
window.addEventListener('jobtree-language',renderJourney);
show(/^#v[1-6]$/.test(location.hash)?Number(location.hash[2])-1:0);