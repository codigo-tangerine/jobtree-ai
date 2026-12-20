'use strict';
// Durations are per domain. Overlapping periods are never summed automatically.
const workFields={
 project:['Dirección de proyectos','Project management',/project manager|project management|proyectos tecnologicos|director de proyectos|gestion de proyectos/],
 logistics:['Logística y distribución','Logistics and distribution',/logistic|supply chain|inventario|distribucion|transportation|warehouse/],
 art:['Dirección de arte y diseño','Art direction and design',/art director|director de arte|creative director|graphic design|disenador grafico|product design/],
 teaching:['Docencia y aprendizaje','Education and learning',/docente|profesor|teacher|teaching|learning design|learning experience|instructional|curriculum|\bformador\b/],
 transformation:['Consultoría y transformación','Consulting and transformation',/consultor|consulting|consultant|transformacion digital|transformation/],
 analytics:['Análisis de datos','Data analytics',/data analy|data scien|business intelligence|analista de datos|analista de bi/],
 engineering:['Desarrollo de software','Software development',/software engineer|software develop|desarrollador|programador/],
 sales:['Ventas','Sales',/sales|ventas|account executive/],
 marketing:['Marketing','Marketing',/marketing|publicidad/]
};
function domainOf(text){
 const t=normalizar(text);
 return Object.keys(workFields).find(k=>workFields[k][2].test(t));
}
function evidenceForm(p){
 return `<details class="section" id="workReview"><summary>${pick('Distancia al puesto · meses de experiencia','Role distance · months of experience')}</summary>
 <p>${pick('Indicá meses relevantes sin superponer períodos. El PDF suma meses únicos por área. Si ajustás un aviso particular, ese valor tiene prioridad. Revisalo antes de aplicar. Vacío significa sin datos.','Enter relevant months without overlapping periods. PDF suggestions count unique calendar months for recognized positions in each field. Review before applying. Blank means unknown.')}</p>
 <div class="workInputs">${Object.entries(workFields).map(([k,v])=>`<label>${pick(v[0],v[1])}<input type="number" min="0" max="840" name="work-${k}" value="${p.work?.[k]??''}" placeholder="—"><small id="period-${k}"></small></label>`).join('')}</div></details>`;
}
function workHistory(text){
 const lines=text.split('\n').map(s=>s.trim()).filter(Boolean),periods={};
 const names=['enero january','febrero february','marzo march','abril april','mayo may','junio june','julio july','agosto august','septiembre september setiembre','octubre october','noviembre november','diciembre december'];
 const now=new Date(),last=now.getFullYear()*12+now.getMonth();
 for(let i=1;i<lines.length;i++){
  const m=lines[i].match(/\((?:(\d+)\s*(?:años?|years?)\s*)?(?:(\d+)\s*(?:mes(?:es)?|months?))?\)/i);
  const date=normalizar(lines[i]).match(/^([a-z]+) (?:de )?((?:19|20)\d\d)\b/);
  if(!m||!date)continue;
  const month=names.findIndex(x=>x.split(' ').includes(date[1]));
  const key=domainOf(lines[i-1]),n=12*Number(m[1]||0)+Number(m[2]||0);
  const start=Number(date[2])*12+month;
  if(!key||month<0||n<1||n>840||start>last)continue;
  const group=periods[key]??={months:new Set(),titles:[]};
  for(let t=start;t<start+n&&t<=last;t++)group.months.add(t);
  group.titles.push(lines[i-1].slice(0,75)+' · '+lines[i].split('(')[0].trim());
 }
 return periods;
}
function suggestPeriods(text){
 const periods=workHistory(text);
 for(const [k,{months,titles}] of Object.entries(periods)){
  const field=$('profile').elements['work-'+k];
  if(!field.value)field.value=months.size;
  const note=$('period-'+k);
  note.replaceChildren();
  const list=document.createElement('details'),heading=document.createElement('summary');
  heading.textContent='PDF · '+months.size+pick(' meses',' months');
  list.append(heading);
  for(const title of titles){
   const line=document.createElement('p');line.textContent=title;list.append(line);
  }
  note.append(list);
 }
 if(Object.keys(periods).length)$('workReview').open=true;
}
const adjacentSkills={
 teaching:['trainingPeople','facilitation'],trainingPeople:['teaching','facilitation'],
 project:['scrum','adoption'],adoption:['project','facilitation'],facilitation:['trainingPeople','teaching'],
 ux:['visual','creative'],visual:['ux','creative'],creative:['visual'],
 stock:['logistics','warehouse'],warehouse:['stock','logistics'],logistics:['warehouse','stock'],
 dashboard:['excel','clean'],clean:['excel'],excel:['clean','dashboard'],
 consulting:['project'],advisory:['needs','project'],needs:['advisory'],curriculum:['teaching','trainingPeople'],
 mining:['advisory','project'],product:['po','ux'],teams:['project'],analytics:['query','dashboard']
};
function bridges(row){
 return marketFit(row).review.flatMap(to=>{
  const from=adjacentSkills[to]?.find(k=>learning.known.includes(k));
  return from?[{from,to}]:[];
 });
}
function distance(row){
 const m=row.metrics||{},field=domainOf(row.title);
 const personal=learning.specific?.[row.id];
 const months=personal??learning.work?.[field]??(field==='project'?learning.months:null);
 const need=m.months;
 const degree=learning.degree;
 const fitted=degree==='degree'||degree==='gac';
 let edu=pick('Sin nivel detectado','Not specified'),eduState='unknown';
 if(m.level){
  edu=pick('Nivel por verificar','Check level');
  if(!degree)edu=pick('Falta declarar nivel','Add education level');
  else if(m.level==='secondary'||(m.level==='bachelor'&&fitted)){
   edu=pick('Nivel cubierto','Level covered');eduState='met';
  }else if(m.level!=='unknown'&&!fitted){
   edu=m.alternative?pick('Revisar equivalencia','Check equivalency'):pick('Nivel superior indicado','Higher level requested');
   eduState=m.alternative?'unknown':'gap';
  }
 }
 let exp=row.evidence?.experience?pick('Revisar condiciones','Check conditions'):pick('Sin mínimo detectado','No minimum found'),expState='unknown';
 if(need){
  const suffix=pick(' meses',' months');
  if(months==null)exp=need+suffix+pick(' · sin comparar',' · unknown');
  else{
    expState=months>=need?'met':'gap';
    exp=months+'/'+need+suffix+(months<need?pick(' · diferencia ',' · difference ')+(need-months):pick(' · duración cubierta',' · time covered'));
  }
 }
 const {same,review}=marketFit(row);
 const total=same.length+review.length;
 const adjacent=bridges(row).length;
 return {edu,eduState,exp,expState,field,months,need,manual:personal!=null,adjacent,matched:same.length,total,transfer:total?same.length+'/'+total+pick(' temas en común',' shared skills'):pick('Sin temas comparables','No comparable skills')};
}

// A résumé total is only an upper bound on experience in a particular specialty.
function requirementGaps(row, months, source='cv', requirements=[]){
 const t=pick, ev=row.evidence||{};
 const lines=[...new Set([...(row.must||[]),ev.experience,row.requirement,...String(row.core||'').split('\n')].filter(x=>typeof x==='string'&&x.trim()&&x!==ev.preferred))];
 const duration=n=>n%12?n+t(' meses',' months'):n/12+(n===12?t(' año',' year'):t(' años',' years'));
 const known=Number.isFinite(months)&&months>=0;
 const scope=source==='cv'?t('CV con fechas','Dated résumé history'):source==='field'?t('Área','Field'):t('Perfil','Profile');
 const blocks=[];
 function add(title,body,warning=false){
  blocks.push(`<div class="jtGap${warning?' jtShort':''}"><strong>${title}</strong><div>${body}</div></div>`);
 }
 const seen=new Set();
 for(const line of lines){
  if(/preferred|desirable|ideally|nice.to.have|is a plus|deseable|valorable|preferible|opcional|optional|not required|no se requiere/i.test(line))continue;
  const spans=[...line.matchAll(/(?<![\d.,])(\d{1,3})\s*(?:\+|[-–—]\s*\d+)?\s*(years?|yrs?|años?|months?|meses|mes)\b/gi)];
  const direct=line===ev.experience;
  if(!direct&&(!spans.length||!/(experience|experiencia|working|leading|managing|trabajando|liderando)/i.test(line)))continue;
  if(!direct&&/our company|we have|years ago|years old|hace \d|nuestra empresa/i.test(line))continue;
  const uncertain=spans.length>1||/\d+[.,]\d+|\d+\s+(?:years?|años?)\s+(?:or|o)\s+/i.test(line)||/up to|at most|less than|past \d|last \d|hasta \d|equival|in lieu|en lugar de|últimos|menos de/i.test(line);
  const need=uncertain?null:spans.length?Number(spans[0][1])*(/^m/i.test(spans[0][2])?1:12):row.metrics?.months;
  const key=line.toLowerCase().replace(/\W/g,'');
  if(seen.has(key))continue;
  seen.add(key);
  requirements.push(need&&need<=600?need:null);
  if(!need||need>600){
   add(t('Experiencia por verificar','Check experience conditions'),html(line));
   continue;
  }
  const short=known&&months<need;
  const title=short?t('Brecha de experiencia','Experience gap'):t('Experiencia solicitada','Experience requested');
  const check=short?t('Mínimo solicitado','Requested minimum')+' · '+duration(need):
   t('Verificá la experiencia específica','Check relevant experience');
  add(title+' · '+duration(short?need-months:need),(known?scope+' · '+duration(months)+'<br>':'')+check+'<br><small>'+html(line)+'</small>',short);
 }
 if(!seen.size&&row.metrics?.months&&!ev.experience&&!ev.preferred){
  requirements.push(row.metrics.months);
  if(known&&months<row.metrics.months)add(t('Brecha de experiencia','Experience gap')+' · '+duration(row.metrics.months-months),scope+' · '+duration(months)+' · '+t('Mínimo solicitado','Requested minimum')+' · '+duration(row.metrics.months),true);
  else add(t('Experiencia solicitada','Experience requested'),duration(row.metrics.months)+' · '+t('Revisá el aviso','Check posting'));
 }
 const advanced=lines.find(x=>/advanced\b|avanzad[oa]s?\b|expert.level/i.test(x)&&!/preferred|deseable|optional|nice.to.have/i.test(x));
 if(advanced){
  const sql=/advanced SQL|SQL avanzad/i.test(advanced);
  add(t('Nivel avanzado por demostrar','Advanced proficiency to demonstrate'),html(advanced)+'<br>'+t('Una práctica inicial no acredita dominio.','Starter practice does not prove proficiency.')+
   (sql?' '+t('Probá resolver consultas con varias tablas, funciones de ventana y optimización sin guía.','Try multi-table joins, window functions and query optimization without guidance.'):''));
 }
 return blocks.join('');
}
function distancePanel(row,detail=false){
 const d=distance(row);
 const cells=[[pick('Formación','Education'),d.edu,d.eduState],[(d.manual?pick('Meses validados','Reviewed months'):pick('Tiempo en el área','Field duration')),d.exp,d.expState],[pick('Coincidencias','Direct matches'),d.transfer,'skills'],[pick('Transferibles','Transferable'),d.total?d.adjacent+pick(' posibles',' possible'):'—','skills']];
 const links=bridges(row).map(({from,to})=>html(profileSkillLabel(from))+' → '+html(profileSkillLabel(to)));
 return requirementGaps(row,d.months,d.manual?"profile":"field")+`<dl class="gapRows">${cells.map(([label,value,tone])=>`<div><dt>${label}</dt><dd class="gap-${tone}">${value}</dd></div>`).join('')}</dl>${detail&&links.length?`<h4>${pick('Transferencias a validar','Potential transfers')}</h4><p>${links.join('<br>')}</p><p>${pick('Son habilidades relacionadas, no equivalencias ni requisitos cubiertos.','Related skills only. These do not count as requirements met.')}</p>`:''}${detail?`<p class="gapNote">${d.field?pick('Área comparada · ','Compared field · ')+pick(...workFields[d.field]):pick('Área no identificada','Unknown field')}. ${pick('Solo se comparan nivel y duración. Revisá especialidad, sector, ubicación y equivalencias. Los temas en común son indicios, no pruebas de dominio.','Only level and duration are compared. Check specialization, sector, location and equivalencies. Shared topics are signals, not proof of proficiency.')}</p>`:''}`;
}
function editSpecific(row){
 if(!row.metrics?.months)return '';
 return `<form id="specificMonths" data-listing="${row.id}" class="section"><label>${pick('Meses que cumplen la experiencia específica de este aviso','Months meeting this posting’s specific experience requirement')}<input type="number" min="0" max="840" name="verified" placeholder="${pick('Usar tiempo del área','Use field duration')}" value="${learning.specific[row.id]??''}"></label>
 <button class="secondary" type="submit">${pick('Actualizar medición','Update comparison')}</button></form>`;
}
document.addEventListener('submit',event=>{
 const form=event.target;
 if(form.id!=='specificMonths')return;
 event.preventDefault();
 const id=form.dataset.listing;
 const value=form.elements.verified.value;
 if(value==='')delete learning.specific[id];else learning.specific[id]=Number(value);
 const saved=persistTraining();closeModal();drawMap();
 document.querySelector('[data-live="'+id+'"]')?.focus();
 say(saved?pick('Distancia actualizada','Comparison updated'):pick('Solo en esta sesión','Session only'),true);
});
function branchSummary(items){
 const ds=items.map(distance);
 const ratio=k=>ds.filter(d=>d[k]==='met').length+'/'+ds.filter(d=>d[k]!=='unknown').length;
 const count=ds.filter(d=>d.total>0).length;
 const missing=ds.filter(d=>d.expState==='gap').map(d=>d.need-d.months);
 const range=missing.length?Math.min(...missing)+(Math.max(...missing)>Math.min(...missing)?'–'+Math.max(...missing):''):'';
 return `<div class="branchMeasure"><strong>${items.length} ${pick('avisos','postings')}</strong>
 <span>${pick('Nivel cubierto','Level covered')} ${ratio('eduState').replace('0/0','—')}</span>
 <span>${pick('Duración cubierta','Time covered')} ${ratio('expState').replace('0/0','—')}</span>
 ${range?`<span>${pick('Diferencias por debajo del mínimo','Below-minimum differences')} · ${range} ${pick('meses','months')}</span>`:''}
 <span>${pick('Con temas compartidos','With shared skills')} ${count?ds.filter(d=>d.matched).length+'/'+count:'—'}</span>
 <span>${pick('Transferencia posible','Potential transfer')} ${count?ds.filter(d=>d.adjacent).length+'/'+count:'—'}</span></div>`;
}
