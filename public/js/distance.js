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
function distancePanel(row,detail=false){
 const d=distance(row);
 const cells=[[pick('Formación','Education'),d.edu,d.eduState],[(d.manual?pick('Meses validados','Reviewed months'):pick('Tiempo en el área','Field duration')),d.exp,d.expState],[pick('Coincidencias','Direct matches'),d.transfer,'skills'],[pick('Transferibles','Transferable'),d.total?d.adjacent+pick(' posibles',' possible'):'—','skills']];
 const links=bridges(row).map(({from,to})=>html(profileSkillLabel(from))+' → '+html(profileSkillLabel(to)));
 return `<dl class="gapRows">${cells.map(([label,value,tone])=>`<div><dt>${label}</dt><dd class="gap-${tone}">${value}</dd></div>`).join('')}</dl>${detail&&links.length?`<h4>${pick('Transferencias a validar','Potential transfers')}</h4><p>${links.join('<br>')}</p><p>${pick('Son habilidades relacionadas, no equivalencias ni requisitos cubiertos.','Related skills only. These do not count as requirements met.')}</p>`:''}${detail?`<p class="gapNote">${d.field?pick('Área comparada · ','Compared field · ')+pick(...workFields[d.field]):pick('Área no identificada','Unknown field')}. ${pick('Solo se comparan nivel y duración. Revisá especialidad, sector, ubicación y equivalencias. Los temas en común son indicios, no pruebas de dominio.','Only level and duration are compared. Check specialization, sector, location and equivalencies. Shared topics are signals, not proof of proficiency.')}</p>`:''}`;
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
