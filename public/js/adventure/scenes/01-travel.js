/* JobTree Express • the road. The UI is usable before the first frame.
   Only the host owns animation frames. Travel.tick advances this local timeline.
   Changing a selection never starts a job search. */
(function(J){
'use strict';
const $=(tag,cls,content)=>{
  const n=document.createElement(tag);
  if(cls)n.className=cls;
  if(content!==undefined)n.textContent=content;
  return n;
};
const attr=(n,map)=>{for(const k in map)n.setAttribute(k,String(map[k]));return n};
function button(cls,label,action){
  const b=$('button',cls,label);b.type='button';b.dataset.travel=action;return b;
}
const clamp=x=>Math.min(1,Math.max(0,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const mix=(a,b,u)=>a+(b-a)*u;
const modes=['onsite','hybrid','remote'];
const modesFor=mask=>modes.filter((m,i)=>mask&(1<<i));
const maskFor=arr=>modes.reduce((mask,m,i)=>mask|(arr&&arr.indexOf(m)>=0?1<<i:0),0);
const phrase={
  en:{
    how:'How do you want to work?',hint:'Choose one or more options.',
    onsite:'At your workplace',hybrid:'At home and on-site',remote:'Work online',
    where:'Where should we look?',from:'Where would you work from?',
    search:'Country or region',world:'Worldwide',regions:'Region',country:'Country or territory',
    select:'Choose a destination',none:'No destinations found. Try another spelling.',
    next:'Continue',back:'Back',cancel:'Cancel changes',selected:'Selected',
    count:n=>n===1?'1 destination':n+' destinations'
  },
  es:{
    how:'¿Cómo querés trabajar?',hint:'Elegí una o varias modalidades.',
    onsite:'En el lugar de trabajo',hybrid:'Combiná oficina y casa',remote:'Trabajá a distancia',
    where:'¿Dónde querés buscar?',from:'¿Desde dónde trabajarías?',
    search:'Buscá país o región',world:'Global',regions:'Región',country:'País o territorio',
    select:'Elegí un destino',none:'No encontramos ese destino. Probá con otro nombre.',
    next:'Continuar',back:'Volver',cancel:'Cancelar cambios',selected:'Seleccionado',
    count:n=>n===1?'1 destino':n+' destinos'
  }
};
const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’'’.-]/g,' ').replace(/\s+/g,' ').trim();
const extras={WORLD:'world international global todo el mundo todo el planeta internacional',US:'usa united states america estados unidos ee uu eeuu',GB:'uk britain united kingdom gran bretana reino unido inglaterra',AE:'uae eau',HK:'hong kong',MO:'macau macao',AU:'australia',CI:'ivory coast',KR:'korea',TR:'turkey',CZ:'czech republic republica checa',NL:'holanda holland',ES:'espana',DE:'deutschland',IN:'bharat',CD:'congo',CG:'congo',VA:'vaticano',BR:'brasil',CA:'canada'};
const byCode=new Map(J.destinations.map(d=>[d.code,d]));
const shortcut=new Map([['uk','GB'],['usa','US'],['ee uu','US'],['eeuu','US'],['uae','AE'],['eau','AE'],['global','WORLD']]);
const index=new Map(J.destinations.map(d=>[d.code,normalize([d.en,d.es,d.code,extras[d.code]||''].join(' '))]));
const sorted={};
for(const lang of ['en','es']){
  const compare=new Intl.Collator(lang,{sensitivity:'base'}).compare;
  sorted[lang]=J.destinations.filter(d=>d.type!=='country').concat(
    J.destinations.filter(d=>d.type==='country').sort((a,b)=>compare(a[lang],b[lang])));
}
function searchRows(lang,input,selection){
  const q=normalize(input);
  if(!q){
    const picked=byCode.get(selection);
    return picked?[picked].concat(sorted[lang].filter(d=>d!==picked)):sorted[lang];
  }
  const rows=sorted[lang].filter(d=>q.split(' ').every(part=>index.get(d.code).includes(part)));
  function rank(row){
    const code=normalize(row.code),name=normalize(row[lang]);
    return code===q||name===q||shortcut.get(q)===row.code?0:name.startsWith(q)?1:index.get(row.code).startsWith(q)?2:3;
  }
  return rows.sort((a,b)=>rank(a)-rank(b));
}
// These three miniatures are decorative. Keyboard and screen-reader users
// receive the same names, selected state and descriptive text from the DOM.
function modeArt(id){
  const c=attr($('canvas','jt-trip-icon'),{'aria-hidden':true});
  c.width=c.height=100;
  let g;try{g=c.getContext('2d')}catch(e){}if(!g||!g.scale)return c;
  g.scale(2,2);g.lineJoin='round';g.lineCap='round';g.lineWidth=1.65;
  function shape(points,fill,stroke='#17152a'){
    g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=fill;g.fill();
    if(stroke){g.strokeStyle=stroke;g.stroke()}
  }
  function line(x,y,xx,yy,color,width=1.45){g.lineWidth=width;g.strokeStyle=color;g.beginPath();g.moveTo(x,y);g.lineTo(xx,yy);g.stroke()}
  const ink='#151529',lime='#d0fc59',lit='#f1f8ff',lilac='#c2aaff',violet='#8061cc',shade='#493575',cyan='#62e4fb';
  shape([[3,36],[24,26],[47,36],[26,47]],'#4b3b74',null);
  if(id==='onsite'){
    shape([[9,15],[24,8],[37,15],[22,22]],lilac);shape([[9,15],[22,22],[22,42],[9,35]],shade);shape([[22,22],[37,15],[37,35],[22,42]],violet);
    shape([[16,15],[24,11],[31,15],[23,19]],ink);shape([[24,38],[24,34],[29,32],[29,38]],ink);
    for(let i=0;i<3;i++){line(12,20+i*5,18,23+i*5,lit,2);line(25,25+i*4,34,21+i*4,i===1?lime:lit,2)}
    line(24,14,24,4,lime);line(26,5,33,8,lime,3);
  }else if(id==='hybrid'){
    shape([[3,24],[19,17],[24,12],[28,12],[33,18],[47,23],[42,28],[29,25],[28,34],[35,38],[34,41],[25,39],[16,41],[15,38],[22,34],[20,25],[8,29]],lilac);
    shape([[8,23],[21,19],[21,23],[8,26]],violet,null);shape([[29,19],[43,23],[41,26],[29,23]],violet,null);
    shape([[21,15],[25,8],[28,13],[29,28],[25,35],[21,28]],lime);
    shape([[23,16],[25,13],[27,16],[27,21],[23,21]],ink);
    line(15,30,13,34,cyan,2.25);line(35,30,37,34,cyan,2.25);
  }else{
    shape([[8,11],[40,11],[40,32],[8,32]],lilac);shape([[11,14],[37,14],[37,29],[11,29]],ink,null);
    shape([[8,32],[40,32],[46,38],[43,41],[7,41],[4,38]],violet);shape([[8,33],[40,33],[44,37],[6,37]],lilac,null);
    line(21,38,29,38,ink);line(14,18,25,18,lime,2);line(14,22,32,22,cyan);line(14,26,27,26,lit);
    shape([[37,5],[39,10],[44,12],[39,14],[37,19],[35,14],[30,12],[35,10]],lime);
  }
  return c;
}
// Preserve the seven V3 vehicle geometries, including endpoints. The separate
// timeline can be skipped without sending navigation or application events.
const emptyState=country=>({
  speed:0,look:0,flight:0,remote:0,space:0,city:0,arrival:0,stand:0,walk:0,ring:0,
  cross:0,dog:0,petCab:1,dogJump:0,dogWalk:0,dress:0,dressing:false,country,
  nextCountry:country,travel:0,park:0,all:0,gaze:0
});
function route(mask){
  const door=mask===1||mask===3||mask===5,all=mask===7;
  const remote=mask===4||mask===5||mask===6,flight=mask===2||mask===3,space=mask===6;
  return {door,all,remote,flight,space,length:door?6.7:all||space?3.7:remote?3.2:2};
}
function animate(s,a,d,t){
  const p=ease((t-.4)/1.1);
  s.look=ease(t/.4)*(1-ease((t-1.25)/.65));
  s.flight=mix(a.flight,+d.flight,p);s.remote=mix(a.remote,+d.remote,p);
  s.space=mix(a.space,+d.space,ease((t-1.3)/1.7));
  const dismount=ease((t-1.17)/.47);
  s.dog=mix(a.dog,+d.remote,dismount);
  s.dogJump=mix(a.dogJump,+d.remote,ease((t-1.1)/1.2));s.petCab=mix(a.petCab,+!d.remote,dismount);
  s.city=mix(a.city,+d.door,ease((t-.65)/1.3));s.arrival=mix(a.arrival,+d.door,ease((t-1.3)/2));
  s.all=+d.all;
  s.speed=mix(a.speed,1,ease(t/.35))*(d.door?1-ease((t-1.2)/2.05):d.all?1-ease((t-.5)/1.35):1-.18*Math.sin(Math.PI*clamp(t/1.85)));
  s.park=d.door?ease((t-2.45)/.95):d.all?ease((t-1.1)/1):0;
  s.stand=d.door?ease((t-3.10)/.85):d.all?ease((t-1.75)/.90):0;
  s.walk=d.door?ease((t-3.80)/1.6):0;
  s.dogWalk=d.door&&d.remote?ease((t-3.85)/1.55):0;
  s.ring=d.door?ease((t-5.35)/.45)*(1-ease((t-6.05)/.55)):0;
  s.cross=d.all?ease((t-2.6)/.65):0;
}
let sequence=0;
// Coordinates on the ground plane, relative to the office threshold.
function walkStreet(p,axis,forward,action,dt){
  const f=p.street??={x:214,z:1,angle:60,stride:0};
  if(action&&p.mode===1)f.returning=true;
  if(axis||forward)f.returning=false;
  if(f.returning){
    axis=(214-f.x)/240;
    forward=(f.z-1)/.52;
    if(Math.hypot(axis,forward)<.026){
      f.returning=false;f.bell=.85;axis=forward=0;
    }
  }
  const length=Math.hypot(axis,forward)||1;
  const z=Math.min(1.30,Math.max(.085,f.z-forward/length*dt*.52));
  const x=Math.max(-303,Math.min(303,f.x+axis/length*dt*240));
  const dx=x-f.x,dz=(f.z-z)*460;
  const distance=Math.hypot(dx,dz);
  const target=distance?Math.atan2(dx,dz)*180/Math.PI:f.bell?60:f.angle;
  const turn=(target-f.angle+540)%360-180;
  f.angle=(f.angle+Math.max(-720*dt,Math.min(720*dt,turn))+360)%360;
  f.moving=distance>0&&Math.abs(turn)<=720*dt+.001;
  if(f.moving){
    f.x=x;f.z=z;f.stride+=distance*Math.PI/89;
  }
  f.bell=Math.max(0,(f.bell||0)-dt);
}

// All positions use the travel canvas' 1000 x 700 design coordinates.
function startWave(g){
  const n=++g.wave;
  g.age=0;g.volley=0;g.cool=0;g.nextShot=1.65;g.nextBeam=2;
  const boss=n%3===0;
  if(boss){
    const [w,h,hp]=n===3?[210,90,24]:n===6?[280,135,44]:[984,180,96];
    g.ships.push({boss,w,h,hp,max:hp,row:0,col:3});
  }else{
    for(let row=0;row<3;row++)for(let col=0;col<7;col++){
      const elite=row===0&&n>=2&&(col===3||(n>=5&&(col===1||col===5)));
      const hp=elite?4:n>=7&&row===1?2:1;
      g.ships.push({row,col,hp,max:hp,w:elite?140:70,h:elite?90:45});
    }
  }
}
function burst(g,x,y){
  for(let i=0;i<14;i++)g.sparks.push({x,y,vx:Math.cos(i*2.4)*(90+i*9),vy:Math.sin(i*2.4)*(90+i*9),life:.38});
}
function damage(g){
  if(g.shield>0||g.end)return;
  burst(g,g.x,493);g.shield=1.85;
  if(--g.lives===0)g.end='lost';
}
function enemyFire(g,dt){
  const n=g.wave,final=n===9,boss=n%3===0;
  if(g.age>=g.nextShot){
    g.nextShot=g.age+(final?.67:boss?1.35-n*.085:2.1-n*.15);
    const a=g.ships[(g.volley++*13+3)%g.ships.length];
    const x=final?160+(g.volley*263)%680:a.x,y=a.y+a.h*.4;
    const speed=195+n*21;
    const aim=Math.atan2(g.x-x,500-y);
    const spread=final?2:boss||n>=5?1:0;
    for(let j=-spread;j<=spread;j++){
      const angle=Math.max(-1.32,Math.min(1.32,aim+j*.29));
      g.hostile.push({x,y,vx:speed*Math.sin(angle),vy:speed*Math.cos(angle)});
    }
  }
  if(final&&g.age>=g.nextBeam){
    g.nextBeam=g.age+(g.ships[0].hp<45?1.25:1.65);
    // Fixed telegraph before ignition. Leave a dodge lane to either side.
    for(const dx of [-310,0,310]){
      const x=g.x+dx;
      if(x>40&&x<960)g.beams.push({x,t:-.68});
    }
  }
  g.beams=g.beams.filter(b=>{
    b.t+=dt;
    if(b.t>=0&&b.t<.45&&Math.abs(g.x-b.x)<68)damage(g);
    return b.t<.45;
  });
  g.hostile=g.hostile.filter(b=>{
    b.x+=dt*b.vx;b.y+=dt*b.vy;
    if(Math.hypot(b.x-g.x,b.y-500)<39){damage(g);return false}
    return b.y<710&&b.x>=0&&b.x<=1000;
  });
}
function spacePatrol(p,dt,axis,fire){
  const g=p.game??={x:500,wave:0,score:0,lives:3,shield:0,ships:[],shots:[],hostile:[],beams:[],sparks:[],delay:0};
  if(g.end)return;
  if(axis||fire)g.started=true;
  g.shield=Math.max(0,g.shield-dt);
  g.x=Math.max(140,Math.min(860,g.x+axis*dt*475));
  if(!g.ships.length&&(g.delay-=dt)<=0)startWave(g);
  g.age+=dt;
  const phase=g.age*(.86+g.wave*.12);
  for(const a of g.ships){
    a.flash=Math.max(0,(a.flash||0)-dt);
    if(a.boss){
      a.x=g.wave===9?500:500+255*Math.sin(phase*.62);
      a.y=175+Math.sin(phase)*18-320*(1-ease(g.age/.8));
      continue;
    }
    const i=a.col-3;
    a.x=500+i*100+Math.sin(phase)*92;
    a.y=108+78*a.row+Math.cos(phase*2+i*.6)*9+Math.abs(i)*5
      -350*(1-ease((g.age-.05*Math.abs(i))/.8));
    const dive=(phase-a.col*1.2-a.row*3.7)%12;
    if(dive>1&&dive<3){
      a.y+=94*Math.sin((dive-1)*Math.PI/2);
      a.x+=36*Math.sin((dive-1)*Math.PI);
    }
  }
  if(!g.started)g.nextShot=g.age+1.25;
  if(g.started&&g.ships.length)enemyFire(g,dt);
  if(g.end)return;
  g.cool-=dt;
  if(fire&&g.cool<=0&&g.ships.length){
    g.shots.push({x:g.x,y:403});g.cool=.16;
  }
  g.shots=g.shots.filter(b=>{
    const old=b.y;b.y-=dt*800;
    let hit=null;
    for(const a of g.ships){
      if(a.y>35&&Math.abs(a.x-b.x)<a.w/2&&a.y-a.h/2<=old&&a.y+a.h/2>=b.y&&(!hit||a.y>hit.y))hit=a;
    }
    if(!hit)return b.y>0;
    hit.flash=.085;
    if(--hit.hp===0){
      g.ships.splice(g.ships.indexOf(hit),1);
      g.score+=hit.boss?g.wave*100:hit.max*[30,20,10][hit.row];
      burst(g,hit.x,hit.y);
      if(!g.ships.length){
        g.delay=1.15;g.hostile=[];g.beams=[];
        if(g.wave===9)g.end='won';
      }
    }
    return false;
  });
  if(!g.ships.length)g.shots=[];
  g.sparks=g.sparks.filter(a=>{a.x+=dt*a.vx;a.y+=dt*a.vy;a.life-=dt;return a.life>0});
}
function flagship(c,a,n){
  const tint=n===9?'#ff4578':n===6?'#ffb453':'#a995ff';
  c.save();c.translate(a.x,a.y);c.scale(a.w/300,a.h/120);
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    poly(c,[0,-50,70,-35,146,-60,150,18,107,52,54,25,0,51],'#0d0b22');
    poly(c,[22,-39,68,-28,140,-50,138,8,106,40,65,15,25,24],a.flash?'#ece2ff':'#594786');
    poly(c,[48,-15,132,-39,127,-24,63,0],tint);
    for(let i=0;i<3;i++)stroke(c,72+i*17,5,79+i*17,17,tint,5);
    poly(c,[10,-39,55,-24,66,8,25,39,0,20],'#252045');
    c.restore();
  }
  poly(c,[0,-56,41,0,0,58,-41,0],tint);
  poly(c,[0,-46,30,0,0,43,-30,0],'#17132b');
  poly(c,[0,-25,18,0,0,25,-18,0],a.flash?'white':tint);
  c.restore();
}
function drawThreats(c,g,es){
  c.save();
  for(const b of g.beams){
    const live=b.t>=0;
    c.fillStyle=live?'#ff336590':'#ff477725';c.fillRect(b.x-40,176,80,524);
    c.setLineDash(live?[]:[12,10]);
    stroke(c,b.x,176,b.x,700,live?'#ff2856':'#ffb069',live?55:4);
    c.setLineDash([]);
    if(live)stroke(c,b.x,176,b.x,700,'#fff5cd',17);
    else {c.fillStyle='#ffd078';c.font='bold 38px monospace';c.fillText('!',b.x-10,360)}
  }
  for(const b of g.hostile){
    halo(c,b.x,b.y,26,'#ff2459','#ff245900');
    poly(c,[b.x,b.y-14,b.x+10,b.y,b.x,b.y+14,b.x-10,b.y],'#ff505c');
    c.fillStyle='#fff7ab';c.fillRect(b.x-4,b.y-6,8,12);
  }
  c.strokeStyle=g.shield?'#95fffe':'#b6fef988';c.lineWidth=g.shield?5:2;
  c.beginPath();c.arc(g.x,500,g.shield?65:32,0,Math.PI*2);c.stroke();
  c.fillStyle='#100d29eb';c.fillRect(850,12,135,40);
  for(let i=0;i<3;i++){
    const x=876+i*41;
    poly(c,[x,46,x-16,30,x-16,22,x-7,18,x,24,x+7,18,x+16,22,x+16,30],i<g.lives?'#ff638b':'#514766');
  }
  const boss=g.ships[0];
  if(boss?.boss){
    c.fillStyle='#100d29';c.fillRect(356,18,460,28);
    c.fillStyle='#ff4777';c.fillRect(360,22,452*boss.hp/boss.max,20);
  }
  if(g.end){
    c.fillStyle='#090922cc';c.fillRect(0,0,1000,700);
    c.textAlign='center';c.font='bold 50px system-ui';c.fillStyle='#fff';
    c.fillText(g.end==='won'?(es?'¡Sector liberado!':'Sector cleared!'):(es?'Fin de partida':'Game over'),500,248);
    c.font='bold 30px monospace';c.fillStyle='#c5ff71';
    c.fillText((es?'NIVEL ':'LEVEL ')+g.wave+' / 9   ·   '+g.score+' PTS',500,308);
  }
  c.restore();
}
function drawPatrol(c,g,es){
  c.save();
  for(const a of g.ships){
    if(a.boss){flagship(c,a,g.wave);continue}
    const {x,y,row}=a;
    const color=a.flash?'white':['#ffd26d','#ff719a','#89eeff'][row];
    c.save();c.translate(x,y);c.scale(a.w/70,a.h/45);
    const wing=12+Math.sin(g.age*5+x*.01)*6;
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      poly(c,[4,-10,35,-wing,30,9,14,17,9,4],'#171430');
      poly(c,[8,-6,30,4-wing,25,6,16,10],color);
      poly(c,[14,-2,26,4-wing,18,5],'#6a448d');
      c.restore();
    }
    poly(c,[-17,-5,0,-22,17,-5,12,11,0,23,-12,11],'#100d29');
    poly(c,[-13,-5,0,-18,13,-5,0,3],color);
    c.fillStyle='#fff';c.fillRect(-6,5,12,5);c.restore();
  }
  for(const b of g.shots){
    halo(c,b.x,b.y,22,'#beff70cc','#beff7000');
    stroke(c,b.x,b.y,b.x,b.y+26,'#c4ff68',8);
    stroke(c,b.x,b.y,b.x,b.y+19,'white',3);
  }
  for(const a of g.sparks){
    c.globalAlpha=a.life/.38;c.fillStyle=a.vx>0?'#ffcb61':'#fbffdb';c.fillRect(a.x,a.y,8,8);
  }
  c.globalAlpha=1;c.font='bold 24px monospace';
  c.fillStyle='#100d29df';c.fillRect(14,12,308,40);
  c.fillStyle='#96f7ff';c.fillText((es?'NIVEL ':'LEVEL ')+g.wave,26,40);
  c.fillStyle='#c5ff71';c.fillText(String(g.score).padStart(5,'0')+' PTS',174,40);
  if(!g.end&&!g.ships.length){c.textAlign='center';c.fillText(es?'¡OLEADA SUPERADA!':'WAVE CLEAR!',500,222)}
  drawThreats(c,g,es);
  c.restore();
}

class Ride {
  constructor(host){
    this.host=host;
    const bar=this.bar=$('div','jt-ride');
    bar.hidden=true;
    const replay=this.replay=$('button','jt-replay');
    replay.hidden=true;replay.type='button';
    host.ui.frame.append(bar,replay);
    replay.onclick=()=>{
      const p=host.travel.s.play;
      if(!p?.game?.end)return;
      this.clear();delete p.game;replay.hidden=true;
    };
    const events=this.events=new AbortController();
    const on=(node,event,fn)=>node.addEventListener(event,fn,{signal:events.signal});
    const held=this.held=new Map();
    this.codes='ADWSE';
    this.buttons=[...this.codes].map((key,i)=>{
      const b=$('button','', ['◀','▶','⚡ Turbo','▼','E'][i]);
      b.type='button';
      b.append($('kbd','',key));
      bar.append(b);
      on(b,'pointerdown',e=>{
        if(e.button!==0)return;
        e.preventDefault();
        b.setPointerCapture(e.pointerId);
        this.press(e.pointerId,key);
        if(this.mode===7&&key!=='W')this.pulse={key,until:performance.now()+110};
        if((key==='E'&&this.mode!==6)||(key==='W'&&!this.walking))this.pulse={key,until:performance.now()+170};
      });
      for(const name of ['pointerup','pointercancel','lostpointercapture'])on(b,name,e=>held.delete(e.pointerId));
      on(b,'contextmenu',e=>e.preventDefault());
      on(b,'click',e=>{if(!e.detail)this.pulse={key,until:performance.now()+400}});
      return b;
    });
    on(window,'keydown',e=>{
      if(bar.hidden||!bar.isConnected||e.defaultPrevented||e.repeat||e.ctrlKey||e.altKey||e.metaKey||
        e.target.isContentEditable||e.target.closest?.('input,textarea,select,[role=textbox],dialog')||
        document.querySelector('dialog[open],[aria-modal=true]:not([hidden])'))return;
      if(this.mode===6&&(e.code==='KeyE'||(e.code==='Space'&&!e.target.closest?.('button,a,[role=button]')))){
        e.preventDefault();this.press(e.code,'E');return;
      }
      if((this.walking?/^Key[ADWSE]$/:/^Key[ADW]$/).test(e.code))this.press(e.code,e.code.slice(-1));
    });
    on(window,'keyup',e=>held.delete(e.code));
    for(const event of ['blur','pagehide'])on(window,event,()=>this.clear());
    on(document,'visibilitychange',()=>this.clear());
    on(document,'focusin',e=>{if(!host.ui.stage.contains(e.target))this.clear()});
    this.clear();
  }
  press(id,key){
    this.held.set(id,key);
    if(this.mode===6&&key==='E')this.fireTap=true;
    if(!this.walking||key==='E')return;
    const opposite={A:'D',D:'A',S:'W',W:'S'};
    this.steps.delete(opposite[key]);
    this.steps.set(key,performance.now()+460);
  }
  clear(){this.fireTap=false;this.held.clear();this.pulse=null;this.steps=new Map()}
  stop(keepPosition=false){
    this.clear();this.bar.hidden=true;this.replay.hidden=true;
    if(keepPosition)return;
    const s=this.host.travel?.s;
    if(s){s.lane=s.tilt=s.boost=0;delete s.play}
  }
  update(s,dt){
    const h=this.host, trip=h.travel;
    const profile=h.scene==='upload',road=h.scene==='expedition';
    if(h.paused||h.still()||h.noCanvas||(profile?h.age<2.5:road?h.search.status!=='running':
       h.scene!=='travel'||trip.motion==='change'||trip.done)){
      this.stop(h.paused);return;
    }
    const mode=profile?8:road?0:trip.readyMask||0;
    if(this.mode!==mode){
      this.stop();this.mode=mode;
    }
    this.bar.hidden=false;
    if(this.label!==mode+h.lang){
      this.label=mode+h.lang;
      const es=h.lang==='es';
      const action=(es?['⚡ Turbo','Timbre','Elevar','Escanear','Señal','Saltar','Hipersalto','Transformar','Saludar']:
        ['⚡ Turbo','Doorbell','Lift','Scan','Signal','Jump','Warp','Transform','Wave'])[mode];
      this.walking=[1,3,5,8].includes(mode);
      this.bar.classList.toggle('on-foot',this.walking);
      this.buttons[2].firstChild.nodeValue=this.walking?'▲':action;
      this.bar.classList.toggle('arcade',mode===6);
      const fireLabel=es?'Disparar':'Fire';
      this.buttons[4].firstChild.nodeValue=mode===6?fireLabel:action;
      const labels=es?['Izquierda','Derecha','Avanzar','Acercarse',action]:['Left','Right','Forward','Toward camera',action];
      if(!this.walking)labels[2]=action;
      this.buttons.forEach((b,i)=>{
        b.hidden=i>2&&!this.walking&&!(mode===6&&i===4);
        if(mode===6)labels[4]=fireLabel;
        b.setAttribute('aria-label',labels[i]+' ('+this.codes[i]+')');
      });
    }
    const keys=new Set(this.held.values());
    for(const [key,end] of this.steps){
      if(end>performance.now())keys.add(key);else this.steps.delete(key);
    }
    if(this.pulse?.until>performance.now())keys.add(this.pulse.key);
    this.buttons.forEach((b,i)=>b.classList.toggle('driving',keys.has(this.codes[i])));
    const axis=Number(keys.has('D'))-Number(keys.has('A'));
    const delta=Math.min(.08,dt/h.speed);
    const smooth=(x,target,k)=>mix(x||0,target,1-Math.exp(-delta*k));
    const lane=s.lane||0, w=keys.has(this.walking?'E':'W');
    if(!mode||mode===2||mode===4||mode===6){
      s.lane=smooth(lane,axis,axis?3.7:3);
      s.tilt=smooth(s.tilt,Math.max(-1,Math.min(1,axis-lane))*(mode===4?4:11),10);
      s.boost=smooth(s.boost,+(w&&(!mode||mode===6)),7);
    }
    if(!mode)return;
    const p=s.play||(s.play={mode,x:mode===1?1:0,time:0,choice:1,energy:0,jump:0});
    p.time+=delta;
    if(mode===6){
      spacePatrol(p,delta,axis,keys.has('E')||this.fireTap);
      this.fireTap=false;
      this.replay.hidden=!p.game.end;
      if(p.game.end){
        this.bar.hidden=true;
        const label=h.lang==='es'?'↻ Volver a jugar':'↻ Play again';
        if(this.replay.textContent!==label)this.replay.textContent=label;
      }
    }
    p.energy=smooth(p.energy,+w,8);
    if(p.energy<.001)p.energy=0;
    if(profile){
      const f=p.street??={x:423,y:597,angle:146,stride:0};
      const vertical=Number(keys.has('S'))-Number(keys.has('W'));
      const step=delta*230/(Math.hypot(axis,vertical)||1);
      const dx=Math.max(95,Math.min(915,f.x+axis*step))-f.x;
      const dy=Math.max(510,Math.min(644,f.y+vertical*step*.58))-f.y;
      const target=dx||dy?Math.atan2(dx,-dy)*180/Math.PI:w?180:f.angle;
      const diff=(target-f.angle+540)%360-180;
      f.angle=(f.angle+Math.max(-720*delta,Math.min(720*delta,diff))+360)%360;
      f.moving=!!(dx||dy)&&Math.abs(diff)<=720*delta+.001;
      if(f.moving){
        f.x+=dx;f.y+=dy;f.stride+=Math.hypot(dx,dy/.58)/150;
        for(const [key,end] of this.steps)this.steps.set(key,Math.min(end,performance.now()+85));
      }
      if(w)f.wave=1;
      f.wave=Math.max(0,(f.wave||0)-delta);
      return;
    }
    if(this.walking){
      const special=w&&mode!==1;
      walkStreet(p,special?0:axis,Number(keys.has('W'))-Number(keys.has('S')),w,delta);
      if(special)this.steps.clear();
      else if(p.street.moving){
        for(const [key,end] of this.steps)this.steps.set(key,Math.min(end,performance.now()+85));
      }
      if(special)p.x=Math.max(-1,Math.min(1,p.x+delta*axis*1.45));
      if(mode===5){
        if(w&&!p.jump)p.jump=.001;
        if(p.jump){p.jump+=delta*1.65;if(p.jump>=1)p.jump=0}
        p.running=special&&!!axis&&Math.abs(p.x)<1;
      }
    }else if(mode===7){
      if(axis&&axis!==p.axis)p.choice=(p.choice+axis+3)%3;
      p.axis=axis;
      p.city=smooth(p.city,+(w&&p.choice===0),6);
      p.air=smooth(p.air,+(w&&p.choice===1),6);
      p.net=smooth(p.net,+(w&&p.choice===2),6);
    }
  }
  destroy(){this.events.abort();this.bar.remove();this.replay.remove()}
}
// Temporary pose overrides never change the chosen filters or the route timeline.
function playPose(s){
  const p=s.play;
  if(!p)return s;
  const e=p.energy;
  switch(p.mode){
    case 1:return {...s,ring:Math.min(1,p.street.bell*5)};
    case 2:return {...s,lift:e*115+Math.sin(p.time*3)*5};
    case 5:return {...s,petMove:p.x*145,petHop:Math.sin(p.jump*Math.PI)*105};
    case 7:return {...s,city:p.city,arrival:p.city,flight:p.air,remote:p.net,space:p.net};
    default:return s;
  }
}
let icons;
function playEffects(c,s){
  const p=s.play;
  if(!p)return;
  const {mode,time:t,energy:e}=p;
  const x=500+(s.lane>0?133:184)*(s.lane||0);
  c.save();
  function arc(x,y,r,color,start=0,end=Math.PI*2){
    c.beginPath();c.arc(x,y,r,start,end);c.strokeStyle=color;c.lineWidth=4;c.stroke();
  }
  if(mode===1&&s.ring>.1){
    c.globalAlpha=s.ring;arc(778,372,18+22*(t*2%1),'#c5ff71');
  }else if(mode===2){
    // Air currents stay outside the wings as the glider banks.
    for(let i=0;i<16;i++){
      const u=(t*1.7+i*.618)%1;
      const a=x+(i%2?1:-1)*(218+i*10);
      const y=65+u*535;
      c.globalAlpha=e*Math.sin(u*Math.PI)*.8;
      stroke(c,a,y,a,y+65*e,'#81faff',3);
    }
  }else if(mode===3){
    const a=490+p.x*355,b=122+Math.sin(t*3)*10;
    c.globalAlpha=.14+.3*e;
    poly(c,[a-10,b,a+10,b,a+105,b+95+250*e,a-105,b+95+250*e],'#74edff');
    c.globalAlpha=1;
    if(e>.1)stroke(c,a-105,b+95+250*e,a+105,b+95+250*e,'#95ffed',4);
    stroke(c,a-44,b,a+44,b,'#19152f',12);
    for(const side of [-1,1])stroke(c,a+side*42-17,b-6,a+side*42+17,b-6,'#baafff',5);
    poly(c,[a-29,b-14,a+29,b-14,a+16,b+17,a-16,b+17],'#292646');
    arc(a,b,7,'#8afffd');
  }else if(mode===4&&e){
    for(let i=0;i<4;i++){
      const u=(t*1.3+i/4)%1;
      c.globalAlpha=e*(1-u);
      for(const side of [-1,1])arc(x+side*100,241,15+130*u,'#82f5ff',-2.28,-.86);
    }
  }else if(mode===6&&e){
    for(let i=0;i<55;i++){
      const angle=i*2.4,u=(s.travel*.1+i*.37)%1;
      const dx=Math.cos(angle)*625,dy=Math.sin(angle)*510;
      c.globalAlpha=e*Math.sin(u*Math.PI);
      stroke(c,500+dx*u,235+dy*u,500+dx*(u+.28),235+dy*(u+.28),i%2?'#ad9bff':'#87fcff',3);
    }
  }else if(mode===7){
    icons??=modes.map(modeArt);
    icons.forEach((icon,i)=>{
      const a=380+i*120,b=93+(p.choice===i?Math.sin(t*4)*5:0);
      c.fillStyle='#12112bee';c.beginPath();c.arc(a,b,47,0,Math.PI*2);c.fill();
      arc(a,b,47,i===p.choice?'#c5ff71':'#716694');
      c.drawImage(icon,a-35,b-35,70,70);
    });
  }
  c.restore();
}

function turbo(c,s){
  if(s.play)return;
  const b=s.boost;
  if(!(b>.01))return;
  c.save();
  c.globalAlpha=b;
  const x=500+(s.lane>0?133:184)*s.lane;
  const glow=c.createLinearGradient(0,556,0,700);
  glow.addColorStop(0,'#bcff65');glow.addColorStop(1,'rgba(126,74,255,0)');
  for(const side of [-1,1]){
    poly(c,[x+side*13,556,x+side*24,556,x+side*46+s.lane*50,700,x+side*17+s.lane*50,700],glow);
    for(let i=0;i<13;i++){
      const u=(i*.618+s.travel*.09)%1,k=.16+u*u;
      const dx=side*(325+((i*73)%410)),dy=35+(i*109)%510;
      c.globalAlpha=b*.65*Math.sin(u*Math.PI);
      stroke(c,500+dx*k,112+dy*k,500+dx*(k+.14),112+dy*(k+.14),i%3?'#a9eeff':'#dbff92',1+u);
    }
  }
  c.restore();
}
class Travel{
  constructor({panel,emit,host}){
    if(host)this.ride=new Ride(host);
    this.panel=panel;this.emit=emit;this.id='jt-trip-'+(++sequence);
    this.s=emptyState('BASE');this.step='modes';
  }
  enter(filters={},lang='en',editing=false){
    this.lang=lang==='es'?'es':'en';this.editing=!!editing;this.done=false;this.dead=false;
    this.mask=maskFor(filters&&filters.modalities);
    const code=filters&&filters.destination&&filters.destination.code;
    this.selection=byCode.has(code)?code:null;
    this.step='modes';this.query='';this.s=emptyState(this.selection||'BASE');
    this.motion='launch';this.elapsed=0;this.rest=0;this.readyMask=0;
    if(this.mask&&this.selection){
      this.motion='rest';this.readyMask=this.mask;
      const d=route(this.mask);animate(this.s,{...this.s},d,d.length);
    }
    this.render();
    return this.s;
  }
  setLanguage(lang){
    this.lang=lang==='es'?'es':'en';
    if(this.dead||!this.node)return;
    const a=document.activeElement;
    const prev=a&&this.node.contains(a)?a.dataset.travel:null,mode=a&&a.dataset.mode;
    this.render();
    if(prev){const focus=this.node.querySelector(mode?'[data-mode="'+mode+'"]':'[data-travel="'+prev+'"]');if(focus)focus.focus()}
  }
  toggle(id){
    if(this.dead||this.done||this.step!=='modes'||modes.indexOf(id)<0)return false;
    this.mask^=1<<modes.indexOf(id);
    this.paintSelection();
    return true;
  }
  confirmModes(){
    if(this.dead||this.done||this.step!=='modes'||!this.mask)return false;
    this.ride?.stop();this.step='destination';this.query='';this.rest=0;
    if(this.readyMask!==this.mask||this.motion!=='rest'){
      this.elapsed=0;this.motion='change';this.startState={...this.s};this.next=route(this.mask);
      // If the user edited the filters at a stop, board the vehicle before the new route.
      this.prep=this.startState.stand>.02||this.startState.park>.02?1.10:0;
      this.movingStart=this.prep?{...emptyState(this.s.country),speed:1}:this.startState;
      this.readyMask=this.mask;
    }
    this.render();
    if(this.heading)this.heading.focus();
    this.emit('mode-selected',{modalities:modesFor(this.mask)});
    return true;
  }
  back(){
    if(this.dead||this.done||this.step!=='destination')return false;
    this.step='modes';this.query='';this.render();this.heading.focus();
    this.emit('back-requested',{reason:'modes'});
    return true;
  }
  cancel(){
    if(this.dead||this.done||!this.editing)return false;
    this.done=true;this.emit('back-requested',{reason:'cancel-edit'});return true;
  }
  select(code){
    if(this.dead||this.done||this.step!=='destination'||!byCode.has(code))return false;
    this.selection=code;
    if(!this.options.has(code)){this.query='';this.input.value='';this.drawOptions()}
    if(this.active&&this.active!==code&&this.options.has(this.active))this.options.get(this.active).classList.remove('is-current');
    this.activate(code,true);
    this.paintSelection();return true;
  }
  confirmDestination(){
    if(this.dead||this.done||this.step!=='destination'||!this.mask||!this.selection||!this.options.has(this.selection))return false;
    this.done=true;this.primary.disabled=true;
    const row=byCode.get(this.selection);
    this.emit('country-selected',{modalities:modesFor(this.mask),destination:{type:row.type,code:row.code}});
    return true;
  }
  skip(){
    if(this.motion==='change')animate(this.s,this.movingStart,this.next,this.next.length);
    if(this.motion==='launch')this.s.speed=1;
    this.s.look=0;this.s.gaze=0;this.s.idleId=null;this.motion='rest';this.rest=0;
    return this.s;
  }
  tick(dt=0){
    if(this.dead||!Number.isFinite(dt)||dt<=0)return this.s;
    this.elapsed+=dt;const s=this.s;s.gaze=0;s.idleId=null;
    if(this.motion==='launch'){
      s.speed=.02+.98*ease(this.elapsed/.95);
      if(this.elapsed>=.95)this.motion='rest';
    }else if(this.motion==='change'){
      const t=this.elapsed-this.prep;
      if(t<0){
        const u=ease(this.elapsed/this.prep);
        for(const k of ['flight','remote','space','city','arrival','stand','walk','ring','cross','dog','petCab','dogJump','dogWalk','park','all','look','speed'])s[k]=mix(this.startState[k],this.movingStart[k],u);
      }else{
        animate(s,this.movingStart,this.next,t);
        if(t>=this.next.length){this.motion='rest';this.rest=0}
      }
    }else{
      this.rest+=dt;
      // A nonrepeating sequence of small secondary actions, independent of decisions.
      const n=Math.floor(this.rest/4.8),u=clamp(((this.rest%4.8)-1.05)/2.8);
      const weight=ease(u/.22)*ease((1-u)/.24),phase=n%9;
      s.gaze=weight*[.8,0,-.8,.2,0,.9,0,-.5,0][phase];
      s.look=weight*(phase===4?1:0);
      s.speed=s.stand>.7?0:1-.13*weight*(phase===3||phase===6?1:0);
      s.idleId=['01','02','26','29','07','05','09','21','03'][phase];
      s.idleU=u;s.idleWeight=weight;
    }
    this.ride?.update(s,dt);
    s.travel+=dt*s.speed*5.5*(1+1.65*(s.boost||0));return s;
  }
  render(){
    if(this.dead)return;
    this.text=phrase[this.lang];const t=this.text;
    const node=$('section','jt-trip');this.node=node;
    node.dataset.step=this.step;node.lang=this.lang;
    this.heading=attr($('h2','jt-trip-title',this.step==='modes'?t.how:(this.mask&4)?t.from:t.where),{id:this.id+'-h',tabindex:'-1'});
    node.setAttribute('aria-labelledby',this.heading.id);
    node.append(this.heading);
    this.options=new Map();this.buttons=new Map();this.active=null;
    if(this.step==='modes'){
      const hint=attr($('p','jt-trip-help',t.hint),{id:this.id+'-hint'});
      const group=attr($('div','jt-trip-options'),{role:'group','aria-labelledby':this.heading.id,'aria-describedby':hint.id});
      node.append(hint,group);
      for(const m of modes){
        const b=button('jt-trip-mode','','mode');
        b.dataset.mode=m;
        const name=$('span','jt-trip-mode-title',J.modeLabel(m,this.lang));
        const label=$('span','jt-trip-copy');
        label.append(name,$('span','jt-trip-sub',t[m]));
        b.append(modeArt(m),label,attr($('span','jt-trip-tick'),{'aria-hidden':'true'}));
        b.addEventListener('click',()=>this.toggle(m));
        this.buttons.set(m,b);group.append(b);
      }
      this.primary=button('jt-primary jt-trip-submit',t.next,'continue');
      this.primary.addEventListener('click',()=>this.confirmModes());node.append(this.primary);
    }else{
      const summary=$('p','jt-trip-help',modesFor(this.mask).map(m=>J.modeLabel(m,this.lang)).join(' + '));
      const field=$('div','jt-trip-field');
      this.input=attr($('input','jt-trip-query'),{type:'search',placeholder:t.search,'aria-label':t.search,role:'combobox','aria-autocomplete':'list','aria-controls':this.id+'-list','aria-expanded':'true',autocomplete:'off',autocapitalize:'off',spellcheck:'false','data-travel':'destination'});
      this.input.value=this.query;field.append(this.input);
      this.list=attr($('div','jt-trip-list'),{role:'listbox',id:this.id+'-list','aria-label':t.select});
      this.status=attr($('div','jt-trip-status'),{role:'status','aria-live':'polite','aria-atomic':'true'});
      this.input.addEventListener('input',()=>{this.query=this.input.value;this.drawOptions();this.paintSelection()});
      this.input.addEventListener('keydown',e=>this.key(e));
      this.list.addEventListener('click',e=>{
        const hit=e.target.closest('[data-code]');
        if(hit&&this.list.contains(hit)){this.select(hit.dataset.code);this.primary.focus()}
      });
      this.list.addEventListener('keydown',e=>this.key(e));
      this.primary=button('jt-primary jt-trip-submit',t.next,'confirm');
      this.primary.addEventListener('click',()=>this.confirmDestination());
      const actions=$('div','jt-trip-actions');
      const b=button('jt-secondary jt-trip-back',t.back,'back');b.addEventListener('click',()=>this.back());
      actions.append(b,this.primary);node.append(summary,field,this.list,this.status,actions);
      this.drawOptions();
    }
    if(this.editing){
      const b=button('jt-trip-cancel',t.cancel,'cancel');b.addEventListener('click',()=>this.cancel());node.append(b);
    }
    this.paintSelection();
    this.panel.textContent='';this.panel.append(node);
  }
  paintSelection(){
    for(const [id,b] of this.buttons)b.setAttribute('aria-pressed',String(!!(this.mask&(1<<modes.indexOf(id)))));
    if(this.step==='modes'){this.primary.disabled=!this.mask;return}
    const picked=this.options.get(this.selection);
    const old=this.list.querySelector('[aria-selected="true"]');
    if(old&&old!==picked)old.setAttribute('aria-selected','false');
    if(picked)picked.setAttribute('aria-selected','true');
    this.primary.disabled=!picked;
    this.status.textContent=!this.options.size?this.text.none:picked?this.text.selected+' · '+J.destinationLabel(this.selection,this.lang):this.text.count(this.options.size);
  }
  drawOptions(){
    const matches=searchRows(this.lang,this.query,this.selection),frag=document.createDocumentFragment();
    this.options=new Map();this.active=null;
    for(const d of matches){
      const item=attr(button('jt-trip-option','','option'),{role:'option',tabindex:'-1','aria-selected':d.code===this.selection,'data-code':d.code,id:this.id+'-'+d.code});
      const code=d.type==='country'?d.code:d.type==='world'?'◎':'◇';
      const chip=attr($('span','jt-trip-code jt-trip-'+d.type,code),{'aria-hidden':'true'});
      const txt=$('span','jt-trip-name',d[this.lang]);item.append(chip,txt);
      if(d.type==='region')item.append($('span','jt-trip-region-name',this.text.regions));
      item.append(attr($('span','jt-trip-selected','✓'),{'aria-hidden':'true'}));
      this.options.set(d.code,item);frag.append(item);
    }
    this.rows=matches;this.list.textContent='';this.list.append(frag);
    this.list.scrollTop=0;
    this.input.removeAttribute('aria-activedescendant');
    if(matches.length)this.activate(matches[0].code,false);
  }
  activate(code,reveal){
    const n=this.options.get(code);if(!n)return;
    if(this.active&&this.options.has(this.active))this.options.get(this.active).classList.remove('is-current');
    this.active=code;n.classList.add('is-current');
    this.input.setAttribute('aria-activedescendant',n.id);
    if(reveal){
      const y=n.offsetTop,h=n.offsetHeight,top=this.list.scrollTop,bottom=top+this.list.clientHeight;
      if(y<top)this.list.scrollTop=y;
      if(y+h>bottom)this.list.scrollTop=y+h-this.list.clientHeight;
    }
  }
  key(e){
    if(e.altKey||e.metaKey||e.ctrlKey||e.isComposing)return;
    const rows=this.rows;
    if(e.key==='Escape'){
      if(this.input.value){this.input.value=this.query='';this.drawOptions();this.paintSelection();e.preventDefault()}
      return;
    }
    if(!rows.length)return;
    if(e.key==='Enter'||(e.key===' '&&e.target!==this.input)){
      e.preventDefault();if(!e.repeat&&this.active){this.select(this.active);this.primary.focus()}return;
    }
    const idx=rows.findIndex(d=>d.code===this.active);
    let next=idx;
    if(e.key==='ArrowDown')next=idx+1;
    else if(e.key==='ArrowUp')next=idx-1;
    else if(e.key==='PageDown')next=idx+4;
    else if(e.key==='PageUp')next=idx-4;
    else if(e.key==='Home'&&!this.input.value)next=0;
    else if(e.key==='End'&&!this.input.value)next=rows.length-1;
    else return;
    e.preventDefault();
    this.activate(rows[Math.min(rows.length-1,Math.max(0,next))].code,true);
  }
  destroy(){
    this.ride?.destroy();this.dead=true;
    if(this.node&&this.node.parentNode===this.panel)this.panel.removeChild(this.node);
    this.panel=this.heading=this.input=this.list=this.primary=this.status=this.node=null;
    this.buttons=this.options=this.rows=null;this.emit=()=>{};
  }
}
J.Travel=Travel;
// The same perspective anchor as the V3 road (0.5, 0.16). The backdrop is
// scenery, not an indication of a live company, task or search destination.
function poly(c,points,ink){
  c.beginPath();for(let i=0;i<points.length;i+=2){if(i)c.lineTo(points[i],points[i+1]);else c.moveTo(points[i],points[i+1])}
  c.closePath();c.fillStyle=ink;c.fill();
}
function stroke(c,x,y,xx,yy,ink,w){
  c.strokeStyle=ink;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.stroke();
}
function halo(c,x,y,r,a,b){
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,a);g.addColorStop(1,b);
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
}
function valley(c,s,t){
  const horizon=112;
  const sky=c.createLinearGradient(0,0,0,700);
  sky.addColorStop(0,'#161932');sky.addColorStop(.18,'#4b3971');sky.addColorStop(.4,'#251e42');sky.addColorStop(1,'#0f1023');
  c.fillStyle=sky;c.fillRect(0,0,1000,700);
  c.save();c.globalAlpha=1-(s.space||0);
  halo(c,500,132,298,'rgba(241,148,169,.6)','rgba(127,67,169,0)');
  // A striped moon behind the mountain silhouettes.
  c.save();c.beginPath();c.arc(500,125,76,0,Math.PI*2);c.clip();
  const sun=c.createLinearGradient(0,48,0,146);sun.addColorStop(0,'#ffe7bd');sun.addColorStop(.5,'#ffac99');sun.addColorStop(1,'#e674a5');
  c.fillStyle=sun;c.fillRect(420,48,160,29);
  for(let i=0;i<7;i++)c.fillRect(420,79+i*10,160,9-i*.9);
  c.restore();
  for(let i=0;i<47;i++){
    const x=(i*173+61)%999,y=(i*39+37)%107;
    if(Math.abs(x-500)<80)continue;
    const w=i%7===0?2.2:1.1;
    c.fillStyle=i%4===0?'rgba(203,250,255,.75)':'rgba(224,208,255,.58)';
    c.fillRect(x,y,w,w);
    if(i%9===0){c.fillRect(x+.5,y-2,1,6);c.fillRect(x-2,y+.5,6,1)}
  }
  // Soft horizontal cloud ribbons, intentionally shallow to retain the horizon.
  for(const a of [[32,71,126],[248,55,84],[604,76,127],[853,39,105],[285,99,74],[699,94,145]]){
    const x=a[0]+6*Math.sin(t*.12+a[1]),y=a[1],w=a[2];
    poly(c,[x,y,x+w*.37,y-4,x+w*.5,y-9,x+w*.69,y-7,x+w*.74,y-4,x+w,y-1,x+w*.88,y+1,x+w*.12,y+2],'rgba(214,169,241,.17)');
  }
  for(const side of [-1,1]){
    c.save();c.translate(500,112);c.scale(side,1);
    const offset=side===1?14:0;
    poly(c,[0,0,50,-2,86,-27+offset,110,-12,176,-50+offset,193,-35,235,-58+offset,303,-22,337,-46,370,-33,421,-68+offset,500,-38,500,145,0,145],'#594580');
    poly(c,[0,0,69,8,106,-11,147,6,199,-20,231,2,319,-26+offset,345,-15,418,-38+offset,500,-4,500,149,0,149],'#3b315e');
    poly(c,[0,0,41,18,90,17,150,31,220,25,280,44,349,-11,389,2,469,-18,500,8,500,133,0,107],'#28274c');
    poly(c,[0,0,98,58,165,61,224,87,269,61,364,33,410,41,464,26,500,19,500,600,0,600],'#191c38');
    poly(c,[8,6,137,116,243,108,317,78,411,76,500,50,500,589,446,589],'#21203d');
    // Stepped artificial terraces and distant maintenance towers.
    for(let j=0;j<5;j++){
      const x=95+j*74+(side>0?28:5),base=47+j*8,wd=12+j*4,top=base-26-(j*17%46);
      poly(c,[x,top,x+wd,top-5,x+wd,base,x,base+5],'#201f3c');
      poly(c,[x+wd,top-5,x+wd+7,top+2,x+wd+7,base+2,x+wd,base],'#353255');
      stroke(c,x+2,top+2,x+wd-1,top-2,'#846ca3',1.8);
      stroke(c,x+wd*.6,top-2,x+wd*.6,top-21,'#2a2549',2);
      c.fillStyle=j%2?'#a4f0ff':'#c7aaff';c.fillRect(x+wd*.6-1,top-21,2.3,2.4);
      for(let k=0;k<3;k++){c.fillStyle=j%2?'#514b77':'#466080';c.fillRect(x+4,top+6+k*6,wd-7,1.8)}
    }
    // Illuminated pylons move in perspective.
    for(let j=0;j<5;j++){
      const a=(j+(s.travel*.115)%1)/5,k=Math.pow(a,2);
      const x=36+555*k,y=19+k*449,h=(14+k*141)*(side===1?.94:1),w=2.2+k*15;
      poly(c,[x-w,y,x-w*.64,y-h,x+w*.55,y-h+1,x+w,y],'#0e1229');
      poly(c,[x-w*.67,y-h+1,x+w*.65,y-h,x+w*2.3,y-h*.86,x-w*.76,y-h*.86],'#413b66');
      poly(c,[x-w*.7,y-h*.97,x+w*.55,y-h*.99,x+w*1.78,y-h*.91,x-w*.7,y-h*.91],side===1?'#a6e8ff':'#ceaeff');
      stroke(c,x-w*.1,y-h*.83,x,y-h*.15,side===1?'#7064ae':'#8a6cbd',.9+k*1.4);
      if(k>.04)halo(c,x,y-h*.92,6+k*21,'rgba(155,117,244,.3)','rgba(122,70,234,0)');
    }
    // Roadside guardrail and alternating navigational signage.
    const offsetPosts=s.travel*.5;
    for(let j=0;j<16;j++){
      const signed=(j-Math.floor(offsetPosts))%3===0;
      const q=((j+offsetPosts%1)/16),d=q*q*660;
      const x=9+d*.78,y=d,w=2+d*.025,h=6+d*.068;
      poly(c,[x,y,x+2*w,y-1,x+2*w,y-h,x+w*.5,y-h-w*.28],'#36345c');
      poly(c,[x+w*.5,y-h-w*.28,x+2*w,y-h,x+2*w,y-h*.68,x+w*.5,y-h*.82],signed?'#d8fa7d':'#a99be9');
      if(signed&&d>110){
        const px=x+34+d*.12,py=y-h*1.35,sz=4+d*.065;
        poly(c,[px,py,px+sz,py-sz*.5,px+sz,py-sz*.14,px+sz*.4,py+sz*.18,px+sz,py+sz*.5,px+sz,py+sz*.86,px,py+sz*.36],'rgba(69,60,114,'+ease((d-110)/84)+')');
      }
    }
    c.restore();
  }
  halo(c,500,horizon,108,'rgba(255,202,141,.25)','rgba(255,202,141,0)');
  c.restore();
}
J.scenes.travel={
  draw(c,v){
    const s=playPose(v.travel||emptyState(v.country||'BASE'));
    const explicit=!!(v.gesture&&v.gesture.manual);
    c.save();valley(c,s,v.still?0:v.t);
    const o={mode:'travel',roadFX:turbo,tilt:s.tilt||0,travel:s,gaze:s.gaze||0};
    if(explicit&&s.idleId){o.travel={...s,look:0};o.gaze=0}
    if(!explicit){o.gesture='01';o.weight=0}
    if(!v.still&&!explicit&&s.idleId){
      o.gesture=s.idleId;o.u=s.idleU;o.weight=s.idleWeight;
      if(s.idleId==='09'){o.dogAction='paw';o.stretch=true}
      if(s.idleId==='21')o.dogAction='sniff';
    }
    if(s.play?.mode===5&&(s.play.running||s.petHop))o.dogAction=s.petHop?'jump':'run';
    if(s.play?.street?.moving){o.gaze=0;o.weight=0}
    v.cast.draw(c,v,o);
    playEffects(c,s);
    if(s.play?.game&&!v.still)drawPatrol(c,s.play.game,v.lang==='es');
    c.restore();
  }
};
})(window.JT);
