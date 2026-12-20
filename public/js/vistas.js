function pageHead(title,description,withRegion=true){
  return `<button class="textBtn back" id="back" data-do="back">${icon('left',17)} ${tr("Volver")}</button><div class="pageHead">
    <div><h1>${title}</h1><p>${description}</p></div>${withRegion?regionPicker():''}</div>`;
}
function helpDialog(){
  modal(`<h2 id="modalTitle">${tr("Cómo funciona JobTree AI")}</h2>
    <div class="section"><h3>${tr("1. Empezá por una tarea")}</h3>
    <p>${tr("Escribí algo que te guste hacer o elegí un ejemplo. “Mejorar entregas” puede significar medir demoras, anticiparlas o enviar avisos. La búsqueda reconoce palabras y expresiones locales. No usa un modelo en línea.")}</p></div>
    <div class="section"><h3>${tr("2. Explorá y compará")}</h3>
    <p>${tr("Las ramas agrupan roles por tipo de trabajo. La distancia es una hipótesis visual. No indica cuánto te falta aprender. La lista muestra los mismos roles. Abrí una ficha o marcá “Comparar” en dos roles.")}</p></div>
    <div class="section"><h3>${tr("3. Elegí tu próximo paso")}</h3>
    <p>${tr("En cada ficha podés guardar un tema o ejercicio. Elegí tu situación para recibir un consejo y descargá el plan desde Guardados. Los datos quedan en este navegador si permite guardarlos.")}</p></div>
    <div class="section"><h3>${tr("Cómo leer los avisos")}</h3>
    <p>${tr("El filtro geográfico cambia la evidencia de cada familia. Los 15 roles son orientativos y se pueden explorar en cualquier región. El corte del 15 de diciembre de 2026 incluye 438 avisos. Se clasificaron requisitos en el estudio de EE. UU. y en parte del estudio complementario. Los demás registros muestran menciones. Los avisos pueden haber cerrado.")}</p></div>
    ${glossary()}`);
}
function glossary(){
  return `<details class="section"><summary>${tr("Glosario de términos")}</summary><dl>${Object.entries(glosario).map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl></details>`;
}
function branchDialog(i){
  const intro=[tr("Organizá información, encontrá patrones y poné a prueba predicciones."),tr("Conectá herramientas, automatizá tareas e integrá modelos de IA en el trabajo diario."),tr("Detectá problemas, elegí prioridades y acompañá a las personas en un cambio.")];
  modal(`<div class="g${i}"><div class="eyebrow">${icon(groupIcons[i])} ${tr("Familia de roles")}</div>
    <h2 id="modalTitle">${labels[i]}</h2><p>${intro[i]}</p>
    <div class="roleMenu">${roles.filter(r=>r.group===i).map(r=>`<button id="branchLink-${r.id}" data-do="role" data-id="${r.id}">${icon(r.id)}<span><strong>${r.title}</strong><small>${r.task}</small></span>${icon('next',16)}</button>`).join('')}</div>
    ${evidenceSummary(i)}${missing(i)}</div>`);
  modalSource={kind:'branch',id:i};
}
function personaPicker(){
  return `<label class="persona"><span>${icon('people',18)} ${tr("Tu punto de partida")}</span>
    <select id="persona">${options({'':tr("Elegí tu situación"),...personas},state.persona)}</select></label>`;
}
function stepButton(r,key){
  const active=state.paths[r.id]===key;
  return `<button class="selectStep" id="step-${r.id}-${key}" aria-label="${active?tr("Paso guardado"):tr("Elegir este paso")} · ${key==='study'?tr("Estudio"):tr("Práctica")} ${tr("de")} ${r.title}" data-do="step" data-step="${key}" data-id="${r.id}" aria-pressed="${active}">${active?icon('check',16)+tr("Paso guardado"):tr("Elegir este paso")}</button>`;
}
function evidenceSummary(group,short=false){
  const sample=evidence(group);
  const mentions=key=>sample.filter(o=>accepts(o,key)).length;
  const n=sample.length;
  return `<div class="proof g${group}">
    <div class="eyebrow">${icon('bag',16)} ${labels[group]}</div>
    <h3>${n} ${tr("avisos históricos")}</h3>
    <p>${regions[state.region]} ${tr("· 15 dic 2026")}</p>
    ${n?`<dl class="signals">${[['equivalent',tr("Experiencia por estudios")],['degree',tr("Título obligatorio")],['must',tr("Otros obligatorios")],['plus',tr("Otros deseables")],['unknown',tr("Sin evidencia académica clara")]].map(([key,text])=>`<div><dt>${text}</dt><dd>${mentions(key)} ${tr("de")} ${n}</dd></div>`).join('')}</dl>`:`<p>${tr("Sin registros en esta región. Probá con otra.")}</p>`}
    <p>${tr("Casos documentados en la familia. Las categorías pueden superponerse.")}</p>
    ${mentions('equivalent')?`<button class="textBtn routesLink" data-do="groupJobs" data-id="${group}" data-condition="equivalent">${tr("Ver alternativas al título")} ${icon('right',16)}</button>`:''}
    ${n?`<details class="extraSignals"><summary>${tr("Ver menciones técnicas")}</summary>
      <dl class="signals">${[['Lenguaje',tr("Programación")],['Procesos',tr('Procesos')],['Academica',tr("Formación")],['LowNoCode',tr("Low-code o no-code")]].map(([key,label])=>{
        const covered=sample.filter(o=>o[key]!==undefined);
        return `<div><dt>${label}</dt><dd>${covered.length?covered.filter(o=>o[key]==='1').length+` ${tr("de")} `+covered.length:tr("Sin datos")}</dd></div>`;
      }).join('')}</dl><p>${tr("La cobertura cambia según la señal y la fuente. Una mención puede ser opcional.")}</p></details>`:''}
    <button id="jobs-${group}" class="textBtn" data-do="groupJobs" data-id="${group}">${tr("Ver avisos de la familia")} ${icon('right',16)}</button>
  </div>`;
}
function missing(i){
  const ex=ejemplos[i];
  const quantified=evidence(i).filter(o=>o.paths?.length);
  return `<div class="section"><h3>${tr("¿Qué es obligatorio?")}</h3>
    <p>${tr("Abrí un aviso para ver sus condiciones. Una preferencia suma, pero no excluye. Solo tomá la experiencia como alternativa cuando la empresa lo indique.")}</p>
    ${quantified.length?`<button class="textBtn routesLink" data-do="groupJobs" data-id="${i}" data-condition="years">${tr("Comparar vías con y sin título ·")} ${quantified.map(o=>html(o.Empresa)).join(` ${tr("y")} `)} ${icon('right',16)}</button>`:''}
    <details class="example"><summary>${tr("Cómo leer requisitos · Ejemplo ficticio")}</summary>
    <blockquote>«${ex.excerpt}»</blockquote>
    <dl><dt>${tr("Excluyente")}</dt><dd>${ex.required}</dd><dt>${tr("Deseable")}</dt><dd>${ex.desired}</dd><dt>${tr("Equivalencia explícita")}</dt><dd>${ex.equivalent}</dd></dl>
    <p>${tr("Solo vale para este ejemplo inventado. Comprobá qué alternativas acepta cada empresa.")}</p></details></div>`;
}
function detail(id){
  const r=role(id);
  const selected=state.pair.includes(id);
  const query=state.page==='explore'&&state.query;
  modal(`<div class="g${r.group}"><div class="eyebrow">${icon(r.id,22)}${labels[r.group]}</div>
    <h2 id="modalTitle">${r.title}</h2>
    ${language==='es'?'<p class="alias">'+r.alias+'</p>':''}
    ${query?`<div class="case"><span>${tr("Una forma de abordar «")}${html(query)}${pick('»','”')}</span><strong>${taskFor(r)}</strong></div>`:''}
    <p class="lead">${r.does}</p><p class="output"><strong>${tr("Qué entrega")}</strong> · ${r.output}</p>
    <div class="actions"><button class="primary" data-do="pair" data-id="${id}">${icon('compare',18)}${selected?tr("Quitar de la comparación"):state.pair.length===1?tr("Comparar con el elegido"):tr("Comparar")}</button>${saveButton(r,true)}</div>
    ${state.page==='study'?'':routeLink(r)}
    <section class="section"><h3>${tr("Cómo prepararte")}</h3><p>${tr("Guía orientativa. Elegí un paso para guardar en tu plan.")}</p>
    ${personaPicker()}<p data-tip="${id}">${state.persona?r[state.persona]:tr("Elegí tu situación para ver una sugerencia.")}</p>
    ${['study','practice'].map(key=>`<div class="step"><h4>${icon(key==='study'?'study':'tool',18)}${key==='study'?tr("Formación · Qué estudiar"):tr("Práctica técnica")}</h4><p>${r[key]}</p>${stepButton(r,key)}${key==='practice'?resourceLink(r):''}</div>`).join('')}
    <div class="business"><h4>${icon('bag',18)}${tr("Experiencia de negocio que suma")}</h4><p>${r.business}</p></div>
    </section>
    <div class="section"><h3>${tr("Perfil híbrido")}</h3><p>${r.bridge}</p></div>
    ${evidenceSummary(r.group)}${missing(r.group)}${glossary()}</div>`,'roleModal');
  modalSource={kind:'role',id};
}
function replaceDialog(id){
  modal(`<h2 id="modalTitle">${tr("¿Cuál querés reemplazar?")}</h2><p>${tr("Ya hay dos roles elegidos. Seleccioná cuál sale para comparar con")} ${role(id).title}.</p>
    <div class="roleMenu">${state.pair.map(old=>`<button data-do="replace" data-step="${old}" data-id="${id}">${icon('compare')}${role(old).title}</button>`).join('')}</div>`);
}
function pickDialog(index){
  modal(`<h2 id="modalTitle">${tr("Elegí un rol")}</h2><div class="roleMenu">${roles.filter(r=>!state.pair.includes(r.id)).map(r=>`<button class="g${r.group}" data-do="select" data-id="${r.id}" data-step="${index}">${icon(r.id)}<span><strong>${r.title}</strong><small>${taskFor(r)}</small></span>${icon('next',16)}</button>`).join('')}</div>`);
}
function comparison(){
  const list=state.pair.map(role);
  const ready=list.length===2;
  const head=pageHead(tr("Compará roles"),ready?tr("Mirá qué resuelve cada uno y elegí qué te gustaría aprender."):tr("Elegí dos roles para ver las diferencias lado a lado."),ready);
  const headings=[0,1].map(i=>{
    const r=list[i];
    return !r?`<button class="emptySlot" data-do="choose" id="pick${i}" data-id="${i}">${icon('plus',22)} ${tr("Elegir")} ${i===0?tr("primer"):tr("segundo")} ${tr("rol")}</button>`:
      `<section class="compareHead g${r.group}"><div class="eyebrow">${icon(r.id,21)}${labels[r.group]}</div>
        <h2>${r.title}</h2>${language==='es'?'<p>'+r.alias+'</p>':''}<div class="actions"><button class="textBtn" id="pick${i}" data-do="choose" data-id="${i}">${tr("Cambiar")} ${icon('down',15)}</button>
        <button class="textBtn remove" data-do="pair" data-id="${r.id}" aria-label="${tr("Quitar")} ${r.title}">${tr("Quitar")}</button></div></section>`;
  }).join('');
  const row=(title,fn,cls='')=>`<section class="dualRow ${cls}"><h3>${title}</h3><div class="duo">${list.map(r=>`<div class="g${r.group}"><span class="miniName">${r.title}</span>${fn(r)}</div>`).join('')}</div></section>`;
  const same=ready&&list[0].group===list[1].group;
  const body=ready?`
    ${row(tr("Diferencia principal"),r=>`<strong>${taskFor(r)}</strong>`,'difference')}
    ${row(tr("Un ejemplo del día a día"),r=>r.does)}
    ${row(tr("Qué entrega"),r=>r.output)}
    <h2 class="guide">${tr("Cómo prepararte")}</h2><p>${tr("Guía orientativa. Podés elegir un paso por rol para armar tu plan.")}</p>
    ${personaPicker()}
    ${row(pick('Tu ruta y certificaciones','Training and certifications'),r=>routeLink(r,true))}
    ${row(tr("Tu próximo desafío"),r=>`<p data-tip="${r.id}">${state.persona?r[state.persona]:tr("Elegí tu situación para ver una sugerencia.")}</p>`)}
    ${row(tr("Formación · Qué estudiar"),r=>`<p>${r.study}</p>${stepButton(r,'study')}`)}
    ${row(tr("Práctica técnica"),r=>`<p>${r.practice}</p>${stepButton(r,'practice')}${resourceLink(r)}`)}
    ${row(tr("Experiencia de negocio útil"),r=>r.business)}
    ${row(tr("Perfil híbrido"),r=>r.bridge)}
    <h2 class="guide">${tr("Qué muestran los avisos")}</h2>
    <p>${tr("Los recuentos son por familia y región. Un cero indica que no encontramos evidencia.")}${same?` ${tr("Ambos roles comparten una única muestra.")}`:''}</p>
    <div class="${same?'':'duo'} proofs">${(same?[list[0]]:list).map(r=>evidenceSummary(r.group,true)+missing(r.group)).map(x=>`<div>${x}</div>`).join('')}</div>
    ${glossary()}<div class="actions"><button class="secondary" data-do="back">${icon('left',17)} ${tr("Volver")}</button><button class="primary" data-do="bookmark">${icon('bookmark',17)} ${tr("Ver guardados")}</button></div>`:
    `<div class="empty"><h2>${tr("¿Querés probar con un ejemplo?")}</h2><p>${tr("Un pedido llega tarde. ¿En qué paso se frenó? ¿Cómo le avisamos a quien lo espera?")}</p>
      <button class="secondary" id="demoPair" data-do="suggestPair" data-id="process,auto">${tr("Comparar procesos y automatización")} ${icon('right',17)}</button></div>`;
  return `<div class="page shell comparePage">${head}<div class="duo choices">${headings}</div>${body}</div>`;
}

// Cada conjunto es ficticio y vive en la carpeta practica.
function practiceFile(r){
  if(['data','science','auto','process','pm','scrum'].includes(r.id))return tr("Entregas");
  if(['ml','ai','impl','product','fde'].includes(r.id))return tr("Reclamos");
  return tr("Ventas");
}
function resourceLink(r){
  const file=practiceFile(r);
  return `<a class="resource" href="practica/${file}.csv" download="${file}.csv" aria-label="${tr("Descargar")} ${file}.csv ${tr("con datos ficticios para")} ${r.title}">${icon('download',16)}${file}.csv · ${tr("Datos ficticios")}</a>`;
}
