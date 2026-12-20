'use strict';
// Ilustraciones de portada. El lienzo se calcula una vez, sin bucle de animación.
function drawGarden(canvas, mature=false){
  if(!canvas)return;
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const W=560,H=316,scale=2;
  canvas.width=W*scale;canvas.height=H*scale;ctx.scale(scale,scale);
  let seed=mature?1831:726;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const between=(a,b)=>a+(b-a)*rnd(),bell=()=>rnd()+rnd()+rnd()-1.5;
  const tint=mature?'163,111,255':'161,255,71';
  const light=mature?'223,207,255':'222,255,166';
  const cool=mature?'95,148,255':'44,215,146';
  const tau=2*Math.PI;
  const ink=(col,amt)=>'rgba('+col+','+Math.max(0,Math.min(1,amt))+')';
  function halo(x,y,size,col,alpha,ratio=1){
    ctx.save();ctx.translate(x,y);ctx.scale(1,ratio);
    const g=ctx.createRadialGradient(0,0,0,0,0,size);
    g.addColorStop(0,ink(col,alpha));g.addColorStop(.3,ink(col,.48*alpha));g.addColorStop(1,ink(col,0));
    ctx.fillStyle=g;ctx.fillRect(-size,-size,size*2,size*2);ctx.restore();
  }
  function dot(x,y,r,col,a){
    ctx.fillStyle=ink(col,a);ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
  }
  function bright(x,y,r=1){
    halo(x,y,9*r,tint,.38);dot(x,y,1.3*r,light,1);dot(x,y,.6*r,'255,255,255',1);
    if(r>1.35){halo(x,y,7*r,light,.56,.07);halo(x,y,1*r,light,.42,5)}
  }
  function line(coords,w,col,a){
    ctx.strokeStyle=ink(col,a);ctx.lineWidth=w;ctx.beginPath();
    coords.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
  }
  ctx.lineCap='round';ctx.globalCompositeOperation='lighter';
  halo(280,152,270,tint,.105,.76);
  halo(273,255,160,cool,.16,.47);
  for(let i=0;i<720;i++){
    const x=between(5,W-5),y=between(4,295);
    if(i%61===0)bright(x,y,between(.44,1.06));
    else dot(x,y,between(.25,1),tint,between(.08,.52));
  }
  // Suelo en perspectiva, con dos ondas de puntos.
  for(let j=-25;j<26;j++){
    const v=j/25;
    for(let i=-81;i<82;i++){
      const x=i*(4.2+v*1.1)+v*8;
      const dx=x/280;
      const y=251+v*42+(14+14*Math.cos(v*2.8))*Math.sin(dx*6.2+v*2.3+.5)*Math.abs(dx)+8*v*v-10*dx*dx;
      const a=(.5+.46*Math.sin(dx*8+v*4))*(1-Math.abs(v)**2)*.57+.04;
      dot(280+x,y,between(.55,1.03),j%4===0?light:tint,a);
    }
  }
  for(const r of [39,65,105,159,232]){
    ctx.beginPath();ctx.ellipse(280,253,r,r*.163,0,0,tau);
    ctx.strokeStyle=ink(tint,.36*(1-r/340));ctx.lineWidth=.83;ctx.stroke();
  }
  halo(280,253,135,tint,.48,.16);halo(280,253,61,light,.6,.14);
  function leaf(ax,ay,bx,by,width,bend,flip){
    const len=Math.hypot(bx-ax,by-ay),xx=(bx-ax)/len,yy=(by-ay)/len;
    const at=(t,v)=>{
      const envelope=Math.sin(t*Math.PI);
      const w=Math.pow(Math.max(envelope,0),.87)*(1.28-.58*t);
      const side=bend*envelope+width*v*w*(1+.13*v*flip);
      const along=len*t+width*.31*Math.abs(v)*w;
      return [ax+xx*along-yy*side,ay+yy*along+xx*side+width*(v*v)*.22*envelope];
    };
    halo((ax+bx)/2,(ay+by)/2,109,tint,.16,.89);
    for(let j=-21;j<=21;j++){
      const v=j/21,edge=Math.abs(v),path=[];
      for(let i=0;i<=68;i++){
        const t=i/68;
        const [x,y]=at(t,v);path.push([x,y]);
        if(i%2===0||j%3===0)dot(x,y,between(.36,.9),rnd()<.38?light:tint,between(.24,.78)*(.61+.39*edge));
      }
      line(path,j===0?1.45:edge===1?.9:.45,j===0?light:(v*flip>0?tint:cool),j===0?.78:edge===1?.73:.23);
    }
    for(let i=1;i<14;i++)for(const d of [-1,1]){
      const vein=[];
      for(let j=0;j<=18;j++)vein.push(at((i+.3)/15+(1-i/15)*.53*j/18,d*j/18));
      line(vein,.58,tint,.33);
    }
    for(let i=0;i<900;i++){
      const [x,y]=at(rnd(),between(-1,1));dot(x+bell()*1.2,y+bell()*1.3,between(.25,.95),tint,between(.15,.65));
    }
    for(let i=0;i<13;i++){const [x,y]=at(rnd(),between(-1,1));bright(x,y,between(.45,1.25))}
    bright(bx,by,1.2);
  }
  if(!mature){
    for(let j=0;j<19;j++){
      const d=between(-1,1),stem=[];
      for(let i=0;i<70;i++){
        const u=i/69;
        stem.push([280+6*d*(1-u*.78)-Math.sin(u*4.3)*9+u*5,253-u*105]);
      }
      line(stem,between(.44,1.3),j%4===0?light:tint,.35);
    }
    halo(280,205,39,tint,.19,1.5);
    leaf(277,189,142,102,37,20,1);
    leaf(280,166,400,44,46,-29,-1);
    for(const [x,y] of [[277,189],[280,166],[278,248]])bright(x,y,1.5);
    for(let i=0;i<180;i++)dot(275+bell()*68,between(173,249),rnd(),tint,rnd()*.64);
  }else{
    // Cada rama se divide en una curva central y dos brotes laterales.
    const crowns=[];
    function grow(x,y,angle,len,depth,width){
      const curl=between(-.35,.35);
      const path=[];
      for(let i=0;i<=12;i++){
        let t=i/12,theta=angle+curl*t;
        path.push([x+len*t*Math.sin(theta),y-len*t*Math.cos(theta)]);
      }
      line(path,width*2.4,tint,.065);line(path,width,tint,depth>1?.55:.33);
      line(path,Math.max(.26,width*.27),light,depth>1?.68:.41);
      for(let j=0;j<depth*4;j++){
        const [px,py]=path[Math.floor(rnd()*13)];
        dot(px+bell()*width,py+bell()*width,rnd()*.8,light,rnd()*.69);
      }
      const [tx,ty]=path.at(-1);
      if(depth<1){crowns.push([tx,ty]);return}
      if(depth<3&&rnd()<.12)bright(tx,ty,between(.64,1.35));
      const bias=depth>2?.89:.97;
      grow(tx,ty,(angle+curl)*bias+between(-.25,.25),len*between(.57,.8),depth-1,width*.64);
      for(const sign of [-1,1]){
        const p=path[6+Math.floor(6*rnd())];
        grow(...p,(angle+curl)*bias+sign*between(.33,.99),len*between(.51,.84),depth-1,width*.47);
      }
    }
    for(let n=0;n<27;n++){
      const path=[],x=between(-1,1);
      for(let j=0;j<=30;j++){
        const t=j/30;
        path.push([280+Math.sin(t*5)*5+22*x*(Math.pow(1-t,5)+t*t*1.22)+5*Math.sin(x*5+t*3),254-89*t]);
      }
      line(path,between(.58,1.48),n%3===0?light:tint,between(.2,.56));
    }
    for(let j=-4;j<=4;j++){
      const a=j/4;
      grow(278+9*a,184+Math.abs(a)*19,1.19*a,49+Math.abs(a)*17,4,between(1.6,3.15));
    }
    for(const [x,y] of crowns){
      const size=between(5,18);
      halo(x,y,size*1.65,tint,.014,.8);
      for(let k=0;k<14;k++){
        const px=x+bell()*size*1.5,py=y+bell()*size;
        if(py<17||py>218)continue;
        const col=rnd()<.21?cool:rnd()<.7?tint:light;
        dot(px,py,between(.29,1.08),col,between(.23,.93));
      }
      if(rnd()<.046&&y>24&&y<207)bright(x,y,between(.7,1.72));
    }
  }
  for(let i=0;i<46;i++){
    const factor=between(-1,1),path=[];
    for(let j=0;j<35;j++){
      const u=j/34;
      path.push([280+factor*(12+110*u),246+14*(1-Math.exp(-7*u))+8*Math.cos(factor*18)*u+bell()*u*5]);
    }
    line(path,between(.4,1.1),i%5===0?light:tint,.22);
  }
  bright(280,252,2.3);
}

