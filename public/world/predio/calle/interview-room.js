'use strict';
const officeUrl=new URL('./interview-office.mjs?v=galeria2',document.currentScript.src).href;
window.jobTreeReceptionLayout=Object.freeze({doorX:-3.85,doorZ:-2.51,doorWidth:1.94,backZ:-8.93,deskZ:-5.76,left:-6.90,right:-2.55});
window.makeJobTreeInterviewRoom=({THREE:T,scene,box,glass,glow,wallPlate,ui,onPrepare,onEnter,doorWrap,batanIsReady=()=>true})=>{
 const edge='#354951',wood='#a97553',wall='#b6bcb1',dark='#344b4c';
 const LOBBY=window.jobTreeReceptionLayout;
 const X=LOBBY.doorX,Z=LOBBY.doorZ,officeX=-3.48,passZ=LOBBY.backZ,hallLength=14.80,shift=hallLength+(-5.72-passZ),officeZ=passZ-hallLength,endLimit=-11.63-shift;
 const seatX=officeX,seatZ=-8.72-shift,batanX=officeX,batanZ=-10.80-shift,deskZ=-9.91;
 const rooms=new T.Group();rooms.name='Selección · recepción y oficina';scene.add(rooms);
 const builtOffice=new T.Group();builtOffice.position.z=-shift;rooms.add(builtOffice);
 let parent=rooms;
 const put=(x,y,z,w,h,d,c,p=parent)=>box(x,y,z,w,h,d,c,p);
 function sign(x,y,z,w,h,title,code,_accent,yaw=0,detail=''){
  return wallPlate({x,y,z,w,h,title,code:code.replace('AURORA /','JOBTREE /'),yaw,detail,
   accent:'#bcfb63',bg:'#191426',frame:'#302040',stroke:'#725189',titleColor:'#f5f6f7',detailColor:'#e4d6f8'});
 }
 function leaf(x,z,width,finish,flip,opaque=false){
  const g=new T.Group();g.position.set(x,0,z);rooms.add(g);
  const side=flip?-1:1,c=side*width*.5,h=2.31;
  put(c,h/2,0,width,h,.084,finish,g);
  put(c,h/2,.044,width-.16,h-.20,.013,flip?'#8a7059':z===officeZ?'#ab9177':'#77918b',g);
  put(c,1.69,.052,width-.32,.43,.018,opaque?'#293d47':glass,g);
  put(c,2.27,0,width,.07,.11,edge,g);
  for(const f of [-1,1])put(side*(width-.19),1.00,f*.066,.17,.051,.081,'#d5c5a7',g);
  return {g,angle:0,open:false,sign:flip?-1:1};
 }
 const front=leaf(X+LOBBY.doorWidth/2,Z,LOBBY.doorWidth,'#4e7776',true);
 if(doorWrap){const wrap=new T.Mesh(new T.PlaneGeometry(LOBBY.doorWidth-.22,2.13),doorWrap);wrap.position.set(-LOBBY.doorWidth*.5,1.16,.068);front.g.add(wrap);}
 const passage=leaf(officeX-.79,passZ,1.58,'#4e7776',false,true);
 const office=leaf(officeX-.79,officeZ,1.58,'#765d49',false,true);
 // At the back wall of Lucía's reception, with a clear lane just to the right of the desk.
 for(const [x,w] of [[-5.60,2.60],[-2.60,.10]]){
  put(x,1.77,passZ,w,3.53,.14,wall);
  for(let sx=x-w/2+.08;sx<x+w/2-.03;sx+=.16)put(sx,.58,passZ+.108,.034,1.16,.066,wood);
  put(x,1.19,passZ+.101,w,.074,.087,edge);
 }
 const depth=Z-passZ,mid=(Z+passZ)/2,width=LOBBY.right-LOBBY.left,cx=(LOBBY.right+LOBBY.left)/2;
 // The lobby's shared side wall disappears with the warehouse layer.
 put(LOBBY.left+.035,1.76,mid,.10,3.53,depth+.04,'#a9b4ac');
 put(LOBBY.left+.099,.098,mid,.034,.185,depth-.06,edge);
 put(-2.616,1.76,mid,.14,3.53,depth,'#a9b4ac');
 put(-2.686,.098,mid,.052,.185,depth-.06,edge);
 put(cx,.014,mid,width,.022,depth-.04,'#85928a');
 for(let x=LOBBY.left+.04;x<-2.61;x+=.41)put(x,.030,mid,.012,.007,depth-.08,'#687b73');
 put(cx,3.34,mid,width,.12,depth,'#a7a6a7');
 for(const z of [-3.72,-5.48,-7.54]){
  put(cx,3.246,z,1.74,.070,.37,edge);
  put(cx,3.205,z,1.57,.028,.26,glow('#e1d3fa',.79));
 }
 for(const z of [-4.06,-7.12]){const wash=new T.PointLight('#f5e8db',1.38,5.5,2);wash.position.set(cx,3.03,z);rooms.add(wash);}
 for(const x of [officeX-.82,officeX+.82])put(x,1.181,passZ,.091,2.363,.24,edge);
 put(officeX,2.371,passZ,1.735,.127,.235,edge);
 put(officeX,2.997,passZ,1.75,1.13,.166,'#a1afa5');
 put(officeX,.011,passZ,1.63,.021,.34,'#747d6f');
 sign(-5.14,2.60,passZ+.113,1.77,.41,'RECEPCIÓN DE VISITAS','AURORA / SELECCIÓN','#2d6363',0,'Lucía · Registro de entrevistas');
 sign(officeX,2.65,passZ+.126,1.56,.36,'PASILLO','ACCESO A ENTREVISTAS','#36656a');
 for(const [x,z] of [[-3.83,-2.88],[-3.81,-3.51],[-3.68,-4.14],[-3.55,-4.75],[-3.49,-5.37],[-3.48,-6.0],[-3.48,-6.63],[-3.48,-7.26],[-3.48,-7.89],[-3.48,-8.49]])put(x,.041,z,.12,.012,.078,glow('#d8bf88',.78));
 // Two separate thresholds in one continuous 3D scene.
 const lo=officeX-1.24,hi=officeX+1.24,center=(passZ+officeZ)/2,L=passZ-officeZ;

 // Galeria de Seleccion: luz cenital continua y paredes de piedra clara.
 const galleryStone=new T.MeshStandardMaterial({color:'#e4dbcf',roughness:.8,emissive:'#b8a899',emissiveIntensity:.13});
 // Seal both returns between the wider corridor and the narrower door jambs.
 for(const side of [-1,1])put(officeX+side*1.078,1.49,passZ-.09,.45,3.02,.12,galleryStone);
 const galleryDoor=new T.MeshStandardMaterial({color:'#ccc2b6',roughness:.74,emissive:'#a69585',emissiveIntensity:.095});
 const galleryFloor=new T.MeshStandardMaterial({color:'#b7ad9f',roughness:.72});
 const galleryTrim='#79644f', galleryReveal='#51473f';
 put(officeX,.023,center,2.53,.035,L,galleryFloor);
 put(officeX,3.06,center,2.59,.14,L,'#dfd6c9');
 // Fuente continua, montada dentro de su canal, sin superficies flotantes.
 put(officeX,2.977,center,1.49,.05,L-.34,galleryReveal);
 put(officeX,2.948,center,1.33,.024,L-.43,glow('#fff8eb',.94));
 for(const x of [lo,hi]){
  const inward=x<officeX?1:-1;
  put(x,1.49,center,.15,3.02,L,galleryStone);
  put(x+inward*.082,.102,center,.026,.18,L,galleryTrim);
  put(x+inward*.082,2.79,center,.022,.034,L,'#bca98f');
  for(let i=0;i<5;i++){
   const z=passZ-1.83-i*2.55;
   put(x+inward*.082,1.16,z,.038,2.32,1.18,galleryReveal);
   put(x+inward*.106,1.138,z,.021,2.23,1.08,galleryDoor);
   put(x+inward*.123,1.024,z+.36,.028,.031,.124,galleryTrim);
   put(x+inward*.084,1.47,z-1.13,.016,2.51,.011,'#9c8d7a');
  }
 }
 for(let i=1;i<16;i++)put(officeX,.043,passZ-i*L/16,2.37,.007,.010,'#91877c');
 for(const x of [officeX-.91,officeX+.91])put(x,.043,center,.023,.008,L-.15,'#86765f');
 for(let i=0;i<8;i++){
  const z=passZ-1.0-i*1.83;
  const l=new T.PointLight('#fff3e2',i===7?3.45:2.65,5.15,2);
  l.position.set(officeX,2.72,z);rooms.add(l);
 }
 for(const side of [-1,1]){
  put(officeX+side*1.055,1.49,officeZ,.53,3.02,.16,galleryStone);
  put(officeX+side*.857,1.34,officeZ+.106,.065,2.63,.078,galleryReveal);
  put(officeX+side*.815,1.32,officeZ+.15,.023,2.54,.021,galleryTrim);
 }
 put(officeX,2.68,officeZ,1.72,.66,.16,galleryStone);
 put(officeX,2.67,officeZ+.106,1.78,.068,.08,galleryReveal);
 put(officeX,2.713,officeZ+.153,1.76,.012,.020,galleryTrim);
 sign(officeX,2.46,officeZ+.122,1.41,.30,'ENTREVISTA','OFICINA 02','#795c42');
 let prepared=false,preparing=false;
 function prepareOffice(){
 if(prepared||preparing)return;
 preparing=true;if(onPrepare)onPrepare();requestAnimationFrame(()=>{
 import(officeUrl).then(({buildInterviewOffice})=>{
   buildInterviewOffice({T,builtOffice,box,sign,glow,shift,officeX,seatX,seatZ,batanX,batanZ,deskZ,wood,wall,edge});
   prepared=true;preparing=false;
 }).catch(()=>{
   builtOffice.clear();preparing=false;hint='No se pudo preparar la oficina. Volvé a presionar E en la puerta para reintentar.';
 });
 });
 }
 const lobbyLight=new T.PointLight('#f9e2bc',2.1,6,2);lobbyLight.position.set(-5.22,3.10,-5.95);rooms.add(lobbyLight);
 let named=false,seated=false,seatMix=0,hint='',officeRequested=false;
 function openBatanOffice(){officeRequested=false;office.open=true;jtMapStep('iroom');hint='Sentate frente a Batán.';}
 const r=(x,z,a,b,n)=>Math.hypot(x-a,z-b)<n;
 function registerWithLucia(){
  if(named||!front.open||ui.busy())return false;
  ui.register(()=>{named=true;jtMapStep('intLucia');prepareOffice();hint='Lucía: Al fondo del pasillo te espera Batán. Parece serio. Dale treinta segundos.';},
   ()=>{hint='Cuando quieras, volvé a hablar con Lucía para habilitar el pasillo.';});
  return true;
 }
 function near(x,z){
  if(seated||ui.busy())return null;
  if(!front.open&&r(x,z,X,Z,1.18))return {key:'puerta-entrevista',title:'Abrir puerta de Entrevista',run:()=>{front.open=true;jtMapStep('iw');onEnter?.();hint='Entrá y acercate al mostrador de Lucía.';}};
  if(z<Z-.24&&z>passZ+.27&&x<-2.76&&r(x,z,-4.69,LOBBY.deskZ+.78,1.56)&&!named)return {key:'lucia',title:'Hablar con Lucía',run:registerWithLucia};
  if(z>passZ&&x>-4.32&&r(x,z,officeX,passZ,1.12)&&!passage.open)return {key:'puerta-pasillo',title:named?'Abrir puerta del pasillo':'Pasillo · Registrate con Lucía',run:()=>{if(named){passage.open=true;hint='Seguí hasta la puerta iluminada del fondo.';}else hint='Primero hablá con Lucía en el mostrador.';}};
  if(named&&passage.open&&z>officeZ&&z<passZ-.50&&r(x,z,officeX,officeZ,1.12)&&!office.open)return {key:'puerta-oficina',title:'Abrir puerta de Entrevista',run:()=>{if(prepared&&batanIsReady()){openBatanOffice();return;}officeRequested=true;prepareOffice();if(!batanIsReady()&&onPrepare)onPrepare();hint='Batán está preparando la entrevista…';}};
  if(named&&office.open&&z<officeZ-.25&&r(x,z,seatX,seatZ,.98))return {key:'sentarse',title:'Sentarme frente a Batán',run(){seated=true;jtMapStep('intSeat');ui.talk(reset=>{seated=false;if(reset){named=false;hint='Alias borrado. Volvé al mostrador antes de repetir.';}});}};
  return null;
 }
 function block(x,z,previousX,previousZ=z){
  if(Math.abs(z-Z)<.24&&x<X+1.15&&(!front.open||front.angle<.91||Math.abs(x-X)>LOBBY.doorWidth/2-.18))return true;
  if(z<Z-.25&&z>=passZ-.18&&x>-2.77)return true;
  // Clearing an alias only locks entry from reception. Allow a complete exit.
  if(Math.abs(z-passZ)<.25&&((!named&&previousZ>=passZ+.25)||!passage.open||passage.angle<.82||Math.abs(x-officeX)>.63))return true;
  if(z<passZ-.23&&z>officeZ+.23&&Math.abs(x-officeX)>1.03)return true;
  if(Math.abs(z-officeZ)<.25&&(!office.open||office.angle<.82||Math.abs(x-officeX)>.63))return true;
  if(z<officeZ-.23&&(x< -5.89||x> -1.13||z<endLimit))return true;
  if(x>officeX-1.48&&x<officeX+1.49&&Math.abs(z-(deskZ-shift))<.63)return true;
  if(x<-4.28&&x>-6.60&&z<LOBBY.deskZ+.60&&z>LOBBY.deskZ-1.03)return true;
  return false;
 }
 function tick(dt){
  if(officeRequested&&named&&prepared&&batanIsReady())openBatanOffice();
 const d=Math.min(1,dt*9);
  for(const [door,target] of [[front,1.42],[passage,1.45],[office,1.45]]){
   door.angle+=(Number(door.open)*target-door.angle)*d;door.g.rotation.y=door.sign*door.angle;
  }
  seatMix+=(Number(seated)-seatMix)*Math.min(1,dt*9);
 }
 return {near,block,tick,registerWithLucia,busy:()=>ui.busy(),get registered(){return named;},get seated(){return seated;},get mix(){return seatMix;},get hint(){return hint;},get prepared(){return prepared;},get officeOpen(){return office.open;},get officeMeshes(){return builtOffice.children.length;},seatX,seatZ,batanX,batanZ,officeX,passZ,officeZ,endLimit,lobbyDepth:Z-passZ,get doors(){return [front.angle,passage.angle,office.angle];}};
};

function jtMapStep(key){
 if(!key||!['127.0.0.1','localhost'].includes(location.hostname))return;
 try{const ch=new BroadcastChannel('jt-v5-map');ch.postMessage(key);ch.close()}catch{}
}
