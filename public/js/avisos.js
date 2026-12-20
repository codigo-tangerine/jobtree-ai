// Consulta de la muestra local. Las señales son menciones, sin fuerza de requisito.
let jobSignals;
function setJobSignals(){
  jobSignals = {
  Lenguaje: tr("Lenguaje de programación"),
  Procesos: tr("Gestión de procesos"),
  Academica: tr("Formación académica"),
  Automatizacion: tr("Automatización"),
  LowNoCode: tr("Low-code o no-code"),
  Senior: tr("Senior por título")
};
}
function jobDate(iso) {
  return iso ? new Intl.DateTimeFormat(document.documentElement.lang,{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}).format(new Date(iso)) : tr("Sin fecha");
}
function archive() {
  const {q,group,flag}=state.filters;
  const families = labels.map((name,i)=>`<option value="${i}" ${String(group)===String(i)?'selected':''}>${html(name)}</option>`).join('');
  return `<div class="page shell">
    ${pageHead(tr("Avisos históricos"),tr("438 registros al 15 de diciembre de 2026. La muestra es por familia de roles y no confirma vacantes vigentes."))}
    <div class="jobFilters" role="search" aria-label="${tr("Filtros de avisos")}">
      <label>${tr("Empresa, cargo o ID")}<input type="search" id="search" placeholder="${tr("Ej. Clara o Automation")}" autocomplete="off" value="${html(q)}"></label>
      <label>${tr("Familia")}<select id="group"><option value="">${tr("Todas las familias")}</option>${families}</select></label>
      <label>${tr("Señal detectada")}<select id="flag">${options({'':tr("Todas las señales"),...jobSignals},flag)}</select></label>
      <label>${tr("Requisito")}<select id="condition">${options({'':tr("Cualquier condición"),...criteria},state.filters.condition)}</select></label>
      <label>${tr("Nivel")}<select id="level">${options({'':tr("Todos los niveles"),comparable:tr("Senior comparable · US300"),senior:tr("Senior por etiqueta"),staff:'Staff',principal:'Principal',missing:tr("Sin nivel informado")},state.filters.level)}</select></label>
      <button class="secondary" data-do="resetFilters">${icon('refresh',16)} ${tr("Limpiar filtros")}</button>
    </div>
    <p class="jobCount" id="jobCount" role="status"></p>
    <div id="jobList" class="jobList"></div>
    <button class="secondary jobMore" id="jobMore" data-do="more" hidden></button>
    <p class="muted">${tr("La cobertura de señales varía por estudio. Senior comparable agrupa 67 avisos del estudio US300. LATAM incluye Argentina. Otra LATAM incluye avisos regionales sin país específico. La ubicación no garantiza que acepten postulaciones desde tu país.")}</p>
  </div>`;
}
function drawJobs(){
  const {q,group,flag,limit}=state.filters;
  const key=normalizar(q);
  const {condition,level}=state.filters;
  const matches=evidence(group===''?undefined:Number(group))
    .filter(o=>accepts(o,condition)&&(!level||(level==='comparable'?o.Comparable==='1':level==='missing'?!o.Nivel:level==='senior'?o.Senior==='1':o.Nivel.toLowerCase()===level)))
    .filter(o=>(!flag || o[flag]==='1') && (!q.trim() || (key && normalizar(o.Empresa+' '+o.Cargo+' '+o.ID+' '+o.Grupo+' '+tr(o.Grupo)).includes(key))));
  if(language==='en'&&!state.region)matches.sort((a,b)=>Number(b.USA)-Number(a.USA));
  const total=matches.length;
  const shown=matches.slice(0,limit);
  const employers=new Set(matches.map(o=>o.Empresa.trim()).filter(name=>name!=='Anunciante reservado')).size;
  $('jobCount').textContent=total
    ? `${total} ${total===1?tr("aviso"):tr("avisos")} · ${employers} ${employers===1?tr("anunciante identificado"):tr("anunciantes identificados")} ${tr("· Mostrando")} ${shown.length} ${tr("de")} ${total}`
    : tr("Sin avisos para esta combinación");
  $('jobList').innerHTML=total?shown.map((o,i)=>{
    const family=groupNames.indexOf(o.Funcion);
    return `<button class="jobRow g${family}" id="job${i}" data-do="job" data-id="${html(o.ID)}">
      <span class="jobMain"><strong>${html(o.Cargo.replace('título sin registrar',pick('título sin registrar','title not recorded')))}</strong><small class="muted">${html(tr(o.Empresa))} · ${html(tr(o.Zona))}</small>${badges(o)}</span>
      <span class="jobFamily">${html(labels[family] || o.Funcion)}</span>
      <time class="muted" datetime="${html(o.Publicada)}">${html(jobDate(o.Publicada))}</time>${icon('next',17)}
    </button>`;
  }).join(''):`<div class="jobEmpty">
    <p>${tr("Probá con una palabra del cargo original, otra región o menos filtros.")}</p>
    <button class="secondary" data-do="resetFilters">${tr("Mostrar los 438 avisos")}</button>
  </div>`;
  const more=$('jobMore');
  more.hidden=shown.length>=total;
  more.textContent=`${tr("Ver")} `+Math.min(10,total-shown.length)+` ${tr("más")}`;
}
function jobDetail(id){
  const o=ofertas.find(row=>row.ID===String(id));
  if(!o)return;
  const signals=Object.entries(jobSignals).filter(([key])=>o[key]==='1').map(([,name])=>name);
  modal(`<div class="jobDetail">
    <p class="muted">${tr("Aviso histórico #")}${html(o.ID)} · ${html(jobDate(o.Publicada))}</p>
    <h2 id="modalTitle">${html(o.Cargo.replace('título sin registrar',pick('título sin registrar','title not recorded')))}</h2>
    <p><strong>${html(tr(o.Empresa))}</strong> · ${html(tr(o.Zona))}</p>
    <p class="muted">${html([...new Set([o.Funcion,o.Grupo,o.Perfil,o.Nivel].filter(Boolean).map(tr))].join(' · '))}</p>
    ${requirements(o)}
    <h3>${tr("Señales detectadas")}</h3>
    ${signals.length?`<ul class="jobSignals">${signals.map(name=>`<li>${name}</li>`).join('')}</ul>`:`<p>${tr("Sin otras señales registradas.")}</p>`}
    <p class="muted">${tr("Una mención puede ser opcional. Si falta una señal, no sabemos si la empresa la pedía. La etiqueta «Senior» se estima por el título.")}</p>

    <h3>${tr("Referencia original")}</h3>
    <a class="textBtn sourceLink" href="${html(o.Oferta)}" target="_blank" rel="noopener noreferrer">${tr("Abrir aviso original ↗")}</a>
    <p class="muted">${html(tr(o.Origen))} ${tr("· Registro #")}${html(o.ID)} ${tr("· Corte del 15/12/2026")}</p>
  </div>`,'jobModal');
}
