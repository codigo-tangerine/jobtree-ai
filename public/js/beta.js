(()=>{
 let seconds=0,used=false,prompted=false;
 const t=(es,en)=>pick(es,en);
 const eligible=()=>used&&seconds>=45&&!navigator.webdriver;
 const done=()=>localStorage.getItem('jt-beta-counted');
 const dismiss=()=>document.getElementById('betaChip')?.remove();
 setInterval(()=>{
   if(!document.hidden&&document.hasFocus())seconds++;
   if(!eligible()||prompted||done()||document.querySelector('dialog[open]'))return;
   prompted=true;
   document.body.insertAdjacentHTML('beforeend','<button class="privacyBtn" id="betaChip" data-beta="info">'+t('¿Querés contribuir a la medición de la beta?','Help measure beta usage?')+'</button>');
 },1000);
 document.addEventListener('click',async e=>{
  if(e.isTrusted&&e.target.closest('[data-do="role"],[data-do="save"],[data-live],[data-do="compare"]'))used=true;
  const action=e.target.closest('[data-beta]')?.dataset.beta;
  if(!action)return;
  dismiss();prompted=true;
  if(action==='erase'&&confirm(t('¿Borrar perfil, borradores y preferencias de este navegador?','Erase profile, drafts and preferences from this browser?'))){
    for(const k of Object.keys(localStorage))if(k.startsWith('jt-'))localStorage.removeItem(k);
    location.reload();return
  }
  if(action==='count'){
    if(!eligible()||done())return;
    try{
     const id=localStorage.getItem('jt-beta-id')||crypto.randomUUID();
     localStorage.setItem('jt-beta-id',id);
     const res=await fetch('/api/agent?op=visit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,external:true})});
     if(!(await res.json()).ok)throw Error();
     localStorage.setItem('jt-beta-counted','1');closeModal();
     say(t('Gracias por participar','Thanks for taking part'));
    }catch{e.target.textContent=t('Reintentar','Retry')}
  }
  if(action!=='info')return;
  modal('<h2 id="modalTitle">'+t('Privacidad de la beta','Beta privacy')+'</h2><div style="line-height:1.6;display:grid;gap:16px;padding-top:16px"><p>'+
   t('El PDF se procesa en tu navegador. Perfil, borradores y guardados quedan en este dispositivo. En equipos compartidos, borrá los datos al salir.','Your browser reads your PDF. Your profile, drafts and saved items stay on this device. Clear them on shared devices.')+'</p><p>'+
   t('Las consultas, mensajes recientes y el texto enviado a analizar pueden llegar a ASI1. Los términos de búsqueda pueden compartirse con Bing y proveedores de empleo o cursos. Evitá datos sensibles. Vercel procesa metadatos de conexión. Supabase guarda identificadores de red rotativos para limitar abusos y los depura después de dos horas al recibir actividad.','Queries, recent messages and text submitted for analysis may go to ASI1. Search terms may reach Bing and job or course providers. Avoid sensitive details. Vercel processes connection metadata. Supabase stores rotating network tags for abuse prevention and clears them after two hours on subsequent activity.')+'</p><p>'+
   t('Medición voluntaria para Merry Shipmas. Si aceptás, guardamos en Supabase un código seudónimo de navegador y la fecha, sin contenido. Se elimina después de 30 días con nueva actividad.','Optional Merry Shipmas measurement. If you opt in, Supabase stores a pseudonymous browser code and date without content. Entries expire after 30 days on subsequent activity.')+'</p>'+
   (eligible()&&!done()?'<button class="secondary" data-beta="count">'+t('Soy usuario externo, ajeno al evento y a la votación. Contar mi uso','I’m an outside user, not a builder, peer tester or voter. Count my use')+'</button>':'')+
   '<button class="textBtn" data-beta="erase">'+t('Borrar datos locales','Clear local data')+'</button></div>');
 });
})();

if(new URLSearchParams(location.search).get('privacy')==='1'){
 history.replaceState(null,'',location.pathname+'#start');
 document.querySelector('[data-beta="info"]')?.click();
}
