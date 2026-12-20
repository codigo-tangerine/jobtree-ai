'use strict';
(() => {
 const menu=document.getElementById('world-menu');
 const zone=document.body.dataset.worldZone;
 const back=menu.querySelector('[data-return-box]');if(back)back.hidden=zone==='calle';
 for(const a of menu.querySelectorAll('[data-zone]'))if(a.dataset.zone===zone)a.setAttribute('aria-current','page');
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus();}});
 document.addEventListener('pointerdown',e=>{if(menu.open&&!menu.contains(e.target))menu.open=false;});
})();
