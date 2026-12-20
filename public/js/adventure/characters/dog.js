/* V3 companion, articulated in its own local frame. The motion is sampled
   each frame, so tail, head, paws and balance do not need extra timers. */
(function(J){
'use strict';
const PI=Math.PI,TAU=PI*2,INK='#18162c',LIME='#ccfa35';
const clamp=n=>Math.min(1,Math.max(0,n));
const yaw=([x,h,z],a)=>[x*Math.cos(a)+z*Math.sin(a),h,z*Math.cos(a)-x*Math.sin(a)];
J.drawDogMesh=function(rig,list,t,o){
 const a=o.amount==null?1:clamp(o.amount);if(a<.001)return;
 const f=o.face||'front',angle=({front:0,back:PI,left:1.13,right:-1.13}[f]||0);
 const gaze=o.gaze||0,act=o.action||'look',step=(act==='run'?Math.sin(TAU*3.3*t)*7:0);
 const close=act==='sniff'?.73+.25*Math.sin(TAU*.98*t):act==='brace'?.30:0;
 const energy=o.energy==null?1:o.energy;
 const swing=act==='brace'?.18:1,bounce=act==='jump'?17*energy*Math.abs(Math.sin(t*PI*1.6)):Math.abs(step)*.36;
 const headYaw=-gaze*.64+Math.sin(t*2.85)*.13*swing;
 const tmp=[],brown='#bd8357',light='#e5b581',dark='#6d4b48',cream='#ffd5a1';
 rig.box(tmp,[0,26,4],[31,30,51],[brown,light,'#ac734c','#815346'],INK,1.8);
 rig.box(tmp,[0,37,-9],[38,7,22],[LIME,'#dfff70','#7b9d24'],INK,1.4);
 const wag=k=>swing*Math.sin(t*TAU*2.25+k);
 rig.link(tmp,[0,32,25],[10*wag(0),48,39],5,4,[brown,light,dark]);
 rig.link(tmp,[10*wag(0),48,39],[16*wag(.6),55+wag(0)*3,48],4,2,[light,brown,dark]);
 for(let k of [-1,1])for(let j of [-1,1]){
  if(act==='fetch'&&j<0){
   const paw=[k*17,9+energy*(29+18*k*Math.sin(t*12)),-18-57*energy];
   const elbow=[k*13,19+energy*8,-18-25*energy];
   rig.link(tmp,[k*10,28,-18],elbow,6,5,[brown,light,dark]);
   rig.link(tmp,elbow,paw,5,4,[brown,light,dark]);
   rig.box(tmp,paw,[12,12,14],[cream,cream,light,brown],INK,1.4);
   continue
  }
  const raise=act==='paw'&&j<0&&k>0?energy*(11+7*Math.sin(t*5)):Math.max(0,k*j*step);
  rig.box(tmp,[k*10,9+raise,j*18+(j<0?-raise:0)],[12,18,15],[brown,light,'#805448',cream],INK,1.4)
 }
 const headStart=tmp.length;
 rig.box(tmp,[0,43,-24],[35,33,30],[brown,light,'#cf9b6f','#ac734c'],INK,2);
 rig.box(tmp,[0,33,-43],[26,16,14],[cream,cream,'#dfa976','#bc895e'],INK,1.7);
 rig.box(tmp,[0,38,-51],[12,8,6],['#252235','#423344','#302c3a'],INK,1.3);
 for(let k of [-1,1]){
  rig.box(tmp,[k*20,41+1.6*wag(k),-24],[12,29,15],[dark,'#956950','#56394a','#714b43'],INK,1.5);
  const eye=5.5*(Math.cos(t*2.1+.46)>.992?.18:1);
  rig.face(tmp,[[k*10-3,48-eye/2,-40],[k*10+3,48-eye/2,-40],[k*10+3,48+eye/2,-40],[k*10-3,48+eye/2,-40]],'#1d1b2a',null);
  if(eye>1)rig.face(tmp,[[k*10,49,-41],[k*10+2,49,-41],[k*10+2,51,-41],[k*10,51,-41]],'#fff8e5',null);
 }
 if(act==='paper'){
  rig.face(tmp,[[-17,30,-53],[17,30,-53],[20,10,-61],[-15,10,-61]],'#faf6ff',INK,1.1);
  rig.face(tmp,[[-11,24,-56],[11,24,-56],[11,22,-57],[-11,22,-57]],'#a594bb',null)
 }else if(act!=='brace'){
  const tease=act==='tease';
  rig.box(tmp,[0,tease?22:25,tease?-52:-48],[tease?11:6,tease?13:6+2*wag(0),6],['#ff7094','#ffadb3','#eb5c79'],INK,tease?1.5:1)
 }
 const [dx,dy,dz]=o.center||[0,0,0];
 for(let i=0;i<tmp.length;i++){
  const m=tmp[i];list.push({...m,bias:!m.e?-5:0,a:Math.min(1,a*3),p:m.p.map(v=>{
   if(i>=headStart){
    const q=yaw([v[0],v[1],v[2]+16],headYaw);
    v=[q[0],q[1]-close*(13-.35*q[2])+1.5*Math.sin(t*4),q[2]-16+close*3]
   }
   if(act==='fetch'){
    const tilt=.34*energy,cs=Math.cos(tilt),sn=Math.sin(tilt);
    v=[v[0],26+(v[1]-26)*cs-v[2]*sn,(v[1]-26)*sn+v[2]*cs];
   }
   const p=yaw(v,angle);
   return [p[0]*a+dx,p[1]*a+dy+bounce,p[2]*a+dz]
  })})
 }
};
})(window.JT);
