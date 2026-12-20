const pick=(es,en)=>language==='es'?es:en;
const rootBar=document.getElementById('siteBar').attachShadow({mode:'open'});
rootBar.innerHTML=`<link rel="stylesheet" href="/css/base.css"><link rel="stylesheet" href="/css/mapa.css"><link rel="stylesheet" href="/css/vistas.css"><link rel="stylesheet" href="/css/avisos.css"><link rel="stylesheet" href="/css/formacion.css"><link rel="stylesheet" href="/css/modes.css"><link rel="stylesheet" href="/css/beginner.css"><link rel="stylesheet" href="/css/chat.css"><link rel="stylesheet" href="/css/market.css"><link rel="stylesheet" href="/css/radar.css?v=batan-blackout1"><link rel="stylesheet" href="/css/express.css?v=6paths"><link rel="stylesheet" href="/css/hero-v5.css?v=6ship"><style>:host{
 color-scheme:dark;--bg:#0c0e11;--panel:#181b20;--muted:#a4acb6;--text:#f5f6f7;--line:#2b3037;--accent:#bcfb63;
 --tone:var(--accent);--pad:clamp(24px,4.4vw,84px);
font:16px/1.5 DM,system-ui,sans-serif;color:#fff;display:block}#header{position:relative;top:auto;background:transparent;border-bottom:0}#header .entranceBar .privacyBtn{position:static}@media(max-width:700px){#header .entranceBar .privacyBtn{display:none}}</style><header id="header"></header>`;
const navHeader=rootBar.querySelector('header');
function loadBar(){
 navHeader.innerHTML=welcomeHeader();
 for(const a of navHeader.querySelectorAll('[src],[href]')){
  const k=a.hasAttribute('src')?'src':'href';a.setAttribute(k,new URL(a.getAttribute(k),location.origin+'/').href)
 }
}
navHeader.onclick=e=>{
 const btn=e.target.closest('button');if(!btn)return;
 if(btn.id==='language'){
  language=language==='es'?'en':'es';
  try{localStorage.setItem('jt-language',language)}catch{}
  window.dispatchEvent(new Event("jobtree-language"));
  loadBar();navHeader.querySelector('#language').focus()
 }else location.href=btn.id==='updatesBtn'?'/#updates':btn.dataset.beta?'/?privacy=1#start':'/#start'
};
loadBar();
