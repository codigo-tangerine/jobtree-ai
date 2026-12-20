/*
 * JobTree AI • service drones and illustration primitives.
 * All motion derives from options.t in seconds. No timers and no network assets.
 * Coordinates for robot() refer to the centre of a 100-unit figure.
 */
(function(J){
'use strict';
const TAU=Math.PI*2,INK='#121328',LIME='#c8fb4c',ICE='#6be8f8',VIOLET='#bb9aff',WARM='#ffc575',WHITE='#eff6ff';
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),mix=(a,b,u)=>a+(b-a)*u,
      ease=x=>{x=clamp(x);return x*x*(3-2*x)},segment=(t,a,b)=>ease((t-a)/(b-a)),
      gate=(u,a=.12,b=.78)=>segment(u,0,a)*(1-segment(u,b,1));
function path(c,pts,closed=true){
  if(!pts.length)return;c.beginPath();c.moveTo(pts[0][0],pts[0][1]);
  for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);if(closed)c.closePath();
}
function paint(c,fill,stroke,w){if(fill){c.fillStyle=fill;c.fill()}if(stroke&&w>0){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}}
function poly(c,p,f,s=null,w=1.5){path(c,p);paint(c,f,s,w)}
function line(c,p,s,w=1.5){path(c,p,false);paint(c,null,s,w)}
function curve(c,a,b,d,e,s,w=2){c.beginPath();c.moveTo(a[0],a[1]);c.bezierCurveTo(b[0],b[1],d[0],d[1],e[0],e[1]);paint(c,null,s,w)}
function box(c,x,y,w,h,f,s=null,lw=1.5,r=0){
  c.beginPath();
  if(r>0){r=Math.min(r,w/2,h/2);c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}else c.rect(x,y,w,h);
  paint(c,f,s,lw);
}
function oval(c,x,y,rx,ry,f,s=null,w=1.5,rot=0){c.beginPath();c.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),rot,0,TAU);paint(c,f,s,w)}
function arc(c,x,y,rx,ry,a,b,s,w=1.7,rot=0){c.beginPath();c.ellipse(x,y,rx,ry,rot,a,b);paint(c,null,s,w)}
function grad(c,x,y,x1,y1,...stops){const g=c.createLinearGradient(x,y,x1,y1);for(let i=0;i<stops.length;i++)g.addColorStop(i/(stops.length-1),stops[i]);return g}
function faded(c,a,draw){if(a<=0)return;c.save();c.globalAlpha*=clamp(a);draw();c.restore()}
function at(c,x,y,size,draw,r=0){if(size<=0)return;c.save();c.translate(x,y);if(r)c.rotate(r);if(size!==1)c.scale(size,size);draw();c.restore()}
function glow(c,x,y,w,h,col,alpha=.35){
  if(w<=0||h<=0||alpha<=0)return;
  c.save();c.translate(x,y);c.scale(w,h);c.globalAlpha*=clamp(alpha);
  let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}
function neon(c,p,col,w=2){faded(c,.1,()=>line(c,p,col,w+9));faded(c,.27,()=>line(c,p,col,w+3));line(c,p,col,w)}
function spark(c,x,y,r,k=WHITE){poly(c,[[x,y-r],[x+.24*r,y-.24*r],[x+r,y],[x+.24*r,y+.24*r],[x,y+r],[x-.24*r,y+.24*r],[x-r,y],[x-.24*r,y-.24*r]],k)}
function shadow(c,x,y,w,h){oval(c,x,y,w,h,'rgba(5,8,23,.34)');oval(c,x,y,w*.62,h*.58,'rgba(5,8,23,.31)')}
function emblem(c,x,y,h,col=LIME){
  at(c,x,y,h/60,()=>{
    line(c,[[0,28],[0,10],[-19,-4]],col,5.2);line(c,[[0,13],[19,-4]],col,5.2);line(c,[[0,8],[0,-17]],col,5.2);
    for(let q of [[-21,-8],[0,-24],[21,-8]])oval(c,q[0],q[1],6,6,'#222742',col,4.3);
  });
}
function sheet(c,x,y,size=.7,accent=VIOLET,angle=0){
  at(c,x,y,size,()=>{
    poly(c,[[-17,-23],[7,-23],[17,-13],[17,23],[-17,23]],'#e1edff',INK,2.4);
    poly(c,[[7,-23],[7,-13],[17,-13]],'#9db9e7',INK,1.3);
    box(c,-12,-17,13,5,accent);box(c,-12,-6,22,3,'#4a567d');box(c,-12,1,17,3,'#6c799b');box(c,-12,8,22,3,'#6c799b');
  },angle);
}
function bindBackdrop(c,v,key,draw){
  // Cache just the static architecture. Device resolution is capped by the
  // journey renderer. Within a scene the small moving pieces remain live.
  const memory=v.memory;
  if(!memory||typeof document==='undefined'||!document.createElement){draw(c);return}
  const dpr=clamp((c.getTransform?Math.hypot(c.getTransform().a,c.getTransform().b):1),.7,1.6);
  const scale=c.canvas&&c.canvas.width?clamp(c.canvas.width/1000,.38,1.6):Math.ceil(dpr*4)/4;
  if(!memory._wall||memory._wall.key!==key||memory._wall.scale!==scale){
    try{
      const el=document.createElement('canvas');el.width=Math.round(1000*scale);el.height=Math.round(700*scale);
      const g=el.getContext('2d');if(!g){draw(c);return}
      g.scale(scale,scale);g.lineJoin='round';g.lineCap='round';draw(g);memory._wall={el,key,scale};
    }catch(err){draw(c);return}
  }
  c.drawImage(memory._wall.el,0,0,1000,700);
}
const kitColors={explorer:LIME,researcher:VIOLET,verifier:'#65e5ba',geo:ICE,training:WARM,supervisor:LIME,assistant:ICE};
function lens(c,x,y,k,r=1){
  at(c,x,y,r,()=>{
    line(c,[[7,7],[18,19]],INK,7);line(c,[[7,7],[18,19]],k,3.2);
    oval(c,0,0,13,13,'rgba(77,157,192,.45)',INK,5);oval(c,0,0,12,12,null,k,2.5);
    arc(c,0,0,7.5,7.5,3.45,4.75,'#ecfbff',2.3);
  });
}
function spanner(c,x,y,k){
  at(c,x,y,.81,()=>{
    poly(c,[[-3,12],[-3,-7],[-10,-13],[-10,-20],[-5,-23],[-5,-14],[4,-14],[4,-23],[10,-19],[10,-12],[3,-6],[3,13]],'#c3cfef',INK,2.5);
    oval(c,0,12,5.8,6,k,INK,1.5);oval(c,0,12,2,2,INK);
  },.46)
}
function visor(c,k,pose,gaze,state,t){
  const blink=(t+1.07)%4.61<.09,closed=state==='completed'||state==='found'||pose==='wave';
  const e=state==='error'?'#ffcb80':state==='completed'?LIME:k;
  const dx=4*gaze;
  if(pose==='binoculars'){
    line(c,[[-12,-11],[12,-11]],'#838ca9',9);
    for(const v of [-1,1]){
      oval(c,13*v,-10,12,12,'#515e79',INK,2.7);
      oval(c,13*v,-9,8.8,8.8,'#1a3353',k,2.2);
      oval(c,13*v-2,-12,3.6,2.2,'#d8faff',null,0,-.53);
    }
    return;
  }
  for(const v of [-1,1]){
    const x=10.2*v+dx;
    if(closed&&!blink)arc(c,x,-8,4.5,5.8,Math.PI,TAU,e,3.5);
    else if(blink||state==='waiting')line(c,[[x-3,-10],[x+3,-11]],e,3);
    else if(state==='reviewing'||state==='retrying')line(c,[[x-v*4,-9],[x+v*3,-12]],e,3.8);
    else box(c,x-2.9,-15.5+(state==='error'&&v<0?3:0),5.8,11.6,e,null,0,2.8);
  }
  if(closed)arc(c,dx,-3,3.5,2.4,0,Math.PI,e,1.3);
}
function robot(c,o={}){
  const x=o.x||0,y=o.y||0,size=o.size===undefined?70:o.size;if(size<=0)return;
  const role=o.role||'assistant',state=o.state||'idle',k=o.color||kitColors[role]||ICE;
  const t=Number.isFinite(o.t)?o.t:0,gaze=clamp(o.gaze||0,-1,1),dir=o.direction<0?-1:1;
  const phase=t*2.55+role.length*.6,bob=o.bob===false?0:Math.sin(phase)*2.6;
  let pose=o.pose==='magnifier'?'lens':o.pose;
  if(!pose){
    if(state==='retrying')pose='wrench';
    else if(state==='found')pose='file';
    else if(state==='completed')pose='wave';
    else if(state==='working'||state==='reviewing'){
      pose=({explorer:Math.sin(phase*.54)>-.35?'binoculars':'point',researcher:state==='reviewing'?'file':'lens',verifier:'compare',geo:'map',training:'book',supervisor:state==='reviewing'?'lens':'file',assistant:'scan'})[role];
    }else pose='none';
  }
  c.save();c.translate(x,y);c.scale(size/100,size/100);c.lineCap='round';c.lineJoin='round';
  if(o.shadow!==false)shadow(c,0,51,25,4.8);
  c.translate(0,bob);c.rotate((o.rotation||0)+(state==='error'?.19:state==='starting'?.09*Math.sin(phase):0));c.scale(dir,1);
  const trim=role==='supervisor'?'#f5ffe7':'#d7def7',edge=role==='supervisor'?'#85a980':'#848db8';
  const wave=pose==='wave',point=pose==='point',bin=pose==='binoculars',both=['book','map','compare'].indexOf(pose)>=0,held=['lens','file','scan','wrench','clock'].indexOf(pose)>=0;
  const handLeft=bin?[-24,-3]:both?[-24,20]:[-30,25+Math.sin(phase)*2];
  const handRight=bin?[24,-3]:point?[49,4]:wave?[40+4*Math.sin(phase*3),-14]:held?[35,11]:both?[24,20]:[30,25+Math.cos(phase)*2];
  // Emitter fins, joints and hands float on a common chassis.
  glow(c,0,40,25,19,k,.28);
  poly(c,[[-10,31],[10,31],[5,42],[0,47+2*Math.sin(phase*3)],[-5,42]],k);
  poly(c,[[-5,31],[5,31],[0,43]],WHITE);
  for(const side of [-1,1]){
    const hand=side<0?handLeft:handRight;
    const elbow=[side*(bin?32:34),bin?13:wave&&side>0?7:19];
    line(c,[[side*15,13],elbow,hand],INK,10);line(c,[[side*15,13],elbow,hand],'#8d9cbd',5.2);
    oval(c,elbow[0],elbow[1],4.8,5,k,INK,2.2);
  }
  poly(c,[[-21,7],[19,7],[23,15],[15,33],[-12,33],[-23,20]],edge,INK,3);
  poly(c,[[-20,9],[13,9],[10,27],[-14,30],[-20,22]],trim,INK,1.4);
  line(c,[[-10,34],[10,34]],INK,6);line(c,[[-8,34],[8,34]],k,2.1);
  poly(c,[[0,12],[7,18],[0,25],[-7,18]],k,INK,1.8);
  if(role==='supervisor')emblem(c,0,18,10,'#1c493e');
  // Each silhouette has a distinct front fixture.
  const top=role==='supervisor'?-38:-33;
  if(role==='geo'){arc(c,19,-32,16,12,.2,3.1,'#dce7ff',3.2);line(c,[[19,-27],[25,-41]],INK,4);oval(c,26,-42,4,4.1,k,INK,1.8)}
  else if(role==='training'){
    poly(c,[[-27,-36],[0,-47],[28,-36],[1,-27]],k,INK,2.2);line(c,[[23,-36],[32,-31],[32,-20]],k,2.5)
  } else{
    line(c,[[1,top],[4,-43]],INK,4);line(c,[[1,top],[4,-43]],edge,1.8);
    oval(c,4,-44,4.8,4.8,k,INK,1.8);
  }
  for(const d of [-1,1]){box(c,d*32-5,-19,10,20,edge,INK,2.5,3);box(c,d*34-2,-15,4,11,k,null,0,1)}
  poly(c,[[-33,-23],[-23,top],[18,top],[31,-25],[34,-1],[22,9],[-21,9],[-32,0]],edge,INK,3.3);
  poly(c,[[-31,-22],[-22,top+1],[17,top+1],[26,-25],[27,-1],[20,5],[-22,6],[-30,0]],trim);
  poly(c,[[-28,-23],[-21,-30],[18,-30],[26,-23],[24,-21],[-23,-18]],WHITE);
  poly(c,[[-25,-20],[-20,-25],[15,-25],[24,-18],[24,-3],[16,3],[-19,2],[-25,-3]],'#131b34',INK,2.8);
  poly(c,[[-22,-19],[-17,-23],[13,-23],[20,-19],[-22,-15]],'#364665');
  if(role==='explorer')poly(c,[[-30,-25],[-22,-33],[22,-33],[36,-25],[22,-21],[-24,-22]],k,INK,2.2);
  if(role==='supervisor'){line(c,[[-21,-31],[-12,-33],[11,-33],[20,-30]],k,3.2);poly(c,[[-5,-31],[0,-36],[5,-31],[0,-26]],'#68a66c',INK,1.4)}
  if(role==='verifier')line(c,[[13,-30],[17,-27],[22,-33]],'#218469',2.4);
  visor(c,k,pose,gaze*dir,state,t);
  if(pose==='file'||pose==='scan'){
    sheet(c,39,3,.65,k,.18);if(pose==='scan')neon(c,[[26,2+7*Math.sin(phase*2)],[51,6+7*Math.sin(phase*2)]],LIME,1.25);
  }else if(pose==='lens')lens(c,24,-6,k,.92);
  else if(pose==='wrench')spanner(c,39,2,k);
  else if(pose==='clock'){
    oval(c,39,6,11,11,'#13253d',k,2.2);line(c,[[39,0],[39,6],[45,9]],WHITE,2);
  }else if(pose==='book'||pose==='map'){
    const a=pose==='book'?'#ffebb6':'#b9faff';
    poly(c,[[-22,10],[-5,12],[0,16],[7,11],[22,9],[21,30],[0,34],[-23,30]],a,INK,2.5);
    line(c,[[0,16],[0,34]],INK,1.8);
    if(pose==='map'){
      line(c,[[-17,26],[-11,19],[2,25],[10,18],[15,21]],'#286a97',2);oval(c,10,17,3.5,3.5,'#de755b',INK,1);
    }else for(let i=0;i<3;i++)for(let d of [-1,1])line(c,[[d*4,19+4*i],[d*16,17+4*i]],'#886b53',1.7);
  }else if(pose==='compare'){sheet(c,-12,20,.54,'#58ccb6',-.15);sheet(c,12,20,.54,'#dfae65',.15)}
  for(const h of [handLeft,handRight]){
    box(c,h[0]-6.4,h[1]-6.2,12.8,12.5,trim,INK,2.5,4);
    line(c,[[h[0]-3,h[1]+3],[h[0]+3,h[1]+3]],edge,1.3);
  }
  if(point)line(c,[[52,2],[59,0]],WHITE,4.1);
  if(state==='found')spark(c,48,-24,7+2*Math.sin(phase*2),LIME);
  if(state==='completed')line(c,[[29,-31],[33,-26],[43,-38]],LIME,3.5);
  if(state==='error'){line(c,[[41,-35],[41,-26]],WARM,3.5);oval(c,41,-20,2.2,2.2,WARM)}
  if(state==='starting')for(let i=0;i<3;i++)line(c,[[-22+i*22,37],[-22+i*22,44+Math.sin(phase+i)*4]],k,1.7);
  if(state==='waiting')for(let i=0;i<3;i++)oval(c,28+i*7,-33,1.5+Math.abs(Math.sin(phase+i)),1.5+Math.abs(Math.sin(phase+i)),k);
  c.restore();
}
J.robot=robot;
J.labInk={TAU,INK,LIME,ICE,VIOLET,WARM,WHITE,clamp,mix,ease,segment,gate,path,poly,line,curve,box,oval,arc,grad,faded,at,glow,neon,spark,shadow,emblem,sheet,lens,bindBackdrop};
})(window.JT);
