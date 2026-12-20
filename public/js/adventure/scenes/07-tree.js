/* JobTree • electronic orchard. Draw uses the host clock. The HTML list is live
   from the first event, independent of the cinematic and Canvas availability. */
(function(J){
'use strict';
const PI=Math.PI,TAU=PI*2, W=1000,H=700,DURATION=5.75;
const clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n)),mix=(a,b,p)=>a+(b-a)*p,ease=x=>{x=clamp(x);return x*x*(3-2*x)},step=(a,b,t)=>ease((t-a)/(b-a)),lerp=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)],rng=n=>{let v=Math.sin(n*78.233+13.143)*43758.5453;return v-Math.floor(v)};
const TYPES={branch:'branches',leaf:'leaves',flower:'flowers',fruit:'fruits',sprout:'sprouts'};
const COLORS={branch:'#b798ff',leaf:'#c9ff4a',flower:'#ff96d8',fruit:'#ffca6c',sprout:'#64f0ea'};
const EVENTS={branch:'branch-selected',leaf:'job-selected',flower:'skill-selected',fruit:'learning-selected',sprout:'branch-selected'};
const DICT={
 en:{branch:'Career path',leaf:'Job',fruit:'Training',flower:'Skill',sprout:'Future path',branches:'Paths',leaves:'Jobs',fruits:'Training',flowers:'Skills',sprouts:'Future paths',item:'item',profile:'Current profile',roots:'Experience and education',dense:'Zoom in or open the list to see every result.',
 list:'List',tree:'Tree',fit:'Fit',fitAlt:'Fit the entire tree',larger:'Zoom in',smaller:'Zoom out',zoom:'Tree zoom',overview:'Explore the tree',all:'All',empty:'No matches in this search. Your profile is still here. Try another path or widen the search.',insufficient:'Add examples of your work or education to grow this tree.',failed:'The search could not finish. You can retry with the same profile.',searching:'The first opportunities will appear here as they arrive.',hidden:'Results are available in the list.',group:'Open the group',chosen:'Selected',start:'Select a point on the tree or explore by type.',req:'Requirements',proof:'Evidence',practice:'How to practice',provider:'Provider',company:'Company',location:'Location',open:'Explore',noData:'Not enough evidence yet.',role:'Path',fallback:'Details unavailable',label:'Tree results',help:'How to read the tree',legend:'The trunk represents your profile. The central branch groups jobs with résumé evidence. Side branches group alternatives, restrictions and study topics. Position does not measure your skill level. Open a job to compare evidence.',next:'Next',previous:'Previous',page:'Page',items:'items',close:'Close details',available:'Available now',allItems:'Show all results',hired:'A new tree has sprouted for the next step in your career.'},
 es:{branch:'Camino profesional',leaf:'Empleo',fruit:'Formación',flower:'Competencia',sprout:'Camino futuro',branches:'Caminos',leaves:'Empleos',fruits:'Formación',flowers:'Competencias',sprouts:'Futuro',item:'elemento',profile:'Perfil actual',roots:'Experiencia y formación',dense:'Acercá la vista o abrí la lista para ver todos los resultados.',
 list:'Lista',tree:'Árbol',fit:'Encuadrar',fitAlt:'Encuadrar todo el árbol',larger:'Acercar',smaller:'Alejar',zoom:'Zoom del árbol',overview:'Explorá el árbol',all:'Todo',empty:'Esta búsqueda quedó sin coincidencias. Tu perfil se conserva. Probá otro camino o ampliá la búsqueda.',insufficient:'Agregá ejemplos de trabajo o formación para que crezca el árbol.',failed:'La búsqueda no pudo terminar. Podés reintentarlo con el mismo perfil.',searching:'Vas a ver las primeras oportunidades apenas lleguen.',hidden:'Los resultados están disponibles en la lista.',group:'Abrir el grupo',chosen:'Selección',start:'Elegí un punto del árbol o explorá por tipo.',req:'Requisitos',proof:'Evidencia',practice:'Cómo practicar',provider:'Institución',company:'Empresa',location:'Ubicación',open:'Explorar',noData:'Todavía falta evidencia.',role:'Camino',fallback:'Sin detalle',label:'Resultados del árbol',help:'Cómo leer el árbol',legend:'El tronco representa tu perfil. La rama central agrupa ofertas con respaldo en el CV. Las laterales reúnen alternativas, restricciones y temas de estudio. La posición no mide tu nivel. Abrí una oferta para comparar la evidencia.',next:'Siguiente',previous:'Anterior',page:'Página',items:'elementos',close:'Cerrar detalle',available:'Ya disponibles',allItems:'Mostrar todos los resultados',hired:'Brotó un segundo árbol para la próxima etapa de tu carrera.'}
};
const ident=(kind,id)=>kind+':'+String(id);
const str=(val,lang)=>{
 if(val==null)return '';
 if(Array.isArray(val))return val.map(a=>str(a,lang)).filter(Boolean).join(' · ');
 if(typeof val==='object')return str(val[lang]||val.en||val.es||val.title||val.label||val.text||val.name||'',lang);
 return String(val);
};
function path(c,pts,close=false){c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);if(close)c.closePath()}
function poly(c,pts,color,edge,width){path(c,pts,true);c.fillStyle=color;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=width||1;c.stroke()}}
function line(c,pts,color,w=1){path(c,pts);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
function ellipse(c,x,y,rx,ry,col,edge,width=1){c.beginPath();c.ellipse(x,y,Math.max(.001,rx),Math.max(.001,ry),0,0,TAU);if(col){c.fillStyle=col;c.fill()}if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}}
function dot(c,x,y,r,color){c.beginPath();c.arc(x,y,Math.max(.001,r),0,TAU);c.fillStyle=color;c.fill()}
function gleam(c,x,y,r,col){poly(c,[[x,y-r],[x+r*.17,y-r*.17],[x+r*.77,y],[x+r*.17,y+r*.17],[x,y+r],[x-r*.17,y+r*.17],[x-r*.77,y],[x-r*.17,y-r*.17]],col)}
function glow(c,x,y,r,color,a=1){if(r<=.01||a<=.001)return;let g=c.createRadialGradient(x,y,.01,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');c.save();c.globalAlpha*=a;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()}
function vertical(c,y0,y1,pal){const g=c.createLinearGradient(0,y0,0,y1);pal.forEach((p,i)=>g.addColorStop(i/(pal.length-1),p));return g}
function cubic(p,u){const a=1-u,b=a*a,d=u*u;return [0,1].map(i=>b*a*p[0][i]+3*b*u*p[1][i]+3*a*d*p[2][i]+u*d*p[3][i])}
function curve(c,p,col,w=1,end=1){
 if(end<=0)return;c.beginPath();c.moveTo(...p[0]);if(end>=1)c.bezierCurveTo(...p[1],...p[2],...p[3]);
 else{let a=lerp(p[0],p[1],end),b=lerp(p[1],p[2],end);c.bezierCurveTo(...a,...lerp(a,b,end),...cubic(p,end))}
 c.lineWidth=w;c.strokeStyle=col;c.stroke()
}
// Tapered volumes with a darker face and a fine refracted highlight.
function timber(c,p,w0,w1,progress,shade,edge,spark){
 if(progress<=.003)return;const n=11,L=[],R=[],C=[];
 for(let i=0;i<=n;i++){
  const u=i/n*progress,o=cubic(p,u),a=cubic(p,u-.002),b=cubic(p,u+.002),dx=b[0]-a[0],dy=b[1]-a[1],mag=Math.hypot(dx,dy)||1,w=mix(w0,w1,Math.pow(u,.74))*.5;
  L.push([o[0]-dy/mag*w,o[1]+dx/mag*w]);R.push([o[0]+dy/mag*w,o[1]-dx/mag*w]);C.push([o[0]-dy/mag*w*.25,o[1]+dx/mag*w*.25]);
 }
 poly(c,L.concat(R.slice().reverse()),shade,'#101f34',Math.min(3,w0*.09));poly(c,L.concat(C.slice().reverse()),edge);line(c,L,spark,Math.min(2,w0*.07));
}
function plateau(c,near){
 const top=near?505:405,bottom=near?690:545;
 for(let i=0;i<3;i++){
  const col=[['#2e3574','#282e66','#2b2856'],['#363376','#303168','#282750'],['#1c2651','#232553','#192344']][i];
  let pts=[[-5,bottom]],lastX=-4;
  for(let j=0;j<22;j++){
   const x=lastX+34+rng(j+i*20+35)*38,y=top-104*rng(18+j*2+i*47)+i*32+(1-Math.abs(500-x)/510)*50;
   pts.push([x,y]);lastX=x
  }
  pts.push([1080,bottom]);poly(c,pts,col[0]);
  for(let j=2;j<pts.length-2;j++){
   const a=pts[j],b=pts[j-1];if(a[1]<b[1])poly(c,[a,b,[b[0]+23,bottom],[a[0]+42,bottom]],col[i%2+1])
  }
 }
}
function backdrop(c){
 c.save();c.lineJoin='round';c.lineCap='round';
 c.fillStyle=vertical(c,0,560,['#0b1026','#151d41','#202254','#4b428e','#ac7eb9']);c.fillRect(0,0,W,H);
 glow(c,490,283,400,'#2568be',.37);glow(c,192,255,333,'#6267c2',.24);glow(c,771,333,340,'#3d52aa',.32);
 // A field of small stars behind a long-exposure streak and planetary limb.
 for(let i=0;i<158;i++){
  const x=rng(i*51+8)*W,y=rng(27+i*4)*360,r=.5+rng(i*47)*1.15;
  dot(c,x,y,r,i%4?'#8997d57c':'#b5cafaab');if(i%26===0)gleam(c,x,y,3.8,'#c5daf9')
 }
 c.save();c.translate(814,136);c.rotate(-.34);
 glow(c,0,0,123,'#c585f8',.26);ellipse(c,0,0,57,57,vertical(c,-55,52,['#9c9ceb','#837ad1','#414480','#28315d']),'#d5c9ff87',1.5);
 c.save();c.beginPath();c.arc(0,0,56,0,TAU);c.clip();
 for(let i=0;i<5;i++){let h=i*18-51;poly(c,[[-65,h],[62,h+12],[65,h+17],[-65,h+9]],i===0?'#ffe5ff44':'#a699ef42')}
 ellipse(c,23,15,67,66,'#20275470');c.restore();
 c.strokeStyle='#b5c2ff91';c.lineWidth=3;c.beginPath();c.ellipse(0,0,95,15,0,-.91,PI+.95);c.stroke();
 c.strokeStyle='#a89bfa50';c.lineWidth=1.5;c.beginPath();c.ellipse(0,0,103,19,0,-.97,PI+.97);c.stroke();c.restore();
 for(let i=0;i<4;i++){const x=75+150*rng(i*8),y=47+126*rng(i*33),a=c.createLinearGradient(x,y,x+65,y-35);a.addColorStop(0,'#a5dbffaa');a.addColorStop(1,'#a5dbff00');line(c,[[x,y],[x+65,y-35]],a,1.25)}
 c.save();c.translate(500,374);
 for(let r of [282,299,315,337]){c.strokeStyle=r===337?'#a8baf330':'#9e9feb22';c.lineWidth=r===299?2:1.1;c.beginPath();c.arc(0,0,r,PI*.9,PI*2.1);c.stroke()}
 for(let i=0;i<89;i++){const a=PI+i/88*PI;line(c,[[Math.cos(a)*329,Math.sin(a)*329],[Math.cos(a)*(i%4?333:340),Math.sin(a)*(i%4?333:340)]],i%4?'#9eadcc2a':'#c3d4ff57',1)}
 c.restore();
 plateau(c,false);
 // Distant valley of studios, towers and observatories.
 for(let i=0;i<66;i++){
  const x=i*16,y=475-27*rng(i*39)-82*rng(i*57)*Math.abs(500-x)/500,w=12+rng(i*5+10)*17;
  c.fillStyle='#21264d';c.fillRect(x,y,w,500-y);c.fillStyle='#303266';c.fillRect(x+2,y+3,w*.38,500-y);
  if(i%5===0){line(c,[[x+6,y],[x+6,y-19]],'#545589',2);dot(c,x+6,y-19,1.6,'#e1c5ff')}
  for(let k=0;k<3;k++)if(rng(k+i)>.47){c.fillStyle=i%7?'#8f94cc88':'#f7d9a0bd';c.fillRect(x+2,y+7+k*8,w*.46,2)}
 }
 c.fillStyle=vertical(c,468,590,['#3a3975','#333867','#151e41']);c.fillRect(0,477,1000,226);
 for(let i=0;i<102;i++){let x=rng(i*71)*1000,y=481+37*rng(i*39+2);line(c,[[x,y],[x+5+34*rng(5*i+1),y]],'#918dd83f',1.25)}
 // Floating basalt island with an inset programmable disk.
 ellipse(c,499,618,481,123,'#0b1127');ellipse(c,500,575,475,107,'#343e63','#566788',2);
 ellipse(c,500,583,475,103,vertical(c,471,690,['#1d3250','#142d42','#102036','#0c172c']),'#2c4764',2);
 for(let i=0;i<36;i++){
  const a=TAU*(i+.08)/36,b=TAU*(i+.91)/36,pt=(u,r)=>[500+r*465*Math.cos(u),570+r*108*Math.sin(u)];
  poly(c,[pt(a,.88),pt(a,1),pt(b,1),pt(b,.88)],i%2?'#243858':'#1d3150','#11213a',1.5);
  if(i%3===0)line(c,[pt(a,.92),pt(b,.92)],i%4?'#55c2bdab':'#957eea',2);
 }
 ellipse(c,500,550,323,76,'#102134','#324760',2);ellipse(c,500,550,301,69,null,'#5dd3c638',1.7);
 for(let k=-2;k<=2;k++)line(c,[[500+k*68,490],[500+k*174,675]],'#2f51615c',1);
 ellipse(c,500,542,143,40,'#152c3f','#416574',3);ellipse(c,500,539,126,31,null,'#7ddebb52',2);
 // Crystal outcrops and reeds frame the illuminated floor, leaving axes free.
 for(let k of [-1,1])for(let i=0;i<15;i++){
  const x=(k<0?0:1000)-k*rng(i*41+3)*140,y=544+rng(i*49+k)*162,w=15+rng(i*67)*43,h=13+rng(i*3+4)*57;
  poly(c,[[x-w,y+9],[x-w*.74,y-h*.68],[x+1,y-h],[x+w*.65,y-h*.65],[x+w,y+8],[x+3,y+23]],'#121d37','#0f1b30',1);
  poly(c,[[x-w*.74,y-h*.68],[x+1,y-h],[x+w*.65,y-h*.65],[x-w*.3,y-h*.33]],'#34476a');
  poly(c,[[x-w*.3,y-h*.33],[x+w*.65,y-h*.65],[x+w,y+8],[x+2,y+20]],'#222f4c');
  if(i%3===0)for(let j=0;j<3;j++){let px=x+j*6,py=y-h-7*j;poly(c,[[px-5,py],[px-8+j*6,py-24],[px+4,py]],'#5bb5a7')}
 }
 c.restore();
}
// Host coordinates govern direction and distance. A missing coordinate gets a
// neutral place on the trunk. No evidence or score is inferred from a title.
function model(tree){
 tree=tree||{};
 const nodes=new Map(),groups=new Map(),branches=[],rows=[];
 for(const kind of Object.keys(TYPES)){
  const list=tree[TYPES[kind]];if(!Array.isArray(list))continue;
  for(const raw of list){
   if(!raw||raw.id==null)continue;
   const key=ident(kind,raw.id);if(nodes.has(key))continue;
   const parent=kind==='branch'?raw.parentId:raw.branchId;
   const rec={kind,key,raw,id:raw.id,parent:parent==null?'':ident('branch',parent),uncertain:raw.status==='unknown'||raw.status==='insufficient'||(kind==='branch'&&(tree.status==='insufficient'||!Number.isFinite(raw.x)||!Number.isFinite(raw.y))),tone:COLORS[kind]};
   if(kind==='branch'){
    rec.pos=[500+clamp(Number.isFinite(raw.x)?raw.x:0,-1,1)*368,444-339*clamp(Number.isFinite(raw.y)?raw.y:.51)];
    rec.direction=Math.abs(rec.pos[0]-500)<23?0:Math.sign(rec.pos[0]-500);
    rec.tone=rec.uncertain?'#bccad7':rec.direction<0?'#c7a1ff':rec.direction>0?'#ffb877':'#cbfa43';branches.push(rec);
   }
   nodes.set(key,rec);rows.push(rec);
  }
 }
 const status=tree.status||(!rows.length?'empty':'ready');
 const bare=(status==='empty'||status==='failed'||status==='insufficient'||status==='searching')&&!rows.some(n=>n.kind!=='branch');
 const trunk=bare?[[500,533],[492,478],[493,432],[504,407]]:[[500,533],[458,448],[556,378],[501,282]];
 for(const n of branches){
  const b=nodes.get(n.parent),end=n.pos,side=n.direction,dh=clamp((510-end[1])*.48,48,186);
  n.anchor=clamp((500-end[1])*.002+.08,.12,.94);
  const origin=b&&b!==n?b.pos:cubic(trunk,n.anchor);
  const dx=end[0]-origin[0],dy=end[1]-origin[1];
  n.curve=side||b?[origin,[origin[0]+dx*.26,origin[1]+dy*.8],[origin[0]+dx*.87,end[1]+Math.min(60,Math.abs(dx)*.44)],end]:[origin,[origin[0]+33,origin[1]-dh*.55],[end[0]-25,end[1]+62],end];
 }
 for(const n of rows){
  let b=nodes.get(n.parent),ref=n.kind==='branch'?n:b,root=ref?ref.pos:[500,313];
  const k=n.kind==='branch'?n.key:n.kind+'@'+n.parent;
  if(!groups.has(k)){
   const side=ref&&ref.direction||1;
   const offset={branch:[0,0],leaf:[side*65,-54],fruit:[side*43,64],flower:[-side*49,-56],sprout:[-side*64,51]}[n.kind];
   let pos=[clamp(root[0]+offset[0],69,931),clamp(root[1]+offset[1],49,447)];
   const group={key:k,origin:root,pos,kind:n.kind,items:[],tone:n.tone,branch:ref,first:n,uncertain:n.uncertain};
   groups.set(k,group);
  }
  const g=groups.get(k);g.items.push(n);n.group=g;g.uncertain=g.uncertain&&n.uncertain;
 }
 return {nodes,branches,groups,rows,trunk,status,bare,tree};
}
function branchLine(c,m,b,t){
 const list=[],seen=new Set();let n=b;
 while(n&&n.curve&&!seen.has(n.key)){list.unshift(n);seen.add(n.key);n=m.nodes.get(n.parent)}
 if(!list.length)return;
 const s=list[0].anchor,col=b.tone;
 curve(c,m.trunk,col+'2c',24,s);curve(c,m.trunk,col,4,s);
 for(const n of list){curve(c,n.curve,col+'4b',18);curve(c,n.curve,col,4.5);let a=cubic(n.curve,(t*.67)%1);glow(c,a[0],a[1],22,col,.7);dot(c,a[0],a[1],4,'#fffdec')}
}
function roots(c,progress,t,growing){
 if(progress<.005)return;
 glow(c,500,540,164,'#53edd8',.19*progress);
 for(let i=0;i<14;i++){
  const k=i%2?1:-1,j=i>>1,side=k*(77+rng(i+19)*232),dy=j*15-40,ex=500+side,ey=539+dy;
  const p=[[500+k*4,526],[500+k*29,553+dy*.34],[500+side*.61,528+dy*.55],[ex,ey]];
  const u=clamp(progress*1.25-j*.03),color=i%3?'#6efbe4':'#caff6b';
  timber(c,p,13,1.1,u,'#203857','#30637a','#4da9a4');curve(c,p,color+'a8',1.4,u);
  if(u>.75){const d=clamp((u-.75)*4),r=lerp([ex,ey],[ex+11*k,ey+9*(j%2?1:-1)],d),q=lerp(r,[ex+k*45,r[1]],d);line(c,[[ex,ey],r,q],color+'ab',1.4);dot(c,q[0],q[1],4,color+'58');dot(c,q[0],q[1],2,color)}
  if(growing){const a=cubic(p,u);glow(c,a[0],a[1],15,color,.7)}
 }
}
function rosette(c,x,y,size,seed,shade,shade2){
 c.save();c.translate(x,y);c.scale(size,size);
 const n=11,v=[];for(let i=0;i<n;i++){let a=TAU*i/n,b=.74+rng(i+seed)*.42;v.push([Math.cos(a)*b,Math.sin(a)*b*.64])}
 poly(c,v,shade,'#09263765',.04);
 for(let i=0;i<7;i++){let j=(i+5)%n;poly(c,[v[j],v[(j+1)%n],[-.09,.08]],i%3?shade2:shade)}
 c.restore()
}
const foliage=[
 ['#0e3843','#134c50','#176455','#258760','#61b66d','#adf07d'],
 ['#143443','#1b545e','#156669','#1e937f','#4fc997','#c6ff89'],
 ['#113144','#174354','#246064','#358a74','#87d681','#d9ff7e']
];
function shard(c,x,y,angle,len,width,color,shadow){
 const cos=Math.cos(angle),sin=Math.sin(angle),px=x+cos*len,py=y+sin*len,mx=x+cos*len*.46,my=y+sin*len*.46;
 poly(c,[[x,y],[mx-sin*width,my+cos*width],[px,py],[mx+sin*width,my-cos*width]],color);
 poly(c,[[x,y],[mx-sin*width,my+cos*width],[px,py]],shadow);
}
function plume(c,x,y,s,seed,factor,style){
 if(factor<=.005)return;
 const pal=foliage[style%3];
 c.save();c.translate(x,y);c.scale(factor*s,factor*s);
 rosette(c,0,4,54,seed,pal[0],pal[1]);
 rosette(c,14,-15,40,seed+21,pal[1],pal[2]);
 rosette(c,-24,-7,36,seed+17,pal[1],pal[3]);
 for(let j=0;j<15;j++){
  let angle=-PI*.52+rng(seed+j*11)*PI*1.19-PI*.6,dx=Math.cos(angle)*31+rng(j+seed)*17-8,dy=Math.sin(angle)*18-3,l=12+rng(j*83+seed)*23;
  const k=Math.min(4,1+Math.floor(rng(j*46+seed)*3)+(dy<0?1:0));shard(c,dx,dy,angle,l,l*.26,pal[k],pal[k-1]);
 }
 for(let i=0;i<8;i++){let a=i*137.5+seed,x=Math.cos(a)*(14+28*rng(a)),y=Math.sin(a)*(9+12*rng(a))-16;poly(c,[[x-4,y],[x+1,y-5],[x+5,y-4],[x+3,y]],i%3?pal[4]:pal[5])}
 c.restore()
}
function treeBody(c,m,age){
 const rootGrowth=step(1.64,2.80,age),trunkGrowth=step(2.02,3.45,age),core=step(2.74,4.18,age),lateral=step(3.13,4.55,age),foliageGrowth=step(3.64,5.06,age);
 roots(c,rootGrowth,age,age<2.8);
 if(!trunkGrowth)return;
 let branches=m.branches;
 let base=m.trunk;
 if(!m.bare){
  // The decorative canopy belongs to the profile. Only bound nodes are
  // interactive, each supplied by the host. Silhouettes stay stable on merge.
  for(let k of [-1,1])for(let i=0;i<4;i++){
   let side=k===-1?0:1,j=i+4*side,dx=k*[278,252,171,85][i],dy=[323,230,155,120][i]+k*12+rng(j)*22;
   let origin=cubic(m.trunk,.3+i*.17),end=[500+dx,dy],p=[origin,[origin[0]+dx*.19,origin[1]-96],[end[0]-dx*.16,dy+75],end],g=clamp(lateral*1.22-i*.047);
   timber(c,p,21-i*2,2.3,g,'#273450','#336376','#47a398');
   curve(c,p,'#47ceaa8c',1.2,g);
   for(let a=0;a<4;a++){
    let u=.53+a*.13,src=cubic(p,u),s=a%2?1:-1,dst=[src[0]+k*(36+s*42+rng(j*7+a)*33),src[1]-21-rng(j*61+a*7)*47],small=[src,[src[0]+k*13,src[1]-20],[dst[0]-k*18,dst[1]+21],dst];
    timber(c,small,7,1,clamp((g-u*.6)*2.7),'#1e4957','#337260','#41a387');
    plume(c,dst[0],dst[1],.68+rng(j*23+a)*.42,71+j*19+a,clamp(foliageGrowth*1.35-a*.07-i*.035),j+a);
   }
  }
  plume(c,501,133,1.23,132,foliageGrowth,0);
 }else{
  for(let k of [-1,1]){
   const p=[[499,460],[497+k*20,434],[510+k*50,446],[500+k*80,391]];
   timber(c,p,11,3,lateral,'#25446a','#377482','#57aba0');
   const q=cubic(p,lateral);if(lateral>.96){shard(c,q[0],q[1],-1.03*k-1.6,32*foliageGrowth,9*foliageGrowth,'#b8df71','#3fa67f')}
  }
  shard(c,504,408,-1.8,43*foliageGrowth,12*foliageGrowth,'#cbff74','#49ac76');
 }
 // Twisted sculpted trunk, circuit inlays and bark plates.
 timber(c,base,65,15,trunkGrowth,'#333054','#486175','#5cb6a9');
 for(let i=-1;i<=1;i++){
  const pts=base.map((p,j)=>[p[0]+i*(16-j*4),p[1]]);
  curve(c,pts,i?'#62e6be':'#c7ff87',i?1.72:3.5,trunkGrowth)
 }
 if(!m.bare)for(let k of [-1,1]){
  const b=[[500+k*39,536],[500+k*5,483],[480+k*22,438],[495+k*3,398]];
  timber(c,b,25,4,trunkGrowth,'#293852','#316a70','#65d7b2')
 }
 for(let i=0;i<branches.length;i++){
  const b=branches[i],g=b.direction?lateral:core;
  if(!g)continue;
  const col=b.tone;
  if(m.bare||b.uncertain){
   c.save();c.setLineDash([5,10]);curve(c,b.curve,'#c1cbe294',2.5,g);c.restore();
   timber(c,b.curve,14,2,g*.47,'#1a213d','#366072','#56a59d');
  }else{
   timber(c,b.curve,b.parent?13:22,4,g,'#1a213d','#366072','#56a59d');curve(c,b.curve,col+'9a',2.7,g);
  }
  if(!m.bare&&i<16){
   for(let j=0;j<2;j++){
    let o=cubic(b.curve,.68+j*.27),k=(b.direction||1)*(j?1:-1),end=[o[0]+k*(27+rng(i*35+j)*18),o[1]-37];
    const p=[o,[o[0],o[1]-14],[end[0]-k*12,end[1]+12],end];
    timber(c,p,7,1,clamp(g*1.85-.9),'#1f3e51','#3b7b70','#56b48b');
    plume(c,end[0],end[1],.71,i*221+j+300,foliageGrowth,i+j+1);
   }
  }
 }
 if(trunkGrowth>.15){
  const p=cubic(base,.14),g=step(.15,.34,trunkGrowth);c.save();c.translate(p[0],p[1]);c.scale(g,g);
  poly(c,[[-17,0],[0,-22],[17,0],[0,22]],'#13404a','#78e7b3',2);poly(c,[[-10,0],[0,-15],[11,0],[0,14]],'#9fff8b');poly(c,[[0,-14],[11,0],[0,14]],'#4ce6ac');c.restore()
 }
}
function glyph(c,kind,x,y,r,col,angle){
 c.save();c.translate(x,y);c.rotate(angle||0);c.scale(r/12,r/12);
 if(kind==='leaf'){
  poly(c,[[-10,6],[-9,-3],[-5,-8],[4,-10],[11,-11],[10,-2],[7,4],[2,8],[-6,9]],col);
  poly(c,[[-9,8],[11,-11],[7,4],[2,8]],'#143e4670');
  line(c,[[-12,12],[4,-4]],'#132637',2.3);line(c,[[-1,0],[-1,-5]],'#132637',1.45)
 }else if(kind==='fruit'){
  poly(c,[[0,-5],[6,-7],[11,-2],[10,5],[6,11],[0,10],[-6,11],[-10,4],[-11,-2],[-6,-7]],col);line(c,[[0,-4],[1,-10],[4,-12]],col,2);shard(c,1,-8,-2.7,11,3.3,'#b9ff80','#63c184');ellipse(c,-5,-1,2,3,'#fff5d390');
 }else if(kind==='flower'){
  for(let j=0;j<6;j++){c.rotate(PI/3);ellipse(c,0,-7.4,3.9,5.8,col)}
  dot(c,0,0,5,'#35283e');dot(c,0,0,3,'#fff3bf')
 }else if(kind==='sprout'){
  line(c,[[0,11],[0,-1]],col,2.5);shard(c,0,0,-2.28,16,5,col,'#46af9f');shard(c,0,4,-.78,15,5,col,'#46af9f')
 }else{
  line(c,[[0,11],[0,2],[8,-3],[8,-6]],col,2.8);line(c,[[0,2],[-8,-3],[-8,-6]],col,2.8);
  line(c,[[0,3],[0,-9]],col,2.6);for(let p of [[0,-9],[8,-6],[-8,-6]]){dot(c,p[0],p[1],3.6,col);dot(c,p[0],p[1],1.45,'#192238')}
 }
 c.restore()
}
function marker(c,g,x,y,size,active,age,t){
 if(size<.01)return;
 const col=g.uncertain?'#b4c7d8':g.tone;
 c.save();c.translate(x,y);c.scale(size,size);
 if(active){glow(c,0,0,55,col,.42);ellipse(c,0,0,29,29,null,'#fff7e0',2.4)}
 else glow(c,0,0,29,col,.24);
 if(g.uncertain)c.setLineDash([4,4]);
 ellipse(c,0,2,23,23,'#08111f','#10192e',3);
 ellipse(c,0,0,21,21,active?'#263452':'#132035',col,2.2);
 c.setLineDash([]);glyph(c,g.kind,0,0,11.8,col,g.kind==='fruit'?(active?.30:.1)*Math.sin(t*4):0);
 if(g.items.length>1){
  const n=g.items.length,w=n>999?39:n>99?31:n>9?26:20;
  c.fillStyle=col;c.strokeStyle='#07101c';c.lineWidth=1.85;c.beginPath();c.roundRect(15-w*.5,-25,w,17,7);c.fill();c.stroke();
  c.fillStyle='#12212b';c.font='bold 12px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(n>999?'999+':String(n),15,-16)
 }
 c.restore()
}
function worldPoint(pt,z){return [(pt[0]-z.x)*z.k+500,(pt[1]-z.y)*z.k+350]}
const fit=()=>({x:500,y:350,k:1});
function placeGroups(m,z,w,h,previous){
 // One stable target per category per branch. Dense or off-screen groups
 // remain in the list. Pinned slots are occupied before newly arrived nodes.
 const placements=new Map(),occupied=[],rx=1000/Math.max(1,w),ry=700/Math.max(1,h),size=Math.max(44*rx,44*ry,52),margin=size*.54+5;
 const near=(x,y)=>occupied.some(o=>Math.abs(o.x-x)<size+4&&Math.abs(o.y-y)<size+4);
 const insert=(g,x,y)=>{const a={x,y,g,size};occupied.push(a);placements.set(g.key,a)};
 if(previous)for(const old of previous.values()){
  const g=m.groups.get(old.g.key);if(g&&g.pos[0]===old.g.pos[0]&&g.pos[1]===old.g.pos[1])insert(g,old.x,old.y)
 }
 const pending=Array.from(m.groups.values()).filter(g=>!placements.has(g.key));
 const priority=new Map(),rank={branch:0,leaf:1,flower:2,fruit:3,sprout:4},counts={branch:0,leaf:0,flower:0,fruit:0,sprout:0};
 const compact=w<490&&z.k===1;
 for(const o of occupied)counts[o.g.kind]++;
 for(const g of pending){
  // On phones expose each type, then distribute the remaining space among
  // jobs and branches. The list always exposes every individual record.
  const n=counts[g.kind]++,mobileRank=n===0?rank[g.kind]:g.kind==='leaf'?4+n:g.kind==='branch'?7+n:10+n;
  priority.set(g,compact?mobileRank:rank[g.kind])
 }
 pending.sort((a,b)=>priority.get(a)-priority.get(b));
 const rowLimit=z.k===1?(compact?393:440):700-margin;
 const inside=(x,y)=>x>=margin&&x<=1000-margin&&y>=margin&&y<=rowLimit;
 for(const g of pending){
  let [x,y]=worldPoint(g.pos,z);if(x<-size*.45||x>1000+size*.45||y<-size*.45||y>700+size*.45)continue;
  x=clamp(x,margin,1000-margin);y=clamp(y,margin,rowLimit);
  if(!near(x,y)){insert(g,x,y);continue}
  let best=null;
  for(let j=0;j<9&&!best;j++){
   let r=(j+1)*size*.31;for(let i=0;i<24;i++){
    const a=i*PI/12,qx=x+Math.cos(a)*r,qy=y+Math.sin(a)*r;
    if(!inside(qx,qy)||near(qx,qy))continue;
    best={x:qx,y:qy};break;
   }
  }
  if(best)insert(g,best.x,best.y)
 }
 return placements
}
function withCamera(c,z,fn){c.save();c.translate(500,350);c.scale(z.k,z.k);c.translate(-z.x,-z.y);fn();c.restore()}
function layer(c,mem,slot,id,draw){
 const tr=c.getTransform?c.getTransform():{a:1},factor=slot==='back'&&c.canvas?clamp(c.canvas.width/W,.38,1.6):clamp(Math.round(Math.abs(tr.a)*100)/100,.38,1.6);
 if(!mem||typeof document==='undefined'||!c.drawImage){draw(c);return}
 let cached=mem[slot];
 if(!cached||cached.id!==id||cached.factor!==factor){
  let el=cached&&cached.el||document.createElement('canvas');el.width=Math.round(W*factor);el.height=Math.round(H*factor);
  let paint=el.getContext&&el.getContext('2d');
  if(!paint||!paint.scale){draw(c);return}
  paint.scale(factor,factor);paint.lineCap='round';paint.lineJoin='round';draw(paint);
  cached=mem[slot]={el,id,factor};
 }
 c.drawImage(cached.el,0,0,W,H)
}
function seed(c,x,y,r,t){
 const a=2.1*Math.sin(t*3);glow(c,x,y,3.3*r,'#bbff5d',.59);
 ellipse(c,x,y,r*.85,r,'#74ce79','#ecffd2',1.9);
 poly(c,[[x-r*.62,y],[x,y-r*.8],[x+r*.51,y],[x,y+r*.85]],'#deff76');gleam(c,x-r*.3,y-r*.4,r*.32,'#ffffff');
 ellipse(c,x,y,r*1.29+a,r*.44,null,'#f3ffba',1.4)
}
function littleTree(c,t,u){
 const x=800,y=568,g=step(.85,2.9,u);
 if(u<.7)return;
 ellipse(c,x,y,49,11,'#071d2b9a','#4e7065',1.5);
 if(g<.2){seed(c,x,y-6,7,t);return}
 glow(c,x,y-64*g,82*g,'#b0fb64',.28);timber(c,[[x,y],[x+12,y-33],[x-15,y-53],[x,y-100]],15,3,g,'#224957','#3e976e','#a5ee7f');
 for(let k of [-1,1]){
  const h=step(1.44,3.04,u);timber(c,[[x,y-39],[x+k*19,y-53],[x+k*39,y-55],[x+k*45,y-74]],7,1,h,'#327c76','#469f6e','#bcfa6d');
  plume(c,x+k*45,y-74,.46,23+k,h,1);
 }
 plume(c,x,y-103,.65,72,step(2,3.25,u),0);
 if(g>.96)gleam(c,x+7,y-133,6+Math.sin(t*3)*2,'#fffcb5')
}
// Distances are measured in the 1000 × 700 stage, after zoom and label placement.
function attempt(c,v,target,t,x,y){
 const mem=v.memory;
 if(v.still||v.gesture?.manual){delete mem.attempt;return null}
 const prev=mem.attempt,key=target?.g?.key??null;
 if(!target&&!prev)return null;
 if(prev?.key!==key){
  const last=prev?.pose;
  if(last&&!last.walking&&!prev.exit){
   prev.exit={start:t,pose:{...last},duration:(last.lift||last.deploy) ? .44 : .23};
  }
  if(prev?.exit){
   const exit=prev.exit,q=exit.pose,u=step(0,exit.duration,t-exit.start);
   if(u<1){
    const pose={...q,y:mix(q.y,y,u),roll:q.roll*(1-u),pitch:q.pitch*(1-u),
     bend:q.bend*(1-u)+Math.sin(PI*u)*(q.lift?38:9),extend:q.extend*(1-u)};
    if(q.lift!=null){pose.lift=q.lift*(1-u);pose.paws=0}
    if(q.deploy)drawEquipment(c,pose,y,q.deploy*(1-u));
    prev.pose=pose;return pose
   }
  }
  mem.attempt={key,start:t,from:last?.x??x,dogFrom:last?.dogX??241};
 }else if(prev.exit){
  mem.attempt={key,start:t,from:prev.pose.x,dogFrom:prev.pose.dogX??241};
 }
 if(!target){
  const a=mem.attempt,delta=x-a.from,elapsed=t-a.start;
  const duration=Math.abs(delta)/310,dogTime=Math.abs(241-a.dogFrom)/420;
  if(elapsed>=Math.max(duration,dogTime)){delete mem.attempt;return null}
  const u=duration?clamp(elapsed/duration):1;
  const progress=u-Math.sin(2*PI*u)*.055;
  const stride=Math.sin(progress*Math.abs(delta)/16)*Math.min(1,Math.sin(PI*u)*4);
  a.x=mix(a.from,x,progress);
  return a.pose={mode:'walk',walking:true,x:a.x,y:y-4*Math.abs(stride),stride,
   dir:u<1?Math.sign(delta):1,phase:.5,pitch:0,bend:0,roll:0,extend:0,
   dogX:mix(a.dogFrom,241,dogTime?step(0,dogTime,elapsed):1),dogMoving:elapsed<dogTime};
 }
 const {g,x:tx,y:ty}=target;
 const a=mem.attempt,dist=Math.abs(tx-x),height=y-ty;
 const mode=height>425?'ladder':height>323?'stilts':height<=245&&g.kind!=='fruit'?'puppy':height>230||dist>115?'jump':'reach';
 let dir=tx<130?-1:1;
 if(mode==='puppy'){
  // Keep the dog's paws and the actor's head clear of adjacent markers.
  const room=d=>{
   const base=tx-d*103;
   if(base<82||base>878)return -1;
   let gap=200;
   for(const point of v.treeUI.slots.values()){
    if(point.g===g)continue;
    gap=Math.min(gap,Math.hypot(point.x-base,point.y-y+120),
     Math.hypot(point.x-base-d*55,point.y-y+150));
   }
   return gap
  };
  dir=room(-1)>room(1)?-1:1;
 }
 const end=mode==='reach'?x:clamp(tx-dir*(mode==='ladder'?106:mode==='puppy'?103:mode==='jump'&&height<245?130:68),82,878);
 const walk=Math.abs(end-a.from)/490,elapsed=t-a.start;
 const progress=walk?step(0,walk,elapsed):1;
 a.x=mix(a.from,end,progress);
 const pose=a.pose={x:a.x,y,dir,mode,phase:.5,roll:0,pitch:-18,bend:0,extend:0,stride:0};
 if(mode==='puppy'){
  pose.dogX=mix(a.dogFrom,end+dir*54,step(0,walk+.4,elapsed));
  pose.lift=0;pose.maxLift=clamp(height-90,85,145);
 }
 if(mode!=='puppy'&&a.dogFrom!==241){
  pose.dogX=mix(a.dogFrom,241,step(0,1,elapsed));pose.dogMoving=elapsed<1;
 }
 if(elapsed<walk){
  pose.walking=true;pose.dir=Math.sign(end-a.from);
  pose.stride=Math.sin(elapsed*19)*Math.sin(PI*progress);
  pose.y-=5*Math.abs(pose.stride);return pose
 }
 const time=elapsed-walk;
 if(mode==='reach'){
  const rise=Math.max(0,Math.sin(time*4))**3;
  pose.y+=2-22*rise;pose.phase=.36+.21*rise;return pose
 }
 if(mode==='puppy'){
  const s=time%4.6;
  pose.lift=step(.55,1.45,s)-step(3.35,4.2,s);
  pose.bend=48*(step(.15,.58,s)-step(.58,1.36,s)+step(3.55,4.2,s)-step(4.2,4.6,s));
  pose.pitch=20-39*pose.lift;
  pose.paws=step(1.2,1.55,s)-step(3.1,3.5,s);
  return pose
 }
 if(mode==='jump'){
  const s=time%2.25,u=clamp((s-.5)/.84),arc=4*u*(1-u);
  pose.bend=42*(step(0,.38,s)-step(.38,.5,s))+27*(step(1.29,1.4,s)-step(1.4,1.72,s));
  pose.y-=arc*clamp(height-217,32,103);
  pose.x+=dir*20*arc;pose.extend=arc;pose.pitch=-12-14*arc;return pose
 }
 const deploy=step(0,.65,time);
 if(mode==='stilts'){
  const sway=Math.sin(time*4.1)+.32*Math.sin(time*8.2);
  const lift=deploy*clamp(height-232,85,184);
  pose.x+=sway*15*deploy;pose.y-=lift;
  pose.roll=11*sway*deploy;pose.extend=.5+.45*Math.sin(time*3);
 }else{
  const shift=Math.sin(time*2.25),look=Math.cos(time*4.5);
  pose.pitch=-9-28*look;pose.roll=shift*4;pose.grip=shift;
 }
 pose.deploy=deploy;pose.height=height;pose.baseX=a.x;
 drawEquipment(c,pose,y,deploy);
 return pose
}
function drawEquipment(c,pose,y,deploy){
 const {mode,dir,baseX,height,grip:shift}=pose;
 if(mode==='stilts'){
  for(const side of [-1,1]){
   const base=baseX+side*17,boot=pose.x+side*11;
   const rail=[[base,y],[boot,pose.y],[boot+side*3,pose.y-21*deploy]];
   line(c,rail,'#19132e',12);line(c,rail,'#e8ae61',7);
   line(c,[[boot-10,pose.y],[boot+10,pose.y]],'#c1ff56',6);
   line(c,[[base-6,y],[base+6,y]],'#65558c',8)
  }
 }else{
  c.save();c.translate(baseX+dir*(49+shift*17),y);c.scale(dir,1);
  c.rotate(.14+.1*shift);
  const length=deploy*clamp(height-95,250,380);
  for(let h=18;h<length-5;h+=26)line(c,[[-21,-h],[21,-h]],'#a6bce2',6);
  for(const side of [-21,21]){
   const rail=[[side,0],[side,-length]];
   line(c,rail,'#17112c',13);line(c,rail,'#f7be60',8);
   line(c,[[side,0],[side,-10]],'#70618c',10)
  }
  c.restore()
 }
}
function actors(c,v,m,ui,age,t,target){
 const active=target?.g;
 const init=age<3.35,plant=step(.74,1.98,age),retreat=step(1.9,3.75,age),hiring=!!m.tree.hired;
 // hiredAge is part of the live view and advances between data updates.
 const hAge=hiring?(v.still?7:(Number.isFinite(v.tree.hiredAge)?v.tree.hiredAge:0)):0;
 let hx=mix(424,169,retreat),hy=mix(543,597,retreat),size=mix(.54,.61,retreat),dx=mix(245,368,step(0,1.6,age)),dy=hy+4;
 dx=mix(dx,241,retreat);let supX=mix(573,856,step(.8,3.45,age)),supY=mix(408,ui&&ui.width<490?483:453,step(.8,3.45,age))+Math.sin(2.3*t)*5;
 if(m.bare){hx=mix(hx,355,retreat);dx=mix(dx,288,retreat)}
 const u=age<.9?step(0,.9,age):plant;
 let gesture=age<.9?'24':age<2.05?'18':age<3.7?'16':m.bare?'19':'20',phase=age<2?u:(t*.36)%1;
 if(hiring){
  // Only an explicit confirmation produces this second planting. The original
  // profile and its labels keep their world coordinates.
  const move=step(0,1.22,hAge);hx=mix(hx,727,move);hy=mix(hy,574,move)+40*Math.sin(move*PI);dx=mix(dx,668,move);dy=hy+5;
  supX=mix(supX,915,move);supY-=60*move;
  gesture=hAge<1.22?'17':hAge<2.54?'18':hAge<4.1?'08':'20';phase=hAge<1.22?hAge/1.22:hAge<2.54?(hAge-1.22)/1.32:hAge<4.1?(hAge-2.54)/1.56:(t*.3)%1;
  littleTree(c,t,hAge-.9);
 }
 const pose=attempt(c,v,init||hiring ? null : target,t,hx,hy);
 if(pose){
  hx=pose.x;hy=pose.y;phase=pose.phase;gesture=pose.walking?'01':'06';
 }else if(active&&!init&&!hiring)gesture='06';
 if(v.gesture&&v.gesture.manual){gesture=v.gesture.id;phase=v.gesture.u}
 const gaze=pose?pose.dir:active?clamp((target.x-hx)/250,-1,1):.67;
 if(v.cast&&v.cast.draw){
  // Character feet land on the platform, not on the trunk.
  ellipse(c,hx,dy-5,45,10,'#060e2263');ellipse(c,dx,dy-1,29,8,'#060e2250');
  v.cast.draw(c,v,{mode:'standing',treePose:pose?.mode==='reach'?null:pose,face:gaze<0?'left':'right',gesture,u:v.still?.5:phase,hideProp:!!pose||!(v.gesture&&v.gesture.manual)&&age<2.2&&(gesture==='18'||gesture==='24'),weight:1,x:hx,y:hy,scale:size,gaze,dog:false});
  const puppy=pose?.lift!=null;
  if(pose?.dogX!=null)dx=pose.dogX;
  if(puppy){dx=pose.dogX-8*pose.dir*pose.lift;dy-=pose.lift*pose.maxLift}
  v.cast.draw(c,v,{mode:'dog',dogAction:pose?.paws?'fetch':pose?.dogMoving||puppy&&pose.stride?'run':undefined,pawReach:pose?.paws,face:pose?.dogMoving?(dx>241?'left':'right'):puppy?(pose.dir===1?'right':'left'):dx<hx?'right':'left',gesture:'01',u:(t*.39)%1,weight:1,x:dx,y:dy,scale:.85,gaze,speed:init?.75:.05})
 }
 if(J.robot)J.robot(c,{x:supX,y:supY,size:74,role:'supervisor',state:init?'working':'idle',t});
 if(age<2.2){
  const a=step(.07,.85,age),b=step(.91,1.88,age),x=mix(mix(549,451,a),500,b),y=mix(mix(422,466,a)-18*Math.sin(a*PI),527,b);
  seed(c,x,y,12*(1-step(1.9,2.2,age)),t)
 }
}
function draw(c,v){
 const ui=v.treeUI,mem=v.memory||(v.memory={}),m=ui&&ui.m||model(v.tree);
 let age=v.still||ui&&ui.skipped?DURATION+1:Math.max(0,v.age||0);
 let t=v.still?2.62:v.t||0;
 const cam=ui?ui.zoom:fit(),intro=age<DURATION,angle=step(1.75,4.85,age),z=intro?{x:mix(488,500,angle),y:mix(456,350,angle),k:mix(1.53,1,angle)}:cam;
 const activeKey=ui&&(ui.hover||ui.selected),active=m.nodes.get(activeKey),g=active&&active.group;
 const slots=ui?ui.slots:placeGroups(m,fit(),820,574);
 c.save();c.lineCap='round';c.lineJoin='round';
 withCamera(c,intro?z:fit(),()=>layer(c,mem,'back','sky',backdrop));
 for(let i=0;i<5;i++){const x=53+rng(i*73+12)*904,y=21+rng(i*44)*226;gleam(c,x,y,1.6+1.35*(1+Math.sin(t*1.5+i)),i%2?'#d5ebf1':'#b4daff')}
 withCamera(c,z,()=>{
  if(age>1.45){
   const glowTime=step(1.3,2.1,age)*(1-step(2.1,3.4,age));
   glow(c,500,528,49+glowTime*90,'#75ffe4',.15+glowTime*.6);
  }
  if(age>=5.1&&cam.k===1){
   const key=(m.bare?'0':'1')+m.branches.map(b=>b.key+'_'+b.pos[0]+'_'+b.pos[1]+'_'+b.parent+'_'+b.tone).join('|');
   layer(c,mem,'body',key,ctx=>treeBody(ctx,m,DURATION))
  }else treeBody(c,m,age);
  if(!m.bare&&age>4.1){
   for(let i=0;i<22;i++){
    let a=(t*.073+rng(i*36))%1,x=500+(rng(i+22)-.5)*728+Math.sin(a*8+i)*13,y=513-a*439,alpha=step(4.1,5.2,age)*Math.sin(a*PI)*.87;
    c.globalAlpha=alpha;gleam(c,x,y,2+rng(i+43)*2.6,i%4?'#dfff9e':'#a7ecff')
   }
   c.globalAlpha=1
  }
  if(g&&g.branch&&age>4.1)branchLine(c,m,g.branch,t);
  if(age>2.2){
   const q=cubic(m.trunk,clamp((t*.38)%1,0,step(2,3.42,age)));
   glow(c,q[0],q[1],21,'#b1ff8c',.5);dot(c,q[0],q[1],2.5,'#f2ffdf')
  }
  if(intro)actors(c,v,m,ui,age,t,null);
 });
 if(!intro)actors(c,v,m,ui,age,t,g&&slots.get(g.key));
 const show=step(4.45,5.58,age);
 if(show>0){
  for(let a of slots.values()){
   let point=worldPoint(a.g.origin,z),origin=point,deltaX=a.x-origin[0],deltaY=a.y-origin[1],d=Math.hypot(deltaX,deltaY),col=a.g.tone;
   if(d>8){
    const curvePath=[origin,[origin[0]+deltaX*.23,origin[1]+deltaY*.75],[a.x-deltaX*.18,a.y-deltaY*.17],[a.x,a.y]];
    curve(c,curvePath,'#102435b8',5,show);curve(c,curvePath,col+(a.g===g?'ff':'b8'),a.g===g?3.1:1.8,show);
    dot(c,point[0],point[1],3.5,col)
   }
  }
  let i=0;
  for(let a of slots.values()){
   const active=a.g===g,st=clamp(show*1.45-(i++%8)*.055);
   marker(c,a.g,a.x,a.y,st*clamp(a.size/53,.90,2.05)*(active?1.09:1),active,age,t)
  }
 }
 if(ui)ui.markReady(show>=.98);
 c.restore();
}
// Keyed controls preserve keyboard focus and the reading position during
// partial updates. No interval, audio, HTML injection, or network access.
function make(tag,css,text){
 let n=document.createElement(tag);if(css)n.className='jt-canopy-'+css;if(text!=null)n.textContent=text;return n
}
const label=(el,text)=>{el.setAttribute('aria-label',text);el.title=text;return el};
const change=(el,text)=>{if(el.textContent!==text)el.textContent=text};
function control(css,fn,action){
 const el=make('button',css);el.type='button';el.addEventListener('click',fn);if(action)el.dataset.treeAction=action;return el
}
function pict(kind){
 const el=make('i','pict');el.setAttribute('aria-hidden','true');el.dataset.kind=kind;
 el.textContent={branch:'⑂',leaf:'◒',flower:'✿',fruit:'●',sprout:'⚘'}[kind];return el
}
class TreeUI{
 constructor({panel,overlay,emit,invalidate}){
  this.host=panel;this.layer=overlay;this.emit=emit;this.invalidate=invalidate||(()=>{});this.lang='en';this.t=DICT.en;
  this.zoom=fit();this.selected='';this.hover='';this.filter='';this.list=false;this.group='';this.skipped=false;this.ready=false;
  this.slots=new Map();this.hit=new Map();this.toggles=new Map();this.rows=new Map();this.m=model({});this.width=0;this.height=0;
  this.wrapper=make('div','panel');this.overlay=make('div','overlay');this.overlay.hidden=true;this.overlay.setAttribute('role','group');
  this.tool=make('div','zoom');this.tool.setAttribute('role','group');
  this.out=control('zoom-btn',()=>this.scale(-1),'zoom-out');this.out.textContent='−';
  this.fit=control('fit',()=>this.scale(0),'fit');this.in=control('zoom-btn',()=>this.scale(1),'zoom-in');this.in.textContent='+';
  this.toggle=control('toggle',()=>this.showList(!this.list),'list');
  this.tool.append(this.out,this.fit,this.in,this.toggle);
  this.state=make('p','state');this.state.setAttribute('role','status');
  this.filters=make('div','types');this.filters.setAttribute('role','group');
  for(const kind of Object.keys(TYPES)){
   const b=control('type',()=>this.kind(kind),'filter-'+kind);const lab=make('span','type-label'),val=make('b','count');
   b.append(pict(kind),lab,val);b.style.setProperty('--node',COLORS[kind]);this.toggles.set(kind,{b,lab,val});this.filters.append(b)
  }
  this.detail=make('section','detail');this.detail.setAttribute('aria-live','polite');this.detail.setAttribute('aria-atomic','true');
  this.detach=control('close',()=>this.clearSelection(),'clear');this.detach.textContent='×';
  this.detailBody=make('div','body');this.detail.append(this.detach,this.detailBody);
  this.listHeader=make('div','list-head');this.count=make('span','size');this.showAll=control('clear',()=>this.showList(true),'all');this.listHeader.append(this.count,this.showAll);
  this.items=make('div','items');this.items.setAttribute('role','group');
  this.hint=make('div','hint');this.guide=make('details','guide');this.summary=make('summary','summary');this.legend=make('p','legend');this.guide.append(this.summary,this.legend);
  this.facts=['profile','roots'].map(key=>{
   const box=make('p','legend'),name=make('b','field'),copy=make('span','value');
   box.append(name,copy);this.guide.append(box);return {key,box,name,copy}
  });
  this.tip=make('div','tip');this.tip.hidden=true;this.tip.setAttribute('aria-hidden','true');
  this.wrapper.append(this.tool,this.state,this.filters,this.detail,this.listHeader,this.items,this.hint,this.guide);
  panel.append(this.wrapper);this.overlay.append(this.tip);overlay.append(this.overlay);
  this.onResize=()=>{if(!this.dead&&this.layer.clientWidth&&this.layer.clientHeight)this.layout(false)};
  if(typeof ResizeObserver!=='undefined'){this.ro=new ResizeObserver(this.onResize);this.ro.observe(overlay)}else window.addEventListener('resize',this.onResize);
  this.overlay.addEventListener('keydown',e=>this.key(e));
  this.overlay.addEventListener('pointerdown',e=>{
   if(e.target!==this.overlay||this.zoom.k<=1||e.button!==0)return;
   this.drag={id:e.pointerId,x:e.clientX,y:e.clientY,z:{...this.zoom}};this.overlay.setPointerCapture(e.pointerId)
  });
  this.overlay.addEventListener('pointermove',e=>{
   if(!this.drag||this.drag.id!==e.pointerId)return;const a=this.drag,dx=(e.clientX-a.x)*1000/this.width/this.zoom.k,dy=(e.clientY-a.y)*700/this.height/this.zoom.k;
   this.pan(a.z.x-dx,a.z.y-dy)
  });
  for(const name of ['pointerup','lostpointercapture','pointercancel'])this.overlay.addEventListener(name,()=>{this.drag=null});
 }
 getTitle(rec){return str(rec.raw.title,this.lang)||this.t[rec.kind]}
 getGroup(g){
  const branch=g.branch?this.getTitle(g.branch):'';
  if(g.items.length===1)return this.t[g.kind]+' · '+this.getTitle(g.first);
  return g.items.length+' '+this.t[TYPES[g.kind]]+(branch?' · '+branch:'')
 }
 update(v){
  if(this.dead)return;const dict=DICT[v.lang]||DICT.en;this.lang=v.lang;this.t=dict;this.noCanvas=!!v.noCanvas;
  const session=v.search&&v.search.runId||null,changed=this.session!==session||this.memory!==v.memory;
  if(this.session!==session){this.list=this.noCanvas;this.group=this.selected=this.filter='';this.items.scrollTop=0}
  this.session=session;this.memory=v.memory;
  if(changed){this.skipped=false;this.ready=false;this.hover='';this.tip.hidden=true;this.zoom=fit();this.markReady(false);this.slots.clear()}
  this.m=model(v.tree);if(this.noCanvas)this.list=true;
  if(!this.m.nodes.has(this.selected))this.selected='';
  if(!this.m.nodes.has(this.hover))this.hover='';
  if(!this.m.groups.has(this.group))this.group='';
  if(this.filter&&!this.m.rows.some(n=>n.kind===this.filter))this.filter='';
  this.overlay.setAttribute('aria-label',dict.label);this.tool.setAttribute('aria-label',dict.zoom);this.items.setAttribute('aria-label',dict.label);this.filters.setAttribute('aria-label',dict.overview);
  label(this.out,dict.smaller);label(this.in,dict.larger);label(this.fit,dict.fitAlt);change(this.fit,dict.fit);label(this.detach,dict.close);
  change(this.summary,dict.help);change(this.legend,dict.legend);change(this.showAll,dict.allItems);
  let state=this.m.tree.hired?dict.hired:([ 'insufficient','failed','empty','searching' ].includes(this.m.status)?dict[this.m.status]:'');
  const missing=str(this.m.tree.missing,this.lang);if(missing)state+=(state?' ':'')+missing;
  change(this.state,state);this.state.hidden=!state;this.tool.hidden=this.noCanvas||this.m.rows.length===0;
  let hasProfile=false;
  for(const p of this.facts){
   const content=str(this.m.tree[p.key],this.lang);p.box.hidden=!content;if(content)hasProfile=true;
   change(p.name,dict[p.key]);change(p.copy,content)
  }
  this.filters.hidden=!this.m.rows.length;this.guide.hidden=!this.m.rows.length&&!hasProfile;
  for(const [kind,row] of this.toggles){
   const n=this.m.rows.filter(ent=>ent.kind===kind).length;row.b.hidden=n===0;change(row.lab,this.t[TYPES[kind]]);change(row.val,String(n))
  }
  // No focus loss when a later page appends to an already visible list.
  if(this.list)this.syncRows();this.refresh();this.layout(!changed);
  if(this.noCanvas){this.markReady(false);this.overlay.hidden=true}
  if(v.still||this.skipped||v.age>=DURATION)this.markReady(!this.noCanvas)
 }
 markReady(value){
  const yes=!!value&&!this.noCanvas;
  if(this.ready===yes&&this.overlay.hidden===!yes)return;
  this.ready=yes;this.overlay.hidden=!yes
 }
 skip(){this.skipped=true;this.markReady(true);this.invalidate()}
 layout(preserve){
  if(this.dead)return;
  const w=this.layer.clientWidth||this.width||760,h=this.layer.clientHeight||this.height||w*.7;
  const stable=preserve&&Math.abs(w-this.width)<1&&Math.abs(h-this.height)<1;
  this.width=w;this.height=h;
  this.overlay.style.setProperty('--canopy-hit',Math.max(44,Math.round(48*w/1000))+'px');
  this.slots=placeGroups(this.m,this.zoom,w,h,stable?this.slots:null);
  change(this.hint,this.slots.size<this.m.groups.size?this.t.dense:this.t.start);
  this.out.disabled=this.zoom.k<=1;this.in.disabled=this.zoom.k>=3.5;
  this.overlay.classList.toggle('jt-canopy-moving',this.zoom.k>1);
  label(this.fit,this.t.fitAlt+' · '+Math.round(this.zoom.k*100)+'%');
  for(const [k,b] of this.hit)if(!this.slots.has(k)){b.remove();this.hit.delete(k)}
  for(const [key,p] of this.slots){
   let b=this.hit.get(key);
   if(!b){
    b=control('node',()=>this.activateGroup(key));b.dataset.treeGroup=key;
    b.addEventListener('focus',()=>this.preview(key));b.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')this.preview(key)});
    b.addEventListener('blur',()=>this.hideTip());b.addEventListener('pointerleave',()=>{if(document.activeElement!==b)this.hideTip()});
    this.hit.set(key,b);this.overlay.append(b)
   }
   b.dataset.treeKind=p.g.kind;b.dataset.treeId=String(p.g.first.id);
   b.style.left=(p.x/10)+'%';b.style.top=(p.y/7)+'%';
   b.setAttribute('aria-label',this.getGroup(p.g)+(p.g.items.length>1?' · '+this.t.group:''));
   b.setAttribute('aria-pressed',String(p.g.items.some(n=>this.selected===n.key)));
  }
  this.invalidate()
 }
 preview(key){
  const p=this.slots.get(key);if(!p)return;
  this.hover=p.g.first.key;change(this.tip,this.getGroup(p.g));this.tip.hidden=false;
  const bound=Math.min(141,this.width*.42);
  this.tip.style.left=clamp(p.x*this.width/1000,bound,this.width-bound)+'px';
  this.tip.style.top=p.y*this.height/700+(p.y<215?28:-28)+'px';
  this.tip.style.transform=p.y<215?'translate(-50%,0)':'translate(-50%,-100%)';this.invalidate()
 }
 hideTip(){this.hover='';this.tip.hidden=true;this.invalidate()}
 key(e){
  if(e.key==='Escape'){this.hideTip();return}
  if(e.key==='+'||e.key==='='||e.key==='-'||e.key==='0'){e.preventDefault();this.scale(e.key==='0'?0:e.key==='-'?-1:1);return}
  const dirs={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
  const d=dirs[e.key],p=this.slots.get(e.target.dataset.treeGroup);if(!d||!p)return;
  e.preventDefault();
  let best=null,score=1e6;
  for(const [key,o] of this.slots){
   const dx=o.x-p.x,dy=o.y-p.y,dot=dx*d[0]+dy*d[1];if(dot<1)continue;
   const q=Math.hypot(dx,dy)+Math.abs(dx*d[1]-dy*d[0])*1.4;if(q<score){best=key;score=q}
  }
  if(best)this.hit.get(best).focus();else if(this.zoom.k>1)this.pan(this.zoom.x+d[0]*80,this.zoom.y+d[1]*80)
 }
 pan(x,y){
  const z=this.zoom,k=z.k;z.x=clamp(x,500/k,1000-500/k);z.y=clamp(y,350/k,700-350/k);this.tip.hidden=true;this.layout(false)
 }
 scale(delta){
  this.skip();const target=this.m.nodes.get(this.selected)||this.m.nodes.get(this.hover);
  const focus=target?target.group.pos:[this.zoom.x,this.zoom.y];
  if(!delta)this.zoom=fit();
  else this.zoom.k=clamp(this.zoom.k*(delta>0?1.55:1/1.55),1,3.5);
  this.pan(focus[0],focus[1])
 }
 activateGroup(key){
  const g=this.m.groups.get(key);if(!g)return;
  if(g.items.length===1){
   this.select(g.kind,g.first.id);
   if(!this.dead&&window.innerWidth<=850&&this.detail.scrollIntoView)this.detail.scrollIntoView({block:'nearest',inline:'nearest'});
   return
  }
  this.hideTip();this.skip();this.group=key;this.list=true;this.filter='';this.selected='';this.syncRows();this.refresh();
  const dest=this.rows.get(g.first.key);if(dest)dest.el.focus()
 }
 select(kind,id){
  if(this.dead)return false;
  const n=this.m.nodes.get(ident(kind,id));if(!n)return false;
  this.skip();this.selected=n.key;this.hover='';this.tip.hidden=true;
  if(!this.noCanvas&&!this.slots.has(n.group.key)){
   if(this.zoom.k===1)this.zoom.k=1.55;
   this.pan(...n.group.pos)
  }
  this.refresh();
  const branchId=n.kind==='branch'?n.id:n.raw.branchId;
  this.emit(EVENTS[kind],{id:n.id,kind,branchId:branchId==null?null:branchId});return true
 }
 clearSelection(){
  const n=this.m.nodes.get(this.selected);this.selected='';this.hover='';this.refresh();this.invalidate();
  const b=n&&(this.list&&this.rows.has(n.key)?this.rows.get(n.key).el:this.hit.get(n.group.key));if(b)b.focus()
 }
 kind(kind){
  const match=this.list&&this.filter===kind;
  this.filter=match?'':kind;this.group='';this.list=!match||this.noCanvas;
  this.selected='';this.skip();if(this.list)this.syncRows();this.refresh()
 }
 showList(on){
  this.list=on||this.noCanvas;this.group='';this.filter='';if(this.list)this.syncRows();this.refresh();this.invalidate()
 }
 syncRows(){
  for(const [key,row] of this.rows)if(!this.m.nodes.has(key)){row.el.remove();this.rows.delete(key)}
  for(const n of this.m.rows){
   let row=this.rows.get(n.key);
   if(!row){
    const el=control('entry',()=>this.select(n.kind,n.id)),main=make('span','entry-copy'),title=make('strong','entry-title'),sub=make('span','entry-sub');
    el.dataset.treeId=String(n.id);el.dataset.treeKind=n.kind;el.style.setProperty('--node',COLORS[n.kind]);
    main.append(title,sub);el.append(pict(n.kind),main);this.items.append(el);
    const enter=()=>{this.hover=n.key;this.invalidate()},exit=()=>{this.hover='';this.invalidate()};
    el.addEventListener('focus',enter);el.addEventListener('blur',exit);el.addEventListener('pointerenter',enter);el.addEventListener('pointerleave',exit);
    row={el,title,sub};this.rows.set(n.key,row)
   }
   const parent=this.m.nodes.get(n.parent),sub=[this.t[n.kind],str(n.raw.company||n.raw.provider,this.lang),parent?this.getTitle(parent):''].filter(Boolean).join(' · ');
   change(row.title,this.getTitle(n));change(row.sub,sub)
  }
 }
 refresh(){
  const t=this.t,n=this.m.nodes.get(this.selected);
  change(this.toggle,this.list?t.tree:t.list);this.toggle.setAttribute('aria-pressed',String(this.list));
  this.items.hidden=this.listHeader.hidden=!this.list||!this.m.rows.length;
  this.showAll.hidden=!this.group&&!this.filter;
  this.hint.hidden=this.list||!!n||!this.m.rows.length;
  for(const [kind,row] of this.toggles)row.b.setAttribute('aria-pressed',String(this.list&&this.filter===kind));
  for(const [k,b] of this.hit){const q=this.m.groups.get(k);b.setAttribute('aria-pressed',String(!!q&&q.items.some(a=>a.key===this.selected)))}
  let visible=0;
  if(this.list)for(const [k,row] of this.rows){
   const rec=this.m.nodes.get(k);if(!rec)continue;
   let shown=(!this.filter||rec.kind===this.filter)&&(!this.group||rec.group.key===this.group);
   row.el.hidden=!shown;if(shown)visible++;row.el.setAttribute('aria-pressed',String(this.selected===k))
  }
  change(this.count,visible+' '+(visible===1?t.item:t.items));
  this.detail.hidden=!n;
  if(n){
   const raw=n.raw,parent=this.m.nodes.get(n.parent),parts=[
    [t.role,parent?this.getTitle(parent):''],[t.company,raw.company],[t.provider,raw.provider],[t.location,raw.location],
    ['',raw.description||raw.summary], [t.req,raw.requirements||raw.mandatory],[t.proof,raw.evidence],
    [t.practice,raw.practice||raw.howToPractice],['',n.uncertain?t.noData:'']
   ].map(p=>[p[0],str(p[1],this.lang)]).filter(p=>!!p[1]);
   const sig=JSON.stringify([this.lang,n.key,this.getTitle(n),parts]);
   if(sig!==this.detailSig){
    this.detailSig=sig;this.detailBody.textContent='';
    this.detail.style.setProperty('--node',COLORS[n.kind]);
    this.detailBody.append(make('span','kind',t[n.kind]),make('strong','title',this.getTitle(n)));
    for(const [name,value] of parts){let d=make('p','pair');if(name)d.append(make('b','field',name+' '));d.append(make('span','value',value));this.detailBody.append(d)}
   }
  }
 }
 destroy(){
  if(this.dead)return;this.dead=true;
  if(this.ro)this.ro.disconnect();else window.removeEventListener('resize',this.onResize);
  this.overlay.remove();this.wrapper.remove();this.rows.clear();this.hit.clear();this.slots.clear();this.toggles.clear();
  this.memory=null;this.m=null;this.invalidate=()=>{};this.emit=()=>{};
 }
}
J.scenes.results={draw,duration:DURATION};J.TreeUI=TreeUI;
})(window.JT);
