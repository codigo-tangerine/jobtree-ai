/* Original JobTree AI rear-view rig. Canvas renderer; no DOM dependencies. */
(function(J){
'use strict';
const PI=Math.PI,TAU=PI*2,INK='#18162c',NAVY='#29263f',LIME='#ccfa35',PURPLE='#b479f1';
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,q)=>a+(b-a)*q,ease=x=>{x=clamp(x);return x*x*(3-2*x)},rad=x=>x*PI/180;
const lerp=(p,q,t)=>p.map((x,i)=>mix(x,q[i],t));
const rotY=(v,angle,p=[0,0,0])=>{const a=rad(angle),x=v[0]-p[0],z=v[2]-p[2];return[p[0]+x*Math.cos(a)+z*Math.sin(a),v[1],p[2]-x*Math.sin(a)+z*Math.cos(a)]};
const rotZ=(v,a,p)=>{const t=rad(a),x=v[0]-p[0],y=v[1]-p[1];return[p[0]+x*Math.cos(t)-y*Math.sin(t),p[1]+x*Math.sin(t)+y*Math.cos(t),v[2]]};
const rotX=(v,a,p)=>{const t=rad(a),y=v[1]-p[1],z=v[2]-p[2];return[v[0],p[1]+y*Math.cos(t)-z*Math.sin(t),p[2]+y*Math.sin(t)+z*Math.cos(t)]};
const avg=(pts,k)=>pts.reduce((s,p)=>s+p[k],0)/pts.length;
function poly(ctx,pts,fill,stroke=null,w=1){if(!pts.length)return;ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1]);ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.lineJoin='round';ctx.stroke()}}
function line(ctx,pts,c,w=1){ctx.beginPath();ctx.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)ctx.lineTo(...pts[i]);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.stroke()}
function ellipse(ctx,x,y,rx,ry,c,edge=null,w=1){ctx.beginPath();ctx.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);ctx.fillStyle=c;ctx.fill();if(edge){ctx.strokeStyle=edge;ctx.lineWidth=w;ctx.stroke()}}
function star(ctx,x,y,r,c){poly(ctx,[[x,y-r],[x+r*.23,y-r*.23],[x+r,y],[x+r*.23,y+r*.23],[x,y+r],[x-r*.23,y+r*.23],[x-r,y],[x-r*.23,y-r*.23]],c)}
function rect(ctx,x,y,w,h,c,edge=null,lw=1){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);if(edge){ctx.strokeStyle=edge;ctx.lineWidth=lw;ctx.strokeRect(x,y,w,h)}}
class Cast{
 constructor(){
  this.base=['BASE','JobTree AI','','','#8753be','#ccfa35','#302642','brand'];
  this.countries=new Map((J.kits||[]).map(c=>[c[0],c]));
  this.base=this.countries.get('BASE')||this.base;
  // Pre-index all original parts. Reuse shared vertices within each rigid part.
  this.human=[];this.vehicle=[];
  const indices=new Map();
  this.vertices=[];
  for(const face of J.model){
   const g=face.g,moving=g==='bike'||g==='rearWheel'||g==='frontWheel';
   const ids=face.p.map(p=>{
    const key=g+':'+p.join(',');let i=indices.get(key);
    if(i===undefined){i=this.vertices.length;indices.set(key,i);this.vertices.push({g,p})}
    return i
   });
   (moving?this.vehicle:this.human).push({...face,ids})
  }
 }
 palette(id){return this.countries.get(id)||this.base}
 projector(yaw,scale,center,lean){
  const a=rad(yaw),e=rad(15),r=rad(lean),ca=Math.cos(a),sa=Math.sin(a),ce=Math.cos(e),se=Math.sin(e),cr=Math.cos(r),sr=Math.sin(r);
  return p=>{let [x,h,z]=p;[x,h]=[x*cr+h*sr,h*cr-x*sr];let xx=x*ca+z*sa,d=z*ca-x*sa,depth=d*ce+h*se,yy=-h*ce-d*se,f=550/(550+depth);return [center[0]+xx*f*scale,center[1]+yy*f*scale,depth]}
 }
 face(list,p,c,e=INK,w=1.8){list.push({p,c,e,w})}
 band(list,secs,cols,edge=INK,w=1.8){
   for(let i=0;i<secs.length-1;i++){const a=secs[i],b=secs[i+1];for(let j=0;j<a.length;j++){let k=(j+1)%a.length;this.face(list,[a[j],a[k],b[k],b[j]],cols[j%cols.length],edge,w)}}
   this.face(list,secs[0],cols[cols.length-1],edge,w);this.face(list,secs[secs.length-1],cols[0],edge,w)
 }
 octo(x,h,z,w,hh){return [[x-w*.75,h-hh,z],[x+w*.75,h-hh,z],[x+w,h-hh*.52,z],[x+w,h+hh*.52,z],[x+w*.72,h+hh,z],[x-w*.72,h+hh,z],[x-w,h+hh*.52,z],[x-w,h-hh*.52,z]]}
 box(list,c,whd,cols,edge=INK,w=1.8){
  const [x,h,z]=c,[a,b,d]=whd.map(x=>x/2),sec=zz=>[[x-a,h-b,zz],[x+a,h-b,zz],[x+a,h+b,zz],[x-a,h+b,zz]];
  this.band(list,[sec(z-d),sec(z+d)],cols,edge,w)
 }
 link(list,p,q,r1,r2,cols){
  let v=q.map((x,i)=>x-p[i]),len=Math.hypot(...v);v=v.map(x=>x/Math.max(len,.01));
  let u=[v[1],-v[0],0],l=Math.hypot(...u);if(l<.01){u=[1,0,0];l=1}u=u.map(x=>x/l);
  let w=[v[1]*u[2]-v[2]*u[1],v[2]*u[0]-v[0]*u[2],v[0]*u[1]-v[1]*u[0]];
  const sec=(p,r)=>Array.from({length:6},(_,j)=>p.map((x,i)=>x+r*(Math.cos(j*TAU/6)*u[i]+Math.sin(j*TAU/6)*w[i])));
  this.band(list,[sec(p,r1),sec(q,r2)],cols,INK,1.55)
 }
 pattern(list,quad,pal,outline=true,top=true){
  const [bl,br,tr,tl]=quad,[,, , ,main,accent,trim,pattern]=pal;
  const at=(u,v)=>lerp(lerp(bl,br,u),lerp(tl,tr,u),v);
  const panel=(u0,u1,v0,v1,c)=>this.face(list,[at(u0,v0),at(u1,v0),at(u1,v1),at(u0,v1)],c,null,0);
  this.face(list,quad,main,outline?INK:null,1.7);
  if(!top&&(pattern==='planet'||pattern==='brand')){
   panel(.05,.95,.09,.20,accent);
   panel(.31,.69,.20,.28,trim);
   return
  }
  switch(pattern){
    case 'vertical':panel(.15,.31,.02,.98,accent);panel(.49,.64,.02,.98,accent);panel(.81,.94,.02,.98,accent);break;
    case 'horizontal':panel(.02,.98,.49,.70,accent);panel(.02,.98,.70,.76,trim);break;
    case 'split':panel(.02,.43,.02,.98,accent);panel(.43,.49,.02,.98,trim);break;
    case 'diagonal':this.face(list,[at(0,.04),at(.28,.04),at(1,.83),at(1,1),at(.77,1)],accent,null);break;
    case 'cross':panel(.41,.59,.02,.98,accent);panel(.02,.98,.43,.60,accent);panel(.47,.53,.02,.98,trim);break;
    case 'shoulders':panel(.02,.98,.78,.98,accent);panel(.04,.14,.03,.98,trim);panel(.86,.96,.03,.98,trim);break;
    case 'planet':{
      const ball=(u,v,ru,rv,c)=>this.face(list,Array.from({length:12},(_,j)=>at(u+ru*Math.cos(TAU*j/12),v+rv*Math.sin(TAU*j/12))),c,null);
      ball(.5,.51,.24,.36,accent);ball(.5,.51,.198,.30,main);
      panel(.47,.53,.21,.82,accent);panel(.24,.76,.47,.55,accent);
      this.face(list,[at(.12,.19),at(.13,.235),at(.85,.79),at(.84,.745)],trim,null);
      for(const [u,v] of [[.14,.23],[.86,.77],[.5,.51]])ball(u,v,.06,.09,trim);break;
    }
    case 'brand':this.face(list,[at(.43,.73),at(.30,.47),at(.47,.48),at(.35,.15),at(.72,.53),at(.55,.52),at(.61,.73)],accent,null);break;
  }
 }
 jersey(list,pal,look){
  let body=(q)=>rotY(q,look*20,[0,172,0]);
  // Back-facing two-panel garment tied directly to the projected torso.
  const q1=[[-24,140,-85],[24,140,-85],[28,165,-59],[-28,165,-59]].map(body);
  const q2=[[-28,165,-60],[28,165,-60],[29,191,-29],[-29,191,-29]].map(body);
  // Preserve each panel's depth for its entire design. Sorting the small
  // stripes and dots separately would bury details inside the jersey.
  const halves=pal[7]==='planet'?[[[q1[0],q1[1],q2[2],q2[3]],true]]:[[q1,false],[q2,true]];
  for(const [quad,top] of halves){
   const block=[];
   this.pattern(block,quad,pal,true,top);
   for(let i=0;i<block.length;i++)list.push({...block[i],panel:quad,layer:i,offset:halves.length===1?17:0})
  }
 }
 flightParts(list,f,t){
  if(f<.02)return;
  for(let s of [-1,1]){
    let x=(v)=>s*v; const b=(q)=>[mix(s*20,q[0],f),mix(108,q[1],f),mix(-65,q[2],f)];
    const wing=[[x(25),123,-85],[x(110),124,-132],[x(145),113,-117],[x(91),102,-31],[x(25),102,-20]].map(b);
    this.face(list,wing,'#a5cd2d',INK,2.8);this.face(list,[[x(38),125,-73],[x(109),126,-130],[x(128),122,-117],[x(88),116,-45]].map(b),LIME,INK,1.7);
    this.face(list,[[x(31),103,-82],[x(112),114,-130],[x(145),113,-117],[x(91),101,-31]].map(b),NAVY,INK,2);
    const p=b([x(83),98,-102]);
    this.band(list,[this.octo(p[0],p[1],p[2]-25,18*f,14*f),this.octo(p[0],p[1]+5,p[2]+25,20*f,15*f)],['#675a82','#9d84c1',NAVY,'#4f435f'],INK,2);
    this.face(list,this.octo(p[0],p[1],p[2]-26,15*f,11*f),'#284861',LIME,2);
    const jitter=6*Math.sin(t*TAU*8+s),r=16*f,l=(55+jitter)*f;
    this.face(list,[[p[0]-r,p[1]-r*.7,p[2]-29],[p[0]+r,p[1]-r*.7,p[2]-29],[p[0]+r*.3,p[1]-16*f,p[2]-29-l],[p[0],p[1]-16*f,p[2]-29-l-20*f],[p[0]-r*.3,p[1]-16*f,p[2]-29-l]],'#7b66e8','#a19fff',1.3);
    this.face(list,[[p[0]-r*.6,p[1]-r*.4,p[2]-30],[p[0]+r*.6,p[1]-r*.4,p[2]-30],[p[0],p[1]-8*f,p[2]-29-l*.7]],'#d2fbff',null);
  }
 }
 remoteParts(list,r,t,stand=0){
  if(r<.02)return;
  // The express motorcycle folds into the lower mobile workstation.
  // Panels grow from the same chassis, never cut to a new shot.
  let map=p=>[p[0]*r,68+(p[1]-68)*r,p[2]*r],tmp=[];
  const oct=(x,h,z,w,hh)=>this.octo(x,h,z,w,hh);
  this.band(tmp,[oct(0,49,-122,65,13),oct(0,55,-104,101,18),oct(0,58,116,102,18),oct(0,48,139,77,11)],['#26263e','#71618e','#4a3d66',LIME,'#504470','#8b72b5','#504470','#443858'],INK,2.6);
  for(let s of [-1,1]){
   this.box(tmp,[s*71,42,-72],[42,25,44],['#5f4d80','#8b70ac','#403555',NAVY]);
   this.face(tmp,[[s*71-17,30,-95],[s*71+17,30,-95],[s*71+17,43,-95],[s*71-17,43,-95]],'#a5f4fb',NAVY,2);
   this.face(tmp,[[s*71-12,32,-96],[s*71+12,32,-96],[s*71+6,11,-121],[s*71,7-4*Math.sin(t*TAU*6+s),-144],[s*71-6,11,-121]],'#a287ea','#d9fbff',1.3);
   // desk struts and keyboard surface at both sides
   this.link(tmp,[s*72,70,65],[s*72,162,65],5,8,['#514969','#726184','#9e88af']);
  }
  this.box(tmp,[0,164,70],[238,11,77],['#7f63ab','#b297d7','#4d3b6c','#514369']);
  this.box(tmp,[0,170,53],[76,4,21],['#29273f','#4e4263','#35304a']);
  for(let i=0;i<7;i++)this.face(tmp,[[-32+i*10,173,47],[-26+i*10,173,47],[-26+i*10,173,53],[-32+i*10,173,53]],'#ad9bd0',null);
  // Two visible, inward-angled monitors ahead of the character.
  for(let s of [-1,1]){
    let x=s*99,z=102;this.link(tmp,[x,170,z],[x,190,z],4,4,['#75618e','#ac97c9']);
    this.box(tmp,[x,229,z],[100,72,8],['#514469','#6d5b8d',NAVY,NAVY],INK,2.2);
    this.face(tmp,[[x-45,197,z-5],[x+45,197,z-5],[x+45,261,z-5],[x-45,261,z-5]],'#262d42','#b193d8',1.5);
    for(let j=0;j<3;j++){
      let yy=247-j*17;this.face(tmp,[[x-36,yy-4,z-6],[x-22,yy-4,z-6],[x-22,yy+4,z-6],[x-36,yy+4,z-6]],'#b8f13e',null);
      this.face(tmp,[[x-13,yy-2,z-6],[x+31,yy-2,z-6],[x+31,yy+2,z-6],[x-13,yy+2,z-6]],j===Math.floor(t*3)%3?'#dcefa0':'#766d8f',null);
    }
  }
  // Small connected footboard for the co-pilot, just above the thrusters.
  this.box(tmp,[95,71,-65],[57,12,72],['#443553',LIME,'#7656a7','#9072b8'],INK,1.8);
  // Low-back chair does not cover the selected jersey.
  this.box(tmp,[0,112,-66],[78,29,45],['#433756','#6a5284',NAVY,'#45395c']);
  this.box(tmp,[0,131,-75],[68,17,13],['#5a466f','#b18bc9','#5e4978']);
  // Two plush rabbit slippers sit on the front sides of the platform.
  for(let s of [-1,1]){
   if(stand>.45)continue;let x=s*49;
   this.band(tmp,[oct(x,80,-14,15,10),oct(x,81,24,18,11)],['#9a75cf','#d4afed','#79559b','#cca6e8'],INK,2);
   this.box(tmp,[x-5,92,20],[7,15,6],['#cba6eb','#d7b5f5','#9474c0']);
   this.box(tmp,[x+6,92,20],[7,15,6],['#cba6eb','#d7b5f5','#9474c0']);
   this.face(tmp,[[x-10,82,-16],[x+10,82,-16],[x+10,86,-16],[x-10,86,-16]],'#f3e0ff',null);
  }
  // Coffee secured beside the screen (silly but functional traveling office).
  this.band(tmp,[oct(118,181,54,8,8),oct(118,185,64,8,8)],['#eee0cc','#c6b399','#e9ddc9'],INK,1.6);
  for(let f of tmp)list.push({...f,p:f.p.map(map)})
 }
 cityScene(ctx,s,W,H){
  let strength=s.city||0,a=s.arrival||0;if(strength<.01)return;
  ctx.save();ctx.scale(W/900,H/660);ctx.globalAlpha=strength;
  const cx=450,hy=106;
  poly(ctx,[[0,462],[cx-12,hy],[cx-32,hy],[0,373]],'#3c354f','#665674',1.4);
  poly(ctx,[[900,462],[cx+12,hy],[cx+32,hy],[900,373]],'#3c354f','#665674',1.4);
  line(ctx,[[0,462],[cx-12,hy]],'#78668b',2);line(ctx,[[900,462],[cx+12,hy]],'#78668b',2);
  // City grows alongside the road, not a cutaway. Distant towers and closer facades.
  for(let side of [-1,1])for(let i=5;i>=0;i--){
   let q=(i+1)/6,depth=.24+q*.76,xx=cx+side*(25+q*350)*( .72+.28*a),bottom=hy+q*q*465;
   let wid=(35+q*77)*(.7+.3*a),height=(65+q*168)*( .65+.35*a),x=side<0?xx-wid:xx;
   const top=bottom-height;
   poly(ctx,[[x,top],[x+wid,top-9],[x+wid,bottom],[x,bottom+10]],i%2?'#26263f':'#28263c','#48405c',1.5);
   poly(ctx,[[x+wid,top-9],[x+wid+side*17*depth,top+4],[x+wid+side*17*depth,bottom+5],[x+wid,bottom]],'#1b1d31','#423953',1);
   for(let row=0;row<5;row++)for(let col=0;col<2;col++){
    let px=x+7+col*(wid*.46),py=top+13+row*(height-20)/5;
    rect(ctx,px,py,wid*.30,Math.min(17,(height-20)/7),(row+i+col)%4===0?'#9b8a59':'#4a4564');
   }
  }
  // Foreground office and pavement travel outward from the same horizon.
  ctx.translate(cx,hy);ctx.scale(.30+.70*a,.30+.70*a);ctx.translate(-cx,-hy);
  poly(ctx,[[579,516],[891,509],[900,663],[534,663]],'#4b435f','#827296',2);
  for(let k=0;k<4;k++)line(ctx,[[570-k*10,536+k*37],[900,536+k*37]],'#635777',1.2);
  for(let k=0;k<5;k++)line(ctx,[[601+k*67,515],[570+k*74,660]],'#635777',1.1);
  poly(ctx,[[642,166],[875,158],[875,516],[642,526]],'#37324e','#1b192a',3);
  poly(ctx,[[875,158],[930,190],[930,489],[875,516]],'#262439','#1b192a',3);
  poly(ctx,[[628,162],[876,151],[887,169],[640,181]],'#79658f','#29243a',3);
  rect(ctx,662,190,190,38,'#222135','#b3a1da',2);
  ctx.font='bold 19px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#d9f87c';ctx.fillText(this._lang==='es'?'OFICINAS':'OFFICES',757,209);
  for(let i=0;i<2;i++)for(let j=0;j<3;j++){
   let x=666+j*65,y=245+i*36;rect(ctx,x,y,50,23,'#232b46','#8276a0',1.5);
   poly(ctx,[[x+5,y+3],[x+26,y+3],[x+16,y+20],[x+5,y+20]],'#53607a');
  }
  // Two-part doorway. Bell is fixed to the left jamb.
  rect(ctx,717,321,133,193,'#221d32','#b6a0cf',3);
  rect(ctx,727,332,54,173,'#42536b','#262339',2);
  rect(ctx,783,332,55,173,'#374966','#262339',2);
  poly(ctx,[[732,337],[778,337],[735,408],[732,408]],'#8293aa');
  poly(ctx,[[789,336],[836,336],[793,409],[789,409]],'#7589a1');
  rect(ctx,770,430,5,42,'#bba8d5','#302640',1);
  rect(ctx,787,430,5,42,'#bba8d5','#302640',1);
  rect(ctx,692,338,16,27,'#242137','#9d8ab3',1.5);
  ellipse(ctx,700,351,5,5,s.ring>.4?LIME:'#b69ad3','#2a233d',1.5);
  if(s.ring>.25){
   let phase=(this._time*3)%1;ctx.strokeStyle='rgba(215,255,100,.8)';ctx.lineWidth=2;
   for(let i=0;i<3;i++){let radius=7+(i+phase)*8;ctx.beginPath();ctx.arc(700,351,radius,-1.05,1.05);ctx.stroke()}
   ctx.fillStyle='#e0ff8f';ctx.font='bold 18px sans-serif';ctx.fillText(this._lang==='es'?'¡RING!':'RING!',772,311);
  }
  // Small shrubs and curb; distinctive arrival even when stationary.
  for(const x of [650,860]){rect(ctx,x-11,490,25,27,'#564764','#201d30',2);poly(ctx,[[x-16,492],[x-12,470],[x,450],[x+14,470],[x+16,492]],'#53735b','#252e43',2)}
  ctx.restore();
 }
 spaceSky(ctx,t,s,W,H){
  let a=s.space||0;if(a<.01)return;ctx.save();ctx.globalAlpha=a;ctx.scale(W/900,H/660);
  let grad=ctx.createRadialGradient(452,142,2,452,142,540);grad.addColorStop(0,'rgba(76,47,108,.35)');grad.addColorStop(1,'rgba(16,17,37,.95)');ctx.fillStyle=grad;ctx.fillRect(0,0,900,660);
  for(let j=0;j<65;j++){const side=j%2?1:-1,q=(j*.137+s.travel*.15)%1,ang=(j*.619)%6.28,x=450+Math.cos(ang)*(60+q*530),y=104+Math.sin(ang)*(30+q*440);if(x<0||x>900||y<0||y>660)continue;let col=j%7===0?'#d8fca4':'#7f88c1';ellipse(ctx,x,y,1+q*1.5,1+q*1.2,col);if(q>.55)line(ctx,[[x,y],[x+Math.cos(ang)*(8+q*31),y+Math.sin(ang)*(8+q*31)]],col,1.2)}
  ellipse(ctx,760,124,73,73,'#51466d','#aa92e0',2);ellipse(ctx,777,104,42,26,'#706092');ctx.save();ctx.translate(760,124);ctx.rotate(-.35);ctx.strokeStyle='#a797ca';ctx.lineWidth=7;ctx.beginPath();ctx.ellipse(0,0,112,23,0,0,TAU);ctx.stroke();ctx.restore();ctx.restore();
 }
 spaceParts(list,a,t){
  if(a<.02)return;
  const tmp=[],o=(x,h,z,w,hh)=>this.octo(x,h,z,w,hh);
  // Main emerald/violet rocket hull and enormous paired nacelles.
  this.band(tmp,[o(0,65,-174,64,18),o(0,73,-120,126,30),o(0,80,23,141,37),o(0,87,166,70,28),o(0,85,234,12,9)],['#514177','#7964a8','#302a4c',LIME,'#585078','#8069b2','#53446f','#2f294c'],INK,3);
  for(let k of [-1,1]){
   const X=x=>x*k;
   this.face(tmp,[[X(90),103,-118],[X(206),95,-127],[X(181),103,45],[X(91),109,102]],'#9276c8',INK,3);
   this.face(tmp,[[X(93),106,-112],[X(187),102,-117],[X(164),110,38],[X(103),111,69]],LIME,INK,2);
   this.band(tmp,[o(X(150),68,-184,36,25),o(X(150),72,-126,41,31),o(X(150),87,68,30,24),o(X(150),95,134,9,12)],['#4d4369','#8b75b9','#51436f',LIME,'#2f2d4d','#6f5c9b'],INK,2.5);
   this.face(tmp,o(X(150),68,-187,30,20),'#a7f7ff','#b9a7eb',2);
   let z=-190-(44+15*Math.sin(t*TAU*6+k));
   this.face(tmp,[[X(150)-28,57,-188],[X(150)+28,57,-188],[X(150)+15,46,z],[X(150),39,z-56],[X(150)-15,46,z]],'#9378f7','#c7bcff',1.6);
   this.face(tmp,[[X(150)-14,62,-189],[X(150)+14,62,-189],[X(150),47,z]],'#d8fffe',null);
  }
  // Raised nose/cockpit sides keep our pilot, dog and two monitors in view.
  for(let k of [-1,1]){let x=110*k;this.face(tmp,[[x,110,-80],[x,133,-25],[x,154,98],[x*.65,116,157],[x*.65,103,92]],'#64558d',INK,2)}
  for(let m of tmp)list.push({...m,p:m.p.map(p=>[p[0]*a,65+(p[1]-65)*a,p[2]*a])})
 }
 garment(list,pal,wrist,visible,angle){
  if(visible<.01)return;
  let q=visible;let [x,h,z]=wrist;let p=(u,v)=>rotY([x+u*q,h-v*q,z-4],angle,[x,h,z]);
  const pts=[p(-12,0),p(-23,4),p(-34,15),p(-24,26),p(-16,21),p(-15,58),p(15,58),p(16,21),p(24,26),p(34,15),p(23,4),p(12,0),p(0,7)];
  this.face(list,pts,pal[4],INK,2);
  this.pattern(list,[p(-14,55),p(14,55),p(14,11),p(-14,11)],pal,false);
  this.face(list,[p(-12,0),p(0,7),p(12,0),p(9,5),p(0,12),p(-9,5)],pal[5],INK,1.2);
 }
 road(ctx,t,s,W,H){
  const f=s.flight||0,r=s.remote||0,sp=s.speed||0,travel=s.travel??t*2.5;
  const cx=W/2,hy=H*.16,by=H*.99,wide=W*.47,side=wide+15;
  const col=r>.45?'#262846':f>.45?'#26283e':'#25223b',edge=r>.45?'#9b8aef':LIME;
  const grad=ctx.createLinearGradient(0,hy,0,by);grad.addColorStop(0,'rgba(38,34,60,.68)');grad.addColorStop(1,col);
  poly(ctx,[[cx-5,hy],[cx+5,hy],[cx+wide,by],[cx-wide,by]],grad);
  poly(ctx,[[cx-6,hy],[cx-15,hy+10],[cx-side,by],[cx-wide,by]],'rgba(135,96,202,.25)');
  poly(ctx,[[cx+6,hy],[cx+15,hy+10],[cx+side,by],[cx+wide,by]],'rgba(135,96,202,.25)');
  line(ctx,[[cx-5,hy],[cx-wide,by]],edge,3.2);line(ctx,[[cx+5,hy],[cx+wide,by]],edge,3.2);
  const phase=((travel%1)+1)%1;
  for(let j=0;j<11;j++){
   let q=(j+phase)/11,v=Math.min(.999,q+.055),a=q**2.3,b=v**2.3;
   let y1=mix(hy,by,a),y2=mix(hy,by,b);let x1=1+4*a,x2=1+4*b;
   poly(ctx,[[cx-x1,y1],[cx+x1,y1],[cx+x2,y2],[cx-x2,y2]],r>.5?'#ac99ed':'#cdc4de');
   for(let k of [-1,1]){
    let e1=cx+k*(9+wide*a*.95),e2=cx+k*(9+wide*b*.95);
    line(ctx,[[e1,y1],[e2,y2]],PURPLE,1+3*a);
    if(r>.3){let xx=cx+k*wide*a*.7;ellipse(ctx,xx,y1,1+4*a,1+4*a,'rgba(159,132,248,.72)')}
   }
  }
  // Horizon and acceleration streaks, keeping clear space for floating controls.
  for(let j=0;j<18;j++){
   let sign=j%2?1:-1,q=(j*.147+travel*.56)%1,angle=rad(13+(j%9)*8),d1=70+q*330,d2=d1+25+sp*55+q*42;
   let x1=cx+sign*Math.cos(angle)*d1,y1=hy+Math.sin(angle)*d1,x2=cx+sign*Math.cos(angle)*d2,y2=hy+Math.sin(angle)*d2;
   if(sp>.12&&q>.12&&x2>4&&x2<W-4)line(ctx,[[x1,y1],[x2,y2]],j%3?'rgba(181,132,246,.45)':'rgba(204,250,53,.62)',1+q*1.8)
  }
  if(f>.05){
   for(let j=0;j<7;j++){let q=(j*.141+travel*.24)%1;for(let k of [-1,1]){
     let x=cx+k*(90+q*380),y=hy+q*H*.58;line(ctx,[[x-k*22,y],[x+k*10,y-4]],'rgba(200,220,255,.24)',2+q)
   }}
  }
 }
 draw(ctx,v,o={}){
  ctx.save();
  try{
   this._lang=v.lang||'en';
   const mode=o.mode||'standing',mask=o.mask||v.mask||1,travel=mode==='travel';
   const time=v.still?0:(v.t||0),speed=clamp(o.speed||0),f=mask===2||mask===3,r=mask===4||mask===5||mask===6;
   const s=travel?(o.travel||v.travel||{}):{
    country:o.country||v.country||'BASE',nextCountry:o.nextCountry||v.country||'BASE',
    dressing:o.dress>0&&o.dress<1,dress:o.dress||0,
    look:o.look||0,flight:f?1:0,space:mask===6?1:0,remote:r?1:0,
    stand:mode==='standing'?1:clamp(o.stand||0),speed,
    dog:o.dog||mode==='dog'?1:0,dogJump:r?1:0,dogWalk:0
   };
   if(travel){
    ctx.scale(1000/900,700/660);
    this._time=time;this.spaceSky(ctx,time,s,900,660);
    ctx.save();ctx.globalAlpha*=1-(s.space||0)*.94;this.road(ctx,time,s,900,660);ctx.restore();
    this.cityScene(ctx,s,900,660);
    if(o.roadFX){ctx.save();ctx.scale(.9,660/700);o.roadFX(ctx,s);ctx.restore()}
   }else{
    ctx.translate(o.x==null?500:o.x,o.y==null?620:o.y);
    const k=Number.isFinite(o.scale)?Math.max(.001,o.scale):1;ctx.scale(k,k)
   }
   if(travel&&s.play?.game&&!v.still){
    const cx=450+(s.lane>0?120:166)*(s.lane||0);
    ctx.translate(s.play.game.x*.9,475);
    ctx.scale(.46,.46);ctx.translate(-cx,-380);
   }
   this._actors(ctx,v,o,time,s,mode);
  }finally{ctx.restore()}
 }
 _actors(ctx,v,o,t,s,mode){
  const travel=mode==='travel',justDog=mode==='dog',useVehicle=travel||mode==='riding'||mode==='vehicle',useHuman=!justDog&&mode!=='vehicle';
  const f=clamp(s.flight||0),r=clamp(s.remote||0),spc=clamp(s.space||0),look=clamp(s.look||0),dress=clamp(s.dress||0),dressing=s.dressing&&dress>0&&dress<1;
  const stand=clamp(s.stand||0),walk=clamp(s.walk||0),park=clamp(s.park||0),cross=clamp(s.cross||0),all=clamp(s.all||0),ring=clamp(s.ring||0);
  const pal=this.palette(s.country||'BASE'),next=this.palette(s.nextCountry||s.country||'BASE'),bodyPal=dress>.63?next:pal;
  const speed=clamp(s.speed||0),yaw=5+Math.sin(t*2.2)*2*speed+(o.angle||0),lean=Math.sin(t*4)*(.7+speed*1.3)*speed+(o.tilt||0);
  const center=travel?[450+(s.lane>0?120:166)*(s.lane||0)+Math.sin(t*2)*2*speed,500.28-(s.lift||0)+2*Math.sin(t*6)*speed]:[0,mode==='standing'||justDog?0:-42];
  const baseScale=travel?1.20*(.96+.04*speed):justDog?1.08:1.19;
  const scale=baseScale*(1-(travel?.10:.19)*spc),project=this.projector(yaw,scale,center,lean),raw=[];
  const vLift=useVehicle?27*f+10*r+22*spc+((f||r)&&!v.still?3*Math.sin(t*4)*(1-speed*.65):0):0;
  const parkX=travel?-park*(all>0?144:100):0;
  const hx=travel?mix(parkX,all>0?20:35+151*walk,stand):mode==='riding'?(o.dismountSide===-1?-1:1)*stand*101*baseScale/scale:0;
  const hz=travel?stand*(all>0?-8:18*walk):0;
  const street=travel&&s.play?.street;
  const foot=street?[450+street.x*street.z,106+390*street.z,550*(1/street.z-1)+18]:project([hx,0,hz]);
  const localScale=street?baseScale*street.z*.97:baseScale*550/(550+foot[2]);
  if(mode==='riding')foot[1]+=42*stand;
  const localProject=this.projector(yaw,localScale,[foot[0],foot[1]],lean);
  const humanProject=p=>{
   if(stand<=0)return project(p);
   const b=localProject([p[0]-hx,p[1],p[2]-hz]);if(stand>=1){b[2]+=foot[2];return b}
   const a=project(p);return [mix(a[0],b[0],stand),mix(a[1],b[1],stand),a[2]]
  };
  const face=o.face||((mode==='standing'||justDog)?'front':'back');
  const gaze=clamp(o.gaze||0,-1,1);
  const heading=street?street.angle-yaw:stand*(travel?(all>0?-166*cross:55*walk):({front:-176,left:-136,right:127,back:0}[face]||0));
  const g=v.gesture||{},id=o.gesture||g.id||'01';
  const phase=o.u==null?(o.gesture?(v.still?.5:(.26+t*.31)%1):(g.u==null?.5:g.u)):o.u;
  const localWeight=o.weight==null?(o.gesture?1:g.weight==null?1:g.weight):o.weight;
  const locked=dressing||ring>.01||(travel&&((walk>.01&&walk<.99)||cross>.01||(stand>.01&&stand<.99)||(!s.idleId&&Math.abs(look)>.01)));
  const motion=J.sampleGesture(id,phase,locked?0:localWeight,Math.abs(heading)>90,stand<.5);
  if(o.treePose){
   const a=o.treePose,d=a.dir;
   motion.dy=-a.bend;motion.spine=a.bend*.4;motion.roll=a.roll;
   motion.headPitch=a.pitch;motion.headYaw=0;motion.step=a.stride;
   motion.arms={};
   if(a.walking){
    motion.run=.35;
   }else if(a.lift!=null){
    for(const k of [-1,1]){
     motion.arms[k]={e:[k*31,85+90*a.lift,38],r:[k*20,47+(a.maxLift/.726-28)*a.lift,78]};
    }
   }else if(!a.stride){
    const hold=a.grip!==undefined;
    motion.arms[-d]=hold?{e:[-d*47,145,18],r:[-d*(50+a.grip*22),170,42]}:
     {e:[-d*54,168+25*a.extend,15],r:[-d*62,198+40*a.extend,28]};
    if(hold)motion.arms[d]={e:[d*30,132,40],r:[d*8,143,68+a.grip*20]};
    else if(a.mode==='stilts')motion.arms[d]={e:[d*64,154,0],r:[d*104,155+a.roll*2,0]};
   }
  }
  if(o.stretch&&motion.id==='09'){
   const rise=3*Math.sin(phase*TAU*2);
   for(const k of [-1,1])motion.arms[k]={e:[k*57,199,6],r:[k*50,239+rise,12]};
   motion.headPitch=-10;motion.prop=''
  }
  const wt=motion.w,twist=look*24*(1-stand),customArms=wt>.002&&Object.keys(motion.arms).length>0;
  const gait=street?(street.moving?Math.sin(street.stride):0):walk>0.015&&walk<.985?Math.sin(t*TAU*2.5)*Math.sin(PI*walk):motion.step*wt;
  const jump=Math.max(0,motion.dy)*wt,bracing=Math.min(0,motion.dy)*wt;
  const spine=p=>{
   let b=p;
   if(wt>0){
    b=rotX(b,motion.spine*wt,[0,104,0]);b=rotZ(b,motion.roll*wt,[0,104,0]);
    b[0]+=motion.dx*wt;b[1]+=bracing
   }
   return b;
  };
  const bodyAdjust=(p,upper=true)=>{
   let b=upper?spine(p):p;const v=rotY(b,heading,[0,172,0]);
   v[0]+=hx;v[2]+=hz;v[1]+=vLift*(1-stand)-7*stand+jump;
   return v;
  };
  const uprightTorso=p=>{
   const [x,y,z]=p;
   const mid=z<=-25?mix(154,180,clamp((z+68)/43)):mix(180,196,clamp((z+25)/33));
   const h=z<=-25?mix(103,139,clamp((z+68)/43)):mix(139,174,clamp((z+25)/33));
   return [x*1.04,h,(mid-y)*.94];
  };
  const headPivot=[0,215-stand*29,9-stand*9];
  const aim=travel?(all>0?0:mix(-165,(((-166-heading)%360)+540)%360-180,stand))*look:
   (stand<.1&&face==='front'?-163:stand<.1&&face==='left'?-58:stand<.1&&face==='right'?58:0)-(dressing?163:70)*look;
  const headTurn=aim+(motion.headYaw*wt+gaze*(Math.abs(heading)>90?-31:43))*(1-look);
  const humanTransform=(p,g)=>{
   let v=p.slice();
   if(g==='helmet'){
    v[1]-=stand*29;v[2]-=stand*9;
    v=rotX(v,motion.headPitch*wt,headPivot);v=rotZ(v,motion.headRoll*wt,headPivot);
    v=rotY(v,headTurn,headPivot);
   }
   if(g==='shirt'){v=lerp(v,uprightTorso(v),stand);v=rotY(v,-twist,[0,172,0])}
   if(g==='neck'){v[1]-=stand*29;v[2]-=stand*9;v=rotY(v,-twist,[0,172,0])}
   if(g==='scarf'){
    v=rotY(v,-12*look,[0,212,0]);
    v[0]+=Math.sin(t*TAU*3+v[2]*.06)*Math.max(0,(-v[2]-12)/12)*speed;
    const tail=Math.max(0,-v[2]-12);
    v=lerp(v,[v[0]*.66+Math.sin(t*4)*.032*tail,179-tail*.54,-15-tail*.12],stand);
   }
   if(g==='legs'&&r>0){v[0]*=1+.48*r;v[2]+=25*r*clamp((145-v[1])/65);v[1]+=5*r;}
   if(g==='armL'||g==='armR'){v=rotY(v,-twist*.7,[0,172,0]);if(r>0){v[0]*=1+.2*r;v[1]+=10*r;v[2]+=17*r}}
   return bodyAdjust(v,g!=='legs');
  };
  const vehTransform=(p,g)=>{
   let v=p.slice();
   if(g==='rearWheel'||g==='frontWheel'){
    const z=g==='rearWheel'?-130:130;
    v=rotX(v,travel?(s.travel||0)*47:t*245*speed,[0,48,z]);v=rotZ(v,83*f,[0,48,z]);v[0]+=(g==='rearWheel'?-1:1)*52*f;v[1]+=f*28;
   }
   if(r>0)v=[v[0]*(1-.88*r),68+(v[1]-68)*(1-.87*r),v[2]*(1-.91*r)];
   v[0]+=parkX;v[1]+=vLift;return v
  };
  const vertices=[];
  const add=(points,c,e,w,alpha=1,bias=0)=>raw.push({q:points,c,e,w,a:alpha,d:avg(points,2)+bias});
  const vertex=i=>{if(vertices[i])return vertices[i];const m=this.vertices[i];return vertices[i]=humanProject(humanTransform(m.p,m.g))};
  const vehicleVertex=i=>{if(vertices[i])return vertices[i];const m=this.vertices[i];return vertices[i]=project(vehTransform(m.p,m.g))};
  if(useVehicle&&r<.96)for(const m of this.vehicle){
   // Inner spokes on the far wheel cannot be seen from directly behind.
   if(m.g==='frontWheel'&&Math.abs(yaw)<11&&f<.1)continue;
   add(m.ids.map(vehicleVertex),m.c,m.e,m.w)
  }
  if(useHuman)for(const m of this.human){
   if((m.g==='legs'||m.g==='armL'||m.g==='armR')&&stand>.1)continue;
   if(dressing&&m.g==='armR')continue;
   if(customArms&&((m.g==='armL'&&motion.arms[-1])||(m.g==='armR'&&motion.arms[1])))continue;
   let color=m.c;
   if(m.g==='shirt'){
    color=Math.abs(avg(m.p,0))>20?bodyPal[6]:bodyPal[4];
    if(stand>.08&&m.p.length===4&&Math.abs(m.p[0][0]-m.p[1][0])>36&&Math.abs(m.p[2][0]-m.p[3][0])>36&&m.p[0][2]!==m.p[2][2]){
      let q=m.p;if(q[0][0]>q[1][0])q=[q[1],q[0],q[3],q[2]];
      const tmp=[];this.pattern(tmp,q,bodyPal,true,q[0][2]>-46);
      const z=avg(q.map(p=>humanProject(humanTransform(p,'shirt'))),2);
      for(let i=0;i<tmp.length;i++){let a=tmp[i],points=a.p.map(v=>humanProject(humanTransform(v,'shirt')));add(points,a.c,a.e,a.w,1,z-avg(points,2)-i*.001)}
      continue;
    }
   }
   if((m.g==='armL'||m.g==='armR')&&avg(m.p,1)>175)color=bodyPal[4];
   add(m.ids.map(vertex),color,m.e,m.w)
  }
  if(useVehicle){
   const vehicleAdds=[];this.flightParts(vehicleAdds,f*(1-r),t);this.spaceParts(vehicleAdds,spc,t);this.remoteParts(vehicleAdds,r,t,mode==='vehicle'?1:stand);
   for(const m of vehicleAdds)add(m.p.map(p=>project([p[0]+parkX,p[1]+vLift,p[2]])),m.c,m.e,m.w);
   const centerShadow=project([parkX,0,-90]);
   ellipse(ctx,centerShadow[0],centerShadow[1]+(f||r?16:22),scale*(r?111:f?100:52),scale*(r?23:18),'rgba(7,7,20,.44)');
  }
  const hands={},humanAdds=[],feet=[];
  if(useHuman){
   if(stand<=.08){this.jersey(humanAdds,bodyPal,-look)}
   const hp=[
    {p:[[-27,212,46],[27,212,46],[26,227,46],[-26,227,46]],c:'#ffcb92',e:INK,w:1.8},
    {p:[[-24,242,48],[-6,238,48],[-7,244,48],[-24,248,48]],c:'#fffcf3',e:INK,w:.7},
    {p:[[6,238,48],[24,242,48],[24,248,48],[7,244,48]],c:'#fffcf3',e:INK,w:.7},
    {p:[[-13,218,48],[14,218,48],[18,225,48],[-17,225,48]],c:'#251d33',e:null,w:0},
    {p:[[-14,223,49],[15,223,49],[13,225,49],[-12,225,49]],c:'#fefaf2',e:null,w:0}
   ];
   if(o.nervous){
    hp[1].p=[[-24,240,48],[-7,242,48],[-6,248,48],[-24,246,48]];
    hp[2].p=[[6,242,48],[24,240,48],[24,246,48],[7,248,48]];
    hp[3].p=[[-17,219,49],[-6,225,49],[3,220,49],[12,224,49],[17,220,49],[13,216,49],[4,219,49],[-7,216,49]];
    hp.pop();
    hp.push({p:[[30,249,51],[35,257,51],[40,248,51],[39,243,51],[34,241,51],[30,244,51]],c:'#79deff',e:INK,w:1.2});
   }
   if(o.tongue)hp.push({p:[[-10,224,51],[11,224,51],[10,212,55],[5,207,56],[-4,207,56],[-10,212,55]],c:'#ff648e',e:INK,w:1.4});
   if(Math.cos(rad(heading+headTurn+yaw))<.03)for(const m of hp)add(m.p.map(p=>humanProject(humanTransform(p,'helmet'))),m.c,m.e,m.w,1,-10);
   if(stand>.10){
    ellipse(ctx,foot[0],foot[1]+6*localScale,localScale*(40-jump*.35),localScale*9,'rgba(6,8,20,.52)');
    for(let k of [-1,1]){
     const hip=lerp([k*23,140,-42],[k*17+motion.dx*wt,104+bracing,0],stand);
     const knee=lerp([k*32,116,-12],[k*18+motion.dx*wt*.6,58+bracing*.36,(19+motion.run*14)*k*gait-bracing*.89],stand);
     const ankle=lerp([k*36,82,-49],[k*18,13,(34+motion.run*8)*k*gait],stand);
     ankle[1]+=Math.max(0,k*gait)*(16+15*motion.run)*stand+(k===1?motion.foot*wt:0);
     this.link(feet,hip,knee,15,12,['#332b46','#4c405e',NAVY,'#282438']);
     this.link(feet,knee,ankle,12,9,['#38304a','#5c506d','#252339']);
     const slipper=r>.5;
     this.box(feet,[ankle[0],ankle[1]-3,ankle[2]+7],[slipper?27:23,16,slipper?35:29],slipper?['#b58fd9','#d2b3ec','#8563aa','#9f72cb']:['#262338','#514763',NAVY,LIME],INK,2);
     if(slipper)for(let j of [-1,1])this.box(feet,[ankle[0]+7*j,ankle[1]+9,ankle[2]+18],[6,14,7],['#d9baef','#bd92e1','#8766aa'],INK,1.2)
    }
   }
   for(let k of [-1,1]){
    if(dressing&&k===1)continue;
    if(stand<=.1&&(!customArms||!motion.arms[k]))continue;
    const sh=lerp([k*29,202,0],[k*29,166,0],stand),el=lerp([k*47,177,20],[k*36,138,-13*k*gait],stand),wr=lerp([k*49,154,58],[k*33,106,-22*k*gait],stand);
    const cr=cross*(dressing?.25:1);
    let E=lerp(el,[k*37,134,13],cr),R=lerp(wr,[-k*18,144+4*k,26],cr);
    if(k===1&&ring>.0){E=lerp(E,[36,144,20],ring);R=lerp(R,[10,137,32],ring)}
    if(customArms&&motion.arms[k]){
     const a=motion.arms[k],shift=(1-stand)*36;
     const reach=target=>[target[0],target[1]+shift,target[2]];
     E=lerp(E,reach(a.e),wt);R=lerp(R,reach(a.r),wt)
    }
    hands[k]=humanProject(bodyAdjust(R));
    this.link(humanAdds,sh,E,13,11,[bodyPal[4],NAVY,bodyPal[6],NAVY]);
    this.link(humanAdds,E,R,11,9,['#2e2943','#504363',NAVY]);this.box(humanAdds,R,[15,16,15],[LIME,LIME,'#a1c626','#86ad22'],INK,1.6);
   }
   if(dressing){
    const reach=dress<.24?ease(dress/.24):dress<.63?1:1-ease((dress-.63)/.37);
    let wrist=lerp([47,155,59],[82,222,-33],reach);
    if(stand>.1)wrist=lerp([37,108,0],[70,194,19],reach);
    if(dress>.25&&dress<.64)wrist[1]+=10*Math.sin((dress-.25)/.39*PI);
    const shoulder=stand>.1?[29,166,0]:rotY([29,194,0],-twist,[0,172,0]),el=stand>.1?lerp([42,138,16],[52,159,14],reach):lerp([48,171,20],[66,184,14],reach);
    this.link(humanAdds,shoulder,el,12,10,[bodyPal[4],NAVY,bodyPal[6],NAVY]);this.link(humanAdds,el,wrist,10,8,[NAVY,'#39334e',NAVY]);
    this.box(humanAdds,wrist,[13,15,13],[LIME,LIME,'#a1c626','#86ad22']);
    const vis=ease((dress-.13)/.14)*ease((.65-dress)/.13);this.garment(humanAdds,next,wrist,vis,-22*look);
   }
   let panel=null,depth=0;
   for(const m of humanAdds){
    const pts=m.p.map(p=>humanProject(bodyAdjust(p)));
    if(m.panel&&m.panel!==panel){panel=m.panel;depth=avg(pts,2)-m.offset}
    add(pts,m.c,m.e,m.w,1,m.panel?depth-avg(pts,2)-m.layer*.004:0)
   }
   for(const m of feet)add(m.p.map(p=>humanProject(bodyAdjust(p,false))),m.c,m.e,m.w)
  }
  const petCab=travel?clamp(s.petCab||0):mode==='riding'&&s.dog&&r<.1?1:0;
  if((s.dog||petCab)&&mode!=='vehicle'){
   const dog=[],dx=o.dogSide===-1?-1:1;
   let action=o.dogAction||(wt>.01&&(motion.id==='08'||motion.id==='30')?'jump':wt>.01&&motion.id==='28'?'paw':Math.abs(gait)>.08?'run':'look');
   let loc=[0,0,0],amount=1,petFace=justDog?face:'front';
   if(travel&&s.petCab==null){
    const jump=clamp(s.dogJump||0),dw=clamp(s.dogWalk||0);
    let x=mix(215,100+spc*18,jump)-park*80,y=mix(0,77+spc*30,jump)+Math.sin(jump*PI)*105,z=mix(-15,-62,jump);
    if(dw>0){x=mix(100-park*80,142,dw);z=mix(-62,-24,dw);y=14*Math.sin(PI*dw)+77*(1-dw)}
    loc=[x,y+vLift*(1-dw),z];amount=s.dog;
    if(jump<.96||(dw>.04&&dw<.99))action='run';
   }else if(!justDog){
    const aboard=mode==='riding'||travel;
    const jump=travel?clamp(s.dogJump||0):r;
    const platform=[(68+46*ease(r/.74))*dx+parkX,vLift+87+42*f,-91];
    const nextTo=[hx+(travel?(all>0?78:-56):(83-(motion.id==='28'?16*wt:0))*dx),0,hz-6];
    const landed=[(95+18*spc)*dx+parkX,vLift+77+spc*30,-62];
    const moving=lerp(platform,landed,jump);
    moving[1]+=Math.sin(PI*jump)*105;
    if(jump>.01&&jump<.99)action='run';
    const dw=travel&&r>.5?clamp(s.dogWalk||0):stand;
    loc=aboard?lerp(moving,nextTo,dw):nextTo;
    if(aboard)loc[1]+=Math.sin(PI*dw)*17;
    if(travel&&s.play?.mode===5){loc[0]+=s.petMove;loc[1]+=s.petHop}
    if(aboard&&petCab>.01){
     const carrier=[];
     this.link(carrier,[parkX+dx*22,platform[1]-17,-82],[platform[0],platform[1]-17,-91],5,6,[NAVY,'#72688d']);
     this.box(carrier,[platform[0],platform[1]-8,-91],[57,17,68],['#39324b',LIME,'#4b4963','#9978c0'],INK,1.9);
     for(const m of carrier)add(m.p.map(project),m.c,m.e,m.w,petCab);
     amount=travel?1:petCab;
    }
   }
   if(loc[1]<22){let p=project(loc);ellipse(ctx,p[0],p[1]+3,29*scale,8*scale,'rgba(6,7,17,.48)')}
   J.drawDogMesh(this,dog,t,{center:loc,amount,gaze,action,energy:o.pawReach??(o.dogAction?1:wt),face:petFace});
   for(const m of dog)add(m.p.map(project),m.c,m.e,m.w,m.a,m.bias||0);
  }
  this._paint(ctx,raw,scale);
  if(!useHuman)return;
  if(!street&&!o.hideProp&&motion.prop&&wt>.05){
   const head=humanProject(humanTransform([0,242,46],'helmet'));
   this._props(ctx,motion,hands,head,foot,scale,t,stand)
  }
  const spark=dressing?Math.sin(clamp((dress-.52)/.22)*PI):0;
  if(spark>0){for(let j=0;j<4;j++){let side=j%2?1:-1;star(ctx,foot[0]+side*(73+16*(j>>1)),foot[1]-210+23*j,9*spark,LIME)}}
  if(all>0&&cross>.9&&!dressing){let p=project([hx+65,247,hz]);ctx.fillStyle='#e4d6fa';ctx.font='bold 29px sans-serif';ctx.textAlign='center';ctx.fillText('?',p[0],p[1]);}
 }
 _paint(ctx,faces,scale){
  faces.sort((a,b)=>b.d-a.d);
  const opacity=ctx.globalAlpha;
  let last=1;
  ctx.lineJoin='round';
  for(let i=0;i<faces.length;i++){
   const m=faces[i],q=m.q;
   if(!m.e&&q.length===4&&Math.abs((q[0][0]-q[2][0])*(q[1][1]-q[3][1])-(q[0][1]-q[2][1])*(q[1][0]-q[3][0]))<.12)continue;
   if(last!==m.a){ctx.globalAlpha=opacity*m.a;last=m.a}
   ctx.beginPath();ctx.moveTo(q[0][0],q[0][1]);
   for(let k=1;k<q.length;k++)ctx.lineTo(q[k][0],q[k][1]);
   ctx.closePath();if(m.c){ctx.fillStyle=m.c;ctx.fill()}
   if(m.e){ctx.strokeStyle=m.e;ctx.lineWidth=Math.max(.6,m.w*scale);ctx.stroke()}
  }
  ctx.globalAlpha=opacity
 }
 // Portable props use wrist coordinates projected by the same camera as the
 // body. All drawings are local to this frame and share the gesture envelope.
 _props(ctx,m,hands,head,foot,scale,t,stand){
  const pair=m.sideHold?hands[m.hand]||head:hands[-1]&&hands[1]?lerp(hands[-1],hands[1],.5):head;
  const hand=hands[m.hand]||head,white='#f7f2ff',cyan='#69ecff',rose='#ff8aad';
  const wave=Math.sin(m.u*TAU*2),a=m.w*m.propAlpha;
  if(a<.004)return;
  ctx.save();
  ctx.globalAlpha*=a;
  const p=(pts,fill,stroke=INK,w=2)=>poly(ctx,pts,fill,stroke,w);
  const l=(pts,c=INK,w=2)=>line(ctx,pts,c,w);
  const e=(x,y,w,h,c,b=null,q=1.8)=>ellipse(ctx,x,y,w,h,c,b,q);
  const r=(x,y,w,h,c,b=null,q=1.8)=>rect(ctx,x,y,w,h,c,b,q);
  const at=(anchor,x=0,y=0)=>{ctx.translate(anchor[0],anchor[1]);ctx.scale(scale,scale);ctx.translate(x,y)};
  const spark=(x,y,size=7,color=LIME)=>star(ctx,x,y,size*(.88+.12*wave),color);
  const glow=(x,y,radius,c)=>{ctx.save();ctx.globalAlpha*=.16;e(x,y,radius,radius,c);ctx.restore()};
  const ray=(x,y,angle,len=9,color=LIME)=>l([[x,y],[x+len*Math.cos(angle),y+len*Math.sin(angle)]],color,2.7);
  const screen=stand<.5?1:0;
  switch(m.prop){
   case 'watch':{
    at(pair,0,-5);ctx.rotate(-.20);
    r(-6,-14,12,28,'#9384b4',INK);
    e(0,0,14,14,NAVY,LIME,2.5);e(0,0,10,10,white);
    l([[0,-7],[0,0],[5,2]],INK,2.3);e(0,0,2,2,'#725aa6');
    ray(14,-14,-.7,9,cyan);ray(18,-5,-.2,6,cyan);break;
   }
   case 'idea':{
    at(head,-55,-31+wave*3);const light=ease((m.u-.25)/.25);
    ctx.globalAlpha*=light;
    glow(0,0,26,LIME);
    p([[-7,13],[-13,5],[-13,-6],[-5,-14],[5,-14],[13,-6],[13,5],[7,13]],'#edff86');
    r(-6,12,12,8,'#9e86d9',INK,1.7);l([[-3,22],[3,22]],white,2.4);
    l([[-5,-2],[0,3],[5,-2]],'#847f36',2);
    l([[0,3],[0,11]],'#847f36',2);
    for(let k=-2;k<=2;k++){let q=k*.73-PI/2;ray(Math.cos(q)*18,Math.sin(q)*18,q,6+3*wave)}
    break;
   }
   case 'up':case 'point':{
    at(hand);if(m.id==='04')ctx.scale(-1,1);if(m.prop==='up')ctx.rotate(-PI/2);
    p([[-5,-8],[7,-8],[10,-5],[23,-5],[23,2],[10,2],[9,8],[-4,8]],LIME);
    l([[11,-2],[20,-2]],'#f6ffd0',1.8);
    ray(28,0,0,8+3*wave);ray(24,-8,-.6,6);ray(24,8,.6,6);break;
   }
   case 'you':
    at(hand);p([[-11,-4],[0,-10],[11,-5],[12,7],[6,11],[-8,10],[-12,7]],'#97bf22');
    r(-6,-8,15,13,LIME,INK);l([[-3,-5],[5,-5]],white,1.7);
    for(let k=0;k<3;k++)ray(-14-k*2,-11+k*10,-2.45-k*.69,10+wave*3,LIME);
    break;
   case 'stars':case 'dance':{
    at(head);
    const dancing=m.prop==='dance';
    for(const k of [-1,1]){
     for(let i=0;i<3;i++){
      const phase=(i/3+.5*(k+1)*.15+m.u*1.3)%1;
      const x=k*(49+phase*50),y=35-90*phase+Math.sin(i*3.7)*16;
      const color=[LIME,cyan,rose][i];
      if(dancing&&i===1){
       l([[x-7,y],[x-7,y-16],[x+7,y-20],[x+7,y-4]],color,3.1);
       e(x-10,y,5,4,color);e(x+4,y-4,5,4,color);
      }else spark(x,y,5+Math.sin(phase*PI)*7,color)
     }
    }
    break;
   }
   case 'wonder':{
    at(head,54+wave*3,-21);ctx.rotate(.15+wave*.11);
    const path=[[-10,-8],[-8,-15],[1,-18],[9,-15],[11,-7],[7,-1],[0,4],[0,9]];
    l(path,INK,10);l(path,LIME,5);r(-3,15,7,7,LIME,INK);
    spark(-16,-19,4,white);break;
   }
   case 'keyboard':{
    at(pair,0,8);
    glow(0,5,37,cyan);
    p([[-44,-6],[44,-6],[54,16],[-54,16]],'#223856e8',cyan,1.7);
    for(let i=0;i<3;i++)for(let j=0;j<10;j++){
     const xx=(j-4.5)*(8.3+i*.35),yy=-1+i*6;
     r(xx-3,yy-1,6,3,(i*10+j)===Math.floor(m.u*72)%30?LIME:cyan)
    }
    for(let i=0;i<3;i++){
     const yy=-37+i*8,xx=-36+12*i;
     const extent=32*ease((m.u*4-i*.5)%1);
     l([[xx,yy],[xx+extent,yy]],i===2?LIME:cyan,2);
     r(xx+extent+3,yy-3,3,6,white)
    }
    break;
   }
   case 'read':{
    at(pair,0,-8);ctx.rotate(.035*wave);
    for(const k of [-1,1]){
     p([[0,-16],[27*k,-23],[27*k,15],[0,22]],white,NAVY);
     p([[0,-14],[20*k,-19],[20*k,-13],[0,-8]],PURPLE,null);
     for(let i=0;i<4;i++)l([[5*k,i*6-3],[21*k,i*6-6]],i===Math.floor(m.u*9)%4?'#589b86':'#afa0c7',2)
    }
    l([[0,-16],[0,22]],'#d5c2e7',2);break;
   }
   case 'loupe':{
    at(hand);ctx.rotate(.19*wave);
    l([[1,0],[-12,-19]],INK,11);l([[1,0],[-12,-19]],PURPLE,5);
    e(-19,-29,22,22,'#79deff6b',INK,7);
    e(-19,-29,22,22,'#76eaff25',LIME,3.7);
    l([[-33,-33],[-29,-39],[-22,-42]],white,3);spark(-6,-43,5,white);
    break;
   }
   case 'coffee':{
    at(hand,-9,-3);ctx.rotate(-.4*m.sip);
    e(11,-3,8,8,'#6e5587',INK);e(11,-3,4,4,LIME);
    p([[-14,-16],[12,-16],[10,6],[5,10],[-8,10],[-12,6]],white);
    e(-1,-16,13,4,'#91472e',INK);l([[-11,2],[9,2]],PURPLE,3.5);
    for(let i=0;i<2;i++){
     const y=-21-i*3,dx=i*7-4;
     l([[dx,y],[dx+wave*3,y-5],[dx-wave*2,y-11],[dx+wave*2,y-16]],'#e6e7ffae',1.5)
    }
    break;
   }
   case 'wave':case 'thumb':{
    at(hand);ctx.rotate(m.prop==='wave'?.23*wave:.09);
    if(m.prop==='thumb'){
     p([[-9,-6],[-3,-10],[-1,-20],[5,-21],[7,-16],[5,-9],[14,-9],[16,-5],[13,8],[-8,8]],LIME);
     l([[8,-3],[14,-3]],'#5d8525',1.6);l([[8,2],[13,2]],'#5d8525',1.6);
     spark(18,-20,8,white);
    }else{
     p([[-8,7],[-10,-3],[-16,-9],[-13,-13],[-7,-10],[-7,-20],[-2,-20],[-2,-23],[4,-23],[4,-19],[10,-19],[10,-2],[7,7]],LIME);
     l([[-2,-19],[-2,-12]],'#819530',1.4);l([[4,-18],[4,-12]],'#819530',1.4);
     l([[16,-23],[21,-13],[19,-5]],cyan,2.3);l([[22,-26],[28,-15],[27,-8]],white,1.8)
    }
    break;
   }
   case 'map':{
    at(pair,m.sideHold?-12:0,-4+screen*4);ctx.rotate(.07*wave);
    p([[-42,-22],[-13,-15],[13,-24],[42,-17],[42,24],[13,17],[-13,26],[-42,19]],'#f7ecce');
    p([[-13,-15],[13,-24],[13,17],[-13,26]],'#d5dac1',null);
    p([[16,-15],[29,-13],[32,-7],[23,5],[14,3]],'#98cf9b',null);
    p([[-38,-12],[-18,-6],[-17,4],[-33,6]],'#81dddc',null);
    const route=[[-31,11],[-20,14],[-3,3],[9,6],[23,-4]];
    l(route,'#775792',3.2);e(-31,11,4,4,PURPLE,INK,1.4);
    p([[23,-3],[15,-15],[16,-22],[23,-26],[30,-22],[31,-15]],LIME,INK,1.5);
    e(23,-18,3.2,3.2,NAVY);spark(33,-27,5,white);break;
   }
   case 'folder':{
    at(hand,5,-3);ctx.rotate((m.id==='22'?-.3*(1-ease(m.u)):-.08)+.07*wave);
    p([[-20,-18],[-5,-18],[0,-13],[18,-13],[18,17],[-20,17]],'#a179dc');
    p([[-14,-25],[9,-25],[15,-19],[15,11],[-14,11]],white,INK,1.7);
    p([[8,-25],[8,-18],[15,-18]],'#c2afe3',INK,1.3);
    l([[-9,-18],[3,-18]],'#875bd5',2.9);
    l([[-9,-12],[10,-12]],'#958ba9',1.8);
    p([[-20,-6],[22,-6],[18,18],[-20,18]],PURPLE);
    p([[-18,0],[19,0],[17,7],[-18,7]],'#8e5cce',null);
    r(2,1,13,4,LIME);r(-24,-3,10,11,LIME,INK,1.9);break;
   }
   case 'seed':{
    const drop=ease((m.u-.28)/.34),seed=lerp(hand,[foot[0]+scale*80,foot[1]-scale*6,0],drop);
    at(seed,0,-9*Math.sin(drop*PI));
    glow(0,0,17,LIME);glow(0,0,11,LIME);
    p([[0,-13],[8,-4],[8,3],[0,9],[-7,4],[-8,-3]],LIME,white,1.4);
    p([[0,-9],[1,6],[6,2],[6,-2]],'#6ee69c',null);
    if(drop>.9)for(let k of [-1,1])ray(k*10,-1,k<0?-2.5:-.6,7+wave*3,cyan);
    break;
   }
   case 'water':{
    at(hand,8,4);const pour=ease((m.u-.13)/.23)*ease((.89-m.u)/.19);
    ctx.save();ctx.rotate(.48*pour);
    e(-12,0,13,11,NAVY,cyan,4);p([[8,2],[32,-14],[37,-9],[9,12]],'#a18af0');
    p([[27,-18],[35,-20],[43,-9],[38,-5]],'#73e8fc');
    p([[-10,-9],[12,-9],[15,14],[-13,14]],'#6975c4');r(-6,-7,9,17,'#93a1f5');
    l([[-10,-8],[12,-8]],cyan,3);ctx.restore();
    ctx.globalAlpha*=pour;
    const dist=clamp((foot[1]-hand[1])/scale-17,30,175);
    for(let j=0;j<8;j++){
     const q=(m.u*3.25+j/8)%1;
     const x=39+q*21+3*Math.sin(j*1.8),y=9+q*q*dist;
     l([[x-1,y-3],[x,y+1]],j%2?white:cyan,2.9)
    }
    break;
   }
   case 'visor':
    at(hand);l([[-8,-4],[2,-8],[9,-7]],cyan,3);
    spark(7,-11,10,white);spark(16,-18,5,cyan);break;
   case 'binoculars':{
    at(pair,m.sideHold?12:0,-15);
    for(const k of [-1,1]){
     p([[k*3,-11],[k*20,-16],[k*31,3],[k*6,8]],'#78679a');
     e(k*15,0,14,14,'#38304f',INK,3);
     e(k*15,0,10,10,'#357491',LIME,2);
     l([[k*15-5,0],[k*15-2,-5],[k*15+2,-5]],'#baffff',2.8)
    }
    r(-5,-6,10,7,'#8b7bab',INK,1.5);break;
   }
   case 'pet':{
    at(hand,26,-16+wave*5);
    p([[0,7],[-10,-1],[-10,-7],[-4,-10],[0,-6],[4,-10],[10,-7],[10,-1]],rose,white,1.7);
    spark(11,-15,4,white);break;
   }
  }
  ctx.restore()
 }
}
J.Cast=Cast;
})(window.JT);
