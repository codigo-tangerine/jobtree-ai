'use strict';
// The control surface is projected onto the face of this 3D monitor.
window.createWorldBITerminal=({T,scene,box,glow,wallPlate,walkColliders})=>{
 const host=document.createElement('section');host.className='bi-world-terminal';host.hidden=true;host.setAttribute('aria-label','Pantalla del equipo BI');document.body.append(host);
 const shadow=host.attachShadow({mode:'open'});
 const app=window.mountWorldBI(shadow,{leave:()=>turnOff()});
 const deskX=-4.73,deskZ=41.29,sc= new T.Vector3(-4.725,1.57,41.32),sw=1.55,sh=.875;
 const group=new T.Group();group.position.copy(sc);group.rotation.y=Math.PI/2;scene.add(group);
 const stage=new T.Group();scene.add(stage);
 box(deskX,.867,deskZ,.95,.096,2.23,'#8f745c',stage);
 box(deskX,.925,deskZ,.91,.034,2.19,'#c8a985',stage);
 for(const dx of [-.35,.35])for(const dz of [-.99,.99])box(deskX+dx,.42,deskZ+dz,.084,.84,.080,'#46565a',stage);
 box(deskX-.07,.956,deskZ,.35,.031,.55,'#34484a',stage);
 box(deskX-.10,1.13,deskZ,.122,.35,.133,'#3b474b',stage);
 box(deskX+.28,.951,deskZ,.24,.049,.64,'#344343',stage);
 for(let j=0;j<3;j++)for(let i=0;i<13;i++)box(deskX+.209+j*.065,.976,deskZ-.283+i*.043,.042,.014,.035,'#647477',stage);
 box(deskX+.31,.958,deskZ+.53,.14,.055,.087,'#5f6967',stage);
 box(deskX+.13,.948,deskZ-.69,.254,.024,.37,'#435c57',stage);
 box(deskX+.13,.966,deskZ-.69,.210,.017,.33,'#e5ddc7',stage);
 box(deskX-.35,.98,deskZ+.78,.162,.101,.122,'#7f9c84',stage);
 box(deskX+.67,.48,deskZ,.637,.12,.63,'#526865',stage);
 box(deskX+.92,.78,deskZ,.102,.52,.60,'#59716b',stage);
 box(deskX+.67,.24,deskZ,.092,.41,.09,'#344449',stage);
 walkColliders.push([deskX-.48,deskX+.44,deskZ-1.1,deskZ+1.1]);
 box(0,0,-.070,sw+.128,sh+.15,.181,'#2a3838',group);
 box(0,-sh/2-.045,.031,sw+.10,.062,.021,'#435752',group);
 box(sw*.46,-sh/2-.044,.047,.030,.012,.015,glow('#b7e99e',.87),group);
 const cv=document.createElement('canvas');cv.width=880;cv.height=490;const g=cv.getContext('2d');
 const tx=new T.CanvasTexture(cv);tx.encoding=T.sRGBEncoding;tx.anisotropy=8;
 const screen=new T.Mesh(new T.PlaneGeometry(sw,sh),new T.MeshBasicMaterial({map:tx,toneMapped:false}));screen.position.z=.030;group.add(screen);
 group.updateMatrixWorld(true);
 const center=screen.getWorldPosition(new T.Vector3());
 const corners=[new T.Vector3(-sw/2,sh/2,.031),new T.Vector3(sw/2,-sh/2,.031)].map(v=>group.localToWorld(v));
 wallPlate({x:-5.77,y:2.42,z:41.30,w:1.64,h:.36,yaw:Math.PI/2,code:'OPERACIONES · PUESTO 02',title:'Terminal de análisis',accent:'#526c54'});
 let on=false,mix=0,focused=false,look=null,shown=-1,lastGeometry='';
 function standby(hasResult){
  if(shown===Number(hasResult))return;shown=Number(hasResult);
  const bg=g.createLinearGradient(0,0,900,490);bg.addColorStop(0,'#314e49');bg.addColorStop(1,'#152d33');g.fillStyle=bg;g.fillRect(0,0,880,490);
  g.fillStyle='#d3bf6d';g.fillRect(38,91,12,177);g.fillStyle='#d6e7d4';g.font='800 38px system-ui';g.fillText('AURORA / PUESTO 02',75,110);g.fillStyle='#eef4e7';g.font='800 81px system-ui';g.fillText('Power BI',71,211,743);
  g.fillStyle='#b8d4cb';g.font='540 29px system-ui';g.fillText(hasResult?'Informe compartido · listo para consultar':'Presioná E para usar la terminal',74,273,726);
  g.fillStyle='#acc6a8';for(let i=0;i<4;i++){const h=40+i*i*7;g.fillRect(565+59*i,420-h,32,h);}
  g.fillStyle='#334e49';g.fillRect(0,445,880,44);g.fillStyle='#e0eecc';g.font='700 21px system-ui';g.fillText('JOBTREE / SESIÓN LOCAL',46,475);tx.needsUpdate=true;
 }
 standby(false);
 function canUse(x,z,yaw){
  const dx=center.x-x,dz=center.z-z,d=Math.hypot(dx,dz);if(d>2.2||x<center.x+.35||Math.abs(dz)>1.32)return false;
  const diff=Math.atan2(Math.sin(Math.atan2(-dx,-dz)-yaw),Math.cos(Math.atan2(-dx,-dz)-yaw));return d<.93||Math.abs(diff)<1.17;
 }
 function turnOn(camera){
  if(on)return;on=true;focused=false;look={p:camera.position.clone(),q:camera.quaternion.clone()};document.body.classList.add('bi-world-using');
 }
 function turnOff(){
  if(!on)return;on=false;focused=false;host.hidden=true;app.closeDialog();document.body.classList.remove('bi-world-using');standby(app.completed());
 }
 function update(camera,dt){
  if(!on&&mix<.003){mix=0;return;}
  const target=Number(on);mix+=(target-mix)*Math.min(1,dt*9);
  if(target&&mix>.985)mix=1;
  const a=camera.aspect,vertical=2*Math.tan(THREE.MathUtils.degToRad(camera.fov)*.5);
  const dist=Math.max(sh/(vertical*.81),sw/(vertical*a*.932));
  const p=new T.Vector3(center.x+dist,center.y,center.z);
  const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(p,center,new T.Vector3(0,1,0)));
  if(look){camera.position.lerpVectors(look.p,p,mix);camera.quaternion.copy(look.q).slerp(q,mix);}
  camera.updateMatrixWorld();
  if(on&&mix>=1){
   const [a,b]=corners.map(v=>v.clone().project(camera));
   const left=(1+a.x)*innerWidth*.5,top=(1-a.y)*innerHeight*.5,w=(b.x-a.x)*innerWidth*.5,h=(a.y-b.y)*innerHeight*.5;
   const f=Math.min(w/1120,h/632);
   const x=left+(w-f*1120)/2,y=top+(h-f*632)/2,key=[x.toFixed(2),y.toFixed(2),f.toFixed(5)].join(',');
   if(key!==lastGeometry){lastGeometry=key;host.style.left=x+'px';host.style.top=y+'px';host.style.transform='scale('+f+')';}
   host.hidden=false;if(!focused){focused=true;app.focus();}
  }else host.hidden=true;
 }
 window.addEventListener('keydown',e=>{
  if(!on)return;
  if(e.key==='Escape'){
   if(!app.escape())turnOff();
   e.preventDefault();e.stopImmediatePropagation();
  }
 },true);
 return {canUse,turnOn,turnOff,update,get active(){return on;},get moving(){return on||mix>.003;}};
};
