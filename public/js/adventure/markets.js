'use strict';
async function geographicPlan(region){
 const response=await fetch('/api/geography?region='+encodeURIComponent(region||''));
 if(!response.ok)throw Error('Geographic directory unavailable');
 return response.json();
}
function geoName(iso){
 return new Intl.DisplayNames([language],{type:'region'}).of(iso);
}
function geoScopeNotice(plan){
 const [iso]=plan.scope||[];
 if(!iso||plan.level==='selected')return '';
 const level={region:pick('región','region'),continent:pick('continente','continent'),general:pick('catálogo general','general catalog')}[plan.level];
 return pick('El atlas no incluye a ','The atlas does not cover ')+geoName(iso)+pick('. Cobertura adicional por ','. Additional sources by ')+level+pick('. El destino de los avisos se mantiene.','. The job destination stays unchanged.');
}
function geoLink(row){
 const safe=row.mode!=='revisar'&&row.url.startsWith('https://');
 return safe?sourceLink(row.name||row.nombre,row.url):html(row.name||row.nombre);
}
async function renderGeoPlan(host,region,role){
 const t=pick;
 host.textContent=t('Preparando Radar geográfico…','Preparing geographic radar…');
 try{
  const plan=await geographicPlan(region);
  if(!host.isConnected)return;
  const ready=plan.sources.filter(r=>r.mode==='explorar');
  const review=plan.sources.filter(r=>r.mode==='revisar');
  const groups=[ready,review,plan.international];
  const labels=[t('Explorar','Explore'),t('Por verificar','To verify'),t('Internacionales','International')];
  const names=new Map(plan.countries.map(iso=>[iso,geoName(iso)]));
  host.innerHTML=`<details class="geoPlan"><summary>${t('Radar geográfico','Geographic radar')} · ${plan.countries.length} ${plan.countries.length===1?t('mercado','market'):t('mercados','markets')} · ${ready.length} ${t('enlaces manuales','manual links')}</summary>
   <p>${html(geoScopeNotice(plan))} ${plan.countries.length?t('Orden por país y prioridad. Estos accesos no cuentan como ofertas ni consultas automáticas.','Ordered by country and priority. These links do not count as jobs or automatic searches.'):t('El atlas todavía no cubre este destino. La búsqueda general sigue disponible.','This destination is outside the atlas. General search remains available.')}</p>
   <div class="geoTabs">${labels.map((label,i)=>`<button type="button" class="xpSwitch" data-phase="${i}">${label} · ${groups[i].length}</button>`).join('')}</div>
   <select aria-label="${t('Filtrar por país','Filter by country')}"><option value="">${t('Todos los mercados seleccionados','All selected markets')}</option>${[...names].map(([iso,name])=>`<option value="${iso}">${html(name)}</option>`).join('')}</select>
   <ul></ul><button type="button" class="textBtn geoNext"></button></details>`;
  const select=host.querySelector('select'),next=host.querySelector('.geoNext');
  let phase=ready.length?0:review.length?1:2,limit=12;
  function paint(){
   select.hidden=phase===2||names.size<2;
   host.querySelectorAll('[data-phase]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.phase)===phase));
   const rows=groups[phase].filter(r=>phase===2||!select.value||r.iso===select.value);
   host.querySelector('ul').innerHTML=rows.slice(0,limit).map(r=>{
    const place=names.get(r.iso)||r.alcance;
    const hint=phase===1?[r.status,...r.pending].join(' · '):phase===2?r.estado:r.ats||r.kind;
    const term=role[language==='es'?1:0]||role[0];
    const target=plan.scope?.[0]?geoName(plan.scope[0]):place;
    const query=phase===0?'site:'+r.url.replace(/^https:\/\//,'').replace(/\/$/,'')+' '+target+' '+term:'';
    const audit=phase===2?'':`<details><summary>${t('Ver referencia','View reference')}</summary>
      <small>${html(r.ref)} · ${html(r.observed)} · ${html(r.status)}</small>
      ${r.query?'<small>'+html(r.query)+'</small>':''}
      ${[r.history,r.control].filter(Boolean).map(item=>'<small>'+html(item.utc)+' · '+html(item.estado)+'</small>').join('')}
      ${r.documentation?sourceLink(r.ats,r.documentation):''}</details>`;
    return `<li><strong>${geoLink(r)}</strong><small>${html(place)} · ${html(hint)}</small>${query?`<code>${html(query)}</code>`:''}${audit}</li>`;
   }).join('')||t('Sin fuentes en esta selección.','No sources in this selection.');
   next.hidden=limit>=rows.length;
   next.textContent=t('Ver más','Show more')+' · '+Math.min(limit,rows.length)+' / '+rows.length;
  }
  select.onchange=()=>{limit=12;paint()};
  for(const button of host.querySelectorAll('[data-phase]'))button.onclick=()=>{phase=Number(button.dataset.phase);limit=12;paint()};
  next.onclick=()=>{limit+=12;paint()};
  paint();
 }catch{host.textContent=t('Directorio geográfico no disponible. La búsqueda continúa.','Geographic directory unavailable. Search continues.')}
}
