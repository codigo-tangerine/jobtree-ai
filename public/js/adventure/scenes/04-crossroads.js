/* JobTree Express · 04. The projections and tiny destinations are schematic.
   Professional labels and all actions belong to the HTML overlay. */
(function (J) {
  'use strict';
  const PI = Math.PI, TAU = 2 * PI;
  const ink = '#0b1021', lime = '#c9fa43', ice = '#70eaff', orchid = '#b597ff';
  const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));
  const ease = n => { n = clamp(n); return n * n * (3 - 2 * n); };
  const mix = (a, b, u) => a + (b - a) * u;
  const fract = n => n - Math.floor(n);
  const rand = i => fract(Math.sin(i * 93.761 + 18.7) * 43587.61);
  const alpha = (s, a) => s + Math.round(clamp(a) * 255).toString(16).padStart(2, '0');
  const colors = [lime, '#65e7ff', '#b498ff', '#ffaf64', '#f68bd0', '#66efd0'];
  const shapes = ['circle', 'diamond', 'hexagon', 'square', 'triangle', 'octagon'];
  function path(c, ps, fill, edge, w = 1.5, close = true) {
    c.beginPath(); c.moveTo(ps[0][0], ps[0][1]);
    for (let i = 1; i < ps.length; i++) c.lineTo(ps[i][0], ps[i][1]);
    if (close) c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (edge) { c.strokeStyle = edge; c.lineWidth = w; c.stroke(); }
  }
  function line(c, ps, color, w = 1.5) { path(c, ps, null, color, w, false); }
  function rect(c, x, y, w, h, color) { c.fillStyle = color; c.fillRect(x, y, w, h); }
  function oval(c, x, y, rx, ry, fill, edge, w = 1.5, rot = 0) {
    c.beginPath(); c.ellipse(x, y, Math.max(.04, rx), Math.max(.04, ry), rot, 0, TAU);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (edge) { c.strokeStyle = edge; c.lineWidth = w; c.stroke(); }
  }
  function dot(c, x, y, r, color) { oval(c, x, y, r, r, color); }
  function gradient(c, x, y, xx, yy, stops) {
    const g = c.createLinearGradient(x, y, xx, yy);
    stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); return g;
  }
  function glow(c, x, y, radius, col, strength = .4, squash = 1) {
    if (strength <= 0 || radius <= .1) return;
    c.save(); c.translate(x, y); c.scale(1, Math.max(.01, squash));
    const g = c.createRadialGradient(0, 0, 0, 0, 0, radius);
    g.addColorStop(0, alpha(col, strength)); g.addColorStop(.38, alpha(col, strength * .48)); g.addColorStop(1, alpha(col, 0));
    rect(c, -radius, -radius, radius * 2, radius * 2, g); c.restore();
  }
  function poly(c, x, y, r, ry, sides, fill, stroke, w = 1.5, rotation = -PI / 2) {
    const ps = []; for (let i = 0; i < sides; i++) {
      let a = rotation + TAU * i / sides; ps.push([x + r * Math.cos(a), y + ry * Math.sin(a)]);
    }
    path(c, ps, fill, stroke, w);
  }
  function shard(c, x, y, r, color) {
    path(c, [[x, y-r],[x+r*.2,y-r*.18],[x+r*.77,y],[x+r*.2,y+r*.18],[x,y+r],[x-r*.2,y+r*.18],[x-r*.77,y],[x-r*.2,y-r*.18]], color);
  }
  function band(c, x, y, w, h, bevel, fill, border, lw) {
    const k = Math.min(w / 2, h / 2, bevel);
    path(c, [[x+k,y],[x+w-k,y],[x+w,y+k],[x+w,y+h-k],[x+w-k,y+h],[x+k,y+h],[x,y+h-k],[x,y+k]], fill, border, lw);
  }
  function drawCached(c,v,key,paint){
    // Cache static, detailed layers. Avoid global canvases shared by instances.
    const mem=v.memory;
    if (!mem || typeof document === 'undefined' || !document.createElement) { paint(c); return; }
    // Match the live backing store. At native resolution the browser can
    // composite a static layer without resampling it on every frame.
    let entry=mem['art_'+key];
    const width=clamp(Math.round((c.canvas&&c.canvas.width||1000)/10)*10,400,1600);
    if (!entry||entry.width!==width) {
      try {
        const a=document.createElement('canvas');a.width=width;a.height=Math.round(width*.7);
        const p=a.getContext('2d');p.scale(width/1000,width/1000); p.lineJoin='round';p.lineCap='round';paint(p);
        entry=mem['art_'+key]=a;
      } catch (err) {paint(c);return;}
    }
    c.drawImage(entry,0,0,1000,700);
  }
  function sky(c, horizon, mode) {
    const h = horizon;
    rect(c, 0, 0, 1000, 700, gradient(c,0,0,0,h+20,['#101129','#201745','#473077','#a178ab']));
    glow(c,480,h-18,458,'#836bfd',.4,.44);
    for (let j = 0; j < 76; j++) {
      const x = rand(122+j*7)*1000, y = rand(991+j*7)*h*.87;
      if (j % 14 === 0) shard(c,x,y,2.4+rand(j)*2,'#c3b7f9');
      else dot(c,x,y,.5+rand(4+j)*.8,alpha('#dfd8ff',.22+rand(241+j)*.66));
    }
    if (mode !== 'indoor') {
      let x = mode==='roads'?907:160, y = mode==='roads'?66:84;
      const rr = mode==='roads'?36:57;
      glow(c,x,y,rr*2.25,'#be97ff',.29);
      oval(c,x,y,rr,rr,gradient(c,x,y-rr,x-6,y+rr,['#eadfff','#b494e7','#7259a7']),'#b2a2dc',1.4);
      c.save(); c.beginPath(); c.arc(x,y,rr,0,TAU); c.clip();
      for (let i=0;i<5;i++) {
        let k=y-rr*.45+i*rr*.33;
        path(c,[[x-rr-2,k],[x-rr*.2,k+4],[x+rr*.4,k],[x+rr+2,k-4],[x+rr+2,k+3],[x-rr*.2,k+8],[x-rr-2,k+5]],'#8070c04d');
      }
      c.restore();
      oval(c,x,y+4,rr*1.7,rr*.21,null,'#c6c1ff80',1.3,-.32);
      glow(c,x+rr*.92,y-rr*.32,11,'#fff4ff',.76);
      shard(c,x+rr*.92,y-rr*.32,6,'#f2e8ff');
    }
    // Two distant layers of polygonal ridges.
    for (let k = 0; k < 2; k++) {
      const ps=[[-15,h+25]];
      for (let i=0; i<22;i++) {
        let x=i*55-20, y=h-32+k*22-(27+Math.abs(500-x)*.14)*rand(i+121*k);
        ps.push([x,y]);
      }
      ps.push([1010,h+26]); path(c,ps,k?'#292647':'#413669');
      for (let i=2;i<ps.length-2;i++) {
        const a=ps[i],b=ps[i+1];
        if (b[1]>a[1]+14) path(c,[a,b,[a[0]+16,a[1]+4]],k?'#473b72':'#67569a');
      }
    }
  }
  function skyline(c,horizon,offset=0,bright=1) {
    c.save(); c.globalAlpha *= bright;
    for (let i=-1;i<=41;i++){
      let x=i*26+offset, w=17+rand(i+33)*24, h=16+rand(i+421)*62, y=horizon-h;
      const m=i%2===0?'#262443':'#211f39';
      rect(c,x,y,w,h+6,m);rect(c,x+1,y+1,w-2,1.6,'#53446e');
      if (i%4===0) {rect(c,x+4,y-6,w*.56,6,m);rect(c,x+9,y-19,1.6,19,'#514866');dot(c,x+10,y-19,1.6,'#ff96b7');}
      for(let k=0;k<3;k++)if(rand(11*i+k)>.22)rect(c,x+4,y+6+k*6,w*(.23+rand(i*81+2*k)*.48),2,rand(i*k+32)>.49?'#6f6698':'#8777a4');
    }
    c.restore();
  }
  // Platform with inset ribs and a levitating halo.
  function platform(c,x,y,rx,ry,col,depth=15) {
    const form = dy => [[x-rx*.66,y-ry+dy],[x+rx*.66,y-ry+dy],[x+rx,y-ry*.24+dy],[x+rx,y+ry*.24+dy],[x+rx*.66,y+ry+dy],[x-rx*.66,y+ry+dy],[x-rx,y+ry*.24+dy],[x-rx,y-ry*.24+dy]];
    path(c,form(depth),'#17172d',ink,2);
    path(c,[[x-rx,y],[x+rx,y],[x+rx,y+ry*.24+depth],[x+rx*.66,y+ry+depth],[x-rx*.66,y+ry+depth],[x-rx,y+ry*.24+depth]],'#302b4a', ink,1.5);
    path(c,[[x-rx*.66,y+ry],[x+rx*.66,y+ry],[x+rx*.66,y+ry+depth],[x-rx*.66,y+ry+depth]],'#23233f',ink,1.4);
    path(c,form(0),'#3a3658',ink,2);
    oval(c,x,y,rx*.8,ry*.79,'#26233f',col,1.5);
    rect(c,x-rx*.42,y+ry+depth*.32,rx*.84,Math.max(1.5,depth*.2),col);
    for (let k of [-1,1]) line(c,[[x+k*rx*.73,y+ry*.88+depth*.35],[x+k*rx*.92,y+ry*.44+depth*.35]],alpha(col,.7),2);
  }
  function sprout(c,x,y,f,col,t) {
    c.save(); c.translate(x,y);c.scale(f,f);
    const q=Math.sin(t*2);
    glow(c,0,-6,55,col,.44);
    oval(c,0,12,27,7,null,alpha(col,.52),1.5);oval(c,0,14,19,4,null,col,1);
    path(c,[[0,8],[-10,2],[-12,-9],[0,-23],[12,-9],[10,2]],'#20382f','#162036',2.2);
    path(c,[[0,6],[-8,1],[-10,-8],[0,-20],[4,-6]],col);
    path(c,[[0,6],[4,-6],[0,-20],[9,-9],[8,0]],'#8aaf38');
    line(c,[[0,-9],[0,-24],[8,-30+q]],'#e8ffb8',2);
    path(c,[[0,-22],[-12,-22+q],[-17,-29+q],[-6,-29+q]],col,'#41582b',1.2);
    path(c,[[3,-25],[6,-34+q],[18,-36+q],[14,-28+q]],'#bafb60','#41582b',1.2);
    c.restore();
  }
  // Cartographic landmarks are intentionally generic, with no company attribution.
  function building(c,x,y,w,h,col,k=0,variant=0) {
    const z=w*.25, dy=Math.min(z*.5,12), top=y-h;
    path(c,[[x,top],[x+w,top],[x+w,y],[x,y]],variant%2?'#2e3156':'#343255',ink,1.75);
    path(c,[[x+w,top],[x+w+z,top-dy],[x+w+z,y-dy],[x+w,y]],'#21233e',ink,1.6);
    path(c,[[x,top],[x+z,top-dy],[x+w+z,top-dy],[x+w,top]],'#605989',ink,1.3);
    rect(c,x+1,top+1,w-2,Math.min(3,h*.1),col);
    const rows=Math.min(8,Math.floor((h-9)/8)),cols=w>37?3:2;
    for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
      const dx=(w-6)/cols, yy=top+7+i*7.8;
      rect(c,x+4+j*dx,yy,Math.max(1,dx-3),3.3,rand(k*13+9*i+j)>.47?alpha(col,.77):'#62618c');
    }
    line(c,[[x+w+z*.65,top+2-dy*.7],[x+w+z*.65,y-dy*.9-5]],alpha(col,.31),1.6);
  }
  function landmark(c,x,y,scale,id,col) {
    c.save();c.translate(x,y);c.scale(scale,scale);
    glow(c,0,-15,62,col,.18);
    switch(id%6) {
      case 0:
        building(c,-35,0,20,27,col,3);building(c,9,0,21,41,col,1,1);building(c,-16,4,23,54,col,2);
        line(c,[[-4,-53],[-4,-66]],'#c6c3e4',2);dot(c,-4,-66,2.8,col);break;
      case 1:
        for(let i=0;i<2;i++){let xx=-31+31*i;
          path(c,[[xx,0],[xx+26,0],[xx+26,-26-i*12],[xx+13,-36-i*12],[xx,-26-i*12]],'#383a60',ink,1.7);
          line(c,[[xx-3,-24-i*12],[xx+13,-36-i*12],[xx+29,-24-i*12]],col,3);
          rect(c,xx+7,-17,12,17,'#151d37');for(let j=0;j<3;j++)rect(c,xx+9,-15+j*4,8,1.8,'#716b93');
        }break;
      case 2:
        building(c,-31,3,48,26,col,1);
        path(c,[[-28,-25],[-25,-39],[-13,-52],[3,-52],[17,-42],[20,-25]],'#5d6085',ink,2);
        line(c,[[-26,-28],[-23,-39],[-13,-49],[3,-49],[14,-40],[18,-28]],col,2);
        line(c,[[-8,-51],[-6,-26]],ink,5);line(c,[[-4,-35],[15,-58]],'#aeb4e1',5);dot(c,15,-58,4,col);break;
      case 3:
        building(c,-31,2,44,27,col,4);building(c,8,5,17,44,col,1,1);
        line(c,[[-29,-26],[-32,-48],[-17,-43],[-1,-53],[9,-44]],'#e0b58d',3);
        path(c,[[-18,-9],[-18,-22],[-3,-15]],col);break;
      case 4:
        building(c,-35,1,58,29,col,5,1);building(c,-17,3,23,54,col,1);
        rect(c,-16,-45,22,17,'#382d50');line(c,[[-10,-36],[-1,-36]],'#e4faff',3.5);line(c,[[-5.5,-41],[-5.5,-31]],'#e4faff',3.5);break;
      default:
        building(c,-32,2,55,16,col,5);
        for(let i=0;i<4;i++){rect(c,-28+i*13,-36,6,22,'#9898bc');rect(c,-29+i*13,-36,8,3,col);}
        path(c,[[-37,-36],[26,-36],[-6,-54]],'#615984',ink,2);line(c,[[-37,-36],[-6,-54],[26,-36]],col,2.5);
    }
    c.restore();
  }

  const coords = [[],[[500,118]],[[268,152],[732,152]],[[156,201],[500,86],[844,201]],
    [[108,249],[355,103],[645,103],[892,249]],
    [[94,269],[274,146],[500,83],[726,146],[906,269]],
    [[87,270],[233,145],[410,76],[590,76],[767,145],[913,270]]];
  function anchors(n) {
    return (coords[clamp(n|0,0,6)] || []).map((p,i) => ({x:p[0],y:p[1],color:colors[i],shape:shapes[i]}));
  }
  function background(c) {
    sky(c,309,'roads'); skyline(c,331,0,.86);
    rect(c,0,331,1000,370,gradient(c,0,331,0,700,['#242447','#161a34','#0c1020']));
    // Low contrast cartographic grid, with the vanishing point above the junction.
    for(let i=0;i<17;i++){const x=i*116-440;line(c,[[500+(x-500)*.16,332],[x,700]],'#59568447',1);}
    for(let j=0;j<10;j++){let y=331+370*Math.pow(j/10,1.78);line(c,[[0,y],[1000,y]],'#5249734f',1);}
    for(let s of [-1,1])for(let k=0;k<8;k++){
      const x=500+s*(262+rand(k+127)*284),y=414+rand(k*61)*246;
      line(c,[[x,y],[x+s*25,y],[x+s*49,y+20],[x+s*76,y+20]],'#504672',1.5);dot(c,x,y,2.8,'#8176ac');
    }
    path(c,[[430,404],[570,404],[858,700],[142,700]],'#101427',ink,4);
    path(c,[[437,412],[563,412],[823,700],[177,700]],gradient(c,0,404,0,700,['#41395f','#282a4a','#1a1f3c']),'#9783e0',3);
    for(let s of [-1,1]) {
      const a=500+s*55,b=500+s*300;
      line(c,[[a,414],[b,700]],'#b3a2cf',1.5);
      for(let i=0;i<7;i++){
        let q=(i+.2)/7,p=q+.073;
        line(c,[[mix(a,b,q),mix(414,700,q)],[mix(a,b,p),mix(414,700,p)]],i%2?ice:orchid,2+q*3);
      }
      for(let j=0;j<4;j++){
        let q=(j+.25)/4,p=q+.09,xx=mix(a,b,q)-s*(24+64*q),yy=mix(425,700,q);
        line(c,[[xx,yy],[mix(a,b,p)-s*(24+64*p),mix(425,700,p)]],'#8a84a950',3+q*5);
      }
    }
    // Adjacent platforms, a visual echo of the laboratory exit.
    for(let s of [-1,1]){
      c.save(); c.translate(s<0?0:1000,0);c.scale(-s,1);
      path(c,[[0,490],[42,490],[193,700],[0,700]],'#282842',ink,3);
      line(c,[[6,507],[37,507],[155,675]],'#736393',3);
      for(let j=0;j<4;j++)line(c,[[11,530+j*38],[40+25*j,530+j*38]],'#504b71',5);
      line(c,[[7,492],[43,492],[193,700]],'#9981e1',2.5);
      c.restore();
    }
  }
  function road(c,a,i,n,active,dim,progress){
    let sx=500+(i-(n-1)/2)*23, sy=412+Math.abs(i-(n-1)/2)*5, ex=a.x,ey=a.y+104;
    const dx=ex-sx,dy=ey-sy,dist=Math.hypot(dx,dy)||1,nx=-dy/dist,ny=dx/dist;
    const point=(u,k=0)=>[sx+dx*u+nx*k,sy+dy*u+ny*k];
    const hw0=39, hw1=17;
    const shape=(inset=0)=>[point(0,-hw0+inset),point(1,-hw1+inset),point(1,hw1-inset),point(0,hw0-inset)];
    c.save();if(dim)c.globalAlpha*=.61;
    path(c,shape().map(p=>[p[0],p[1]+13]),'#101223',ink,2);
    path(c,shape(),gradient(c,sx,sy,ex,ey,['#272744','#544f7b']),ink,3.5);
    path(c,shape(4),gradient(c,sx,sy,ex,ey,['#292742',alpha(a.color,active?.74:.27)]));
    for(let s of [-1,1]){
      line(c,[point(0,(hw0-2)*s),point(1,(hw1-2)*s)],alpha(a.color,active?1:.74),active?4.8:2.5);
      line(c,[point(0,(hw0-7)*s),point(1,(hw1-7)*s)],'#222541',2);
      if (active) line(c,[point(0,(hw0-3)*s),point(1,(hw1-3)*s)],alpha(a.color,.24),12);
    }
    for(let j=0;j<7;j++) {
      let q=(j+.22)/7;
      if(q<=progress)line(c,[point(q),point(q+.066)],alpha(a.color,active?.88:.56),4-q*1.3);
    }
    if(progress<1) {
      const p=point(progress);line(c,[point(Math.max(0,progress-.22)),p],a.color,3.4);glow(c,p[0],p[1],25,a.color,.84);dot(c,p[0],p[1],3.6,'#ffffff');
    }
    c.restore();
  }
  function sign(c,a,i,active,dim){
    c.save();if(dim)c.globalAlpha*=.73;
    const x=a.x,y=a.y,col=a.color;
    const k=active?1.095:1;
    glow(c,x,y+70,85,col,active?.42:.15);
    path(c,[[x-26,y+29],[x+26,y+29],[x+11,y+99],[x-11,y+99]],gradient(c,0,y+23,0,y+100,[alpha(col,.21),alpha(col,0)]));
    platform(c,x,y+106,58,15,col,10);
    landmark(c,x,y+102,.90,i,col);
    glow(c,x,y,74,col,active?.78:.34);
    c.translate(x,y); c.scale(k,k);
    if(i===0){
      oval(c,0,0,35,35,'#161932',col,2.4);
    }else if(i===3){
      band(c,-33,-33,66,66,5,'#161932',col,2.3);
    }else{
      const sides=[0,4,6,4,3,8][i];
      const r=i===4?48:i===1?43:37;
      poly(c,0,i===4?5:0,r,r,sides,'#15172d',col,2.5,i===5?PI/8:-PI/2);
    }
    c.restore();
  }
  function signal(c,a,i,n,t){
    const sx=500+(i-(n-1)/2)*23,sy=412+Math.abs(i-(n-1)/2)*5;
    const point=u=>[mix(sx,a.x,u),mix(sy,a.y+104,u)];
    const u=fract(t*.70),p=point(.22+.66*u);
    c.save();c.globalAlpha*=ease(u/.15)*(1-ease((u-.81)/.19));
    line(c,[point(.22+.66*Math.max(0,u-.25)),p],a.color,3.4);
    glow(c,p[0],p[1],25,a.color,.84);dot(c,p[0],p[1],3.6,'#ffffff');c.restore();
    // Numbers are drawn by the accessible, clickable HTML overlay.
    for(let j=0;j<4;j++){
      const q=j*PI/2+t*.65;dot(c,a.x+Math.cos(q)*49,a.y+Math.sin(q)*49,3.2,a.color);
    }
  }
  function draw(c,v) {
    c.save();c.lineCap='round';c.lineJoin='round';
    const routeList=(v.routes||[]).slice(0,6),n=routeList.length, port=anchors(n);
    const t=v.still?0:v.t, age=v.still?40:v.age, mem=v.memory||{};
    const focus=routeList.findIndex(item=>String(item.id)===String(v.focus));
    const target=focus<0?0:(port[focus].x-500)/415;
    if(!Number.isFinite(mem.turn)||v.still||mem.time>t)mem.turn=target;
    const dt=clamp(t-(mem.time||0),0,.12);mem.turn=mix(mem.turn,target,1-Math.exp(-dt*12));mem.time=t;
    const build=ease((age-.03)/.84);
    const col=focus>=0?port[focus].color:lime;
    function station(g) {
      for(let i=0;i<n;i++)road(g,port[i],i,n,focus===i,focus>=0&&i!==focus,build);
      for(let i=0;i<n;i++)sign(g,port[i],i,focus===i,focus>=0&&i!==focus);
      platform(g,500,413,108,37,col,15);
    }
    if(build<1){
      drawCached(c,v,'crossroads',background);
      station(c);
    }else{
      const layout=n*10+focus;
      if(mem.layout!==layout){delete mem.art_station;mem.layout=layout;}
      drawCached(c,v,'station',g=>{background(g);station(g);});
      if(focus>=0)signal(c,port[focus],focus,n,v.still?.72:t);
    }
    for(let j=0;j<3;j++){
      let q=fract(.4*t+j/3);oval(c,500,403,43+q*47,13+q*13,null,alpha(col,(1-q)*.47),1.5);
    }
    sprout(c,500,358+Math.sin(2.4*t)*3,1.2,col,t);
    // Pilot and dog inspect the projection. Vehicle banks toward a focused post.
    const pulse=v.pulse||{},cancel=v.issue==='cancelled'&&pulse.name==='cancelled'&&!v.still;
    const returning=cancel?1-ease((pulse.age||0)/1.15):0;
    const brake=Math.sin(PI*returning);
    const branch=v.angle>0?1:-1;
    const turn=mem.turn,enter=cancel?0:1-ease(age/.8),space=v.mask===6;
    const dx=turn*26+branch*(returning*128+brake*23), dd=enter*73-returning*65, hh=space?657:663;
    oval(c,500+dx,hh+dd-4,space?134:92,21,'#060d1e99');
    glow(c,500+dx,hh+dd-12,160,col,.22,.24);
    let scan=turn;
    if(focus<0&&!v.still)scan=Math.sin(t*1.4)*.45;
    if(brake>.12){
      for(let s of [-1,1]){
        const xx=500+dx+s*36,yy=hh+dd-5;
        line(c,[[xx,yy],[xx+branch*47*brake,yy+24*brake]],alpha('#fba359',brake*.6),3.2);
        shard(c,xx+branch*30*brake,yy+16*brake,7*brake,'#ffcf88');
      }
    }
    v.cast.draw(c,v,{x:500+dx,y:hh+dd,mode:'riding',face:'back',
      angle:turn*28-branch*(returning*34+brake*13),scale:(space?.62:.68)*(1-returning*.12),gaze:scan,
      dog:true,dogAction:returning>.25?'brace':undefined,tilt:turn*4-branch*brake*8,speed:enter*.54+returning*.81});
    // Small compass bridge. This is never a progress bar or a route choice.
    if(focus<0&&n>0&&!v.still&&fract(t/10)>.74){
      let q=(fract(t/10)-.74)/.26; c.save();c.globalAlpha*=Math.sin(q*PI);
      const x=363,y=473;
      glow(c,x,y,56,ice,.35);oval(c,x,y,31,31,'#181e38',ice,1.8);
      for(let k=0;k<8;k++){let a=k*PI/4;line(c,[[x+Math.cos(a)*22,y+Math.sin(a)*22],[x+Math.cos(a)*26,y+Math.sin(a)*26]],'#b9d6ff',1.4);}
      c.translate(x,y);c.rotate(Math.sin(q*PI*3)*.64);path(c,[[0,-21],[7,4],[0,0],[-7,4]],lime);path(c,[[0,21],[7,4],[0,0],[-7,4]],orchid);c.restore();
    }
    c.restore();
  }
  J.ExpArt = {PI,TAU,ink,lime,ice,orchid,clamp,ease,mix,fract,rand,alpha,colors,shapes,path,line,rect,oval,dot,gradient,glow,poly,shard,band,drawCached,sky,skyline,platform,sprout,building,landmark};
  J.scenes.crossroads = {draw,anchors};
})(window.JT);
