/* Tomás / moto: continuous blocking, vehicle-space contact points and a local camera cue. */
const ease=(t,a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u);};
const angle=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
export function createTomasMotorcycle(T,scene){
 const v=(x,y,z)=>new T.Vector3(x,y,z), meshMaterial=(c,r=.65,m=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,flatShading:true});
 const dark=meshMaterial('#302635',.48,.16),bone=meshMaterial('#b69dac',.71),visor=meshMaterial('#3a3344',.25,.16),metal=meshMaterial('#76717a',.39,.39),rubber=meshMaterial('#24242e',.69);
 const helmet=new T.Group();helmet.name='Casco de Tomás';scene.add(helmet);helmet.visible=false;
 function part(parent,geo,mat,pos){const m=new T.Mesh(geo,mat);m.position.copy(pos);parent.add(m);return m;}
 function bar(parent,a,b,r,m){const d=b.clone().sub(a);const mesh=part(parent,new T.CylinderGeometry(r,r,d.length(),8),m,a.clone().lerp(b,.5));mesh.quaternion.setFromUnitVectors(v(0,1,0),d.normalize());return mesh;}
 const scale=new T.Vector3(.151,.154,.157);
 function shell(phiStart,phiLen,start,len,mat){const g=new T.SphereGeometry(1,18,11,phiStart,phiLen,start,len);const m=part(helmet,g,mat,v(0,.115,0));m.scale.copy(scale);return m;}
 shell(0,Math.PI*2,0,1.38,dark);
 shell(2.18,Math.PI*2-1.22,1.365,1.32,dark);
 shell(.89,1.36,1.23,.54,visor).scale.multiplyScalar(1.024);
 for(const side of [-1,1]){
  const rivet=part(helmet,new T.CylinderGeometry(.022,.022,.012,9),bone,v(side*.144,.116,.007));rivet.rotation.z=Math.PI/2;
 }
 const latched=new WeakSet();
 function world(vehicle,x,y,z){vehicle.group.updateMatrixWorld(true);return vehicle.group.localToWorld(v(x,y,z));}
 function local(person,point){person.group.updateMatrixWorld(true);return person.group.worldToLocal(point.clone());}
 function fit(vehicle){
  if(latched.has(vehicle))return;latched.add(vehicle);
  for(const o of vehicle.group.children)if(o.isMesh&&(
   Math.abs(o.position.x-.42)<.008&&Math.abs(o.position.y-.94)<.008||
   Math.abs(o.position.x)<.008&&Math.abs(o.position.y-.52)<.008||
   Math.abs(o.position.x+.18)<.008&&Math.abs(o.position.y-.68)<.008||
   Math.abs(o.position.x+.62)<.008&&Math.abs(o.position.y-.78)<.008||
   Math.abs(o.position.y-.27)<.008
  ))o.visible=false;
  const g=vehicle.group;
  const frame=meshMaterial('#38313f',.66,.30),paint=meshMaterial('#68536e',.52,.23);
  const amber=meshMaterial('#9f5857',.48),rim=meshMaterial('#68616b',.32,.48),disc=meshMaterial('#35363b',.42,.52);
  vehicle.jtRims=[];
  function wheel(x){
   const t=new T.Group();t.position.set(x,.274,0);g.add(t);vehicle.jtRims.push(t);
   part(t,new T.TorusGeometry(.231,.047,9,24),rubber,v(0,0,0));
   part(t,new T.TorusGeometry(.185,.014,7,20),rim,v(0,0,0));
   part(t,new T.CylinderGeometry(.057,.057,.105,12),disc,v(0,0,0)).rotation.x=Math.PI/2;
   for(let j=0;j<8;j++){const a=j*Math.PI/4;bar(t,v(0,0,0),v(Math.sin(a)*.18,Math.cos(a)*.18,0),.009,rim);}
   part(g,new T.TorusGeometry(.285,.017,6,18,Math.PI*.78),paint,v(x,.274,.004)).rotation.z=Math.PI*.11;
  }
  wheel(-.62);wheel(.68);
  bar(g,v(-.60,.38,0),v(-.28,.65,0),.044,frame);
  bar(g,v(-.26,.65,0),v(.40,.66,0),.051,frame);
  for(const z of [-.076,.076])bar(g,v(.68,.29,z),v(.42,.78,z),.023,metal);
  part(g,new T.BoxGeometry(.35,.215,.238),disc,v(-.05,.442,0));
  for(const y of [.39,.45,.51])part(g,new T.BoxGeometry(.29,.023,.252),rim,v(-.05,y,0));
  const tank=part(g,new T.SphereGeometry(1,10,6),paint,v(.19,.65,0));tank.scale.set(.25,.15,.151);
  const seat=part(g,new T.SphereGeometry(1,12,6),rubber,v(-.215,.70,0));seat.scale.set(.32,.065,.148);
  for(const z of [-.109,.109]){
   bar(g,v(-.77,.821,z),v(-.37,.624,z),.028,metal);
   bar(g,v(-.58,.824,z),v(-.51,.408,z),.021,frame);
  }
  part(g,new T.BoxGeometry(.32,.16,.29),frame,v(-.66,.899,0));
  part(g,new T.BoxGeometry(.037,.054,.17),amber,v(-.83,.78,0));
  bar(vehicle.group,v(.42,.78,0),v(.39,.958,0),.023,metal);
  for(const s of [-1,1]){
   bar(vehicle.group,v(.39,.958,0),v(.348,.955,s*.208),.015,metal);
   bar(vehicle.group,v(.348,.955,s*.201),v(.329,.955,s*.276),.028,rubber);
   bar(vehicle.group,v(-.12,.344,s*.134),v(-.12,.344,s*.276),.022,rubber);
  }
  const rack=part(vehicle.group,new T.BoxGeometry(.34,.032,.36),metal,v(-.68,.989,0));rack.rotation.z=.015;
 }
 const parked=(bike)=>world(bike,-.655,.983,0);
 const hipPos=(bike)=>world(bike,-.178,0,0);
 const qHead=new T.Quaternion(),qPark=new T.Quaternion();
 let lastPhase='';
 function hair(p,helmetOn){for(const o of p.head.children)if(o.userData.helmetHair)o.visible=!helmetOn;}
 function park(p,bike){
  helmet.visible=!!bike?.group.visible;helmet.position.copy(parked(bike));
  helmet.rotation.set(0,bike.dir>0?Math.PI/2:-Math.PI/2,0);
  p.helmet.visible=false;hair(p,false);
 }
 function sync(phase,step,p,bike){
  if(!p||!bike)return;
  fit(bike);
  for(const wheel of bike.jtRims??[])wheel.rotation.z=-(bike.group.position.x-bike.homeX)*bike.dir/.274;
  if(phase!=='jornada'||step!==13){
   if(lastPhase==='on'||p.jtMoto){p.jtMoto=null;delete p.jtMotoLift;}
   park(p,bike);
   lastPhase='off';
  }else{
   lastPhase='on';
   if(p.exitStage==='gone'||!p.visible){helmet.visible=false;hair(p,false);}
   else if(!p.jtMoto)park(p,bike);
  }
 }
 function begin(p,bike,now){
  const from=v(p.pos.x,0,p.pos.z);
  const side=Math.sign(bike.group.worldToLocal(from.clone()).z)||1;
  p.jtMoto={at:now,elapsed:0,phase:'costado',from,yaw:p.yaw,side,bike};
  p.jtMotoLift=0;p.exitStage='mounting';p.keys.visible=false;p.helmet.visible=false;
  return p.jtMoto;
 }
 function step(p,now){
  const m=p.jtMoto,t=Math.max(0,now-m.at),ride=m.bike;m.elapsed=t;
  const align=ease(t,0,.83),toward=ease(t,2.47,3.54);
  const flank=world(ride,-.39,0,m.side*.53);
  const goal=m.from.clone().lerp(flank,align).lerp(hipPos(ride),toward);
  p.pos.copy(goal);
  const front=ride.dir>0?Math.PI/2:-Math.PI/2;
  const towardRack=Math.atan2(parked(ride).x-goal.x,parked(ride).z-goal.z);
  p.yaw=angle(angle(m.yaw,towardRack,align),front,ease(t,1.72,2.62));
  p.seated=ease(t,3.00,3.61);
  p.seatedTarget=p.seated;
  p.jtMotoLift=.22*ease(t,2.54,3.64)+.11*ease(t,2.62,2.94)*(1-ease(t,3.10,3.57));
  m.phase=t<.84?'costado':t<1.23?'agarra casco':t<2.29?'se coloca casco':t<2.54?'agarra manubrio':t<3.53?'pasa la pierna':t<3.76?'asiento':t<4.15?'busca la llave':t<4.65?'pone la llave':'manos listas';
  return t>=4.97;
 }
 function anchor(p,bike){p.pos.copy(hipPos(bike));p.jtMotoLift=.22;p.group.position.set(p.pos.x,.22,p.pos.z);if(p.jtMoto&&p.exitStage==="mounted")props(p);}
 function headPoint(p){p.head.updateWorldMatrix(true,false);return p.head.localToWorld(v(0,.012,.015));}
 function props(p){
  const m=p.jtMoto;if(!m||!p.visible||p.exitStage==='gone')return;
  const t=m.elapsed,wear=p.exitStage==='mounted'||t>=2.24;
  const align=ease(t,1.65,2.31);
  p.head.rotation.set(.07-.14*align,p.head.rotation.y*(1-align),0);
  const parkPos=parked(m.bike),head=headPoint(p);
  p.head.getWorldQuaternion(qHead);
  qPark.setFromAxisAngle(v(0,1,0),m.bike.dir>0?Math.PI/2:-Math.PI/2);
  if(wear){helmet.position.copy(head);helmet.quaternion.copy(qHead);}
  else if(t>=1.11){
   const face=head.clone().add(v(0,.13,0)).add(v(Math.sin(p.yaw)*.095,0,Math.cos(p.yaw)*.095));
   helmet.position.copy(parkPos).lerp(face,ease(t,1.13,1.90)).lerp(head,ease(t,1.91,2.24));
   helmet.quaternion.copy(qPark).slerp(qHead,ease(t,1.19,1.94));
  }else{helmet.position.copy(parkPos);helmet.quaternion.copy(qPark);}
  helmet.visible=true;hair(p,wear||(t>2.11&&t<2.24));p.helmet.visible=false;
 }
 function hands(p,L,R){
  const m=p.jtMoto;if(!m||p.exitStage!=='mounting'&&p.exitStage!=='mounted')return false;
  const t=p.exitStage==='mounted'?5:m.elapsed;
  if(t<.56)return false;
  const target=ease(t,.60,1.11),toBars=ease(t,2.13,2.66);
  const hL=local(p,helmet.localToWorld(v(-.127,.10,.038))),hR=local(p,helmet.localToWorld(v(.127,.10,.038)));
  const gripL=local(p,world(m.bike,.337,.955,.242)),gripR=local(p,world(m.bike,.337,.955,-.242));
  L.lerp(hL,target).lerp(gripL,toBars);R.lerp(hR,target).lerp(gripR,toBars);
  if(t>=3.72&&t<4.95){
   const hip=v(.185,.78,.015),ignition=local(p,world(m.bike,.295,.876,-.071));
   R.copy(gripR).lerp(hip,ease(t,3.72,4.03)).lerp(ignition,ease(t,4.04,4.44)).lerp(gripR,ease(t,4.57,4.93));
  }
  return true;
 }
 function keys(p){
  const m=p.jtMoto;
  if(!m||p.exitStage!=='mounting'&&p.exitStage!=='mounted')return;
  const t=p.exitStage==='mounted'?5:m.elapsed;
  p.keys.visible=t>=4.02;
  if(!p.keys.visible)return;
  if(t<4.49){
   p.keys.position.copy(p.limbs.handR.position).add(v(.004,-.025,0));
   p.keys.rotation.set(-.3,0,.27);
  }else{
   p.keys.position.copy(local(p,world(m.bike,.295,.887,-.071)));
   p.keys.rotation.set(Math.PI/2,0,-.2);
  }
 }
 function legs(p,side,hip,knee,ankle){
  const m=p.jtMoto;if(!m||p.exitStage!=='mounting'&&p.exitStage!=='mounted')return;
  const t=p.exitStage==='mounted'?4:m.elapsed;
  if(t<2.43)return;
  const far=side===m.side;
  const swing=ease(t,2.49,3.04)*(1-ease(t,3.08,3.53));
  const blend=far?ease(t,2.65,3.65):ease(t,3.06,3.66);
  const peg=local(p,world(m.bike,-.12,.371,-side*.246));
  if(far){
   const up=ease(t,2.49,2.84),cross=ease(t,2.74,3.17),down=ease(t,3.24,3.66);
   const lifted=local(p,world(m.bike,-.48+.13*cross,.88+Math.sin(Math.PI*cross)*.22,m.side*(.46-.74*cross)));
   ankle.lerp(lifted,up).lerp(peg,down);
   knee.lerp(local(p,world(m.bike,-.08,.92+swing*.25,m.side*(.33-.62*cross))),up);
  }else{
   const planted=local(p,world(m.bike,-.40,.082,m.side*.52));
   ankle.lerp(planted,ease(t,2.43,2.68)).lerp(peg,blend);
   knee.lerp(local(p,world(m.bike,.019,.83,-side*.25)),blend);
  }
 }
 function frame(p,bike,clock){
  const m=p?.jtMoto;
  if(!m||!bike||(p.exitStage!=='mounting'&&!(p.exitStage==='mounted'&&clock-p.boardAt<1.3)))return null;
  // Street-side three-quarter view; never take control in walking mode.
  return {eye:world(bike,1.01,1.86,2.73),at:world(bike,-.18,1.08,-.16)};
 }
 function inspect(p,bike){
  if(location.hash!=='#qa-moto')return;
  const m=p.jtMoto;
  const r=window.jobTreeMotoQA??=[];
  const t=m?.elapsed??0,stage=m?.phase??p.exitStage;
  if(!m||r.at(-1)?.stage===stage&&r.at(-1)?.state===bike.state&&Math.abs(r.at(-1)?.t-t)<.1)return;
  const point=k=>p.limbs[k]?p.group.localToWorld(p.limbs[k].position.clone()):v(0,0,0);
  r.push({stage,state:bike.state,exit:p.exitStage,t,x:p.pos.x,z:p.pos.z,left:point('handL').distanceTo(world(bike,.337,.955,.242)),right:point('handR').distanceTo(world(bike,.337,.955,-.242)),helmet:helmet.visible,wear:!p.head.children.filter(o=>o.userData.helmetHair).some(o=>o.visible),knee:point('kneeL').y});
  if(r.length>180)r.shift();
 }
 return {sync,begin,step,anchor,props,hands,keys,legs,frame,inspect};
}

