
(()=>{
 const tabs=$('tabs'), buttons=Object.fromEntries([...tabs.querySelectorAll('[data-tab]')].map(el=>[el.dataset.tab,el]));
 tabs.replaceChildren(buttons.overview,buttons.all);
 function group(key,name,ids){
   const toggle=E('button',tabs,name,'mapGroup');
   toggle.dataset.brand=key;
   const logo=document.createElement('img');logo.src=key==='fetch'?fetchGlyph:D.logos[key];logo.alt='';toggle.prepend(logo);
   const box=E('div',tabs,'','mapMenu');
   box.id='menu-'+key;box.popover='auto';box.setAttribute('role','group');box.setAttribute('aria-label',name);
   toggle.setAttribute('aria-controls',box.id);toggle.setAttribute('aria-expanded','false');
   toggle.popoverTargetElement=box;
   for(const id of ids){
    const option=buttons[id];
    if(id==='WORLD')option.textContent='Recorrido completo';
    box.append(option);
    option.onclick=()=>{box.hidePopover();toggle.focus({preventScroll:true});render(id)};
   }
   function position(){
    const r=toggle.getBoundingClientRect();
    box.style.left=Math.max(6,Math.min(r.left,innerWidth-box.offsetWidth-8))+'px';
    box.style.top=Math.min(r.bottom+5,innerHeight-box.offsetHeight-6)+'px';
   }
   box.addEventListener('beforetoggle',e=>{
    toggle.setAttribute('aria-expanded',String(e.newState==='open'));
    if(e.newState==='open')requestAnimationFrame(position);
   });
   toggle.addEventListener('keydown',e=>{
    if(e.key==='ArrowDown'){e.preventDefault();box.showPopover();(box.querySelector('.active')||box.firstElementChild).focus()}
   });
   box.addEventListener('keydown',e=>{
    if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();const i=ids.indexOf(e.target.dataset.tab);box.children[(i+(e.key==='ArrowUp'?-1:1)+ids.length)%ids.length].focus()}
   });
   for(const [el,type] of [[window,'resize'],[tabs,'scroll']])el.addEventListener(type,()=>{if(box.matches(':popover-open'))position()});
 }
 group('three',mapEnglish?'3D tour':'Recorrido 3D',['WORLD','ENTRY','SALES','INT','DEP']);
 group('fetch','Fetch.ai',['JOBS','FARM']);
 group('luxor','Luxor',['PREP','LIVE']);
 tabs.append(buttons.LAB);
 syncMapGroups(current);
 requestAnimationFrame(readable);
})();
