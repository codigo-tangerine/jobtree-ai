// Las vías académicas se presentan por separado de las demás cláusulas.
let criteria;
function setCriteria(){
  criteria={
  equivalent:tr("Experiencia por estudios"),years:tr("Equivalencia con años"),degree:tr("Título obligatorio"),mixed:tr("Formación y experiencia combinables"),
  preferredDegree:tr("Formación deseable"),must:tr("Otros requisitos obligatorios"),plus:tr("Otros requisitos deseables"),
  unknown:tr("Sin evidencia académica clara")
};
}
function accepts(o,key){
  switch(key){
    case 'equivalent':return o.school==='Experiencia admitida';
    case 'years':return !!o.paths?.length;
    case 'degree':return o.school==='Exigencia explícita';
    case 'mixed':return o.school==='Combinación admitida';
    case 'preferredDegree':return ['Deseable','Preferencia con alternativa'].includes(o.school);
    case 'must':return !!o.must.length;
    case 'plus':return !!o.plus.length;
    case 'unknown':return !o.school||['Sin mención detectada','Sin fuerza clara'].includes(o.school);
    default:return !key;
  }
}
function badges(o){
  const keys=['years','equivalent','degree','mixed','preferredDegree','must','plus'];
  const names=[tr("Equivalencia con años"),tr("Experiencia por estudios"),tr("Título obligatorio"),tr("Vía combinada"),tr("Estudios deseables"),tr("Obligatorios"),tr("Deseables")];
  const tags=keys.map((key,i)=>accepts(o,key)&&!(i===1&&o.paths?.length)?'<span class="tag '+key+'">'+names[i]+'</span>':'').join('');
  return '<span class="tags">'+(tags||'<span class="tag">'+(o.Origen==='Matriz inicial'?tr("Solo menciones"):tr("Información parcial"))+'</span>')+'</span>';
}
function schoolTitle(o){
  return ({
    'Experiencia admitida':tr("La experiencia puede sustituir estudios"),
    'Exigencia explícita':tr("Título obligatorio según el aviso"),
    'Combinación admitida':tr("Admite combinar estudios, capacitación y experiencia"),
    'Preferencia con alternativa':tr("Estudios deseables con alternativa práctica"),
    'Deseable':tr("Estudios deseables"),
    'Sin fuerza clara':tr("No se confirma si los estudios son obligatorios"),
    'Sin mención detectada':tr("Sin mención de estudios detectada")
  })[o.school]||tr(o.school)||tr("Sin información académica suficiente");
}
function requirements(o){
  const list=arr=>'<ul class="clauses" lang="'+(o.Origen==='US300'?'en':'es')+'">'+arr.map(x=>'<li>'+html(x)+'</li>').join('')+'</ul>';
  const section=(name,arr,empty)=>'<h3>'+name+'</h3>'+(arr.length?list(arr):'<p class="muted">'+empty+'</p>');
  if(o.Origen==='Matriz inicial')return `<div class="route"><strong>${tr("Solo menciones")}</strong><p>${tr("Este registro no distingue requisitos obligatorios, deseables o equivalencias. Consultá el aviso original antes de decidir.")}</p></div>`;
  const routes=o.paths?.length?`<div class="ways"><div>${tr("Con título")}<strong>`+html(tr(o.paths[0]))+`</strong></div><div>${tr("Sin título")}<strong>`+html(tr(o.paths[1]))+'</strong></div></div>':'';
  return `<div class="route"><small>${tr("Formación y experiencia")}</small><h3>`+html(schoolTitle(o))+'</h3>'+routes+
    (o.nota?'<p>'+html(tr(o.nota))+'</p>':'')+
    (accepts(o,'equivalent')?'<p>'+(routes?tr("Los demás requisitos siguen vigentes."):tr("La empresa no fija una conversión en años. Revisá qué experiencia considera pertinente."))+'</p>':'')+
    (o.education.length?`<details><summary>${tr("Ver evidencia académica")}</summary>`+list(o.education)+'</details>':'')+'</div>'+
    `<h3>${tr("Otros requisitos del puesto")}</h3><p class="muted">`+(o.Origen==='US300'?tr("Fragmentos originales en inglés. Clasificación automática parcial según el texto y la sección del aviso."):tr("Síntesis del estudio complementario."))+` ${tr("Una condición ausente puede no haberse registrado.")}</p>`+
    requirementGaps(o,learning.work?.[domainOf(o.Cargo)],"field")+section(tr("Obligatorios"),o.must,tr("Sin mínimos adicionales identificados."))+
    section(tr("Deseables"),o.plus,tr("Sin preferencias adicionales identificadas."))+
    (o.alt.length?section(tr("Otras alternativas"),o.alt):'')+
    (o.uncertain.length?`<details class="route"><summary>${tr("Preferencias parciales o condiciones sin confirmar")} (`+o.uncertain.length+')</summary>'+list(o.uncertain)+'</details>':'');
}
