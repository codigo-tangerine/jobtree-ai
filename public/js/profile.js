function pdfPicker(){
 return connectedEdition?`<div class="pdfBox"><label for="linkedinPdf">LinkedIn PDF · 8 MB · ${pick('hasta 20 páginas','up to 20 pages')}</label>
 <input type="file" id="linkedinPdf" accept=".pdf,application/pdf">
 <p>${pick('Lectura local. Revisá las sugerencias. Al aplicar, se guardan tus selecciones en este navegador. El PDF no se guarda ni se envía a la IA.','Processed locally. Review suggestions before applying. Only your selections are saved in this browser. The PDF is never stored or sent to AI.')}</p>
 <strong id="pdfStatus" role="status"></strong></div>`:'';
}
document.addEventListener('change',async ({target})=>{
 if(target.id!=='linkedinPdf'||!target.files.length)return;
 const file=target.files[0],status=$('pdfStatus'),apply=target.form.querySelector('[type=submit]');
 target.value='';
 if(file.size>8388608||!file.size||!/[.]pdf$/i.test(file.name)){
   status.textContent=pick('Elegí un PDF de hasta 8 MB.','Choose a PDF up to 8 MB.');return;
 }
 target.disabled=apply.disabled=true;
 status.textContent=pick('Leyendo en tu equipo…','Reading locally…');
 try{
   const pdf=await import('/vendor/pdf.min.mjs');
   pdf.GlobalWorkerOptions.workerSrc='/vendor/pdf.worker.min.mjs';
   const task=pdf.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,disableFontFace:true,useSystemFonts:false});
   let text='';
   try{
    const doc=await task.promise;
    if(doc.numPages>20)throw Error();
    for(let n=1;n<=doc.numPages;n++){
     const page=await doc.getPage(n),content=await page.getTextContent();
     for(const item of content.items)text+=(item.str||'')+(item.hasEOL?'\n':' ');
     text+='\n';page.cleanup();
     if(text.length>90000)throw Error();
    }
    if(text.trim().length<40)throw Error();
   }finally{await task.destroy()}
   if(!target.isConnected)return;
   const keys=previewCareer(text);
   suggestPeriods(text);
   for(const box of target.form.querySelectorAll('[name=known]'))box.checked=box.checked||keys.includes(box.value);
   $('otherSkills').open=keys.some(k=>!tracks[learning.target][0].includes(k));
   status.textContent=keys.length?pick('Revisá los temas sugeridos y desmarcá los que no dominás','Review suggestions and uncheck any skills you lack')+' · '+keys.map(k=>profileSkillLabel(k)).join(', '):pick('Sin coincidencias. Elegí temas manualmente.','No matches. Select skills manually.');
 }catch{status.textContent=pick('No pude leerlo. Usá un PDF con texto, sin contraseña, de hasta 20 páginas.','Cannot read this PDF. Use up to 20 pages of selectable text without a password.')}
 finally{target.disabled=apply.disabled=false}
});
// Keep the primary recommendation, then use shared skills to order alternatives.
function personalized(items){
 if(!learning.known.length||items.length<3)return items;
 return [items[0],...items.slice(1).sort((a,b)=>baseRoute(b.id).done.length-baseRoute(a.id).done.length)];
}

function profileTools(){
 return `<div class="profileWays">
 <button type="button" data-do="profile" id="beginProfile" class="textBtn">${icon('people',16)} ${connectedEdition?pick('Mi perfil · Cargar PDF de LinkedIn','My profile · Import LinkedIn PDF'):pick('Mi experiencia','My experience')} · ${learning.known.length}</button>
 ${connectedEdition&&useMini?`<button type="button" class="textBtn" id="reviewText">${pick('Revisar mi respuesta con IA','Review my answer with AI')}</button>`:''}
 ${connectedEdition&&useMini?`<button type="button" data-grow="begin" class="radarEntry">${pick('Crear árbol con mi respuesta · ASI','Build tree from my answer · ASI')}</button>`:''}
 ${chatEntry()}</div>`;
}
let lastConfirmed=structuredClone(learning);
function syncDraft(fields=[]){
 const draft=chat||restoreDraft();
 const changed=['known','held','degree','training','months','budget','weekly','start'].filter(k=>fields.includes(k)||JSON.stringify(lastConfirmed[k])!==JSON.stringify(learning[k]));
 if(draft&&changed.length){
  for(const k of changed){
   draft[k]=structuredClone(learning[k]);
   if(editSnapshot?.chat)editSnapshot.chat[k]=structuredClone(learning[k]);
   for(const t of thread)if(t.key===k)t.words='';
  }
  try{localStorage.setItem(draftKey,JSON.stringify(normalizedDraft(draft)))}catch{canDraft=false}
 }
 lastConfirmed=structuredClone(learning);
}
function aiSkillButton(){
 if(!connectedEdition||!useMini)return '';
 return `<button type="button" id="skillAI" class="secondary">${icon('spark',15)} ${pick('Interpretar con ASI1 Mini','Interpret with ASI1 Mini')}</button><p>${pick('Opcional. Solo se envía la descripción escrita arriba, sin el PDF. Omití datos personales.','Optional. Only the description above goes to ASI, never your PDF. Omit personal information.')}</p>`;
}
document.addEventListener('click',async e=>{
 if(e.target.closest('#reviewText')){
  const text=$('chatText')?.value||'';
  profileDialog();$('skillsText').value=text;$('skillsText').focus();return;
 }
 const button=e.target.closest('#skillAI');if(!button||!useMini||button.disabled)return;
 const field=$('skillsText'),task=field.value.trim(),status=$('detected');
 if(task.length<3||task.length>1800||/@|https?:|\d{7,}/i.test(task)){
 status.textContent=pick('Escribí entre 3 y 1800 caracteres sin enlaces ni datos de contacto.','Use 3–1800 characters without links or contact details.');field.focus();return}
 button.disabled=true;status.textContent=pick('Interpretando tareas…','Reading work experience…');
 try{
 const response=await fetch('/api/agent?op=skills',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({task,region:''}),signal:AbortSignal.timeout(30000)});
 if(!response.ok)throw Error();
 const found=validKeys((await response.json()).skills,lessons);
 if(!field.isConnected||field.value.trim()!==task){status.textContent='';return}
 for(const box of button.form.querySelectorAll('[name=known]'))if(found.includes(box.value))box.checked=true;
 if(found.length)$('otherSkills').open=true;
 status.textContent=found.length?pick('Revisá antes de aplicar','Review before applying')+' · '+found.map(profileSkillLabel).join(', '):pick('Sin coincidencias claras.','No clear matches.');
 }catch{status.textContent=pick('IA no disponible. Podés usar Detectar temas localmente.','AI unavailable. Try local skill suggestions.')}
 finally{button.disabled=false}
});
