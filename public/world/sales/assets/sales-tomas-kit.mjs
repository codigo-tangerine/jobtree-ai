/* Tomás: the same backpack travels between his shoulders, a hook, and his hands.
   Personal gear is kept separate from shared phase and KPI logic. */
const ease=(t,a,b)=>{const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x);};
const at=(p,point,r)=>Math.hypot(p.pos.x-point.x,p.pos.z-point.z)<r;
export function createTomasKit(T,scene){
 const V=(x,y,z)=>new T.Vector3(x,y,z), matte=(color)=>new T.MeshStandardMaterial({color,roughness:.77});
 const hookStop={x:5.78,z:32.15},deskStop={x:-2.82,z:35.65};
 const hook=V(6.28,1.265,31.984),paperHome=V(-3.28,.853,35.47);
 const qWorld=new T.Quaternion();
 function block(p,mat,x,y,z,w,h,d){
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);p.add(m);return m;
 }
 const matteBrass=matte('#a98260'), dark=matte('#4b3c50');
 const hookTrim=new T.Group();hookTrim.name='Gancho / mochila de Tomás';hookTrim.position.copy(hook);scene.add(hookTrim);
 block(hookTrim,dark,.11,-.009,0,.13,.11,.087);
 block(hookTrim,matteBrass,.028,.020,0,.16,.029,.041);
 block(hookTrim,matteBrass,-.045,.045,0,.024,.064,.041);
 const cardArt=document.createElement('canvas');cardArt.width=384;cardArt.height=488;
 const ctx=cardArt.getContext('2d'),texture=new T.CanvasTexture(cardArt);
 if('colorSpace'in texture&&T.SRGBColorSpace)texture.colorSpace=T.SRGBColorSpace;else texture.encoding=T.sRGBEncoding;
 function paint(committed){
  ctx.fillStyle='#f4ede0';ctx.fillRect(0,0,384,488);
  ctx.fillStyle='#30283b';ctx.fillRect(0,0,384,96);
  ctx.fillStyle='#f4dcab';ctx.font='800 26px system-ui';ctx.fillText('JOBTREE / MESA SUR',27,44);
  ctx.font='700 24px system-ui';ctx.fillText('TOMÁS · HOJA DE RUTA',27,76);
  ctx.fillStyle='#4b3657';ctx.font='900 48px system-ui';ctx.fillText('Puente',27,167);ctx.fillText('primero',27,222);
  ctx.font='700 28px system-ui';ctx.fillText('Almacén del Puente',27,290);
  ctx.fillStyle=committed?'#235042':'#6b4e35';
  ctx.font='750 23px system-ui';ctx.fillText(committed?'Compromiso registrado':'Parada prevista · 09:00',27,384);
  texture.needsUpdate=true;
 }
 const paper=new T.Group();paper.name='Hoja de ruta de Tomás';scene.add(paper);paper.visible=false;
 block(paper,matte('#65526c'),0,-.008,0,.161,.014,.209);
 const front=new T.Mesh(new T.PlaneGeometry(.145,.193),new T.MeshBasicMaterial({map:texture,toneMapped:false}));
 front.rotation.x=-Math.PI/2;front.position.y=.002;paper.add(front);
 let bagMode='puesta',paperMode='en mesa',last='',registered=null;
 let motion=null,paperMotion=null,tagOnce=false;
 function reset(){bagMode='puesta';paperMode='en mesa';motion=null;paperMotion=null;tagOnce=false;}
 function coords(p,point){p.group.updateWorldMatrix(true,false);return p.group.worldToLocal(point.clone());}
 const heading=(p,point)=>Math.atan2(point.x-p.pos.x,point.z-p.pos.z);
 function onChapter(phase,step,p,now){
  const k=phase+':'+step;if(k===last)return;
  const prev=last;last=k;
  if((phase==='llamado'||phase==='jornada'&&step===3)&&p?.pos.x>-.6&&p.pos.z<34.4){
   // Walk across the clear front aisle instead of contesting Mesa Centro's corner waypoint.
   const laneZ=31.90;
   const route=p.pos.x>4.2?[{x:4.85,z:laneZ},{x:.30,z:laneZ}]:
    p.pos.x>.32?[{x:p.pos.x,z:laneZ},{x:.30,z:laneZ}]:[];
   p.path=[...route,{x:-1.65,z:32.0},{x:-1.65,z:35.65},{x:-2.82,z:35.65}]
    .filter((q,i,all)=>i===0?Math.hypot(q.x-p.pos.x,q.z-p.pos.z)>.13:Math.hypot(q.x-all[i-1].x,q.z-all[i-1].z)>.13);
   p.speed=1.67;p.delay=0;p.targetYaw=-Math.PI/2;p.seatedTarget=1;
  }
  if(phase==='llegada')reset();
  if(phase==='preparacion'&&p){
   paperMotion={started:now,mode:'tomar'};
  }
  if(phase==='jornada'&&step===13){
   if(!prev.startsWith('preparacion')&&paperMode==='en mesa')paperMode='guardada';
   if(motion?.kind==='colgar'&&bagMode==='puesta')motion=null;
  }
 }
 function before(phase,step,p,now,route){
  if(!p||!p.visible||p.exitStage==='gone')return;
  onChapter(phase,step,p,now);
  if(phase==='llegada'&&!motion&&bagMode==='puesta'&&!p.path.length&&p.delay<=0&&p.moving<.30&&at(p,hookStop,.22)){
   motion={kind:'colgar',at:now};p.targetYaw=heading(p,hook);
  }
  if(phase==='preparacion'&&paperMode==='en mesa'&&paperMotion&&now-paperMotion.started<2.12){
   p.delay=Math.max(p.delay,.10);if(at(p,deskStop,.40))p.targetYaw=heading(p,paperHome);
  }
  if(phase==='jornada'&&step===13&&bagMode==='colgada'&&(p.exitStage==='toVehicle'||p.exitStage==='kitToHook')&&p.pos.z>30.4){
   if(!motion||motion.kind==='colgar'){motion={kind:'buscar',at:now,tail:p.path.map(q=>({...q}))};p.exitStage='kitToHook';p.path=at(p,hookStop,.25)?[]:[{x:-1.65,z:p.pos.z},{x:-1.65,z:32.0},{x:.30,z:31.90},{x:4.86,z:31.90},hookStop];p.delay=.09;p.targetYaw=heading(p,hook);}
   if(motion.kind==='buscar'&&!p.path.length&&p.delay<=0&&at(p,hookStop,.24)){
    motion.kind='retirar';motion.at=now;p.targetYaw=heading(p,hook);
   }
  }
  if(p.path.length>1&&(motion?.kind==='buscar'||(phase==='llamado'||phase==='jornada'&&step===3))&&at(p,p.path[0],.27))p.path.shift();
  if(motion?.kind==='retirar'&&now-motion.at>1.68){
   bagMode='puesta';
   const i=motion.tail.findIndex(pos=>pos.z<30.55);
   const exit=i>=0?motion.tail.slice(i):motion.tail;
   p.path=[{x:5,z:31.46},...exit];p.exitStage='toVehicle';p.delay=0;motion=null;
  }
 }
 function pose(phase,step,p,L,R,now,state){
  if(p.id!=='tomas')return false;
  if(registered!==!!state.registered){registered=!!state.registered;paint(registered);}
  p.folder.visible=false;p.keys.visible=false;
  if(phase!=='llegada')p.phone.visible=false;
  if(p.exitStage==='mounting'||p.exitStage==='mounted')return false;
  let custom=false;
  if(motion?.kind==='colgar'&&phase==='llegada'){
   const t=now-motion.at;
   if(t>=1.90){bagMode='colgada';motion=null;}
   else{
    const hand=V(-.26,.98,-.09).lerp(coords(p,hook.clone().add(V(-.03,.01,0))),ease(t,.19,1.12));
    L.lerp(hand,ease(t,.04,.42)*(1-ease(t,1.36,1.86)));R.lerp(V(.24,1.09,.22),ease(t,.32,.76)*(1-ease(t,1.32,1.86)));
    p.phone.visible=false;custom=true;
   }
  }
  if(motion?.kind==='retirar'){
   const t=now-motion.at;
   const contact=coords(p,hook.clone().add(V(-.035,.008,0)));
   contact.lerp(V(-.245,1.03,-.03),ease(t,.72,1.43));
   L.lerp(contact,ease(t,.03,.46)*(1-ease(t,1.40,1.65)));custom=true;
  }
  if(phase==='preparacion'&&paperMotion&&paperMode==='en mesa'){
   const t=now-paperMotion.started;
   if(t>2.04){paperMode='guardada';paperMotion=null;}
   else if(at(p,deskStop,.40)&&t>.12){
    const target=coords(p,paperHome);
    target.y+=.025;target.lerp(V(-.175,1.15,.245),ease(t,.66,1.22)).lerp(V(-.112,1.17,.083),ease(t,1.31,1.86));
    L.lerp(target,ease(t,.16,.63)*(1-ease(t,1.83,2.02)));custom=true;
    p.head.rotation.x=.24*(1-ease(t,1.2,1.9));
   }
  }else if(phase==='jornada'&&step>=3&&step<=12&&p.seated>.85&&p.path.length===0&&at(p,deskStop,.35)&&!state.isSpeaker){
   const k=ease(now%11,1.1,1.8)*(1-ease(now%11,3.0,3.7));
   L.lerp(V(-.17,.824,.405),.70*k);R.lerp(V(.18,.852,.402),.42*k);
   p.head.rotation.x+=.17*k;
  }
  return custom;
 }
 function show(phase,step,p,bp,now){
  if(!p||!bp)return;
  const straps=p.torsoGroup.straps??[];
  const wearable=()=>{p.group.updateWorldMatrix(true,false);return p.group.localToWorld(V(0,1.11,-.172));};
  const hang=hook.clone().add(V(.015,-.208,0));
  bp.visible=p.group.visible&&p.exitStage!=='gone';
  const wearing=bagMode==='puesta'&&!(motion?.kind==='retirar');
  bp.position.copy(wearing?wearable():hang);
  bp.rotation.set(0,wearing?p.yaw:Math.PI/2,0);
  if(motion?.kind==='colgar'&&phase==='llegada'){
   const t=now-motion.at;p.group.updateWorldMatrix(true,false);
   const hand=p.group.localToWorld(p.limbs.handL.position.clone()).add(V(0,-.197,0));
   bp.position.lerp(hand,ease(t,.32,.78)).lerp(hang,ease(t,.92,1.34));bp.rotation.y+=(Math.PI/2-p.yaw)*ease(t,.70,1.32);
  }else if(motion?.kind==='retirar'){
   const t=now-motion.at;p.group.updateWorldMatrix(true,false);
   const hand=p.group.localToWorld(p.limbs.handL.position.clone()).add(V(0,-.197,0));
   bp.position.lerp(hand,ease(t,.38,.65)).lerp(wearable(),ease(t,.82,1.59));bp.rotation.y= Math.PI/2+(p.yaw-Math.PI/2)*ease(t,.84,1.59);
  }
  const strapsOn=wearing&&!(motion?.kind==='colgar'&&now-motion.at>.47)||motion?.kind==='retirar'&&now-motion.at>1.24;
  for(const sh of straps)sh.visible=!!strapsOn&&bp.visible;
  paper.visible=phase==='jornada'&&step>=3&&step<=12||phase==='preparacion';
  paper.visible=paper.visible&&paperMode==='en mesa';
  paper.position.copy(paperHome);paper.rotation.set(0,-Math.PI/2,0);
  if(paper.visible&&phase==='preparacion'&&paperMotion&&at(p,deskStop,.39)){
   const t=now-paperMotion.started;
   if(t>.56){
    p.group.updateWorldMatrix(true,false);
    const hand=p.group.localToWorld(p.limbs.handL.position.clone()).add(V(0,.014,0));
    paper.position.lerp(hand,ease(t,.54,.79));paper.rotation.z=-1.09*ease(t,.60,1.16);
    paper.visible=t<1.96;
   }
  }
  if(location.hash==='#qa-tomas'){
   const a=window.jtTomasKitQA??=[];
   const kind=motion?.kind??'quieto';
   if(!a.length||a.at(-1).kind!==kind||a.at(-1).bag!==bagMode||a.at(-1).paper!==paperMode||a.at(-1).phase!==phase||now-a.at(-1).t>.20){
    a.push({t:now,phase,step,kind,bag:bagMode,paper:paperMode,registered,point:bp.position.toArray(),at:p.pos.toArray(),chair:p.seated,stage:p.exitStage,phone:p.phone.visible,key:p.keys.visible,route:p.path.length});
    if(a.length>850)a.shift();
   }
  }
 }
 const shot=(p,phase,step,now)=>phase==='jornada'&&step===13&&motion?.kind==='retirar'&&now-motion.at<1.60?{eye:V(3.76,1.73,34.18),at:V(6.02,1.24,32.15)}:null;
 return {before,pose,show,shot};
}

