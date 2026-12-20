/* Small contextual routines for the 07:10 chapter. No random gesturing on arrival. */
const spots={lucia:[-10.92,35.07],eva:[-10.92,36.38],tomas:[5.78,32.15],martin:[2.82,35.65],rocio:[2.82,37.55]};
const isAt=(p)=>spots[p.id]&&Math.hypot(p.pos.x-spots[p.id][0],p.pos.z-spots[p.id][1])<.42;
const ramp=(x,a,b)=>{const q=Math.min(1,Math.max(0,(x-a)/(b-a)));return q*q*(3-2*q);};
export function createSalesArrival(T,scene){
 const cups={};
 for(const [id,z,c] of [['lucia',35.07,'#b86c5d'],['eva',36.38,'#566d87']]){
  const group=new T.Group();group.name='Taza en uso / '+id;
  const material=new T.MeshStandardMaterial({color:c,roughness:.55});
  const cup=new T.Mesh(new T.CylinderGeometry(.047,.037,.076,12),material);
  const rim=new T.Mesh(new T.TorusGeometry(.043,.005,6,14),material);
  rim.rotation.x=Math.PI/2;rim.position.y=.038;
  const handle=new T.Mesh(new T.TorusGeometry(.022,.005,6,12),material);handle.position.set(-.047,.003,0);
  const coffee=new T.Mesh(new T.CircleGeometry(.040,12),new T.MeshBasicMaterial({color:'#43302b'}));coffee.rotation.x=-Math.PI/2;coffee.position.y=.034;
  group.add(cup,rim,handle,coffee);scene.add(group);
  const stream=new T.Mesh(new T.CylinderGeometry(.006,.003,.090,7),new T.MeshStandardMaterial({color:id==="lucia"?"#6d452d":"#c9dce3",transparent:true,opacity:.80}));stream.position.set(-11.53,1.129,z);stream.visible=false;scene.add(stream);
  const rest=new T.Vector3(-11.53,1.041,z);group.position.copy(rest);group.visible=false;
  cups[id]={group,rest,stream};
 }
 const v=(x,y,z)=>new T.Vector3(x,y,z), cupWorld=new T.Vector3();
 function resetTransit(){for(const cup of Object.values(cups)){cup.transit=null;cup.group.visible=false;cup.group.position.copy(cup.rest);cup.stream.visible=false;}}
 function onCall(people){
  for(const [id,cup] of Object.entries(cups)){
   const p=people.get(id);
   if(!p||!isAt(p)||p.path.length||!p.visible){cup.transit=null;continue;}
   const spot=id==='lucia'?v(-3.47,.817,37.79):v(-4.13,.817,38.12);
   const held=(p.jtCupGrip??0)>.82;
   cup.transit={spot,pickup:held?.68:0,drop:0,put:false,initial:cup.group.position.clone()};
   cup.stream.visible=false;cup.group.visible=true;
  }
 }
 function needsPickup(id){const t=cups[id]?.transit;return t&&t.pickup<.65;}
 function travel(p,phase,dt,hip,right,cup){
  const t=cup?.transit;if(!t)return null;
  cup.stream.visible=false;cup.group.visible=true;
  if(t.put){cup.group.position.copy(t.spot);cup.group.rotation.set(0,.22,0);return {kind:'taza apoyada',grip:0,cup};}
  if(phase!=='llamado'&&phase!=='jornada'){t.put=true;cup.group.position.copy(t.spot);return null;}
  const held=v(.209,hip+.232,.232);
  if(!p.path.length&&p.seated>.9)t.drop+=dt;
  if(t.drop>0){
   const place=p.group.worldToLocal(t.spot.clone());place.y-=.015;place.x+=.035;
   const q=ramp(t.drop,0,.55);
   right.copy(q<.94?held.lerp(place,q):place.lerp(v(.235,hip+.08,.28),ramp(t.drop,.55,.93)));
   if(t.drop>=.59){cup.group.position.copy(t.spot);t.put=true;return {kind:'taza apoyada',grip:0,cup};}
   return {kind:'apoya la taza',grip:1,cup,transit:t,place:ramp(t.drop,.47,.59)};
  }
  t.pickup=Math.min(.68,t.pickup+dt);
  const grip=ramp(t.pickup,.13,.49),lever=p.group.worldToLocal(t.initial.clone());lever.y-=.016;lever.x+=.033;
  right.copy(lever.lerp(held,grip));p.phone.visible=p.folder.visible=p.keys.visible=false;
  return {kind:grip>.94?'lleva su taza':'levanta su taza',grip,cup,transit:t,place:0};
 }

 const qa=new URLSearchParams(location.search).has('qa-arrival');
 function pre(p,phase){
  if(phase!=='llegada')return;
  if((p.id==='martin'||p.id==='rocio')&&!p.path.length&&p.delay<=0&&isAt(p))p.seatedTarget=1;
 }
 function pose(p,phase,dt,hip,left,right){
  const set=(l,r)=>{if(l)left.copy(l);if(r)right.copy(r);};
  const cup=cups[p.id];
  const active=phase==='llegada'&&!!isAt(p)&&!p.path.length&&p.delay<=0&&p.moving<.36;
  if(!active)p.arrivalTaskTime=0;
  else p.arrivalTaskTime=(p.arrivalTaskTime??0)+dt;
  const t=p.arrivalTaskTime??0;
  if(phase!=='llegada')return travel(p,phase,dt,hip,right,cup);
  if(cup){cup.stream.visible=false;cup.group.visible=true;cup.group.position.copy(cup.rest);cup.group.rotation.set(0,.34,0);p.jtCupGrip=0;}
  p.phone.visible=p.keys.visible=p.folder.visible=false;
  let kind='paso', grip=0, sip=0;
  const gaze=(pitch,yaw=0)=>{const w=Math.min(1,dt*8);p.head.rotation.x+=(pitch-p.head.rotation.x)*w;p.head.rotation.y+=(yaw-p.head.rotation.y)*w;p.headPitch=p.head.rotation.x;p.headYaw=p.head.rotation.y;};
  if(!active)return {kind,grip,sip,cup};
  kind='reposo';
  const restingHeight=hip-.046;
  set(v(-.233,restingHeight,.022),v(.233,restingHeight,.022));
  if(p.id==='tomas'){
   const pt=t-2.08;
   const lift=ramp(pt,.44,1.04)*(1-ramp(pt,3.48,4.17));
   if(lift>.04){
    kind='revisa el celular';p.phone.visible=true;
    const tap=(Math.sin(t*5.5)*.5+.5)*ramp(pt,1.09,1.46)*(1-ramp(pt,3.12,3.55));
    const base=v(.24,hip-.06,.03),check=v(.17,hip+.25,.343);
    set(v(-.22,hip+.06+lift*.13,.07+lift*(.19+.048*tap)),base.lerp(check,lift));
    gaze(.16+.24*lift,.12*lift);
   }else gaze(.07);
  }else if(p.id==='martin'||p.id==='rocio'){
   const blend=ramp(p.seated,.45,.98);
   if(blend>.02){
    kind=p.id==='martin'?'consulta su ruta':'revisa sus notas';
    const read=(Math.sin(t*1.1+(p.id==='rocio'?1.35:0))>.05);
    const key=ramp(t,.6,1.6)*(read?1:0);
    const tap=Math.sin(t*6.25)*.013*key;
    set(v(-.23,hip-.035,.04).lerp(v(-.168,.834,.427),blend),v(.23,hip-.035,.04).lerp(v(.164,.844+tap,.414),blend));
    gaze(.30+(read?.11:0),p.id==='rocio'?-.07:.05);
   }
  }else if(cup){
   const begin=p.id==='lucia'?1.08:1.86;const pour=ramp(t,begin-.72,begin-.51)*(1-ramp(t,begin-.18,begin));if(pour>.01){cup.stream.visible=pour>.32;kind=p.id==='lucia'?'sirve café':'sirve agua';const lever=p.group.worldToLocal(v(-11.69,1.30,cup.rest.z-.035));set(null,v(.23,restingHeight,.03).lerp(lever,pour));gaze(.27,.09);return {kind,grip:0,sip:0,cup,pour};}
   const reach=ramp(t,begin,begin+.52)*(1-ramp(t,begin+4.3,begin+4.86));
   grip=ramp(t,begin+.48,begin+.80)*(1-ramp(t,begin+4.02,begin+4.38));
   sip=ramp(t,begin+1.9,begin+2.47)*(1-ramp(t,begin+2.97,begin+3.45));
   const hand=p.group.worldToLocal(cup.rest.clone());
   hand.y-=.013;hand.z-=.055;
   const standing=v(.23,hip-.035,.036),carry=v(.174,hip+.203,.23),drink=v(.152,hip+.396,.242);
   hand.lerp(carry,grip).lerp(drink,sip);
   if(reach>.01){
    kind=sip>.24?'toma un sorbo':grip>.26?'sostiene la taza':'alcanza la taza';
    set(null,standing.lerp(hand,reach));
   }
   gaze(reach>.04?.25-.23*sip:.09,reach>.04?.13:0);
  }
  p.jtCupGrip=grip;return {kind,grip,sip,cup};
 }
 function after(p,task){
  if(!task)return;
  const hand=p.limbs.handR.position;
  if(task.transit){
   const {group}=task.cup;const q=task.transit;p.group.localToWorld(cupWorld.copy(hand).add(v(-.035,.016,.012)));
   if(q.drop>0)group.position.copy(cupWorld).lerp(q.spot,task.place);else group.position.copy(q.initial).lerp(cupWorld,task.grip);
   group.rotation.set(0,p.yaw+.12,0);
  }else if(task.kind==='revisa el celular'){
   p.phone.position.copy(hand).add(v(0,.047,.004));p.phone.rotation.set(-.43,Math.PI,.035);
  }else if(task.cup&&task.grip>.02){
   const {group,rest}=task.cup;
   p.group.localToWorld(cupWorld.copy(hand).add(v(-.035,.017,.012)));
   group.position.copy(rest).lerp(cupWorld,task.grip);
   group.rotation.y=p.yaw+.18;group.rotation.x=-task.sip*.19;
  }
  if(qa){
   const book=window.jobTreeArrivalQA??=(Object.create(null));
   const k=p.id;const seq=book[k]?.sequence??[];
   if(seq.at(-1)!==task.kind)seq.push(task.kind);
   if(seq.length>48)seq.shift();
   book[k]={sequence:seq,current:task.kind,rest:p.arrivalTaskTime??0,seated:p.seated,at:!!isAt(p),handY:+hand.y.toFixed(3),handZ:+hand.z.toFixed(3),phone:p.phone.visible,phoneGap:p.phone.visible?+p.phone.position.distanceTo(hand).toFixed(3):null,cup:task.cup?.group.position.toArray(),grip:task.grip,worldHand:task.cup?p.group.localToWorld(hand.clone()).toArray():null};
  }
 }
 function clean(phase){
  if(phase!=='llegada')for(const cup of Object.values(cups)){cup.stream.visible=false;if(!cup.transit)cup.group.visible=false;}
 }
 return {pre,pose,after,clean,onCall,needsPickup,resetTransit};
}

