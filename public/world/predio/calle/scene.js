const RECEPTION=window.jobTreeReceptionLayout;
const jtLuxorPreview = new URLSearchParams(location.search).get("texturas")==="luxor";
'use strict';
(()=>{
const U=id=>document.getElementById(id),V=(x,y,z)=>new THREE.Vector3(x,y,z), clamp=THREE.MathUtils.clamp, lerp=THREE.MathUtils.lerp, TAU=Math.PI*2;
const canvas=U('scene');let renderer;
try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});}
catch(e){U('error').hidden=false;U('error').textContent='Este recorrido necesita WebGL. Abrí el archivo en Chrome, Edge o Firefox con aceleración gráfica habilitada.';return;}
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.77;
const scene=new THREE.Scene();scene.background=new THREE.Color('#738a8f');scene.fog=new THREE.FogExp2('#5b6e74',.011);
const camera=new THREE.PerspectiveCamera(63,1,.04,80);scene.add(camera);camera.rotation.order='YXZ';
const mats={};
function mat(c){return mats[c]??=new THREE.MeshStandardMaterial({color:c,roughness:.76,metalness:.03});}
function random(seed){return()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
function material(kind){
 const n=192, cv=document.createElement('canvas');cv.width=cv.height=n;const cc=cv.getContext('2d');
 const normal=document.createElement('canvas');normal.width=normal.height=n;const cn=normal.getContext('2d');
 const rough=document.createElement('canvas');rough.width=rough.height=n;const cr=rough.getContext('2d');
 const p=cc.createImageData(n,n),q=cn.createImageData(n,n),r=cr.createImageData(n,n),rand=random({floor:29,controlFloor:61,officeFloor:43,wood:113,metal:97,plaster:19,wall:221}[kind]??121);
 const m=kind==='metal',w=kind==='wood',f=kind.endsWith('Floor')||kind==='floor',office=kind==='officeFloor',con=kind==='controlFloor';
 const base=({floor:[75,91,97],controlFloor:[106,126,128],officeFloor:[169,149,116],metal:[67,93,108],plaster:[170,166,148],wall:[99,123,125],wood:[143,89,46]})[kind]??[110,128,126];
 const map=new Float32Array(n*n),albedo=new Float32Array(n*n),roughness={floor:201,controlFloor:228,officeFloor:171,metal:150,plaster:238,wall:222,wood:162}[kind]??220;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=y*n+x,u=x/n,v=y/n,grain=rand()-.5;
  const vein=Math.sin(v*TAU*10+.65*Math.sin(u*TAU)+.33*Math.sin(u*TAU*3)+.10*Math.sin(u*TAU*9));
  const speck=Math.sin(u*TAU*7+Math.cos(v*TAU*4))*Math.cos(v*TAU*5+Math.sin(u*TAU*6));
  const row=Math.floor(y/24),end=(x+[0,70,128,37,100,154,52,117][row])%n;
  const groove=Math.cos(u*TAU*7),j=office?Math.min(y%24,23-y%24,end,n-1-end):Math.min(x,y,n-1-x,n-1-y);
  let h=(m?.5+.33*groove:office||w?.5+.11*vein:.53+(con?.033:.048)*speck)+grain*(m?.09:con?.115:.15);
  let a=m?(25*groove+5*grain+6*Math.sin(v*TAU)):office||w?(vein*(office?5:9)+grain*10+4*Math.sin(v*TAU*27+Math.sin(u*TAU*5))+(office?[4,-6,1,-9,6,-3,0,3][row]:0)):(speck*(con?7:f?14:5)+grain*(f?19:13));
  if(f&&j<2){a-=office?23:26;h-=.16;}
  if(con&&(((x*19+y*29)%103===0)||grain<-.483))a+=24;
  if(kind==='floor'&&grain<-.462)a+=17;
  map[i]=h;albedo[i]=a;
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=y*n+x,k=i*4;
  for(let j=0;j<3;j++)p.data[k+j]=base[j]+albedo[i];
  q.data[k]=128+(map[y*n+(x+n-1)%n]-map[y*n+(x+1)%n])*(m?146:72);
  q.data[k+1]=128+(map[((y+1)%n)*n+x]-map[((y+n-1)%n)*n+x])*(m?50:72);
  q.data[k+2]=249;r.data[k]=237;r.data[k+1]=roughness+(map[i]-.5)*24;r.data[k+2]=m?108:10;
  p.data[k+3]=q.data[k+3]=r.data[k+3]=255;
 }
 cc.putImageData(p,0,0);cn.putImageData(q,0,0);cr.putImageData(r,0,0);
 const tex=(im,col=false)=>{const t=new THREE.CanvasTexture(im);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());if(col)t.encoding=THREE.sRGBEncoding;return t;};
 const orm=tex(rough);
 return {map:tex(cv,true),normalMap:tex(normal),roughnessMap:orm,metalnessMap:orm,aoMap:orm,roughness:1,metalness:m?.28:.035,normalScale:new THREE.Vector2(m?.85:.58,m?.85:.58)};
}
const surfaces=Object.fromEntries(['floor','metal','wall','officeFloor','controlFloor','plaster','wood'].map(k=>[k,new THREE.MeshStandardMaterial({...material(k),side:THREE.DoubleSide})]));
function tile(kind,w,h){
 const g=new THREE.PlaneGeometry(w,h),uv=g.attributes.uv,t=kind==='floor'?2.65:kind==='metal'?2.75:kind==='wood'?1.7:kind==='officeFloor'?2.96:kind==='controlFloor'?1.76:2.46;
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/t,uv.getY(i)*h/t);g.setAttribute('uv2',uv.clone());return new THREE.Mesh(g,surfaces[kind]);
}
const obstacles=[];
function box(x,y,z,w,h,d,c,parent=scene,solid=false){
 let b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),typeof c==='string'?mat(c):c);b.position.set(x,y,z);parent.add(b);
 if(solid)obstacles.push([x-w/2,x+w/2,z-d/2,z+d/2]);return b;
}
function plane(kind,x,y,z,w,h,rx=0,ry=0){let m=tile(kind,w,h);m.position.set(x,y,z);m.rotation.set(rx,ry,0);scene.add(m);}
function glow(c,p=1){return new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(p)});}
const yellow='#ce922f',dark='#314653',dark2='#202b34',accent='#9aadb0',glass=new THREE.MeshStandardMaterial({color:'#88b9ba',transparent:true,opacity:.18,depthWrite:false,roughness:.16});
function bounds(x,y,z,w,h,d,kind='wall'){
 let solid=box(x,y,z,w,h,d,'#64777e',scene,true);
 if(d>.7){plane(kind,x-w/2-.002,y,z,d,h,0,Math.PI/2);plane(kind,x+w/2+.002,y,z,d,h,0,Math.PI/2);}
 if(w>.7){plane(kind,x,y,z-d/2-.003,w,h);plane(kind,x,y,z+d/2+.003,w,h);}
 return solid;
}
function sign(str,x,y,z,w=2,h=.42,yaw=0,fg='#ddfca2',bg='#20333c'){
 const c=document.createElement('canvas');c.width=640;c.height=128;let p=c.getContext('2d');p.fillStyle=bg;p.fillRect(0,0,640,128);
 p.fillStyle=fg;p.fillRect(15,24,12,80);p.font='900 64px system-ui';p.textBaseline='middle';p.fillText(str,50,65,566);
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;
 const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}));o.position.set(x,y,z);o.rotation.y=yaw;scene.add(o);return o;
}
const sky=new THREE.HemisphereLight('#e7f1ff','#53483c',.55);scene.add(sky);
const sun=new THREE.DirectionalLight('#fff0dc',1.13);sun.position.set(-5,7,-2);scene.add(sun);
const rim=new THREE.DirectionalLight('#adc6e5',.33);rim.position.set(-3,5,-8);scene.add(rim);
plane('floor',0,-.014,-9,14,26,-Math.PI/2);
plane('officeFloor',0,-.009,-1.11,13.75,9.55,-Math.PI/2);
plane('controlFloor',0,-.009,-9.15,13.75,6.45,-Math.PI/2);
bounds(-7,1.85,-9,.2,3.7,26,'metal');// Keep the east wall on both sides of the enclosed Sales staircase opening.
bounds(7,1.85,-11.21,.2,3.7,21.58,'metal');
bounds(7,1.85,2.89,.2,3.7,2.22,'metal');
bounds(-4.122,1.85,3.8,5.755,3.7,.2,'plaster');bounds(4.29,1.85,3.8,5.67,3.7,.2,'plaster');box(.16,3.18,3.8,2.84,1.03,.24,'#4c5d5f');bounds(-4.63,1.85,-21.9,4.55,3.7,.2,'metal');bounds(4.63,1.85,-21.9,4.55,3.7,.2,'metal');box(0,3.1,-21.92,4.6,1.16,.25,dark);
const ceiling=new THREE.Group();scene.add(ceiling);box(0,3.82,-12.10,14,.16,19.8,'#70787b',ceiling);
for(let z=-12.8;z>-22;z-=3.7){
 box(z>-2?-2.44:0,3.53,z,z>-2?9.12:13.8,.18,.19,dark,ceiling);
 for(let x of (z>-2?[-4.4,0]:[-4.4,0,4.4])){
  box(x,3.39,z,1.72,.1,.22,dark2,ceiling);
  box(x,3.325,z,1.57,.035,.16,glow('#e7f8f9'),ceiling);
 }
}
for(let z=1.65;z>-19.6;z-=1.05)for(let x of [-1.65,1.65])box(x,.003,z,.04,.008,.66,accent);
for(let z of [-16.5]){for(let x of [4.8]){if(x>0&&z===-8.6)continue;box(x,2.68,z,3.1,.18,.13,dark);box(x,2.62,z,2.9,.06,.12,glow('#d5f4ee'));}}
for(let z of [-12.4]){
 for(let x of [5.12])bounds(x,1.65,z,3.7,3.3,.24,'wall');
 for(let x of [3.1])box(x,1.6,z,.19,3.2,.35,dark2,scene,true);
 box(1.60,2.97,z,3.15,.36,.25,dark2);
 for(let x of [2.88])box(x,.54,z,.08,.72,.34,yellow);
 for(let k=-7;k<=7;k++)box(k*.34,.006,z,.21,.012,.17,k%2===0?yellow:'#363f40');
}
// Area names on physical surfaces, not suspended over the route.
plane('plaster',-6.891,1.73,-4.31,16.15,3.45,0,Math.PI/2);
plane('plaster',6.891,1.73,-6.3825,12.005,3.45,0,-Math.PI/2);
plane('plaster',6.891,1.73,2.7725,1.985,3.45,0,-Math.PI/2);
for(const x of [-6.86,6.86])box(x,.12,-4.31,.038,.19,16.13,'#546162');
const officeFill=new THREE.PointLight('#f5d6ab',2.10,9.6,2);officeFill.position.set(-4.1,2.78,-1.74);scene.add(officeFill);
const controlFill=new THREE.PointLight('#d0def4',1.30,8.5,2);controlFill.position.set(4.5,2.80,-8.9);scene.add(controlFill);
const workA=new THREE.PointLight('#ffdcba',1.28,6.0,2);workA.position.set(-3.5,2.8,-2.9);scene.add(workA);
const workB=new THREE.PointLight('#c9dee9',1.39,6.0,2);workB.position.set(3.5,2.6,-9.2);scene.add(workB);
for(let x of [-5.7,5.7])for(let z of [-1.9,-7.8,-14.6,-19.5]){
 if(z===-7.8)continue;box(x,1.87,z,.13,3.72,.17,'#597178');box(x,.45,z,.15,.7,.19,'#c3a34f');
}




for(let x of [-6.88,6.88])for(let z of [-3.9,-8.2,-10.6,-15.5,-19.5]){
 box(x,2.38,z,.1,.65,1.8,dark);box(x*.995,2.39,z,.035,.55,1.64,glow('#badadf',.77));
}
function desk(x,z){
 box(x,.91,z,2,.13,.84,'#805637',scene,true);
 plane('wood',x,.978,z,1.983,.821,-Math.PI/2);
 box(x,.918,z+.430,1.99,.039,.017,'#b38253');box(x,.874,z+.431,1.99,.014,.017,'#48372d');
 for(let xx of [x-.84,x+.84]){
  box(xx,.44,z,.125,.86,.71,'#354650');box(xx,.065,z,.182,.058,.756,'#232f36');
 }
 box(x+.64,.54,z,.24,.59,.61,'#536167');box(x+.64,.70,z+.313,.245,.026,.022,'#283a43');box(x+.64,.44,z+.313,.245,.026,.022,'#283a43');
 box(x+.64,.635,z+.33,.09,.019,.031,'#aab8b5');box(x+.64,.369,z+.33,.09,.019,.031,'#aab8b5');
 const mx=x+(x<-5?-.56:0);
 box(mx,.99,z-.21,.34,.04,.25,dark2);box(mx,1.12,z-.25,.08,.25,.09,dark2);box(mx,1.35,z-.25,.61,.37,.08,'#202e38');
 box(mx,1.35,z-.20,.55,.31,.012,glow('#72b8b0',.83));
 for(let i=0;i<4;i++)box(mx-.1+i*.065,1.30+i*.026,z-.191,.12,.012,.011,glow(i%2?'#d9ecba':'#9fd9cd'));
 box(x,.992,z+.19,.57,.029,.20,'#40585a');
}
// Keep reception fixtures visible when the overlapping warehouse layer is hidden.
function markReception(object){object.traverse(node=>{node.userData.reception=true;});}
const deskStart=scene.children.length;
desk(-5.45,RECEPTION.deskZ);
const receptionDesk=new THREE.Group();
receptionDesk.name='Lucia desk';
receptionDesk.add(...scene.children.slice(deskStart));
scene.add(receptionDesk);
fuse(receptionDesk);
markReception(receptionDesk);
desk(3.7,-9.37);
bounds(5,1.6,-14.68,3.4,3.2,.22,'metal');

function shelf(x,z){
 for(let s of [-1,1])for(let d of [-1,1])box(x+s*.67,1,z+d*.48,.092,2,.11,'#3f535f');;
 for(let h of [.17,.88,1.58]){
 box(x,h,z,1.5,.085,1.12,'#575249',scene,h<.3);
 box(x,h-.003,z+.56,1.53,.080,.031,'#809397');
 box(x,h+.023,z+.579,1.47,.015,.009,'#b1c0bb');
 }
}
function packageAt(x,y,z,w=.55,h=.44,d=.49,c='#bb9765',parent=scene){
 const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);box(0,0,0,w,h,d,c,g);
 const colored=c==='#456e91';
 const crease=colored?'#2b485e':'#69503b', strip=colored?'#9ab4bb':'#c3a16f';
 box(0,h/2+.003,0,w*.135,.008,d+.004,strip,g);box(0,0,d/2+.004,w*.135,h,.009,strip,g);
 for(const sx of [-1,1]){
  box(sx*(w*.5-.012),h*.48,0,.022,.015,d+.006,crease,g);
  box(sx*(w*.5-.013),0,-d*.50,.022,h+.005,.015,crease,g);
 }
 box(0,-h*.45,d*.5,w*.98,.017,.010,crease,g);
 box(w*.26,h*.22,d/2+.010,w*.22,h*.15,.010,'#c9c0a9',g);return g;
}
for(let x of [5.5])for(let z of [-15.8,-19.2]){
 if(x<0&&z===-19.2)continue;shelf(x,z);for(let h of [.45,1.16,1.8])for(let i of [-1,1])packageAt(x+i*.32,h,z,.55,.40,.65);
}
for(let z of [-7,-11.5,-17])for(let x of [2.45])box(x,.26,z,.11,.52,.11,yellow);
const shutter=new THREE.Group();shutter.position.z=-21.58;scene.add(shutter);
box(0,1.21,0,3.88,2.42,.12,'#5f747b',shutter);for(let i=0;i<12;i++)box(0,.13+.197*i,.09,3.84,.022,.038,'#465a61',shutter);
let gate=box(0,1.12,-21.79,3.93,2.47,.045,glow('#a9c6c9',.78));gate.visible=false;
const lane27=-.91,lane72=.88,loadZ=-18.48,loadY=.78,retX=2.60;
const pkg27=packageAt(lane27,loadY,loadZ,.78,.69,.75,'#456e91');
function cardTexture(big,small,bg,fg='#ffffff'){
 const c=document.createElement('canvas');c.width=512;c.height=320;const t=c.getContext('2d');t.fillStyle=bg;t.fillRect(0,0,512,320);
 t.lineWidth=13;t.strokeStyle=fg;t.strokeRect(11,11,490,298);t.fillStyle=fg;t.textAlign='center';t.font='850 57px system-ui';t.fillText(small,256,90,440);
 t.font='900 173px system-ui';t.fillText(big,256,254,442);
 const map=new THREE.CanvasTexture(c);map.encoding=THREE.sRGBEncoding;map.anisotropy=4;return new THREE.MeshBasicMaterial({map,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-3});
}
function labelPack(g,id,c,w,h,d){
 const material=cardTexture(id,'LOTE',c);
 for(let k=0;k<4;k++){
  const f=new THREE.Mesh(new THREE.PlaneGeometry(k%2?d*.81:w*.81,h*.69),material);
  f.position.set(Math.sin(k*Math.PI/2)*(w/2+.035),.012,Math.cos(k*Math.PI/2)*(d/2+.035));f.rotation.y=k*Math.PI/2;g.add(f);
 }
 const topLabel=new THREE.Mesh(new THREE.PlaneGeometry(w*.67,d*.49),material);
 topLabel.rotation.x=-Math.PI/2;topLabel.position.set(0,h*.5+.010,0);g.add(topLabel);
}
labelPack(pkg27,'27','#15567d',.78,.69,.75);
const rollerGeo=new Map();
function belt(x,z,w,l){
 const rail=x<0?'#466d85':'#8e6149';
 box(x,.32,z,w,.13,l,'#202f38');box(x,.407,z,w-.123,.049,l,'#394951');
 for(const side of [-1,1]){
  const rx=x+side*(w/2-.045);
  box(rx,.49,z,.086,.145,l,rail);
  box(rx,.567,z,.055,.017,l,'#b1bdba');
  box(rx,.440,z,.093,.022,l,'#29383f');
  for(const dz of [-l*.38,0,l*.38]){
   box(x+side*(w*.35),.15,z+dz,.114,.31,.17,'#3d545d');
   box(x+side*(w*.35),.035,z+dz,.195,.057,.254,'#1e2d33');
  }
  for(let k=.4;k<l;k+=1.09)box(rx,.568,z+l/2-k,.031,.018,.035,'#7f9290');
 }
 const g=rollerGeo.get(w)??new THREE.CylinderGeometry(.031,.031,w-.18,8);
 rollerGeo.set(w,g);
 for(let k=.15,i=0;k<l;k+=.22,i++){
  const r=new THREE.Mesh(g.clone(),mat(i%3===0?'#adbbb8':'#829390'));
  r.position.set(x,.444,z+l/2-k);r.rotation.z=Math.PI/2;scene.add(r);
 }
 const front=z+l*.5;
 box(x,.439,front+.022,w*.92,.137,.035,rail);
 box(x,.395,front+.044,w*.40,.028,.012,'#273943');
}
belt(lane72,-19.38,1.17,3.83);
box(1.78,.39,loadZ,2.23,.11,1.0,'#576e76');
for(let i=0;i<7;i++)box(.91+i*.286,.445,loadZ,.073,.021,.91,'#a2b8b0');
box(retX,.23,loadZ,1.13,.37,1.14,'#6b4b37');
 for(const sx of [-1,0,1])box(retX+sx*.35,.385,loadZ,.30,.082,1.12,'#9b6542');
 for(const zz of [-.46,.46])box(retX,.10,loadZ+zz,1.15,.135,.16,'#3c342d');
for(let z of [-17.69,-19.26])box(retX,.012,z,1.24,.024,.046,'#eab866');


// Recepción y oficina: materiales sobrios; los colores funcionales no se reciclan como decoración.
const OFFICE={warm:'#e1ddd2',wood:'#a98258',dark:'#26383b',teal:'#255e62',violet:'#5b4b75',orange:'#a05b25'};
function wallPlate({x,y,z,w,h,yaw=0,code,title,detail='',accent=OFFICE.teal,bg='#f0f2ed',titleColor='#203638',detailColor='#435657',frame='#27383f',stroke='#9ca6a0'}){
 const p=new THREE.Group();p.position.set(x,y,z);p.rotation.y=yaw;scene.add(p);
 box(0,0,0,w,h,.032,frame,p);
 const cv=document.createElement('canvas');cv.width=820;cv.height=Math.max(180,Math.round(820*h/w));
 const g=cv.getContext('2d'),H=cv.height;
 g.fillStyle=bg;g.fillRect(0,0,820,H);g.strokeStyle=stroke;g.lineWidth=4;g.strokeRect(3,3,814,H-6);
 g.fillStyle=accent;g.fillRect(0,0,13,H);
 g.textBaseline='middle';g.fillStyle=accent;g.font='850 '+Math.round(H*.135)+'px system-ui';g.fillText(code,32,H*.23,738);
 g.fillStyle=titleColor;g.font='880 '+Math.round(H*.25)+'px system-ui';g.fillText(title,31,H*(detail?.49:.64),755);
 if(detail){g.fillStyle=detailColor;g.font='650 '+Math.round(H*.128)+'px system-ui';g.fillText(detail,33,H*.78,744);}
 const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;
 const label=new THREE.Mesh(new THREE.PlaneGeometry(w-.024,h-.024),new THREE.MeshBasicMaterial({map:t,toneMapped:false}));label.position.z=.020;p.add(label);
 for(const bx of [-w*.48,w*.48])for(const by of [-h*.435,h*.435])box(bx,by,.031,.022,.022,.017,'#52686c',p);
 return p;
}
function officeWindow(z){
 const x=6.87,span=2.13, y=2.15;
 box(x,y,z,.20,1.40,span+.18,OFFICE.dark);
 box(x-.115,y,z,.018,1.24,span,glow('#c1dfdf',.88));
 box(x-.13,y+.22,z,.020,.19,span,glow('#e4ebe0',.9));
 for(const j of [-span/2,0,span/2])box(x-.16,y,z+j,.085,1.34,.055,'#394b4d');
 for(const yy of [-.65,.65])box(x-.16,y+yy,z,.096,.055,span+.08,'#394b4d');
 box(x-.24,y-.68,z,.26,.055,span+.11,'#b0a18a');
}
for(const z of [.7,-2.45])officeWindow(z);
box(6.80,3.39,-8.95,.07,.20,3.52,'#354a50');
box(6.74,3.394,-8.95,.024,.104,3.38,glow('#d3e4df',.72));
function plants(x,z,s=1){
 const obj=new THREE.Group();obj.position.set(x,0,z);obj.scale.setScalar(s);scene.add(obj);
 box(0,.23,0,.41,.46,.41,'#8a6b52',obj);box(0,.463,0,.37,.026,.37,'#473f2d',obj);
 for(let i=0;i<7;i++){
  const a=i*2.39996,h=.42+(i%4)*.10;
  const leaf=new THREE.Mesh(new THREE.SphereGeometry(1,8,5),mat(i%2?'#42705a':'#6e8658'));
  leaf.scale.set(.087,h*.65,.053);leaf.position.set(Math.cos(a)*.21,.49+h*.57,Math.sin(a)*.21);
  leaf.rotation.set(Math.sin(a)*.68,0,Math.cos(a)*.68);obj.add(leaf);
 }
}
plants(5.45,-4.65,.92);plants(5.98,-11.25,.93);





// El propio lector ya lleva «FICHAJE» sobre su carcasa; no repetirlo en un poste alto.
// Identidad local en el frente de madera del mostrador, fuera del eje del lector.
box(-5.45,.911,RECEPTION.deskZ+.442,1.49,.118,.024,'#304547');
sign('RECEPCIÓN',-5.45,.911,RECEPTION.deskZ+.458,1.45,.106,0,'#eceee3','#304547');
// Dintel de ingreso a Control. z=-5.715 queda delante del acabado violeta del travesaño.


// El indicador fijo del muelle se ancla al paño derecho, nunca al recorrido de la cortina.
box(3.45,2.59,-21.763,1.83,.26,.025,'#284146');
sign('03 / MUELLE 04',3.45,2.59,-21.748,1.80,.229,0,'#e1f2e9','#284146');
wallPlate({x:2.60,y:.31,z:-17.876,w:1.12,h:.24,code:'R-01 / CONTROL',title:'Retención',accent:OFFICE.orange});
// La ficha empieza bien pasada la jamba, a la derecha del monitor (otro eje, otra escala).
wallPlate({x:6.852,y:1.68,z:-11.49,w:1.18,h:.52,yaw:-Math.PI/2,code:'SOP AUR-D04 / REV 01',title:'Regla de carga',detail:'Identificá · Verificá · Registrá',accent:OFFICE.violet,bg:'#e1ddd2'});
wallPlate({x:-6.731,y:1.67,z:-.85,w:1.68,h:.70,yaw:Math.PI/2,code:'JOBTREE / PREVENCIÓN',title:'Seguridad y EPP',detail:'Consultá la señalización de cada sector',accent:'#edc487',bg:'#302735',titleColor:'#fff4e9',detailColor:'#e9d9cc',stroke:'#9b7456'});

// Acceso físico: abertura real en la fachada, dos hojas vidriadas y vereda caminable.
const accessZ=3.80,accessCenter=.16,accessHalf=1.42;
function entranceLeaf(side){
 const w=1.42,h=2.51,leaf=new THREE.Group();scene.add(leaf);
 const thickness=.067,frame='#2c444c';
 for(const x of [-w*.5,w*.5])box(x,h*.5,0,.058,h,thickness,frame,leaf);
 for(const y of [.05,h-.036])box(0,y,0,w,.067,thickness,frame,leaf);
 box(0,1.145,0,w,.061,thickness,'#47777a',leaf);
 box(0,1.145,.045,w-.074,.035,.020,glow('#80ada8',.83),leaf);
 box(0,1.145,-.045,w-.074,.035,.020,glow('#80ada8',.83),leaf);
 box(0,1.255,0,w-.092,2.34,.027,glass,leaf);
 for(const z of [-.067,.067])box(-side*.57,1.09,z,.041,.23,.045,'#afbeb6',leaf);
 leaf.position.set(accessCenter+side*.71,0,accessZ);return leaf;
}
const entranceLeaves=[entranceLeaf(-1),entranceLeaf(1)];
let accessOpen=0,insideNow=false,accessNeverMarked=true;
function resetAccess(){
 accessOpen=0;insideNow=false;accessNeverMarked=true;
 for(let i=0;i<2;i++)entranceLeaves[i].position.x=accessCenter+(i?1:-1)*.71;
}
function tickAccess(dt){
 const to=(!paused&&Math.abs(px-accessCenter)<2.47&&Math.abs(pz-accessZ)<2.23)||!!arrival&&clock-arrival.at>.17&&pz>1.68?1:0;
 accessOpen=lerp(accessOpen,to,Math.min(1,dt*(to?7.9:4.2)));
 for(let i=0;i<2;i++)entranceLeaves[i].position.x=accessCenter+(i?1:-1)*(.71+1.40*accessOpen);
 const now=pz<accessZ-.22;
 if(now!==insideNow){
  insideNow=now;
  if(now&&phase===0&&!badge&&accessNeverMarked){accessNeverMarked=false;if(!arrival)U('goal').textContent='Fichá con tu credencial para iniciar el turno.';}
 }
 if(location.hash==='#qa'){canvas.dataset.entryDoor=accessOpen.toFixed(3);canvas.dataset.inside=String(insideNow);}
}
function entryBlocked(x,z){return Math.abs(z-accessZ)<.26&&Math.abs(x-accessCenter)+.22>1.40*accessOpen&&Math.abs(x-accessCenter)<accessHalf+.21;}
box(accessCenter,2.67,accessZ,3.15,.22,.27,'#304650');
box(accessCenter,2.535,accessZ,2.84,.10,.20,'#798b89');
for(const x of [accessCenter-accessHalf,accessCenter+accessHalf]){
 box(x,1.31,accessZ,.14,2.64,.28,'#334b51');
 for(const z of [accessZ-.17,accessZ+.17])box(x,1.34,z,.09,2.56,.035,'#7a8f8d');
}
box(accessCenter,.008,accessZ,2.85,.027,.34,'#647476');
plane('controlFloor',0,-.020,6.07,9.8,4.76,-Math.PI/2);
box(accessCenter,.010,3.13,2.63,.028,.78,'#263b43');
for(const x of [-3.70,3.70]){
 box(x,.14,5.97,.32,.28,4.47,'#82918e',scene,true);
 for(const z of [4.45,6.55])box(x,.61,z,.12,.81,.13,'#64787b',scene,true);
}
for(const x of [-2.03,2.34]){

 box(x,.24,5.53,.37,.48,.35,'#505d58',scene,true);
}


box(.16,.10,8.02,7.51,.18,.28,'#738787',scene,true);
plane('floor',0,-.035,16.32,33.6,16.86,-Math.PI/2);
plane('controlFloor',.16,-.029,11.0,6.97,5.92,-Math.PI/2);
for(let x of [-4.22,4.53]){
 box(x,.21,9.52,2.26,.44,1.73,'#758278');box(x,.437,9.52,2.18,.019,1.64,'#6b795d');
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.073,.123,2.21,7),mat('#786759'));trunk.position.set(x,.99,9.63);scene.add(trunk);
 for(const j of [-1,0,1]){
  const leaf=new THREE.Mesh(new THREE.IcosahedronGeometry(.91,1),mat(j===0?'#75927a':'#879b75'));leaf.position.set(x+j*.43,2.12+Math.abs(j)*.29,9.60-j*.16);leaf.scale.set(1.02,1.22,.80);scene.add(leaf);
 }
}
box(-7.4,1.65,17.89,7.0,3.3,.28,'#b7beb4');
box(8.2,1.80,18.38,7.16,3.6,.28,'#a7b7b2');
for(const x of [-9.7,-7.1,-4.5,5.8,8.2,10.7]){
 box(x,1.89,x<0?17.68:18.17,1.2,1.1,.21,'#788e8d');box(x,1.91,x<0?17.55:18.04,1.05,.91,.023,glow('#a2bfbd',.68));
}
for(let x=-2.35;x<3.2;x+=.62){box(x,.81,15.81,.062,1.61,.082,'#6b8281');}
for(const y of [.45,.89,1.32])box(.14,y,15.81,5.26,.058,.064,'#738986');
const morning=new THREE.PointLight('#e1eaff',3.4,9,2);morning.position.set(.30,2.91,6.43);scene.add(morning);
wallPlate({x:.16,y:2.84,z:4,w:2.31,h:.39,code:'PREDIO AURORA',title:'Entrada principal'});


// Sector lateral de Recepción que antes estaba vacío: mobiliario fuera del eje de circulación.
function visitorChair(x,z){
 const seat='#446870',edge='#293e43';
 box(x,.47,z,.64,.12,.61,seat,scene,true);
 box(x+.29,.78,z,.12,.59,.63,seat);
 for(const dx of [-.245,.245])for(const dz of [-.24,.24])box(x+dx,.235,z+dz,.058,.44,.056,edge);
 box(x,.64,z-.305,.66,.050,.045,'#9d8b6d');box(x,.64,z+.305,.66,.050,.045,'#9d8b6d');
}







const stopArm=new THREE.Group();stopArm.position.set(1.49,.55,-20.02);scene.add(stopArm);
box(-.61,0,0,1.23,.13,.145,'#e24236',stopArm);
for(let k=0;k<3;k++)box(-.23-.35*k,0,.079,.115,.133,.016,'#ffe1bd',stopArm);
box(1.49,.39,-20.02,.16,.81,.26,'#6b4a3e');
const truck=new THREE.Group();truck.position.set(0,0,-22.0);scene.add(truck);
box(0,.33,-1.30,3.46,.66,2.63,'#65838e',truck);
box(0,.524,-1.29,2.95,.036,2.54,'#a9aa8f',truck);
for(let x of [-1.60,1.60]){
 box(x,1.36,-1.29,.15,1.99,2.58,'#a0bec7',truck);
 box(x,.79,.021,.22,.6,.13,'#7f9ba2',truck);
 box(x,.47,.092,.21,.14,.045,glow('#ff7771'),truck);
}
const truckRoof=box(0,2.35,-1.3,3.39,.16,2.63,'#93a5a4',truck);
box(0,1.45,-2.59,3.24,1.8,.08,'#75919a',truck);
box(0,.38,.045,3.07,.14,.12,'#7b8a82',truck);
box(0,.28,.058,2.90,.09,.10,'#978160',truck);
const stamp=new THREE.PointLight('#bde78f',.55,6,2);stamp.position.set(0,2.7,-21.0);scene.add(stamp);

const palletX=.88,palletZ=-18.57;
for(let i=0;i<5;i++)box(palletX-.46+i*.23,.08,palletZ, .19,.11,.9,'#9d7b56');

const clipboard=new THREE.Group();clipboard.position.set(3.18,.985,-9.075);clipboard.rotation.x=-.21;clipboard.scale.set(1.40,1.40,1.40);scene.add(clipboard);
box(0,.025,-.043,.43,.055,.28,'#443a2e',clipboard);
box(0,.273,0,.48,.55,.045,'#826040',clipboard);
const sheet=box(0,.273,.028,.414,.48,.012,'#f3ecd5',clipboard);
box(0,.538,.043,.172,.037,.028,'#536565',clipboard);
const MANIFEST=Object.freeze({
 document:'REGISTRO OPERATIVO AUR-D04 · REV 01',
 head:'PLANILLA DE DESPACHO', dock:'MUELLE 04',
 rows:[
  {lot:'27',status:'AUTORIZADO',permission:'Puede salir',destination:['CAMIÓN 04'],ink:'#17476a',paper:'#e2edf3'},
  {lot:'72',status:'RETENIDO',permission:'No puede salir',destination:['ÁREA DE','RETENCIÓN'],ink:'#824819',paper:'#f9ecd4'}
 ]
});
const sheetCanvas=document.createElement('canvas');sheetCanvas.width=600;sheetCanvas.height=772;
const sc=sheetCanvas.getContext('2d');
function drawManifest(focus=-1){
 sc.fillStyle='#fff8e8';sc.fillRect(0,0,600,772);
 sc.strokeStyle='#8f8c77';sc.lineWidth=4;sc.strokeRect(12,12,576,748);
 sc.fillStyle='#1a3039';sc.textBaseline='middle';sc.font='900 45px system-ui';sc.fillText(MANIFEST.head,29,91,542);
 sc.font='800 34px system-ui';sc.fillText(MANIFEST.dock,30,147,540);
 sc.fillStyle='#506465';sc.font='750 16px system-ui';sc.fillText(MANIFEST.document,30,174,540);
 sc.fillStyle='#213944';sc.fillRect(29,190,542,61);
 sc.textAlign='center';sc.fillStyle='#fff9eb';sc.font='850 31px system-ui';
 sc.fillText('LOTE',86,219,102);sc.fillText('ESTADO',250,219,203);sc.fillText('DESTINO',462,219,199);
 sc.fillStyle='#a8b5b2';for(const x of [143,356])sc.fillRect(x,190,3,61);
 for(let i=0;i<MANIFEST.rows.length;i++){
  const r=MANIFEST.rows[i],y=260+i*166;
  sc.fillStyle=r.paper;sc.fillRect(29,y,542,154);
  sc.fillStyle='#978c76';for(const x of [143,356])sc.fillRect(x,y,2,154);
  sc.fillStyle=r.ink;sc.fillRect(42,y+32,87,88);
  sc.fillStyle='#fff';sc.font='900 56px system-ui';sc.fillText(r.lot,85,y+79,79);
  sc.fillStyle=r.ink;sc.font='900 33px system-ui';sc.fillText(r.status,250,y+61,187);
  sc.fillStyle='#263e45';sc.font='750 27px system-ui';sc.fillText(r.permission,250,y+102,187);
  sc.fillStyle='#253c45';sc.font='850 32px system-ui';
  r.destination.forEach((line,j)=>sc.fillText(line,464,y+79+(j-(r.destination.length-1)/2)*39,195));
  if(i===focus){sc.strokeStyle=r.ink;sc.lineWidth=6;sc.strokeRect(32,y+3,536,148);}
 }
 sc.textAlign='left';sc.strokeStyle='#b9b19e';sc.lineWidth=2;sc.beginPath();sc.moveTo(29,610);sc.lineTo(570,610);sc.stroke();
 sc.fillStyle='#33474a';sc.font='750 27px system-ui';sc.fillText('Estado: ¿puede salir?',30,653,530);
 sc.fillText('Destino: ¿adónde va?',30,697,530);
}
drawManifest();
const sheetTex=new THREE.CanvasTexture(sheetCanvas);sheetTex.encoding=THREE.sRGBEncoding;sheetTex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
const sheetFace=new THREE.Mesh(new THREE.PlaneGeometry(.40,.475),new THREE.MeshBasicMaterial({map:sheetTex}));sheetFace.position.set(0,.273,.036);clipboard.add(sheetFace);
const highFrame=new THREE.Group();clipboard.add(highFrame);
const shine=new THREE.MeshBasicMaterial({color:'#ffbf46',toneMapped:false,transparent:true,opacity:1});
for(const x of [-.254,.254])box(x,.27,.075,.030,.59,.035,shine,highFrame);
for(const y of [-.024,.565])box(0,y,.075,.530,.029,.035,shine,highFrame);
const goldFloor=new THREE.Mesh(new THREE.RingGeometry(.36,.42,44),new THREE.MeshBasicMaterial({color:'#ffd16d',transparent:true,opacity:.95,toneMapped:false,side:THREE.DoubleSide,depthWrite:false}));
goldFloor.position.set(3.18,.01,-8.65);goldFloor.rotation.x=-Math.PI/2;scene.add(goldFloor);
const paperPad=new THREE.Mesh(new THREE.CircleGeometry(.42,40),new THREE.MeshBasicMaterial({color:'#a56c20',transparent:true,opacity:.35,toneMapped:false,side:THREE.DoubleSide,depthWrite:false}));paperPad.position.copy(goldFloor.position);paperPad.position.y=.009;paperPad.rotation.x=-Math.PI/2;scene.add(paperPad);const paperGlow=new THREE.PointLight('#ffbd57',0,2.7,2);paperGlow.position.set(3.02,1.42,-8.72);scene.add(paperGlow);

const button=box(-1.96,1.13,-16.98,.38,.31,.37,dark2);button.visible=false;

box(-.58,.009,-16.85,2.13,.016,.055,'#e4cf6c');
const lamp=box(-1.96,1.17,-16.786,.11,.09,.044,glow('#f5b547'));lamp.visible=false;

const dockCanvas=document.createElement('canvas');dockCanvas.width=768;dockCanvas.height=176;
const dockCtx=dockCanvas.getContext('2d'),dockTex=new THREE.CanvasTexture(dockCanvas);dockTex.encoding=THREE.sRGBEncoding;
box(3.45,1.89,-21.72,1.82,.48,.13,'#253840');
const dockDisplay=new THREE.Mesh(new THREE.PlaneGeometry(1.72,.405),new THREE.MeshBasicMaterial({map:dockTex,toneMapped:false}));
dockDisplay.position.set(3.45,1.89,-21.651);scene.add(dockDisplay);
function dockScreen(main,detail,bg='#16373b',col='#e6ffca'){
 dockCtx.fillStyle=bg;dockCtx.fillRect(0,0,768,176);
 dockCtx.fillStyle=col;dockCtx.fillRect(20,24,13,127);dockCtx.font='900 56px system-ui';dockCtx.fillText(main,55,79,684);
 dockCtx.font='750 34px system-ui';dockCtx.fillText(detail,55,135,684);dockTex.needsUpdate=true;
}
const signalRed=glow('#ff3530'),signalReady=glow('#b37f43'),signalGreen=new THREE.MeshBasicMaterial({color:'#a6f749',toneMapped:false});
const readerLight=new THREE.PointLight('#9bf959',0,3.2,2);readerLight.position.set(-1.96,1.21,-16.64);scene.add(readerLight);
const readerCap=new THREE.Mesh(new THREE.BoxGeometry(.144,.119,.025),new THREE.MeshBasicMaterial({color:'#d2ffa7',toneMapped:false,transparent:true,opacity:0}));readerCap.position.set(-1.96,1.17,-16.744);scene.add(readerCap);
const readerPulse=new THREE.Mesh(new THREE.RingGeometry(.14,.21,32),new THREE.MeshBasicMaterial({color:'#b4ff7f',transparent:true,depthWrite:false,toneMapped:false}));readerPulse.position.set(-1.96,1.17,-16.715);scene.add(readerPulse);

const gateSignal=box(.05,2.58,-21.29,.35,.14,.07,signalReady);
const floorStop=new THREE.Mesh(new THREE.PlaneGeometry(3.3,.43),new THREE.MeshBasicMaterial({color:'#ee322b',transparent:true,opacity:.72,depthWrite:false,toneMapped:false}));
floorStop.rotation.x=-Math.PI/2;floorStop.position.set(.88,.013,-19.98);scene.add(floorStop);floorStop.visible=false;

const band='#c8f54d', boot='#212433';
const ico=(r,c)=>new THREE.Mesh(new THREE.IcosahedronGeometry(r,0),mat(c));
function link(parent,wide,deep,c){
 let q=new THREE.Mesh(new THREE.BoxGeometry(wide,1,deep),mat(c));parent.add(q);return q;
}
const down=V(0,1,0);
function align(q,a,b){q.position.copy(a).add(b).multiplyScalar(.5);let d=b.clone().sub(a);q.scale.y=d.length();q.quaternion.setFromUnitVectors(down,d.normalize());}
const character=new THREE.Group();scene.add(character);const upper=new THREE.Group(),head=new THREE.Group(),scarf=new THREE.Group();character.add(upper);upper.add(head,scarf);
character.visible=false;
const gear=[];
let interviewBatanReady=false,interviewBatanJob;
function prepareInterviewBatan(){
 if(interviewBatanJob)return interviewBatanJob;
 interviewBatanJob=import('../deposito/mesh.mjs').then(({default:faces})=>{
 if(!Array.isArray(faces)||!faces.length)throw new Error('Malla de Batán no disponible');
 for(let f of faces){
 const p=f.p.map(a=>V(...a)),base=f.g==='helmet'?head:f.g==='scarf'?scarf:upper;
 const points=[];for(let i=1;i<p.length-1;i++)for(let v of [p[0],p[i],p[i+1]])points.push(...v.toArray());
 if(!points.length)continue;
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));g.computeVertexNormals();
 const m=new THREE.MeshStandardMaterial({color:f.c,side:THREE.DoubleSide,roughness:.71});
 base.add(new THREE.Mesh(g,m));
 if(f.e&&f.w>0){const eg=new THREE.BufferGeometry().setFromPoints(p);base.add(new THREE.LineLoop(eg,new THREE.LineBasicMaterial({color:f.e,transparent:true,opacity:.66}))); }
}
for(let s of [-1,1]){
 let foot=box(0,0,0,.179,.115,.25,boot,character);box(0,-.045,.026,.184,.026,.25,band,foot);
 let hand=ico(.079,'#e1a76c');character.add(hand);
 gear.push({s,foot,hand,thigh:link(character,.20,.18,'#4b3e64'),shin:link(character,.157,.15,'#352c48'),bicep:link(character,.165,.16,'#7544a8'),arm:link(character,.133,.13,'#4a3970')});
}
const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=64;
let sh=shadowCanvas.getContext('2d'),gr=sh.createRadialGradient(32,32,3,32,32,32);gr.addColorStop(0,'#111b2190');gr.addColorStop(1,'#111b2100');sh.fillStyle=gr;sh.fillRect(0,0,64,64);
let shadow=new THREE.Mesh(new THREE.PlaneGeometry(1.4,1.25),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false}));shadow.position.y=.012;shadow.rotation.x=-Math.PI/2;character.add(shadow);
 interviewBatanReady=true;
 portrait();paintLobbyPortrait();
 }).catch(()=>{interviewBatanJob=null;});
 return interviewBatanJob;
}
const parcel=packageAt(0,.27,0,.62,.52,.61,'#a96c42');labelPack(parcel,'72','#964d21',.62,.52,.61);parcel.position.set(-.75,.275,-3.1);
const beacon=new THREE.PointLight('#ffbd71',1.25,5);beacon.position.set(0,2.5,-20.9);scene.add(beacon);box(0,2.62,-21.31,.43,.13,.094,glow('#f6be62'));
let phase=0,clock=0,yaw=0,px=.18,pz=6.38, headPitch=-.023, bob=0, v=0, turn=0, nextSub=0, walking=0, swing=0, paused=true, over=false, touchX=null;
const PERSONAL=1.48;
let attempt=0,dockState='ready',dockAt=0,hintAt=0,hintIndex=0;
let badge=false,selection=false,scanAt=-100,visualRoute=null,display27='en-espera',display72='recepcion',focusYaw=null,resultAt=0;
const contact72=V(lane72,loadY-.07,-17.72),ready72=V(lane72,loadY-.07,loadZ), reject72=V(lane72,loadY-.07,-19.61), park72=V(retX,.68,loadZ),out27=V(lane27,.91,-23.60);
const setVisuals=(a,b)=>{display27=a;display72=b;document.body.dataset.lot27=a;document.body.dataset.lot72=b;refreshMonitors();};
function wallMonitor(key,x,y,z,w,h,yaw){
 const group=new THREE.Group();group.position.set(x,y,z);group.rotation.y=yaw;scene.add(group);
 box(0,0,-.084,w*.82,h*.74,.16,'#37464c',group);
 box(0,0,0,w,h,.12,'#182b33',group);box(.42*w,-.47*h,.064,.037,.026,.006,glow('#b0e382'),group);
 const cv=document.createElement('canvas');cv.width=1000;cv.height=558;const ctx=cv.getContext('2d');
 const tex=new THREE.CanvasTexture(cv);tex.encoding=THREE.sRGBEncoding;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());tex.minFilter=THREE.LinearMipmapLinearFilter;
 const screen=new THREE.Mesh(new THREE.PlaneGeometry(w-.075,h-.075),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));
 screen.position.z=.064;group.add(screen);
 return {key,x,y,z,w,h,yaw,group,screen,ctx,tex};
}
const opsMon=wallMonitor('ops',6.74,2.22,-8.95,3.28,1.89,-Math.PI/2);
const shipMon=wallMonitor('ship',-4.53,2.25,-21.73,3.25,1.86,0);

function drawBoard(mon,s){
 const g=mon.ctx,ops=mon.key==='ops';
 const ink='#173035',pale='#486169',fill=ops?'#f1eef5':'#eef4f2',card='#ffffff';
 const blue=ops?'#5b4b75':'#24576c',orange='#874819',green='#1f694c';
 function title(v,x,y,size=32,c=ink,weight=800,limit){g.fillStyle=c;g.font=weight+' '+size+'px system-ui';g.textAlign='left';g.textBaseline='middle';if(limit)g.fillText(v,x,y,limit);else g.fillText(v,x,y);}
 function tile(x,y,w,h,color=card){g.fillStyle=color;g.beginPath();g.roundRect(x,y,w,h,12);g.fill();}
 function line(x,y,b,d,color,width=2){g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.lineTo(b,d);g.stroke();}
 g.fillStyle=fill;g.fillRect(0,0,1000,558);g.fillStyle=ops?'#5b4b75':'#255e62';g.fillRect(0,0,12,558);
 title(ops?'CONTROL DE TURNO':'DISTRIBUCIÓN',34,46,48);
 title(ops?'AURORA / VALIDACIÓN DE CARGA':'AURORA / MUELLE 04',36,92,22,pale,750);
 tile(755,27,213,49,ops?'#e7dfed':'#d9ebe6');title('TURNO '+s.time.slice(0,5),778,51,23,blue,850);
 const kpi=ops?[['LOTES DEL TURNO','2',blue],['AUTORIZADOS','1',green],['INTENTOS BLOQUEADOS',String(s.attempt),orange]]:[['PARA CARGAR',s.out?'0':'1',blue],['CARGADOS',s.out?'1':'0',green],['EN RETENCIÓN',s.held?'1':'0',orange]];
 for(let i=0;i<3;i++){let x=32+i*320;tile(x,121,298,119);title(kpi[i][0],x+18,145,20,pale,800,260);title(kpi[i][1],x+18,194,58,kpi[i][2],900);line(x+79,199,x+271,199,kpi[i][2],3);}
 if(ops){
  tile(32,257,316,236);tile(365,257,603,236);
  title('ESTADO DEL LOTE',54,285,24,pale);
  g.lineWidth=17;for(let i=0;i<2;i++){g.strokeStyle=i?orange:green;g.beginPath();g.arc(135,376,49,-Math.PI/2+i*Math.PI+.04,-Math.PI/2+(i+1)*Math.PI-.04);g.stroke();}
  title('2',120,376,42,ink,900);
  title('27 Autorizado',178,354,21,green,750,160);
  title('72 Retenido',178,397,21,orange,750,160);
  title('DESVÍOS DE DESPACHO',391,285,27,pale,850);
  tile(390,313,550,104,'#fff3df');
  title('LOTE 72',410,335,24,orange,900);
  title(s.status72,410,373,36,ink,900,510);
  title(s.attempt?s.attempt+' intento'+(s.attempt===1?' bloqueado':'s bloqueados'):'Sin intentos de despacho indebido',391,450,22,pale,700,535);
  title(s.last?'ÚLTIMO REGISTRO '+s.time+' · '+s.last:'SIN REGISTROS DEL TURNO',34,526,21,pale,780,937);
 }else{
  tile(32,257,936,236);
  title('RUTA PREVISTA · NO ACREDITA ENTREGA',55,287,22,pale,850);
  const start=[132,377],fork=[487,377],stop=[845,377];
  g.setLineDash([12,12]);line(start[0],377,stop[0],377,'#b9cdc8',7);g.setLineDash([]);
  if(s.out)line(start[0],377,fork[0],377,green,7);
  for(const [i,p] of [start,fork,stop].entries()){
   g.fillStyle=i===0||i===1&&s.out?(s.out?green:blue):'#92a8ca';g.beginPath();g.arc(p[0],p[1],13,0,Math.PI*2);g.fill();
  }
  title('DEPÓSITO',67,426,24,ink);
  title('CAMIÓN 04',410,426,24,ink);
  title('CD NORTE',777,426,24,ink);
  title(s.out?'Lote 27 cargado · Salida y entrega sin confirmar':'Salida pendiente · '+(s.loading?'Cargando lote 27':'Lote 27 en espera'),54,467,22,s.out?green:blue,800,860);
  title(s.held?'LOTE 72 EN RETENCIÓN R-01':s.cancelled?'LOTE 72 EXCLUIDO DE LA CARGA':'LOTE 72 RETENIDO EN PLANILLA',34,526,22,orange,850);
 }
 mon.tex.needsUpdate=true;
}
let monitorKey='';
function refreshMonitors(){
 const out=took('carga27'),held=took('retencion72'),loading=display27==='en-cinta',cancelled=attempt>0||display72==='a-retencion'||held;
 const last=journal.at(-1);
 const status72=cancelled?'Cancelado para despacho':'Retenido · No cargar';
 const key=[out,held,loading,cancelled,attempt,journal.length].join(':');if(key===monitorKey)return;monitorKey=key;
 const stats={out,held,loading,cancelled,attempt,status72,time:last?.time??shiftTime(),last:last?.label??''};drawBoard(opsMon,stats);drawBoard(shipMon,stats);
 const r1='Control. Lotes del turno: 2. Apto: 1. Retenido: 1. Lote 72: '+status72+'. Intentos bloqueados: '+attempt+'.';
 const r2='Distribución. Camión 04. '+(out?'Lote 27 cargado.':loading?'Cargando lote 27.':'Lote 27 en espera.')+' '+(cancelled?'Lote 72 excluido de la carga.':'Lote 72 en revisión.')+' Destino previsto: CD Norte.';
 U('opsA11y').textContent=r1;U('shipA11y').textContent=r2+' Salida y entrega sin confirmar.';
 if(location.hash==='#qa'){canvas.dataset.opsStatus=status72;canvas.dataset.shipLoaded=out?'1':'0';canvas.dataset.shipHeld=cancelled?'true':'false';canvas.dataset.retentionArrived=String(held);}
}


// The operational journal and both wall monitors share the same committed events.
const journal=[];
const journalKinds=new Set();
let shiftBase=0,shiftSerial=0,insertion=0,registerTab='events';
const shiftId=()=>('AUR-04-'+String(shiftSerial).padStart(3,'0'));
const took=k=>journalKinds.has(k);
function shiftTime(c=clock){
 const n=15*3600+40*60+Math.max(0,Math.floor(c-shiftBase));
 return [Math.floor(n/3600)%24,Math.floor(n/60)%60,n%60].map(v=>String(v).padStart(2,'0')).join(':');
}
function register(k,{label,lot='—',area='Muelle 04',who='Control de despacho',status='Verificado',why=''}){
 if(journalKinds.has(k))return;
 journalKinds.add(k);
 journal.push({id:shiftId()+'-'+String(++insertion).padStart(2,'0'),time:shiftTime(),k,label,lot,area,who,status,why});
 if(location.hash==='#qa'){canvas.dataset.journal=JSON.stringify(journal);canvas.dataset.shift=shiftId();}
 refreshMonitors();
}
function resetJournal(){
 shiftSerial++;shiftBase=clock;insertion=0;monitorKey='';journal.length=0;journalKinds.clear();
 if(U('registerPanel').open)U('registerPanel').close();
 if(location.hash==='#qa'){canvas.dataset.journal='[]';canvas.dataset.shift=shiftId();}
}
function paintJournal(view='events'){
 registerTab=view;const SOP=view==='sop', w=U('registerContent');w.replaceChildren();
 U('registerEvents').setAttribute('aria-pressed',String(!SOP));U('registerSop').setAttribute('aria-pressed',String(SOP));
 U('registerTitle').textContent=SOP?'Procedimiento de despacho':'Bitácora del turno';
 U('registerMeta').textContent=SOP?'AUR-D04 · Revisión 01 · Dueño: Supervisión de Operaciones':shiftId()+' · Hora simulada · Evidencia de esta partida';
 U('registerDownload').hidden=SOP||!journal.length;
 if(SOP){
  const items=[
   ['Fichá','Registrá la credencial antes de tomar el puesto. Batán prepara y deposita el 72.'],
   ['Contrastá','Leé número, estado y destino en la planilla física. Autorizado no equivale a cargado.'],
   ['Seleccioná','Cuando el lector indique listo, elegí el lote autorizado para este camión.'],
   ['Gestioná la excepción','Si el lote está retenido, no lo cargues. El bloqueo queda registrado. Reactivá el lector y corregí la selección. Solo Control decide una liberación.'],
   ['Verificá el cierre','Confirmá el 27 en el camión y el 72 en Retención R-01. No informes una entrega sin evidencia de recepción.']
  ];
  const ol=document.createElement('ol');ol.className='sop-steps';
  for(const [head,detail] of items){const li=document.createElement('li'),b=document.createElement('strong'),p=document.createElement('p');b.textContent=head;p.textContent=detail;li.append(b,p);ol.append(li);}
  w.append(ol);return;
 }
 if(!journal.length){const p=document.createElement('p');p.textContent='El turno todavía no tiene eventos registrados.';w.append(p);return;}
 const list=document.createElement('ol');list.className='event-list';
 for(const e of [...journal].reverse()){
  const li=document.createElement('li'),t=document.createElement('time'),b=document.createElement('strong'),tag=document.createElement('span'),p=document.createElement('p'),f=document.createElement('small');
  t.textContent=e.time;b.textContent=e.label+(e.lot==='—'?'':' · Lote '+e.lot);tag.textContent=e.status;tag.dataset.kind=e.k.startsWith('bloqueo')?'warn':(e.k==='carga27'?'ok':'neutral');
  p.textContent=e.why;f.textContent=e.area+' · '+e.who+' · '+e.id;
  li.append(t,b,tag,p,f);list.append(li);
 }
 w.append(list);
}
function registerAvailable(){return badge&&!paused&&!entryBusy()&&!visualRoute&&!highShot()&&!selection&&!conversation;}
function openJournal(view='events'){
 if(!registerAvailable())return;
 keys.clear();v=turn=0;paused=true;endAdvice();
 paintJournal(view);U('registerPanel').showModal();
}
U('registerEvents').onclick=()=>paintJournal('events');U('registerSop').onclick=()=>paintJournal('sop');
U('readRegister').onclick=()=>openJournal('events');U('readSop').onclick=()=>openJournal('sop');
U('registerClose').onclick=()=>U('registerPanel').close();
U('registerPanel').addEventListener('close',()=>{paused=false;});
U('registerDownload').onclick=()=>{
 if(!journal.length)return;
 const csvCell=v=>'"'+String(v).replaceAll('"','""')+'"';
 const rows=[['ID','Hora simulada','Área','Responsable','Lote','Evento','Estado','Evidencia'],...journal.map(e=>[e.id,e.time,e.area,e.who,e.lot,e.label,e.status,e.why])];
 const uri=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(r=>r.map(csvCell).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
 const a=document.createElement('a');a.href=uri;a.download='Aurora-'+shiftId()+'-bitacora.csv';a.click();setTimeout(()=>URL.revokeObjectURL(uri),2000);
};

const lines=[
 ['Cuando entré acá confundía recepción con despacho. Acá recibimos, etiquetamos y recién en Control verificamos adónde va cada caja.','Si querés, acercate a mí. Te muestro qué caja nos frenó hoy.'],
 ['Una vez cargué dos cajas con números invertidos. Desde entonces comparo etiqueta y planilla, aunque el camión esté apurado.','Seguí la flecha hasta Control. La planilla está apoyada en la mesa y se ilumina cuando te acercás.'],
 ['En el muelle, apuro y permiso no son lo mismo. Ese botón abre el control, no el portón.','Buscá el lector en el poste, frente a las dos cintas. Activarlo te deja elegir una caja, no abre el portón por sí solo.']
];
let npc={x:-.75,z:-2.3,a:Math.PI,travel:null,bend:0,carry:0,delivered:false,stroll:0};
const keys=new Set();let modalMode='',audio=null,ambience=null,soundOn=true,buffer=null,nextStep=0;
function initAudio(){
 try{
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
  if(!audio){audio=new C();const mix=audio.createGain(),f=audio.createBiquadFilter(),n=audio.createBufferSource();
   const b=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate),p=b.getChannelData(0),rand=random(453);
   for(let i=0;i<p.length;i++)p[i]=(rand()-.5)*2;
   buffer=b;n.buffer=b;n.loop=true;f.type='lowpass';f.frequency.value=155;mix.gain.value=soundOn?.046:0;
   n.connect(f).connect(mix).connect(audio.destination);n.start();ambience=mix;
  }
  audio.resume().catch(()=>{});
 }catch{}
}
function sound(kind){
 if(!audio||!soundOn||audio.state!=='running')return;const t=audio.currentTime,n=audio.createBufferSource(),f=audio.createBiquadFilter(),v=audio.createGain();
 n.buffer=buffer;f.type='bandpass';f.frequency.value=kind==='step'?425:kind==='box'?290:1250;f.Q.value=kind==='step'?.74:1;
 const d=kind==='step'?.10:kind==='box'?.17:.095;
 v.gain.setValueAtTime(kind==='step'?.048:kind==='box'?.115:.05,t);v.gain.exponentialRampToValueAtTime(.001,t+d);
 n.connect(f).connect(v).connect(audio.destination);n.start(t,kind==='step'?.31:.66,d);
}
U('audio').onclick=()=>{soundOn=!soundOn;if(soundOn)initAudio();else endAdvice();if(ambience)ambience.gain.value=soundOn?.046:0;U('audio').textContent=soundOn?'Sonido · Sí':'Sonido · No';U('audio').setAttribute('aria-pressed',String(soundOn));};

const goal=['Acercate a Batán en Recepción.','Andá a Control y revisá la planilla.','Andá al lector del muelle.','Despacho cerrado.'];
const area=['01 / RECEPCIÓN','02 / CONTROL','03 / MUELLE 04'];
function setPhase(n){phase=n;hintIndex=0;hintAt=clock+9;U('goal').textContent=goal[n];document.body.dataset.phase=n;}
function batan(t,sec=7){say('Batán',t,sec);speakLocal(t);}
function guideTalk(){
 if(conversation||!badge||selection||visualRoute||shot?.kind==='dock-sweep'||shot?.kind==='deposit'||phase>2||dockState!=='ready'||clock<hintAt||nextSub>clock)return;
 const cues=lines[phase],t=cues[Math.min(hintIndex,cues.length-1)];hintIndex++;hintAt=clock+(hintIndex>=cues.length?16:11);
 batan(t,t.length>125?9:7);
}
function setDockState(mode){dockState=mode;document.body.dataset.dock=mode;U('dockResult').hidden=mode==='ready';
 U('dockResult').dataset.state=mode;
 const statuses={ready:['MUELLE 04','ESPERANDO LA CAJA 72'],denied:['72 RECHAZADO','CARGA DETENIDA'],accepted:['27 AUTORIZADO','72 A RETENCIÓN']};
 const [a,b]=statuses[mode];U('dockResult').textContent=a+' · '+b;
 dockScreen(a,b,mode==='denied'?'#7f201e':mode==='accepted'?'#204e2d':undefined,mode==='denied'?'#fff2e9':undefined);
 const signal=mode==='denied'?signalRed:mode==='accepted'?signalGreen:signalReady;
 lamp.material=signal;gateSignal.material=signal;beacon.color.set(mode==='denied'?'#ff3229':mode==='accepted'?'#bdf47b':'#ffbd71');
 floorStop.visible=mode==='denied';
}
function alarm(){
 if(!audio||!soundOn||audio.state!=='running')return;
 for(let i=0;i<3;i++){const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.27;
 o.type='triangle';o.frequency.setValueAtTime(290+i*42,t);g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);
 o.connect(g).connect(audio.destination);o.start(t);o.stop(t+.21);}
}

function say(w,t,sec=5){U('subtitle').replaceChildren();let b=document.createElement('b');b.textContent=w+'  ';U('subtitle').append(b,document.createTextNode(t));U('subtitle').hidden=false;nextSub=clock+sec;}
function modal(mode,eye,title,body,buttons){
 keys.clear();paused=true;modalMode=mode;const el=U('panel');el.dataset.mode=mode;el.setAttribute('aria-label',mode==='sheet'?'Leer planilla':title);if(mode!=='sheet')el.removeAttribute('aria-describedby');U('eyebrow').textContent=eye;U('title').textContent=title;U('body').innerHTML=body;U('actions').replaceChildren();
 for(let [t,f,a] of buttons){let b=document.createElement('button');b.textContent=t;if(a)b.className='alt';b.onclick=f;U('actions').appendChild(b);}
 if(!el.open)el.showModal();
}
function dismiss(){if(U('panel').open)U('panel').close();paused=false;modalMode='';}
function speakLocal(text){
 try{
  if(!soundOn||!('speechSynthesis' in window))return;
  const voice=speechSynthesis.getVoices().filter(v=>v.localService&&/^es[-_]/i.test(v.lang)).sort((a,b)=>Number(/^es[-_]AR$/i.test(b.lang))-Number(/^es[-_]AR$/i.test(a.lang)))[0];
  if(!voice)return;
  speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.voice=voice;u.lang=voice.lang;u.rate=.91;u.pitch=.88;u.volume=.9;speechSynthesis.speak(u);
 }catch{}
}
function endAdvice(){try{window.speechSynthesis?.cancel()}catch{}}
let conversation=null,inspectMix=0;
function portrait(){
 const art=U('faceBatan'),ctx=art.getContext('2d'),n=192;
 const studio=new THREE.Scene();studio.background=new THREE.Color('#394461');
 const dome=new THREE.HemisphereLight('#e1efff','#493549',1.7);studio.add(dome);
 const key=new THREE.DirectionalLight('#fff5d7',1.6);key.position.set(-2,3,4);studio.add(key);
 const rim=new THREE.DirectionalLight('#92b9ff',1.25);rim.position.set(3,1,-1);studio.add(rim);
 const bust=upper.clone(true);bust.rotation.set(0,-.07,0);bust.position.set(0,0,0);studio.add(bust);
 const cam=new THREE.OrthographicCamera(-.47,.47,.47,-.47,.05,12);
 cam.position.set(.68,1.66,3.1);cam.lookAt(0,1.59,.04);
 renderer.setPixelRatio(1);renderer.setSize(n,n,false);renderer.render(studio,cam);ctx.drawImage(canvas,0,0,n,n);
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));size();
 if(location.hash==='#qa'){try{const p=ctx.getImageData(0,0,n,n).data;let different=0;for(let i=0;i<p.length;i+=16){if(p[i]!==p[0]||p[i+1]!==p[1]||p[i+2]!==p[2])different++;}art.dataset.meshPixels=String(different);}catch{}}
}
function paintDialogue(){
 if(!conversation)return;
 const n=conversation.index,entry=conversation.lines[n];
 U('talkLine').textContent=entry;U('talkCount').textContent=(n+1)+' / '+conversation.lines.length;
 U('talkNext').textContent=n<conversation.lines.length-1?'Continuar':conversation.last;
 U('talk').dataset.kind=conversation.kind;U('talk').hidden=false;
 U('talkBack').hidden=conversation.kind!=='paper';U('talkBack').textContent=n?'Atrás':'Cerrar';
 if(conversation.kind==='paper'){
  document.body.dataset.inspecting='true';
  U('sheetA11y').hidden=false;U('sheetA11y').textContent=MANIFEST.head+'. '+MANIFEST.rows.map(r=>'Lote '+r.lot+'. Estado: '+r.status+'. '+r.permission+'. Destino: '+r.destination.join(' ')+'.').join(' ');
  drawManifest(n);sheetTex.needsUpdate=true;
 }
 speakLocal(entry);
}
function startTalk(lines,after,kind='chat',last='Continuar'){
 keys.clear();v=turn=0;U('subtitle').hidden=true;nextSub=0;
 conversation={kind,lines,after,index:0,last};
 paintDialogue();
}
function stopTalk(){
 if(!conversation)return;
 const wasPaper=conversation.kind==='paper';
 conversation=null;if(shot?.kind==='face')releaseShot();U('talk').hidden=true;U('sheetA11y').hidden=true;endAdvice();
 if(wasPaper){document.body.dataset.inspecting='false';drawManifest();sheetTex.needsUpdate=true;}
}
function nextTalk(){
 if(!conversation)return;
 if(conversation.index+1<conversation.lines.length){conversation.index++;paintDialogue();return;}
 const after=conversation.after;stopTalk();after?.();
}
U('talkNext').onclick=nextTalk;
U('talkBack').onclick=()=>{
 if(!conversation)return;
 if(conversation.index>0){conversation.index--;paintDialogue();}
 else if(conversation.kind==='paper')stopTalk();
};

function readSheet(){
 startTalk([
  'Buscá el número de la caja. En Estado dice si puede salir.',
  'En Destino dice adónde llevarla. Después de revisar las dos columnas, vamos al muelle.'
 ],()=>{
  register('cotejo',{label:'Planilla cotejada',area:'Control',who:'Auxiliar de despacho',why:'AUR-D04 rev. 01: el 27 está autorizado y el 72 está retenido; sus destinos son distintos.'});
  setPhase(2);walkNpc([[.7,-10.9],[.7,-14.25],[.88,-16.99]]);
  batan('Sigamos al muelle. Primero tengo que apoyar el 72 en la cinta.',6);
 },'paper','Ir al muelle');
 if(!npc.delivered){npc.bend=0;const mark=[[2.67,-7.13],[2.55,-10.05],[.10,-8.45]].find(([x,z])=>clear(x,z)&&Math.hypot(px-x,pz-z)>PERSONAL+.29);if(mark)walkNpc([mark]);}
}
function begin(){
 initAudio();dismiss();sound('radio');
 keys.clear();v=turn=0;
 if(guided){arrival={at:clock,x:px,z:pz,yaw,turning:false};startShot('entry');}
}
function armBadge(){
 badge=true;register('fichaje',{label:'Ingreso registrado',area:'Recepción',who:'Auxiliar de despacho',why:'Credencial del auxiliar validada para este turno.'});scanAt=clock;sound('radio');U('role').dataset.active='true';U('role').textContent='AUXILIAR DE DESPACHO · EN TURNO';
 U('goal').textContent='Fichaje registrado.';
 keys.clear();v=turn=0;yaw=0;headPitch=-.023;
 responseAt=clock+.46;

}
function restart(){
 if(U('panel').open)U('panel').close();stopTalk();resetDirector();resetJournal();arrival=null;responseAt=0;inspectMix=0;px=.18;pz=6.38;yaw=0;headPitch=-.023;resetAccess();resetOffice();v=turn=walking=swing=0;over=badge=selection=false;readerAnnounced=false;readerCueUntil=0;hoverLot=null;flashPick=null;attempt=0;focusYaw=null;visualRoute=null;resultAt=0;U('showClose').hidden=true;scanAt=-100;setPhase(0);setDockState('ready');setVisuals('en-espera','recepcion');
 U('role').dataset.active='false';U('role').textContent='AUXILIAR DE DESPACHO · SIN FICHAR';U('goal').textContent='Entrá por la puerta de Recepción.';pkg27.position.set(lane27,loadY,loadZ);stopArm.rotation.z=-1.25;
 npc={x:-.75,z:-2.3,a:Math.PI,travel:null,bend:0,carry:0,delivered:false,stroll:0};parcel.position.set(-.75,.245,-2.90);parcel.rotation.set(0,0,0);shutter.position.y=0;gate.visible=false;U('subtitle').hidden=true;
 modal('intro','JOBTREE WORLD /  ESCENA 01','Último turno','<p>Sos el auxiliar de despacho. Batán prepara las cajas; vos cotejás las etiquetas con la planilla y autorizás qué se carga en el camión 04.</p><p><b>W / S</b> caminar · <b>A / D</b> girar · <b>Espacio</b> luz · <b>E</b> interactuar.<br>También podés arrastrar para mirar o usar los botones.</p>',[['Entrar al turno',begin]]);
}
function angleWrap(a){return Math.atan2(Math.sin(a),Math.cos(a));}
function walkNpc(path){npc.travel={path:path.slice()};}
const boardTarget={x:3.18,z:-9.04,r:2.55,y:1.99,name:'Revisar la planilla'};
const dockTarget={x:-1.96,z:-16.93,y:1.46,r:2.4,name:'Activar lector de despacho'};
const clockTarget={x:-.82,z:.15,y:1.46,r:2.0,name:'Fichar con la credencial'};
const punchSpot={x:-.22,z:1.22,yaw:.51};
let arrival=null,responseAt=0;
const entryBusy=()=>arrival!==null||responseAt>0;
function finishEntry(){
 px=punchSpot.x;pz=punchSpot.z;yaw=punchSpot.yaw;
 v=turn=0;arrival=null;U('goal').textContent='Fichá con tu credencial para iniciar el turno.';
}
function stageEntry(dt){
 if(arrival){
  const t=clamp((clock-arrival.at-.23)/2.20,0,1),blend=soft(t), stride=Math.sin(blend*Math.PI);
  px=lerp(arrival.x,punchSpot.x,soft((t-.29)/.71));pz=lerp(arrival.z,punchSpot.z,blend);
  yaw=lerp(arrival.yaw,punchSpot.yaw,soft((t-.56)/.44));
  bob+=dt*stride*11;swing=stride*.65;
  if(t>.63&&!arrival.turning){arrival.turning=true;startShot('punch');}
  if(t>=1)finishEntry();
 }
 if(responseAt&&clock>=responseAt){
  responseAt=0;U('goal').textContent=goal[0];startShot('face');
  startTalk(['Uh, claro, es fundamental fichar. A veces me olvido. Si sigo así, no sé cuánto voy a durar.'],null,'chat','Seguir el turno');
 }
}
function lotTarget(){
 let t=[{lot:27,g:pkg27},{lot:72,g:parcel}].map(({lot,g})=>{let p=g.position;return {x:p.x,y:p.y+.58,z:p.z,r:6.6,lot,name:'Cargar lote '+lot,d:Math.abs(angleWrap(Math.atan2(px-p.x,pz-p.z)-yaw))};});
 t.sort((a,b)=>a.d-b.d);return t[0].d<.33?t[0]:null;
}

function currentTarget(){if(canPick())return lotTarget();return phase===0?(badge?{x:npc.x,z:npc.z,y:2.05,r:2.65,name:'Hablar con Batán'}:clockTarget):phase===1?boardTarget:phase===2?{...dockTarget,name:dockState==='denied'?'Reactivar lector de despacho':'Activar lector de despacho',locked:!readerReady()}:null;}
function target(){
 const t=currentTarget();
 if(!t||t.locked)return null;
 const dx=t.x-px,dz=t.z-pz,d=Math.hypot(dx,dz);
 if(d>t.r)return null;
 if(d>.85&&Math.abs(angleWrap(Math.atan2(-dx,-dz)-yaw))>1.02)return null;
 return t;
}
function doAction(){streetAct();}
function originalAction(){
 const t=target();if(paused||entryBusy()||visualRoute||highShot()||!t)return;
 if(t.lot){pick(t.lot);return;}
 if(phase===0&&!badge){armBadge();return;}
 if(phase===0){
  npc.stroll=0;
  startShot('face');
  startTalk(['Esta caja dice 72. El 27 ya espera en la cinta azul del muelle.','Vamos a Control. Ahí está la planilla que dice qué hacer con cada lote.'],()=>{setPhase(1);walkNpc([[0,-3.1],[.4,-6.7],[.78,-10.85]]);},'chat','Ir a Control');
 }else if(phase===1){
  readSheet();
 }else if(phase===2){openScanner();}
}
function openScanner(){
 if(!readerReady())return;
 const retry=dockState==='denied';register(retry?'reapertura':'lector',{label:retry?'Lector reactivado':'Lector habilitado para elegir',who:'Auxiliar de despacho',why:retry?'Se vuelve a verificar la selección sin borrar el bloqueo anterior.':'Batán apoyó la caja. El lector admite cotejo; no abre el portón automáticamente.'});
 if(shot?.kind==='reader')releaseShot();
 selection=true;keys.clear();document.body.dataset.selecting='true';U('subtitle').hidden=true;nextSub=0;scanAt=clock;sound('radio');focusYaw=Math.atan2(px,pz-(loadZ-1.05));
 U('goal').textContent='Tocá la caja que querés cargar.';
 U('dockResult').hidden=true;
}
function pick(lot){
 if(!canPick()||(lot===72&&dockState==='denied'))return;
 flashPick={lot,at:clock};hoverLot=null;
 selection=false;document.body.dataset.selecting='false';scanAt=clock;focusYaw=Math.atan2(px,pz-(loadZ-2.4));sound('radio');
 if(lot===72){
  attempt++;register('intento72-'+attempt,{label:'Intento de despacho',lot:72,who:'Auxiliar de despacho',status:'En verificación',why:'Se seleccionó una caja marcada como retenida. La cinta la lleva a la barrera de control.'});dockAt=clock;U('goal').textContent='La cinta lleva el lote 72 al control.';
  visualRoute={kind:'check72',t:0,start:parcel.position.clone()};startShot('follow72');
  setVisuals('en-espera','en-control');
  return;
 }
 register('seleccion27',{label:'Carga autorizada',lot:27,who:'Auxiliar de despacho',status:'En preparación',why:'La etiqueta coincide con la planilla y el destino es Camión 04.'});
 setPhase(3);over=true;resultAt=0;U('goal').textContent='Seguí el recorrido de las dos cajas.';
 visualRoute={kind:'send27',t:0,start:parcel.position.clone(),start27:pkg27.position.clone()};startShot('follow27');
 sound('box');setDockState('accepted');setVisuals('en-cinta','a-retencion');
 gate.visible=false;
}
function animateDispatch(dt){
 if(!visualRoute)return;
 const v=visualRoute;v.t+=dt;const smooth=(x)=>{x=clamp(x,0,1);return x*x*(3-2*x)};
 if(v.kind==='check72'){
  parcel.position.lerpVectors(v.start,reject72,smooth(v.t/1.65));
  stopArm.rotation.z=lerp(-1.25,0,smooth((v.t-1.04)/.54));
  if(v.t>=1.67){
   visualRoute=null;register('bloqueo72-'+attempt,{label:'Intento bloqueado',lot:72,status:'Bloqueado',why:'La barrera detuvo el 72. No se cargó. Motivo: el lote está retenido en la planilla.'});setDockState('denied');setVisuals('en-espera','bloqueado');alarm();
   U('goal').textContent='72 frenado. Reactivá el lector.';
   batan('La barrera frenó la caja 72. La 27 sigue esperando. Volvé a activar el lector.',7);
  }
 }else{
  stopArm.rotation.z=lerp(stopArm.rotation.z,0,Math.min(1,dt*2));
  shutter.position.y=2.32*smooth(v.t/2.05);
  let back=smooth(v.t/.95),side=smooth((v.t-.95)/2.10);
  parcel.position.copy(v.start).lerp(ready72,back).lerp(park72,side);
  pkg27.position.lerpVectors(v.start27,out27,smooth((v.t-1.65)/3.65));
  if(v.t>=3.15&&display72!=='retenido'){register('retencion72',{label:'Ingreso a Retención R-01',lot:72,status:'Retenido',why:'El lote terminó en la posición R-01. No integra la carga del camión.'});setVisuals('en-cinta','retenido');}
  if(v.t>=5.33){
   visualRoute=null;register('carga27',{label:'Carga confirmada en Camión 04',lot:27,status:'Cargado',why:'La caja está dentro del camión. No hay constancia de salida ni de entrega.'});setVisuals('en-camion','retenido');resultAt=clock+3.8;
   U('goal').textContent='27 en el camión. 72 en Retención.';
   batan('El 27 quedó adentro del camión. El 72 está en su puesto de retención.',5);
  }
 }
}
function moveNpc(dt){
 if(npc.travel){
  const t=npc.travel.path[0], dx=t[0]-npc.x,dz=t[1]-npc.z,d=Math.hypot(dx,dz);
  if(d<.047){
   npc.travel.path.shift();
   if(!npc.travel.path.length)npc.travel=null;
  }else{
   const step=Math.min(d,dt*(modalMode==='sheet'?1.27:1.48)), base=npc.travel;
   let vx=dx/d,vz=dz/d, nx=npc.x+vx*step,nz=npc.z+vz*step;
   const cur=Math.hypot(npc.x-px,npc.z-pz),next=Math.hypot(nx-px,nz-pz);
   if(!clear(nx,nz)||(next<PERSONAL&&next<cur+1e-4)){
    if(d<.7&&Math.hypot(t[0]-px,t[1]-pz)<PERSONAL){base.path.shift();if(!base.path.length)npc.travel=null;return;}
    const angle=Math.atan2(vz,vx), candidates=(base.side===-1?[-1,1]:[1,-1]).flatMap(k=>[.63,1.14,1.60,2.02,2.65,Math.PI].map(q=>[angle+k*q,k]));
    const opts=candidates.map(([ang,k])=>[npc.x+Math.cos(ang)*step,npc.z+Math.sin(ang)*step,k]).filter(([x,z])=>clear(x,z)&&(Math.hypot(x-px,z-pz)>=PERSONAL||Math.hypot(x-px,z-pz)>cur+.001));
    if(!opts.length)return;
    [nx,nz,base.side]=opts[0];vx=nx-npc.x;vz=nz-npc.z;
   }else if(cur>PERSONAL+.28){base.side=0;}
   npc.x=nx;npc.z=nz;npc.a+=angleWrap(Math.atan2(vx,vz)-npc.a)*Math.min(1,dt*8);npc.stroll+=step;

  }
 }else if(phase===0&&npc.carry!==1){
  npc.bend+=dt;
  if(npc.bend>=.72&&npc.carry===0)npc.carry=2;
  if(npc.bend>=1.45){npc.carry=1;npc.bend=0;}
 }else if(phase===2&&npc.bend>0){
  npc.bend+=dt;
  if(npc.bend>=.83&&npc.carry===1){npc.carry=0;npc.delivered=true;sound('box');parcel.position.copy(contact72);parcel.rotation.y=0;setVisuals('en-espera','en-espera');}
  if(npc.delivered)parcel.position.lerpVectors(contact72,ready72,soft((npc.bend-.83)/.57));
  if(npc.bend>1.4){npc.bend=0;if(npc.delivered&&!npc.steppedAside){npc.steppedAside=true;walkNpc([[1.57,-16.97],[2.58,-17.12]]);}}
 }else if(phase===0){
  const facing=conversation?.kind==='chat'&&conversation.lines.length>1?Math.atan2(px-npc.x,pz-npc.z):-.24;
  npc.a+=angleWrap(facing-npc.a)*Math.min(1,dt*(shot?.kind==='face'?5:.8));
 }else if(npc.delivered){npc.a+=angleWrap(.24-npc.a)*Math.min(1,dt*2);}
 if(phase===1&&npc.carry!==1){npc.carry=1;npc.bend=0;}
 if(phase===2&&!npc.travel&&!npc.delivered&&!npc.bend){
  npc.a+=angleWrap(Math.PI-npc.a)*Math.min(1,dt*5);
  // Batán espera en el puesto: no deposita la caja fuera de la vista del jugador.
  if(!dockArrival&&pz<-14.20&&Math.abs(px)<3.25){dockArrival=clock;startShot('dock-sweep');}
  if(dockArrival&&clock-dockArrival>=(guided?.88:.15)){
   npc.bend=1e-5;if(npc.carry===0)npc.carry=1;startShot('deposit');
  }
 }
}
function pose(dt){
 character.position.set(npc.x,0,npc.z);character.rotation.y=npc.a;character.visible=false;
 const gait=npc.stroll*TAU/.82;walking=lerp(walking,npc.travel?1:0,Math.min(1,dt*8));
 const lean=Math.sin(clamp(npc.bend/1.45,0,1)*Math.PI), downY=.43*lean, lift=Math.cos(gait*2)*.022*walking;
 upper.rotation.x=.25*lean;upper.position.set(0,lift-downY,0);
 let near=Math.hypot(npc.x-px,npc.z-pz)<2.55;
 const look=near&&!npc.travel&&npc.carry&&lean<.1?clamp(angleWrap(Math.atan2(px-npc.x,pz-npc.z)-npc.a),-.75,.75):0;
 head.rotation.y=lerp(head.rotation.y,look,.09);scarf.rotation.x=.055*Math.sin(clock*4)+walking*.1;
 const reach=(npc.carry?1:0)*(.94-.18*lean)+lean*(npc.carry?.06:.83);
 for(let o of gear){
  const s=o.s,g=Math.sin(gait)*s, up=Math.max(0,g)*.15*walking;
  let hip=V(s*.136,.77-downY*.7+lift,0),knee=V(s*.145,.44-downY*.48+up*.35,.175*g*walking+.12*lean),ankle=V(s*.147,.10+up,.255*g*walking);
  align(o.thigh,hip,knee);align(o.shin,knee,ankle);
  o.foot.position.copy(ankle).add(V(0,-.04,.052));o.foot.rotation.x=-g*.16*walking;
  let sh=V(s*.23,1.27-downY+lift,.025),el=V(s*(.29+.022*reach),1.02-downY+.04*reach,-g*.17*walking*(1-reach)+reach*.25+.09*lean);
  let wr=V(s*lerp(.272,.234,reach),(.77-.23*lean)*reach+(.86-.39*lean)*(1-reach)-.30*lean*(npc.carry===2?.5:0),lerp(-g*.235*walking,.48,reach)+.12*lean);
  align(o.bicep,sh,el);align(o.arm,el,wr);o.hand.position.copy(wr);
 }
 if(npc.carry){
  parcel.position.set(npc.x+Math.sin(npc.a)*.58,.82-.575*lean+lift,npc.z+Math.cos(npc.a)*.58);
  if(phase===2&&npc.bend>0)parcel.position.lerp(contact72,soft((npc.bend-.22)/.61));
  parcel.rotation.y=npc.a;
 }
}
function blocked(x,z){return streetFence(x,z);}
function originalBlocked(x,z){return x<-6.72||x>6.72||z>7.78||z<-21.4||(z>accessZ+.14&&Math.abs(x)>3.43)||entryBlocked(x,z)||obstacles.some(b=>x>b[0]-.24&&x<b[1]+.24&&z>b[2]-.24&&z<b[3]+.24)||(Math.hypot(x-npc.x,z-npc.z)<PERSONAL&&Math.hypot(x-npc.x,z-npc.z)<Math.hypot(px-npc.x,pz-npc.z)-1e-4);}
const routeLayer=U('routeLayer'),routeCtx=routeLayer.getContext('2d');let routeOnScreen=0;
function drawFloorGuide(on,now){
 const W=routeLayer.width,H=routeLayer.height;routeOnScreen=0;routeCtx.clearRect(0,0,W,H);if(!on)return;
 const forward=camera.getWorldDirection(V(0,0,0)),pts=[[-.31,.16],[0,-.26],[.31,.16],[.19,.22],[0,.035],[-.19,.22]];
 let count=0;const start=(phase===0&&badge?1.15:1.5)+(reduceMotion?0:((now*.00095)%.68));
 for(let d=start;d<11;d+=.67){
  const at=atDist(d);if(!at)break;const [x,z,a]=at,dx=x-camera.position.x,dz=z-camera.position.z;
  if(dx*forward.x+dz*forward.z<.52)continue;
  // Mark only visible floor; never paint the route through a solid wall.
  let hidden=false;const len=Math.hypot(dx,dz);
  for(let k=.4;k<len-.25;k+=.28){const f=k/len,xx=camera.position.x+dx*f,zz=camera.position.z+dz*f;if(obstacles.some(b=>xx>b[0]&&xx<b[1]&&zz>b[2]&&zz<b[3])){hidden=true;break;}}
  if(hidden)continue;
  const c=Math.cos(a),si=Math.sin(a);
  const poly=pts.map(([u,v])=>V(x+u*c+v*si,.031,z-u*si+v*c).project(camera)).map(o=>{const [x,y]=lensOutput(o.x,o.y);return [(x+1)*W*.5,(1-y)*H*.5];});
  if(poly.every(p=>p[1]>H||p[1]<0||p[0]<0||p[0]>W))continue;
  routeCtx.beginPath();for(const [i,p] of poly.entries())i?routeCtx.lineTo(...p):routeCtx.moveTo(...p);routeCtx.closePath();
  routeCtx.lineJoin='round';routeCtx.strokeStyle='#102e3a';routeCtx.lineWidth=6;routeCtx.stroke();routeCtx.fillStyle='#80ffef';routeCtx.fill();routeCtx.strokeStyle='#d4fffb';routeCtx.lineWidth=1.4;routeCtx.stroke();count++;
 }
 routeOnScreen=count;if(location.hash==='#qa')canvas.dataset.route=String(count);
}
const GRID=.38,X0=-6.4,Z0=-21.1,NX=35,NZ=77;
function loc(i){return [X0+(i%NX)*GRID,Z0+Math.floor(i/NX)*GRID];}
function cell(x,z){return clamp(Math.round((z-Z0)/GRID),0,NZ-1)*NX+clamp(Math.round((x-X0)/GRID),0,NX-1);}
function clear(x,z){return x>=-6.62&&x<=6.62&&z>=-21.26&&z<=7.74&&(z<accessZ+.14||Math.abs(x)<3.38)&&!obstacles.some(([a,b,c,d])=>x>a-.33&&x<b+.33&&z>c-.33&&z<d+.33);}
const openCells=Array.from({length:NX*NZ},(_,i)=>clear(...loc(i)));
function guidedClear(x,z){return clear(x,z)&&(phase===0||Math.hypot(x-npc.x,z-npc.z)>=PERSONAL+.10);}
function lineClear(a,b){const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.15);for(let i=1;i<=n;i++)if(!guidedClear(lerp(a[0],b[0],i/n),lerp(a[1],b[1],i/n)))return false;return true;}
function course(ax,az,bx,bz){
 const A=cell(ax,az),B=cell(bx,bz);if(A===B)return [[ax,az],[bx,bz]];
 const prior=new Int32Array(NX*NZ).fill(-1),seen=new Uint8Array(NX*NZ),bag=[A];seen[A]=1;
 for(let cur=0;cur<bag.length;cur++){
  const n=bag[cur],x=n%NX,z=Math.floor(n/NX);if(n===B)break;
  const candidates=[];for(let dx of [-1,0,1])for(let dz of [-1,0,1]){
   if(!dx&&!dz||x+dx<0||x+dx>=NX||z+dz<0||z+dz>=NZ)continue;
   const w=n+dx+dz*NX;if(seen[w]||!openCells[w]||!guidedClear(...loc(w))||(dx&&dz&&(!guidedClear(...loc(n+dx))||!guidedClear(...loc(n+dz*NX)))))continue;
   candidates.push(w);
  }
  for(let w of candidates){seen[w]=1;bag.push(w);prior[w]=n;}
 }
 if(prior[B]<0)return lineClear([ax,az],[bx,bz])?[[ax,az],[bx,bz]]:[];
 const raw=[[bx,bz]];for(let j=prior[B];j!==A&&j>=0;j=prior[j])raw.push(loc(j));raw.push([ax,az]);raw.reverse();
 const smooth=[raw[0]];for(let i=0;i<raw.length-1;){let j=raw.length-1;while(j>i+1&&!lineClear(raw[i],raw[j]))j--;smooth.push(raw[j]);i=j;}return smooth;
}
let route=[],lastRoute=-5,routeKey='';
function atDist(d){for(let i=1;i<route.length;i++){const a=route[i-1],b=route[i],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);if(len<.001)continue;if(d<=len)return [a[0]+dx*d/len,a[1]+dz*d/len,Math.atan2(-dx,-dz)];d-=len;}return null;}
function guides(now){if(streetGuides())return;
 const prompt=U('target'),hint=U('headingCue'),best=target(),objective=currentTarget(),w=innerWidth,h=innerHeight;
 const picking=phase===1&&!paused;
 highFrame.visible=goldFloor.visible=paperPad.visible=picking&&!conversation;
 shine.opacity=picking?.79+.21*Math.sin(now*.0035):0;goldFloor.material.opacity=.72+.28*Math.sin(now*.0035);
 paperGlow.intensity=picking&&!conversation?1.22+.18*Math.sin(now*.0035):0;
 if(location.hash==='#qa')canvas.dataset.paperCue=String(highFrame.visible);
 if(entryBusy()||conversation||selection||visualRoute||highShot()||shot?.kind==='dock-sweep'||shot?.kind==='deposit'||!objective||paused){drawFloorGuide(false,now);prompt.hidden=true;hint.hidden=true;return;}
 camera.updateMatrixWorld();
 prompt.hidden=!best;
 if(best){
  const txt='E · '+best.name, punch=phase===0&&!badge;
  if(punch){
   if(prompt.dataset.kind!=='punch'){
    const k=document.createElement('kbd'),label=document.createElement('span');
    k.textContent='E';k.setAttribute('aria-hidden','true');label.textContent='Fichar';
    prompt.replaceChildren(k,label);
   }
  }else if(prompt.textContent!==txt)prompt.textContent=txt;
  prompt.setAttribute('aria-label',txt);
  prompt.dataset.kind=punch?'punch':phase===1?'paper':phase===2?'reader':'other';
 }
 let dest=phase===0?(badge?[npc.x+.5,npc.z+.62]:[clockTarget.x,clockTarget.z+.85]):phase===1?[2.28,-8.17]:[-1.50,-15.5];
 if(phase>0&&!guidedClear(...dest)){const options=phase===1?[[1.51,-8.05],[2.5,-7.95],[2.14,-9.74]]:[[-1.72,-15.4],[-2.06,-15.78],[.09,-15.93]];
 dest=options.find(p=>guidedClear(...p))??dest;}

 const key=phase+':'+cell(px,pz)+':'+cell(...dest)+':'+(phase===0?'':cell(npc.x,npc.z));
 if(routeKey!==key||clock-lastRoute>.36||clock<lastRoute){route=course(px,pz,...dest);routeKey=key;lastRoute=clock;}
 const first=atDist(1.4)??atDist(.6),nearLocked=objective.locked&&Math.hypot(px-dockTarget.x,pz-dockTarget.z)<3.2,pathNeeded=!nearLocked&&!best&&route.length>1;
 const lead=first??[objective.x,objective.z];
 const angle=angleWrap(Math.atan2(-(lead[0]-px),-(lead[1]-pz))-yaw);
 hint.hidden=nearLocked||!!best||Math.abs(angle)<.93;
 if(!hint.hidden){const side=angle>0?'left':'right';hint.dataset.side=side;hint.textContent=side==='left'?'‹':'›';}
 drawFloorGuide(pathNeeded,now);

}
U('target').onclick=()=>doAction();

function step(dt){
 if(streetEnabled){streetTick(dt);return;}
 clock+=dt;tickAccess(dt);stageEntry(dt);moveNpc(dt);animateDispatch(dt);updateReader();
 if(pz>accessZ+.25&&phase===0&&!badge&&!arrival)U('goal').textContent='Entrá por la puerta de Recepción.';
 if(selection&&!canPick()){selection=false;document.body.dataset.selecting='false';hoverLot=null;if(phase===2)U('goal').textContent=goal[2];} const wanted=entryBusy()||conversation||highShot()?0:(heldMove('KeyW')?1:0)-(heldMove('KeyS')?1:0),spin=entryBusy()||conversation||highShot()?0:(heldMove('KeyA')?1:0)-(heldMove('KeyD')?1:0);
 v=lerp(v,wanted*2.78,Math.min(1,dt*13));turn=lerp(turn,spin*1.8,Math.min(1,dt*11));
 yaw+=dt*turn;
 if(spin)focusYaw=null;
 if(focusYaw!==null){const diff=angleWrap(focusYaw-yaw);yaw+=diff*Math.min(1,dt*3.2);if(Math.abs(diff)<.025)focusYaw=null;}
 let x=px-Math.sin(yaw)*v*dt,z=pz-Math.cos(yaw)*v*dt;
 if(!blocked(x,pz))px=x;if(!blocked(px,z))pz=z;
 bob+=dt*Math.abs(v)*5.5;swing=lerp(swing,Math.abs(v)/2.78,Math.min(1,dt*7));
 if(wanted&&Math.abs(v)>.5&&clock>nextStep){sound('step');nextStep=clock+.34;}
 if(dockState==='denied'){
  const t=clock-dockAt;beacon.intensity=1.25+2*Math.max(0,Math.sin(t*7));floorStop.material.opacity=.50+.35*Math.max(0,Math.sin(t*7));
 }else beacon.intensity=1.25;
 guideTalk();

 tickDirector();
 U('where').textContent=pz>accessZ+.18?'00 / ACCESO':area[pz<-12.4?2:pz<-5.9?1:0];
 
 if(nextSub&&clock>nextSub){nextSub=0;U('subtitle').hidden=true;}
 if(resultAt&&clock>=resultAt){resultAt=0;U('showClose').hidden=false;}
}
function showDispatchClose(){
 if(U('showClose').hidden||paused)return;
 modal('end','FIN DEL TURNO','Despacho completo',attempt?'<p>El 27 está en el camión. El 72 quedó en Retención. Se registraron '+attempt+' intentos bloqueados.</p>':'<p>El 27 está en el camión. El 72 quedó en Retención.</p>',[['Volver a jugar',restart],['Seguir recorriendo',dismiss,true]]);
}
U('showClose').onclick=showDispatchClose;
function action(code){if(code==='KeyE')doAction();}
const arrowForMove={KeyW:'ArrowUp',KeyS:'ArrowDown',KeyA:'ArrowLeft',KeyD:'ArrowRight'};
const walkKeyByArrow={ArrowUp:'KeyW',ArrowDown:'KeyS',ArrowLeft:'KeyA',ArrowRight:'KeyD'};
const heldMove=key=>keys.has(key)||keys.has(arrowForMove[key]);
const relevant=[...Object.keys(arrowForMove),'KeyE'];
window.addEventListener('keydown',e=>{if(interviewRoom.busy())return;
 const code=walkKeyByArrow[e.code]||e.code;
 if(arrowForMove[code]&&(e.altKey||e.ctrlKey||e.metaKey||e.isComposing||e.target?.closest?.('input,textarea,select,[contenteditable],#world-menu[open]')))return;
 if(e.code==='Escape'&&shot&&!shot.fading){e.preventDefault();if(arrival){arrival=null;U('goal').textContent=pz>accessZ?'Entrá por la puerta de Recepción.':'Fichá con tu credencial para iniciar el turno.';}releaseShot();return;}
 if(!paused&&!entryBusy()&&!conversation&&arrowForMove[code]&&!highShot()&&!e.repeat&&(shot?.kind==='punch'||code==='KeyA'||code==='KeyD')){if(shot?.kind==='punch')headPitch=-.023;releaseShot();}
 if(conversation){
  if(e.code==='Space'||e.code==='Enter'||e.code==='NumpadEnter'){e.preventDefault();if(!e.repeat)nextTalk();}
  else if(e.code==='Escape'){e.preventDefault();if(conversation.kind==='paper')stopTalk();}
  else if(relevant.includes(code))e.preventDefault();
  return;
 }
 if(!paused&&e.code==='Enter'&&!U('showClose').hidden){e.preventDefault();if(!e.repeat)showDispatchClose();return;}
 if(paused||!relevant.includes(code))return;e.preventDefault();if(entryBusy())return;if(!e.repeat)action(code);keys.add(e.code);
});
window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>keys.clear());
for(let b of U('controls').querySelectorAll('button')){
 b.addEventListener('pointerdown',e=>{if(paused||conversation||entryBusy())return;e.preventDefault();if(!highShot()&&(['KeyA','KeyD'].includes(b.dataset.key)||shot?.kind==='punch'&&['KeyW','KeyS'].includes(b.dataset.key))){if(shot?.kind==='punch')headPitch=-.023;releaseShot();}b.setPointerCapture(e.pointerId);action(b.dataset.key);keys.add(b.dataset.key);});
 for(let ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>keys.delete(b.dataset.key));
 b.addEventListener('click',e=>{if(!paused&&!conversation&&e.detail===0)action(b.dataset.key);});
}
canvas.addEventListener('pointerdown',e=>{
 if(paused||conversation||entryBusy())return;
 pointerAt=[e.clientX,e.clientY];pointerMoved=false;touchX=e.clientX;
 canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove',e=>{
 if(!pointerAt){hoverPoint=[e.clientX,e.clientY];hoverLot=hitParcel(e.clientX,e.clientY);canvas.style.cursor=hoverLot?'pointer':'default';return;}
 if(Math.hypot(e.clientX-pointerAt[0],e.clientY-pointerAt[1])>8)pointerMoved=true;
 if(!pointerMoved||paused||conversation||highShot())return;
 if(shot?.kind==='punch')headPitch=-.023;releaseShot();focusYaw=null;yaw-=(e.clientX-touchX)*.006;touchX=e.clientX;hoverLot=null;
});
canvas.addEventListener('pointerup',e=>{
 if(pointerAt&&!pointerMoved){const lot=hitParcel(e.clientX,e.clientY);if(lot)pick(lot);}
 pointerAt=null;touchX=null;
});
for(let ev of ['pointercancel','lostpointercapture','pointerleave'])canvas.addEventListener(ev,()=>{pointerAt=null;touchX=null;hoverPoint=null;hoverLot=null;canvas.style.cursor='default';});
U('panel').addEventListener('cancel',e=>{e.preventDefault();if(modalMode==='sheet'||modalMode==='dock'){endAdvice();dismiss();}});
function fuse(parent,skip=new Set()){
 const groups=new Map();
 for(const mesh of parent.children){if(!mesh.isMesh||!mesh.visible||skip.has(mesh)||mesh.material.transparent)continue;
  const bag=groups.get(mesh.material)||[];bag.push(mesh);groups.set(mesh.material,bag);}
 for(const [mat,meshes] of groups){
  if(meshes.length<2)continue;
  const out={};for(const k of Object.keys(meshes[0].geometry.attributes))out[k]=[];
  for(const mesh of meshes){
   mesh.updateMatrix();const g=mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry.clone();g.applyMatrix4(mesh.matrix);
   for(const k of Object.keys(out)){const a=g.getAttribute(k);if(!a){out[k]=null;continue;}if(out[k])for(const v of a.array)out[k].push(v);}
   parent.remove(mesh);g.dispose();mesh.geometry.dispose();
  }
  const g=new THREE.BufferGeometry();for(const [k,vals] of Object.entries(out))if(vals)g.setAttribute(k,new THREE.Float32BufferAttribute(vals,k.startsWith('uv')?2:3));
  parent.add(new THREE.Mesh(g,mat));
 }
}
// Subtle physical depth without a shadow-map pass: one reusable contact texture.
const occlusionCanvas=document.createElement('canvas');occlusionCanvas.width=occlusionCanvas.height=96;
const occtx=occlusionCanvas.getContext('2d'),og=occtx.createRadialGradient(48,48,5,48,48,48);
og.addColorStop(0,'rgba(15,22,26,.65)');og.addColorStop(.46,'rgba(15,22,26,.49)');og.addColorStop(1,'rgba(15,22,26,0)');occtx.fillStyle=og;occtx.fillRect(0,0,96,96);
const contactMat=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(occlusionCanvas),transparent:true,depthWrite:false,opacity:.78,toneMapped:false});
function contact(x,z,w,d,y=.018){
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),contactMat);m.rotation.x=-Math.PI/2;m.position.set(x,y,z);scene.add(m);return m;
}
for(const [x,z,w,d] of [[-.82,.11,.73,.59],[-4.6,-3.15,2.45,1.91],[3.7,-9.37,2.35,1.79],[-1.96,-16.93,1.19,.92],[-.91,-20.25,1.83,6.33],[.88,-19.45,1.66,4.78],[2.60,-18.49,1.78,1.70],[-5.60,-15.80,2.35,1.72],[5.50,-15.80,2.2,1.77],[5.50,-19.20,2.2,1.77]])contact(x,z,w,d);
function portalFinish(z,trim){
 for(const x of [-3.12,3.12]){
  box(x,1.68,z+.19,.24,3.26,.028,trim);
  box(x-.120,1.68,z+.21,.023,3.26,.036,'#26383d');
  box(x+.121,1.68,z+.21,.023,3.26,.036,'#26383d');
  box(x,.15,z+.218,.26,.24,.062,'#25363d');
 }
 box(0,3.04,z+.145,6.31,.23,.053,trim);
 box(0,2.91,z+.178,6.34,.028,.027,'#293a40');
 box(0,.010,z,6.04,.029,.29,'#334a52');
 for(const s of [-1,1])box(0,.029,z+s*.139,6.00,.013,.030,trim);
 for(const x of [-2.60,2.60])box(x,.032,z+.01,.53,.015,.127,'#dbe7dd');
}

// The loading-dock portal belongs to the separate warehouse scene.
function industrialBumper(x,z){
 box(x,.07,z,.31,.13,.28,'#283136');
 const stem=new THREE.Mesh(new THREE.CylinderGeometry(.085,.098,.65,10),mat('#b57d2e'));stem.position.set(x,.425,z);scene.add(stem);
 const cap=new THREE.Mesh(new THREE.CylinderGeometry(.083,.085,.038,10),mat('#25343a'));cap.position.set(x,.753,z);scene.add(cap);
 box(x,.61,z+.088,.091,.064,.008,glow('#ffc86d',.64));
}
industrialBumper(2.47,-17.02);
// These zones are fixed floor finishes, not extra interactions or temporary guide arrows.
box(-.92,.011,-19.97,1.48,.020,5.92,'#344b56');
box(.88,.011,-19.38,1.45,.020,4.13,'#524034');
box(2.60,.010,-18.48,1.43,.020,1.58,'#4d3931');
for(const x of [1.88,3.32])box(x,.027,-18.48,.047,.017,1.59,'#c68a53');
for(const z of [-17.69,-19.27])box(2.60,.027,z,1.48,.017,.045,'#c68a53');
for(const x of [-2.09,-1.82]){
 box(x,.014,-16.91,.032,.028,.54,'#719da0');
}

fuse(scene,new Set([lamp,gateSignal,floorStop,dockDisplay,readerCap,readerPulse,goldFloor,paperPad]));
const stand=box(-.82-40,.58,.11,.36,1.16,.24,'#36494f',scene,true);
box(-.82-40,.075,.11,.52,.13,.39,'#293940');box(-.82-40,.70,.233,.105,.77,.015,'#596c70');
const standFace=box(-.82-40,1.15,.11,.40,.31,.28,'#243239');
box(-.82-40,1.149,.253,.36,.264,.024,'#304851');
const clockLamp=box(-.82-40,1.18,.259,.20,.11,.025,signalReady);
const clockRing=new THREE.Mesh(new THREE.RingGeometry(.151,.178,40),new THREE.MeshBasicMaterial({color:'#d6ff73',opacity:.8,transparent:true,depthWrite:false}));scene.add(clockRing);
clockRing.position.set(-.82-40,1.18,.285);
sign('FICHAJE',-.82-40,1.249,.254,.29,.080,0,'#ddf3f1','#175364');
const pickRay=new THREE.Raycaster(),pointerNdc=new THREE.Vector2();
let pointerAt=null,pointerMoved=false,hoverPoint=null,hoverLot=null,flashPick=null,readerAnnounced=false,readerCueUntil=0;
const canPick=()=>selection&&phase===2&&!paused&&!conversation&&!visualRoute&&Math.hypot(px-dockTarget.x,pz-dockTarget.z)<5.8;
function hitParcel(x,y){
 if(!canPick())return null;
 camera.updateMatrixWorld();scene.updateMatrixWorld();
 pointerNdc.set(...lensInput(2*x/innerWidth-1,1-2*y/innerHeight));pickRay.setFromCamera(pointerNdc,camera);pickRay.far=8;
 const hits=pickRay.intersectObjects(dockState==='denied'?[pkg27]:[pkg27,parcel],true);
 if(!hits.length)return null;

 let node=hits[0].object;while(node&&node!==pkg27&&node!==parcel)node=node.parent;
 return node===pkg27?27:node===parcel?72:null;
}
function parcelCue(group,dims,hex){
 const x=dims[0]+.055,y=dims[1]+.055,z=dims[2]+.055;
 const frame=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(x,y,z)),new THREE.LineBasicMaterial({color:hex,transparent:true,opacity:1,toneMapped:false,depthWrite:false}));group.add(frame);
 const glow=new THREE.Mesh(new THREE.PlaneGeometry(x*1.43,z*1.48),new THREE.MeshBasicMaterial({color:hex,transparent:true,opacity:.24,toneMapped:false,depthWrite:false,side:THREE.DoubleSide}));
 glow.rotation.x=-Math.PI/2;glow.position.y=-dims[1]/2-.014;group.add(glow);
 const tipShape=new THREE.Shape();tipShape.moveTo(-.10,.07);tipShape.lineTo(.10,.07);tipShape.lineTo(0,-.11);tipShape.closePath();
 const tip=new THREE.Mesh(new THREE.ShapeGeometry(tipShape),new THREE.MeshBasicMaterial({color:hex,transparent:true,side:THREE.DoubleSide,toneMapped:false,depthWrite:false}));group.add(tip);
 for(const el of [frame,glow,tip]){el.visible=false;el.raycast=()=>{};}
 return {frame,glow,tip,y};
}
const cue27=parcelCue(pkg27,[.78,.69,.75],'#8ce8ff'),cue72=parcelCue(parcel,[.62,.52,.61],'#ffe09e');
const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function drawParcelCue(n,c){
 const target=canPick()&&(n!==72||dockState!=='denied')&&(!hoverLot||hoverLot===n);
 const flash=flashPick?.lot===n?Math.max(0,1-(clock-flashPick.at)/.64):0;
 const focus=hoverLot===n||keys.has('KeyE')&&lotTarget()?.lot===n;
 const pulse=reduceMotion?.79:.70+.25*Math.sin(clock*5.2+(n===72?.75:0));
 c.frame.visible=target||flash>0;c.glow.visible=c.frame.visible;c.tip.visible=target;
 if(c.frame.visible){c.frame.material.opacity=focus||flash>0?1:pulse;c.glow.material.opacity=focus?.49:.18*pulse+.29*flash;c.frame.scale.setScalar(1+.055*flash);}
 if(c.tip.visible){c.tip.position.y=c.y*.5+.13+(reduceMotion?0:.049*Math.sin(clock*7));c.tip.rotation.y=yaw;}
}
function readerReady(){return npc.delivered&&npc.bend<=0;}
function updateReader(){
 const within=phase===2&&!conversation&&!selection&&Math.hypot(px-dockTarget.x,pz-dockTarget.z)<3.2&&!visualRoute;
 const status=U('readerStatus');
 status.hidden=!within||readerReady()&&clock>readerCueUntil;
 const active=phase===2&&readerReady()&&!selection&&!visualRoute&&!conversation;
 const growth=reduceMotion?0:(clock%1.1)/1.1;
 readerPulse.visible=active;readerPulse.scale.setScalar(1+growth*.66);readerPulse.material.opacity=active?.70*(1-growth*.8):0;
 readerCap.material.opacity=active?.86+.12*Math.sin(clock*5.5):0;readerLight.intensity=active?1.02+.18*Math.sin(clock*5.5):0;
 if(!status.hidden){const ready=readerReady();status.dataset.ready=String(ready);const msg=ready?'Lector listo.':'Lector en espera.';if(status.textContent!==msg)status.textContent=msg;}
 if(location.hash==='#qa')canvas.dataset.readerReady=String(active);
 if(active&&within&&!readerFramed&&dockState==='ready'){readerFramed=true;startShot('reader');}
 if(phase!==2)return;
 if(!readerReady()){
  if(dockState==='ready')lamp.material=signalReady;
  if(within)U('goal').textContent='Esperá a que Batán apoye el 72.';
 }else if(!readerAnnounced){
  readerAnnounced=true;readerCueUntil=clock+4.0;lamp.material=signalGreen;
  if(dockState==='ready'){dockScreen('MUELLE 04','LECTOR LISTO','#204e2d','#efffd4');U('goal').textContent='Lector listo. Presioná el botón.';sound('radio');batan('Listo. Ahora sí, presioná el botón verde del lector.',5);}
 }
}

const lotButtons=[{num:27,el:U('choose27'),obj:pkg27},{num:72,el:U('choose72'),obj:parcel}];
for(const k of lotButtons){k.el.onclick=()=>pick(k.num);k.el.onpointerenter=()=>{if(!k.el.disabled){hoverPoint=null;hoverLot=k.num;}};k.el.onpointerleave=()=>hoverLot=null;k.el.onfocus=()=>{if(!k.el.disabled){hoverPoint=null;hoverLot=k.num;}};k.el.onblur=()=>hoverLot=null;}
U('backSelect').onclick=()=>{selection=false;document.body.dataset.selecting='false';focusYaw=null;U('goal').textContent=goal[2];};
function lotLabels(){
 U('backSelect').hidden=!selection;
 for(const {el,obj,num} of lotButtons){
  if(!canPick()){el.hidden=true;continue;}
  camera.updateMatrixWorld();const v=obj.position.clone().add(V(0,.52,0)),depth=v.clone().sub(camera.position).dot(camera.getWorldDirection(V(0,0,0)));
  const p=v.project(camera);
  el.dataset.projection=[depth,p.x,p.y].join(',');
  if(location.hash==='#qa'){const q=obj.position.clone().add(V(0,.10,.14)).project(camera);const [x,y]=lensOutput(q.x,q.y);canvas.dataset['lotCenter'+num]=[(x+1)*innerWidth*.5,(1-y)*innerHeight*.5].join(',');}
  el.hidden=false;
  el.disabled=num===72&&dockState==='denied';const label=el.disabled?'72 detenido':'Tocar caja '+num;if(label!==el.textContent)el.textContent=label;el.setAttribute('aria-label',label);el.dataset.pointed=String(hoverLot===num);
  if(el.hidden)continue;

 }
 clockLamp.material=badge?signalGreen:signalReady;
 clockRing.visible=false;
 const beat=reduceMotion?.30:.5+.5*Math.sin(clock*5.4);
 clockRing.scale.setScalar(1+.14*beat);clockRing.material.opacity=.51+.36*beat;
}

let wideLens=true,lensK=.24,spotAlpha=0,spotLot=null;
const useDepth=renderer.capabilities.isWebGL2;
function makeTarget(){
 const t=new THREE.WebGLRenderTarget(1,1,{depthBuffer:true,stencilBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:false});
 if(useDepth){t.depthTexture=new THREE.DepthTexture(1,1,THREE.UnsignedIntType);t.depthTexture.format=THREE.DepthFormat;}
 return t;
}
const sceneRT=makeTarget(),focusRT=makeTarget(),viewSize=new THREE.Vector2();
const composite=new THREE.Scene(),ortho=new THREE.Camera(),maskWhite=new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide,toneMapped:false});
const shader=new THREE.ShaderMaterial({
 depthWrite:false,depthTest:false,toneMapped:false,
 uniforms:{sceneTex:{value:sceneRT.texture},focusTex:{value:focusRT.texture},worldDepth:{value:sceneRT.depthTexture||sceneRT.texture},focusDepth:{value:focusRT.depthTexture||focusRT.texture},depthAvailable:{value:useDepth?1:0},lens:{value:0},spot:{value:0}},
 vertexShader:'varying vec2 uvView; void main(){uvView=uv;gl_Position=vec4(position.xy,0.0,1.0);}',
 fragmentShader:`
  varying vec2 uvView;
  uniform sampler2D sceneTex,focusTex,worldDepth,focusDepth;
  uniform float lens,spot,depthAvailable;
  void main(){
   vec2 q=uvView*2.0-1.0;
   float r2=dot(q,q)*0.5;
   vec2 src=clamp(0.5+0.5*q*(1.0+lens*r2)/(1.0+lens*0.97),0.001,0.999);
   vec3 rgb=texture2D(sceneTex,src).rgb;
   float keep=0.0;
   if(spot>0.003){
    keep=smoothstep(0.14,0.87,texture2D(focusTex,src).r);
    if(depthAvailable>0.5){
     float own=texture2D(focusDepth,src).r;
     float all=texture2D(worldDepth,src).r;
     keep*=1.0-smoothstep(0.00006,0.00019,own-all);
    }
   }
   float surround=1.0-spot*0.79;
   float corners=1.0-smoothstep(0.18,1.00,r2)*lens*0.34;
   gl_FragColor=vec4(rgb*mix(surround*corners,1.0,keep),1.0);
   #include <encodings_fragment>
  }`
});
const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),shader);quad.frustumCulled=false;composite.add(quad);
for(const [g,layer] of [[pkg27,2],[parcel,3]])g.traverse(o=>{if(o.isMesh)o.layers.enable(layer);});
function syncLens(){U('lens').textContent=wideLens?'Lente · Ojo de pez':'Lente · Normal';U('lens').setAttribute('aria-pressed',String(wideLens));}
U('lens').onclick=()=>{wideLens=!wideLens;syncLens();};
function lensInput(qx,qy){
 const f=(1+lensK*(qx*qx+qy*qy)*.5)/(1+lensK*.97);return [qx*f,qy*f];
}
function lensOutput(x,y){
 if(lensK<.0001)return [x,y];
 const r=Math.hypot(x,y);if(r<.00001)return [0,0];
 let a=r;
 for(let i=0;i<5;i++)a-=(a*(1+.5*lensK*a*a)-r*(1+.97*lensK))/(1+1.5*lensK*a*a);
 return [x*a/r,y*a/r];
}
function resizePost(){
 renderer.getDrawingBufferSize(viewSize);
 sceneRT.setSize(viewSize.x,viewSize.y);focusRT.setSize(viewSize.x,viewSize.y);
}
function renderFirstPerson(dt){
 const hot=canPick()?hoverLot:null;
 if(hot)spotLot=hot;
 spotAlpha=lerp(spotAlpha,hot?1:0,reduceMotion?1:Math.min(1,dt*9.5));
 if(!hot&&spotAlpha<.012){spotAlpha=0;spotLot=null;}
 document.body.dataset.spot=hot?String(hot):'';
 if(location.hash==='#qa'){canvas.dataset.lens=lensK.toFixed(3);canvas.dataset.spotStrength=spotAlpha.toFixed(3);}
 if(lensK<.001&&spotAlpha===0){renderer.render(scene,camera);return;}
 renderer.setRenderTarget(sceneRT);renderer.clear(true,true,true);renderer.render(scene,camera);
 if(spotLot&&spotAlpha>0){
  const savedBg=scene.background,savedOverride=scene.overrideMaterial,savedLayers=camera.layers.mask;
  const clear=renderer.getClearColor(new THREE.Color()),clearAlpha=renderer.getClearAlpha();
  scene.background=null;scene.overrideMaterial=maskWhite;camera.layers.set(spotLot===27?2:3);
  renderer.setClearColor(0,1);renderer.setRenderTarget(focusRT);renderer.clear(true,true,true);renderer.render(scene,camera);
  scene.background=savedBg;scene.overrideMaterial=savedOverride;camera.layers.mask=savedLayers;renderer.setClearColor(clear,clearAlpha);
 }
 shader.uniforms.lens.value=lensK;shader.uniforms.spot.value=spotAlpha;
 renderer.setRenderTarget(null);renderer.clear();renderer.render(composite,ortho);
}

function size(){routeLayer.width=innerWidth;routeLayer.height=innerHeight;renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/Math.max(1,innerHeight);camera.fov=camera.aspect<.8?72:63;camera.updateProjectionMatrix();resizePost();}
// Short, event-driven camera cues. The player position is never changed by a shot.
const soft=n=>{n=clamp(n,0,1);return n*n*(3-2*n);};
let guided=!reduceMotion,shot=null,shotBlend=0,dockArrival=0,readerFramed=false;
const directedPose={p:V(0,0,0),at:V(0,0,0),q:new THREE.Quaternion(),fov:0,primed:false};
const shotPos=V(0,0,0),shotAim=V(0,0,0),shotMatrix=new THREE.Matrix4(),upAxis=V(0,1,0);
const upperKinds=['follow27','follow72'];
const highShot=()=>!!shot&&!shot.fading&&upperKinds.includes(shot.kind);
function resetDirector(){shot=null;shotBlend=0;dockArrival=0;readerFramed=false;directedPose.primed=false;ceiling.visible=truckRoof.visible=true;}
function startShot(kind){
 if(!guided)return;
 shot={kind,at:clock,fading:false};
 if(upperKinds.includes(kind)){keys.clear();v=turn=0;focusYaw=null;}
 if(kind==='reader')focusYaw=null;
}
function releaseShot(){if(shot){shot.fading=true;shot.cancelAt=clock;}}
function tickDirector(){
 if(!shot||shot.fading)return;
 const t=clock-shot.at,k=shot.kind;
 if(k==='reader'&&t>.92){
  // Leave the first-person view naturally pointing to the usable button.
  yaw+=angleWrap(Math.atan2(px-dockTarget.x,pz-dockTarget.z)-yaw)*.94;
  releaseShot();
 }else if((k==='follow72'&&t>2.72)||(k==='follow27'&&t>6.26)||(k==='face'&&!conversation))releaseShot();
}
function applyDirector(dt,homeFov){
 if(inspectMix>.72&&shot&&!shot.fading)releaseShot();
 const k=shot?.kind,t=shot?clock-shot.at:0,active=shot&&!shot.fading;
 shotBlend=lerp(shotBlend,active?1:0,Math.min(1,dt*(active?5.3:5.6)));
 if(!active&&shotBlend<.012){shotBlend=0;shot=null;directedPose.primed=false;}
 const wide=camera.aspect<.8;
 if(active){
  let f=homeFov;
  shotPos.copy(camera.position);shotPos.y=1.67;
  if(k==='entry'){
   shotPos.y=camera.position.y;shotAim.set(.16,1.63,2.12);f=wide?68:63;
  }else if(k==='punch'){
   shotPos.y=camera.position.y;
   shotAim.set(-.82,1.25,.255);f=wide?57:49;
  }else if(k==='face'){
   shotAim.set(npc.x,1.72,npc.z);f=wide?59:50;
  }else if(k==='dock-sweep'){
   shotAim.set(lerp(-1.9,1.5,soft(t/.91)),1.06,lerp(-21.05,-18.38,soft(t/.91)));f=wide?65:58;
  }else if(k==='deposit'){
   shotAim.set(lerp(npc.x,parcel.position.x,.38),lerp(1.13,parcel.position.y,.6),lerp(npc.z,parcel.position.z,.53));f=wide?53:47;
  }else if(k==='reader'){
   shotAim.set(dockTarget.x,1.18,-16.76);f=wide?60:50;
  }else if(k==='follow72'){
   const z=parcel.position.z;
   shotPos.set(2.67,5.19,z+2.30);shotAim.set(.50,.33,z-.44);f=wide?57:53;
  }else if(k==='follow27'){
   const s=soft((t-1.32)/1.66);
   // First show why 72 is moving sideways, then travel with the selected 27.
   shotPos.set(lerp(2.35,1.36,s),lerp(5.95,5.25,s),lerp(-15.87,pkg27.position.z+2.60,s));
   shotAim.set(lerp(.04,pkg27.position.x*.79,s),.48,lerp(-18.76,pkg27.position.z-.40,s));f=wide?64:59;
  }
  const mix=directedPose.primed?Math.min(1,dt*8.3):1;
  directedPose.p.lerp(shotPos,mix);directedPose.at.lerp(shotAim,mix);
  directedPose.fov=lerp(directedPose.fov,f,mix);directedPose.primed=true;
 }
 if(shotBlend&&directedPose.primed){
  shotMatrix.lookAt(directedPose.p,directedPose.at,upAxis);
  directedPose.q.setFromRotationMatrix(shotMatrix);
  camera.position.lerp(directedPose.p,shotBlend);camera.quaternion.slerp(directedPose.q,shotBlend);
  camera.fov=lerp(homeFov,directedPose.fov,shotBlend);camera.updateProjectionMatrix();
 }
 // Reveal the interior for the overhead angle only; all geometry is restored at eye level.
 ceiling.visible=camera.position.y<3.17;truckRoof.visible=camera.position.y<3.05;
 const showing=shotBlend>.22&&!!shot&&!shot.fading&&k!=='face'&&k!=='reader'&&k!=='punch'&&k!=='entry';
 U('skipCamera').hidden=!showing;
  document.body.dataset.shot=(showing||['face','punch','entry'].includes(k)&&active)?k:'';
 if(location.hash==='#qa'){canvas.dataset.cameraMode=shot?.kind??'manual';canvas.dataset.cameraPose=camera.position.toArray().join(',');canvas.dataset.ceiling=String(ceiling.visible);}
 return shotBlend;
}
function cameraSetting(){
 U('cameraMode').textContent=guided?'Cámara · Guiada':'Cámara · Manual';
 U('cameraMode').setAttribute('aria-pressed',String(guided));
}
U('cameraMode').onclick=()=>{guided=!guided;if(!guided){if(arrival){arrival=null;U('goal').textContent=pz>accessZ?'Entrá por la puerta de Recepción.':'Fichá con tu credencial para iniciar el turno.';}releaseShot();}cameraSetting();};
U('skipCamera').onclick=()=>releaseShot();
cameraSetting();

let officeAsideText='';
function paintOfficeAside(){
 const as=readOfficeAside(),el=U('officeAside');
 const nearby=as&&!paused&&!conversation&&!selection&&!visualRoute&&!highShot()&&U('subtitle').hidden&&Math.hypot(px-as.x,pz-as.z)<4.15&&pz<-6.14&&pz>-11.9;
 el.hidden=!nearby;
 if(nearby){
  const key=as.speaker+': '+as.text;
  if(key!==officeAsideText){officeAsideText=key;const strong=document.createElement('b');strong.textContent=as.speaker+' ';el.replaceChildren(strong,document.createTextNode(as.text));}
 }
}
// V16 · Personajes de apoyo. Insertar una vez dentro del IIFE, antes del restart inicial.
const officeNpc=(()=>{
 const root=new THREE.Group();root.name='Equipo administrativo';scene.add(root);
 const part=(g,c,x,y,z,m)=>{const o=new THREE.Mesh(g,typeof m==='object'?m:mat(c));o.position.set(x,y,z);o.name=c;return o;};
 const rounded=(p,x,y,z,w,h,d,c)=>{const m=part(new THREE.IcosahedronGeometry(1,0),c,x,y,z);m.scale.set(w/2,h/2,d/2);p.add(m);return m;};
 const cube=(p,x,y,z,w,h,d,c)=>box(x,y,z,w,h,d,c,p);
 const yAxis=new THREE.Vector3(0,1,0),tmp=new THREE.Vector3(),helper=new THREE.Vector3(),footFloor=.086;
 const pi=Math.PI, clip=(t)=>Math.max(0,Math.min(1,t));
 const smooth=t=>{t=clip(t);return t*t*(3-2*t);};
 const blend=(a,b,f)=>a+(b-a)*f;
 const segment=(o,a,b)=>{tmp.copy(b).sub(a);const end=Math.max(.001,tmp.length());o.position.copy(a).addScaledVector(tmp,.5);o.quaternion.setFromUnitVectors(yAxis,tmp.multiplyScalar(1/end));o.scale.y=end;};
 const v=(x,y,z)=>new THREE.Vector3(x,y,z);
 function makePerson(o){
  const figure=new THREE.Group(),torso=new THREE.Group(),head=new THREE.Group();figure.name=o.name;figure.position.set(o.x,0,o.z);figure.rotation.y=o.yaw;root.add(figure);figure.add(torso,head);
  const sitting=o.seat,base=sitting?.58:.86, chest=sitting?.99:1.18, chin=sitting?1.16:1.42;
  const scale=o.scale||1;figure.scale.setScalar(scale);
  rounded(torso,0,base+.025,.012,.40,.23,.31,o.pants);
  const vest=rounded(torso,0,chest-.075,.008,o.width||.49,sitting?.49:.55,.34,o.shirt);
  vest.scale.z*=1.12;
  cube(torso,0,chest-.105,.157,.104,.30,.017,o.trim);
  cube(torso,.108,chest-.012,.159,.095,.056,.016,'#d2d6c4');
  cube(torso,.108,chest-.012,.170,.068,.017,.009,o.shirt);
  if(o.hairKind==='fringe'){
   for(const side of [-1,1]){const neckLeg=cube(torso,side*.082,chest+.092,.114,.104,.10,.054,'#dfdac6');neckLeg.rotation.z=side*.24;}
  }else if(o.hairKind==='bun'){
   const tie=cube(torso,0,chest+.061,.167,.08,.08,.018,'#c49365');tie.rotation.z=.785;
  }else{
   cube(torso,0,chest+.10,.113,.14,.11,.09,'#543a35');
  }
  rounded(torso,0,chin-.044,.024,.133,.146,.132,o.skin);
  head.position.set(0,chin,.005);
  const h=o.width>.50?.315:.288;
  rounded(head,0,.159,0,h,.385,.293,o.skin);
  rounded(head,.006,.088,.050,h*.72,.212,.213,o.skin);
  for(const side of [-1,1])rounded(head,side*.143,.150,.005,.064,.094,.059,o.skin);
  rounded(head,0,.132,.147,.070,.081,.068,o.skin);
  const brows=[],eyes=[];
  for(const side of [-1,1]){
   const trim=o.hairKind==='fringe'?'#172a2a':o.hair;
   cube(head,side*.061,.164,.132,.078,.036,.016,'#f0e9d5');
   eyes.push(cube(head,side*.059,.161,.143,.026,.032,.013,o.iris));
   const brow=cube(head,side*.062,.199,.131,.079,.018,.018,trim);brows.push(brow);
  }
  const mouth=cube(head,0,.072,.143,.072,.016,.011,'#5b332c');
  if(o.hairKind==='bun'){
   rounded(head,0,.272,-.044,.336,.231,.293,o.hair);
   rounded(head,0,.241,-.139,.202,.207,.173,o.hair);
   rounded(head,-.089,.251,.055,.167,.115,.136,o.hair);
   rounded(head,.114,.184,-.006,.087,.201,.171,o.hair);
   rounded(head,-.114,.184,-.006,.087,.196,.171,o.hair);
  }else if(o.hairKind==='fringe'){
   const sweep=rounded(head,.009,.284,.015,.363,.192,.295,o.hair);sweep.rotation.z=-.20;
   const fringe=rounded(head,-.066,.247,.088,.191,.126,.187,o.hair);fringe.rotation.z=.38;
   rounded(head,.129,.209,-.046,.080,.15,.182,o.hair);
   rounded(head,-.129,.205,-.055,.094,.162,.19,o.hair);
  }else{
   rounded(head,0,.262,-.035,.358,.20,.26,o.hair);
   for(const side of [-1,1]){
    rounded(head,side*.120,.221,.027,.112,.144,.17,o.hair);
    for(const off of [0,1]){
     const a=cube(head,side*.064,.166+off*.035,.153,.111,.013,.016,'#25272b');
     a.rotation.z=(off?1:-1)*side*.08;
    }
    cube(head,side*.111,.182,.154,.014,.048,.016,'#25272b');
   }
   cube(head,0,.182,.154,.026,.014,.016,'#25272b');
   rounded(head,0,.047,.069,.208,.088,.171,o.hair);
  }
  fuse(torso);
  // Solo los segmentos completos se articulan; manos independientes, sin rebotar cuerpo entero.
  const arms=[];
  for(const s of [-1,1]){
   const shoulder=v(s*(o.width||.49)*.44,chest+.065,0);
   const upper=cube(figure,0,0,0,.128,1,.138,o.shirt);
   const fore=cube(figure,0,0,0,.101,1,.105,o.hairKind==='bun'?o.skin:o.shirt);
   const palm=rounded(figure,0,0,0,.121,.088,.121,o.skin);
   const hip=v(s*.104,base,0),knee=v(s*.122,sitting?.40:.47,sitting?.285:.047),ankle=v(s*.132,.118,sitting?.31:.033);
   const thigh=cube(figure,0,0,0,.183,1,.188,o.pants),calf=cube(figure,0,0,0,.133,1,.147,o.pants);
   segment(thigh,hip,knee);segment(calf,knee,ankle);
   cube(figure,ankle.x,footFloor,ankle.z+.049,.157,.106,.239,'#273238');
   arms.push({s,shoulder,upper,fore,palm,elbow:v(0,0,0),hand:v(0,0,0)});
  }
  const update=(looking,left,right,emote=0)=>{
   head.rotation.set(looking[0],looking[1],looking[2]||0);
   mouth.scale.y=1+Math.abs(emote)*1.8;mouth.scale.x=1+Math.max(0,emote)*.38;
   for(let i=0;i<arms.length;i++){
    eyes[i].position.x=(i===0?-.059:.059)+Math.max(-.013,Math.min(.013,looking[1]*.043));
    brows[i].rotation.z=(i===0?1:-1)*emote*.24;
    const {s,shoulder,upper,fore,palm,elbow,hand}=arms[i];const a=i===0?left:right;
    hand.set(...a);
    helper.copy(hand).sub(shoulder);const length=Math.max(.02,helper.length());helper.multiplyScalar(1/length);
    const span=Math.min(.57,length);
    const h=Math.sqrt(Math.max(.006,.297*.297-(span*.5)**2));
    elbow.copy(shoulder).lerp(hand,.50);elbow.x+=s*h*.64;elbow.y-=h*.77;
    segment(upper,shoulder,elbow);segment(fore,elbow,hand);
    palm.position.copy(hand);palm.rotation.x=-(hand.y-shoulder.y)*.62;
   }
  };
  return {figure,update};
 }
 // Recepción: reutiliza la mesa V15 y su teclado real; NPC detrás del tablero, fuera de tránsito.
 const recep=makePerson({name:'Lucía, recepción',x:-4.60,z:-3.94,yaw:0,seat:true,width:.45,hairKind:'bun',hair:'#3c2620',skin:'#c89170',shirt:'#365c66',iris:'#34342e',trim:'#435458',pants:'#354754'});
 const chair=new THREE.Group();chair.position.set(-4.6,0,-4.04);root.add(chair);
 cube(chair,0,.45,0,.49,.079,.46,'#3c5051');cube(chair,0,.68,-.20,.44,.49,.085,'#3c5051');
 cube(chair,0,.245,0,.079,.38,.079,'#303c42');
 for(const s of [-1,1])cube(chair,s*.133,.061,0,.28,.063,.083,'#303c42');
 const form=sheet(root,'#eee2bd');form.position.set(-4.16,.988,-3.41);form.rotation.y=.28;
 const keyboard=new THREE.Group();keyboard.position.set(-4.60,1.005,-3.502);root.add(keyboard);
 cube(keyboard,0,0,0,.461,.035,.118,'#405454');
 for(let row=0;row<2;row++)for(let col=0;col<8;col++)cube(keyboard,(col-3.5)*.048,.022,row*.043-.022,.035,.011,.026,'#87908a');
 fuse(keyboard);
 cube(root,-5.16,1.35,-3.406,.546,.304,.013,glow('#6b9996',.75));
 for(let i=0;i<4;i++)cube(root,-5.23+(i%2)*.059,1.418-i*.049,-3.415,.21,.017,.011,glow(i===0?'#a4c7bf':'#d7d8bc',.67));
 // Control lateral izquierdo. Nada de este módulo pone obstáculos ni toca el centro del pasillo.
 const receptionItems=root.children.slice(); for(const item of receptionItems){markReception(item);item.position.x-=.85;item.position.z+=RECEPTION.deskZ+3.15;}
 const control=new THREE.Group();control.name='Mesa lateral de cotejo';control.position.set(-4.38,0,-8.36);root.add(control);
 cube(control,0,.88,0,1.58,.065,.91,'#73523f');cube(control,0,.843,0,1.55,.024,.88,'#a88d74');
 for(const x of [-.67,.67])for(const z of [-.34,.34])cube(control,x,.422,z,.083,.84,.083,'#394851');
 cube(control,-.185,.922,-.220,.40,.023,.30,'#a9a58f');
 cube(control,-.165,.939,-.213,.30,.012,.225,'#eee4d0');
 cube(control,-.13,.951,-.174,.20,.010,.017,'#7a8f88');
 const printer=new THREE.Group();printer.position.set(-.475,0,.19);control.add(printer);
 cube(printer,0,1.017,0,.438,.214,.284,'#6e7775');cube(printer,0,1.116,0,.34,.047,.24,'#a4a89a');
 cube(printer,0,1.014,.144,.294,.024,.014,'#27343a');cube(printer,0,.988,.192,.32,.024,.095,'#9da69c');
 const led=cube(printer,.153,1.088,.143,.033,.026,.013,'#6f9b80');
 const ledGreen=glow('#75b095',.65),ledWait=glow('#cf9a51',.69);
 const ghost=sheet(control,'#efe3c7');ghost.rotation.y=.08;
 const activeSheet=sheet(root,'#ece6d0');
 const analista=makePerson({name:'Mora, control',x:-4.17,z:-9.10,yaw:.18,width:.47,hairKind:'fringe',hair:'#4a322c',skin:'#cd936d',shirt:'#4b647d',iris:'#3b4541',trim:'#8295a5',pants:'#465365'});
 const coord=makePerson({name:'Nico, coordinación',x:-5.25,z:-7.73,yaw:2.53,width:.54,hairKind:'glasses',hair:'#514537',skin:'#a77562',shirt:'#895d47',iris:'#382e2c',trim:'#b08558',pants:'#35434a',scale:.99});
 function sheet(owner,color){
  const g=new THREE.Group();owner.add(g);cube(g,0,0,0,.202,.012,.274,color);
  const headers=[[-.024,-.091,.095],[-.034,-.042,.085],[-.026,-.014,.13],[-.038,.018,.092],[-.05,.051,.08]];
  for(const [x,z,w] of headers)cube(g,x,.007,z,w,.003,.012,'#8c9c92');
  for(let i=0;i<3;i++)cube(g,.061,.008,-.041+.031*i,.016,.003,.014,'#9c9a80');
  fuse(g);return g;
 }
 fuse(chair);markReception(chair);fuse(printer,new Set([led]));fuse(control);control.visible=false;analista.figure.visible=false;coord.figure.visible=false;
 let t=0;const calm=(typeof reduceMotion==='boolean'&&reduceMotion);
 function cycle(dt){
  t=(t+dt)%3150;
  const sec=t%14.0,beat=t*12.3;
  const type=.5+.5*Math.sin(beat),type2=.5+.5*Math.sin(beat+2.6);
  const review=smooth((sec-6.4)/.62)*(1-smooth((sec-9)/.72));
  const acknowledge=smooth((sec-10.0)/.42)*(1-smooth((sec-11.1)/.44));
  recep.update([blend(.17,.40,review)+.038*Math.sin(t*2.2),.36*review-.55*acknowledge,.04*Math.sin(t*.91)],
   [-.13,1.045+.048*type*(1-review),.45], [blend(.13,.43,review),1.041+(.041*type2)*(1-review),blend(.45,.51,review)],.09*acknowledge);

  // Una misma hoja pasa de una mano a otra. Después la alimenta la impresora.
  const q=(t+3.15)%18;
  const inspect=smooth((q-1.8)/.92)*(1-smooth((q-4.25)/.68));
  const receive=smooth((q-4.55)/1.36)*(1-smooth((q-9.6)/.7));
  const goggle=smooth((q-6.45)/.39)*(1-smooth((q-7.88)/.45));
  const shrug=smooth((q-7.11)/.47)*(1-smooth((q-8.56)/.61));
  const passing=smooth((q-4.34)/1.64);
  const collect=smooth((q-9.68)/.88);
  const paperAt=(q<4.34?v(-4.35,blend(.96,1.26,inspect),-8.61):
     q<6.15?v(blend(-4.35,-4.98,passing),blend(.99,1.245,passing),blend(-8.61,-8.10,passing)):
     q<9.68?v(-4.98,1.245,-8.10):
     v(blend(-4.98,-4.86,collect),blend(1.245,1.04,collect),blend(-8.10,-8.075,collect)));
  activeSheet.visible=false;
  if(q>15)paperAt.set(-4.35,.938,-8.64);
  activeSheet.position.copy(paperAt);
  activeSheet.rotation.set(blend(-.12,.96,goggle),blend(.13,-.32,Math.sin(q/18*pi)**2),.27*goggle);
  const print=smooth((q-10.85)/1.0),jam=smooth((q-12.1)/.28)*(1-smooth((q-13.42)/.32));
  ghost.visible=q>=10.55&&q<15.15;ghost.position.set(-.474,1.016,.27+.145*print-.09*jam);
  ghost.rotation.set(-.15+.61*jam,.06,.106*jam*Math.sin(q*7));
  led.material=jam>.1?ledWait:ledGreen;
  const indicate=smooth((q-11.2)/.42)*(1-smooth((q-13.4)/.6));
  const bend=smooth((q-12.65)/.45)*(1-smooth((q-14.41)/.56));
  // El papel tiene un borde físico que cada mano alcanza en los momentos de entrega.
  const paperGrip=(npc,offset,rest,weight)=>{
   const p=npc.figure.worldToLocal(paperAt.clone().add(v(offset,-.017,.012)));
   return [blend(rest[0],p.x,weight),blend(rest[1],p.y,weight),blend(rest[2],p.z,weight)];
  };
  const moraGrip=smooth((q-1.4)/.56)*(1-smooth((q-4.85)/.82));
  const nicoGrip=smooth((q-5.21)/.81)*(1-smooth((q-10.17)/.40));
  analista.update([.16+.23*inspect-.15*receive+.16*bend,-.30*receive-.50*bend+Math.sin(.7*t)*.09],
   paperGrip(analista,.054,[-.14,.968,.45],moraGrip),
   [.19+.08*indicate,.99+.13*indicate,.41+.09*indicate],
   .48*indicate-.22*inspect);
  coord.update([.21+.16*receive-.43*shrug+.18*bend,.35*receive-.27*bend+.06*Math.sin(t*1.35),.079*shrug],
   [-.23-.21*shrug,.98+.37*shrug,.38+.07*receive],
   paperGrip(coord,-.046,[.181+.11*shrug,.995+.10*shrug,.38+.05*bend],nicoGrip),
   .7*shrug-.35*goggle+.17*bend);
  if(pz< -2.56&&px< -2.72&&Math.hypot(px+5.45,pz+4.98)<3.05){
  const gaze=Math.max(-.78,Math.min(.78,Math.atan2(px+5.45,pz+4.98)));
  recep.update([-.04+.017*Math.sin(t*1.25),gaze,.019],[-.13,1.045,.45],[.16,1.046,.42],.10);
 }
 if(location.hash==='#qa'){
   canvas.dataset.officeNpcs='3';canvas.dataset.officeRoutine=(q<4.34?'cotejo':q<6.15?'entrega':q<10.55?'lectura':q<15.15?'impresora':'archivo');
   canvas.dataset.officePaper=[...activeSheet.position.toArray().map(x=>x.toFixed(3)),String(activeSheet.visible)].join(',');
   canvas.dataset.officeHands=[recep.figure.children.length, type.toFixed(3), type2.toFixed(3)].join(',');
  }
 }
 function aside(){
  const q=(t+3.15)%18;
  if(q>=11.64&&q<13.37)return {speaker:'Nico',text:'¿La impresora también está en su último turno?',x:-5.25,z:-7.73};
  if(q>=13.37&&q<15.17)return {speaker:'Mora',text:'Primero que despache una hoja.',x:-4.17,z:-9.10};
  return null;
 }
 return {step:dt=>cycle(calm?dt*.42:dt),reset:()=>{t=0;cycle(0);},aside:()=>null};
})();
function stepOffice(dt){ officeNpc.step(Math.max(0,Math.min(.15,dt))); }
function resetOffice(){ officeNpc.reset(); }

function readOfficeAside(){return officeNpc.aside();}

const streetEnabled=true;
const jtWarmSales=new URLSearchParams(location.search).get('precarga')==='ventas';
let salesWarmStarted=false;
const HUB={door:3.80,base:2.0,top:9.22,rise:4.24,stairZ:.67};
HUB.salesDoor=HUB.top+1.15;
const stairHalf=.86, stairSlope=HUB.rise/(HUB.top-HUB.base), stairAngle=Math.atan(stairSlope);
const stairLevel=x=>clamp((x-HUB.base)*stairSlope,0,HUB.rise);
const destinations=[
 {key:'deposito',title:'Depósito',x:.16,z:-2.40,r:1.27,url:'../deposito/index.html?desde=box',accent:'#9a612c'},
 {key:'ventas',title:'Ventas · Planta alta',x:HUB.salesDoor-.60,z:HUB.stairZ,r:.61,url:'/world/sales/index.html',accent:'#635381'}
];
const low='#d8d9cb',edge='#374d52',blue='#405f65';
const routeWraps={};
const doorPortrait=new Image();
doorPortrait.src='./batan-retrato-puerta.webp';
function routeWrap(kind){
 const c=document.createElement('canvas');c.width=520;c.height=640;
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 routeWraps[kind]={c,t};paintRouteWrap(kind);
 return new THREE.MeshBasicMaterial({map:t,toneMapped:false});
}
function paintRouteWrap(kind){
 const w=routeWraps[kind];if(!w)return;
 const {c,t}=w,g=c.getContext('2d'),interview=kind==='entrevista';
 const accent=interview?'#d4b0ff':'#ffc277', dark=interview?'#171020':'#201611';
 const light=interview?'#bcfb63':'#ffd7ab';
 const poly=(p,color)=>{g.beginPath();for(let i=0;i<p.length;i++){const [x,y]=p[i];i?g.lineTo(x,y):g.moveTo(x,y);}g.closePath();g.fillStyle=color;g.fill();};
 const disc=(x,y,r,color)=>{g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();};
 const text=(s,y,font,color,max=458)=>{g.fillStyle=color;g.font=font;g.textAlign='center';g.fillText(s,260,y,max);};
 const backdrop=g.createLinearGradient(0,0,520,640);backdrop.addColorStop(0,dark);backdrop.addColorStop(.55,interview?'#462966':'#5c341d');backdrop.addColorStop(1,dark);
 g.fillStyle=backdrop;g.fillRect(0,0,520,640);
 g.strokeStyle=accent;g.lineWidth=3;g.globalAlpha=.70;g.strokeRect(20,20,480,600);g.globalAlpha=1;
 for(let i=0;i<12;i++){
  const x=37+i*40;g.fillStyle=interview?'#ad8bdd18':'#ffc67a25';g.fillRect(x,113,2,393);
 }
 text(interview?'01  /  SELECCIÓN':'02  /  OPERACIONES',68,'800 25px system-ui',light);
 g.fillStyle=accent;g.fillRect(184,85,152,3);
 if(interview){
  disc(260,298,164,'#6b4890');
  g.beginPath();g.arc(260,298,147,0,Math.PI*2);g.save();g.clip();
  if(doorPortrait.complete&&doorPortrait.naturalWidth){g.drawImage(doorPortrait,108,146,304,304);}
  else{text('BATÁN',315,'900 62px system-ui','#f5f6f7');}
  g.restore();g.strokeStyle=accent;g.lineWidth=4;g.beginPath();g.arc(260,298,149,0,Math.PI*2);g.stroke();
 }else{
  poly([[79,330],[87,209],[286,209],[286,325]],'#efd4a8');
  poly([[87,209],[114,187],[303,189],[286,209]],'#fff0d4');
  poly([[286,209],[303,189],[303,312],[286,325]],'#c08b58');
  g.fillStyle='#9b704e';g.fillRect(99,224,165,7);
  poly([[297,325],[306,230],[374,230],[431,278],[438,334],[298,342]],'#ffc372');
  poly([[327,243],[369,243],[409,279],[327,279]],'#3b4b57');
  poly([[298,323],[438,323],[438,348],[79,348],[79,328]],'#c38850');
  g.fillStyle='#ffe1a0';g.fillRect(411,310,22,10);
  for(const x of [146,267,382]){disc(x,350,26,'#25212c');disc(x,350,13,'#a696a2');}
  poly([[280,380],[358,351],[438,377],[357,410]],'#ffd59b');
  poly([[280,380],[357,410],[357,481],[280,447]],'#cd8246');
  poly([[357,410],[438,377],[438,449],[357,481]],'#eaae63');
  poly([[324,363],[345,355],[424,382],[404,390]],'#fff0c2');
  g.fillStyle='#523120';g.fillRect(380,429,34,11);
 }
 text(interview?'ENTREVISTA':'DEPÓSITO',532,'900 66px system-ui','#fff8f0');
 text(interview?'Practicá con Batán':'Resolvé un despacho',577,'720 26px system-ui',light);
 t.needsUpdate=true;
}

wallPlate({x:.16,y:2.67,z:3.576,w:2.32,h:.31,yaw:Math.PI,code:'AURORA / PLANTA BAJA',title:'Vestíbulo de ingreso',accent:'#3e6261'});
// An interior division, behind the shared door and before the operational area.
for(const [x,w] of [[-5.87,2.05],[-1.76,2.30],[4.01,5.80]]){
 box(x,1.57,-2.51,w,3.13,.13,low);box(x,.11,-2.41,w,.22,.057,blue);
}
box(-1.86,2.93,-2.51,9.6,.42,.14,low);
function doorAt(x,col,graphics){
 box(x,1.19,-2.55,1.60,2.37,.10,col);box(x,1.59,-2.486,1.35,.56,.041,glass);
 box(x,2.45,-2.48,1.79,.12,.13,edge);
 for(const dx of [-.865,.865])box(x+dx,1.24,-2.47,.09,2.47,.17,edge);
 if(graphics){const decal=new THREE.Mesh(new THREE.PlaneGeometry(1.43,2.14),graphics);decal.position.set(x,1.20,-2.452);scene.add(decal);}
 box(x+.52,1.02,-2.457,.22,.045,.10,'#b8c4bd');
}
doorAt(.16,'#7b644b',routeWrap('deposito'));
const interviewDoorWrap=routeWrap('entrevista');
for(const x of [RECEPTION.doorX-1.015,RECEPTION.doorX+1.015])box(x,1.24,-2.48,.09,2.47,.17,edge);
box(RECEPTION.doorX,2.45,-2.48,2.12,.12,.13,edge);
// The legacy warehouse geometry shares coordinates with the extended selection wing.
 // Put only those legacy meshes on a camera layer; they still appear outside the wing.
 const jtLegacyWarehouseLayer=7,jtSelectionBounds=new THREE.Box3(V(-6.92,-.25,-32.0),V(-.72,5.3,-5.78));
 const jtLegacyBounds=new THREE.Box3();
 for(const o of scene.children){
  if(o===camera||o===character||o.isLight)continue;
  if(!jtLegacyBounds.setFromObject(o).intersectsBox(jtSelectionBounds))continue;
  o.traverse(node=>{if(!node.userData.reception&&(node.isMesh||node.isLine||node.isSprite||node.isPoints))node.layers.set(jtLegacyWarehouseLayer);});
 }
 shipMon.group.traverse(node=>{if(node.isMesh)node.layers.set(jtLegacyWarehouseLayer);});
 camera.layers.enable(jtLegacyWarehouseLayer);
const interviewRoom=makeJobTreeInterviewRoom({THREE,scene,box,glass,glow,wallPlate,drawChair:visitorChair,ui:jobTreeInterviewUI,doorWrap:interviewDoorWrap,onEnter:prepareInterviewBatan,onPrepare:prepareInterviewBatan,batanIsReady:()=>interviewBatanReady});
const portraitCanvas=document.createElement('canvas');portraitCanvas.width=300;portraitCanvas.height=374;
const lobbyPortrait=new THREE.CanvasTexture(portraitCanvas);lobbyPortrait.encoding=THREE.sRGBEncoding;lobbyPortrait.anisotropy=4;
const picture=new THREE.Group();picture.position.set(-6.13,1.63,RECEPTION.backZ+.132);picture.name='Retrato enmarcado de Batán';scene.add(picture);
box(0,0,0,1.045,1.30,.065,'#1c1428',picture);
for(const x of [-.49,.49])box(x,0,.040,.043,1.26,.021,'#ba9a63',picture);
for(const y of [-.60,.60])box(0,y,.040,.99,.039,.021,'#ba9a63',picture);
const photo=new THREE.Mesh(new THREE.PlaneGeometry(.922,1.15),new THREE.MeshBasicMaterial({map:lobbyPortrait,toneMapped:false}));photo.position.z=.052;picture.add(photo);
function paintLobbyPortrait(){
 const c=portraitCanvas.getContext('2d');c.fillStyle='#251938';c.fillRect(0,0,300,374);
 c.strokeStyle='#8d719c';c.lineWidth=2;c.strokeRect(9,9,282,356);
 if(interviewBatanReady)c.drawImage(U('faceBatan'),25,23,250,250);
 c.textAlign='center';c.fillStyle='#bcfb63';c.font='850 16px system-ui';c.fillText('EMPLEADO DEL MES',150,298);
 c.fillStyle='#f5f6f7';c.font='900 36px system-ui';c.fillText('BATÁN',150,334);
 c.fillStyle='#d7c8e6';c.font='600 13px system-ui';c.fillText('Votación: Batán, 1 voto',150,354);
 lobbyPortrait.needsUpdate=true;
 if(location.hash==='#qa')canvas.dataset.lobbyPortrait=interviewBatanReady?'rendered':'frame';
}
let interviewThinkingPose=0;
const interviewReducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
function localBatanPose(t,dt){
 // The office walls and door occlude Batán; proximity only gates dialogue.
 character.visible=interviewRoom.prepared&&interviewRoom.officeOpen&&pz<interviewRoom.passZ-.23&&interviewBatanReady;
 if(!interviewBatanReady&&interviewRoom.prepared&&pz<interviewRoom.passZ-.4&&!interviewBatanJob)prepareInterviewBatan();
 if(!character.visible)return;
 character.position.set(interviewRoom.batanX,0,interviewRoom.batanZ);character.rotation.y=0;
 const aim=interviewRoom.seated&&jobTreeInterviewUI.thinking()&&!interviewReducedMotion.matches?1:0;
 interviewThinkingPose=lerp(interviewThinkingPose,aim,Math.min(1,dt*7.5));
 const ponder=interviewThinkingPose;
 upper.position.y=-.16+.014*ponder;
 head.rotation.y=.12*Math.sin(t*.64)*(1-ponder)+.17*ponder;
 head.rotation.x=.028*Math.sin(t*1.4)+.11*ponder;
 head.rotation.z=-.12*ponder;scarf.rotation.x=.05;
 for(const o of gear){
  const s=o.s,hip=V(.137*s,.62,0),knee=V(.156*s,.48,.34),ankle=V(.15*s,.105,.40);
  align(o.thigh,hip,knee);align(o.shin,knee,ankle);o.foot.position.copy(ankle).add(V(0,-.04,.05));
  const elbow=V(.29*s,.87,.21),w=V(.29*s,.88+.022*Math.sin(t*1.8+s),.41);
  if(s===1){elbow.lerp(V(.34,.99,.22),ponder);w.lerp(V(.16,1.23,.235),ponder);}
  align(o.bicep,V(.235*s,1.10,.02),elbow);align(o.arm,elbow,w);o.hand.position.copy(w);
 }
}
function streetAct(){
 if(receptionGuide||interviewRoom.busy())return;
 const portal=streetNear();if(!portal)return;
 if(portal.url){jtMapStep('route');location.href=portal.key==="deposito"&&jtLuxorPreview?portal.url+"&texturas=luxor":portal.url;return;}
 portal.run();
 if(interviewRoom.busy()){keys.clear();v=turn=0;}
}
function streetSeatView(){
 if(!interviewRoom.seated)return;
 const f=interviewRoom.mix;
 camera.position.lerp(V(interviewRoom.seatX,1.29,interviewRoom.seatZ),f);
 const q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(camera.position,V(interviewRoom.batanX,innerWidth<=790?1.12:1.39,interviewRoom.batanZ),V(0,1,0)));
 camera.quaternion.slerp(q,f);
}

wallPlate({x:.16,y:2.67,z:-2.386,w:1.84,h:.39,code:'02 / PLANTA BAJA',title:'DEPÓSITO',accent:'#ffc277',bg:'#271b17',titleColor:'#fff3e1',stroke:'#a06842'});
wallPlate({x:-3.85,y:2.67,z:-2.390,w:2.14,h:.39,code:'01 / PRÁCTICA LABORAL',title:'ENTREVISTA',detail:'Practicá con Batán',accent:'#d4b0ff',bg:'#211630',titleColor:'#f5f6f7',detailColor:'#e5d9f2',stroke:'#725189'});
// Reception millwork and all signs are in front of the continuous cladding.
const lobbyFinish=c=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).convertSRGBToLinear(),toneMapped:false});
const lobbyGraphite=lobbyFinish('#292630'),lobbyFlute=lobbyFinish('#433944'),lobbyBrass=lobbyFinish('#b58b63');
const boxDesk=new THREE.Group();boxDesk.name='Mostrador de orientación';boxDesk.position.set(-1.82,0,-.42);scene.add(boxDesk);
box(0,.46,0,1.56,.87,.69,lobbyGraphite,boxDesk);
box(0,.061,0,1.49,.122,.67,lobbyFlute,boxDesk);
box(0,.974,0,1.67,.101,.79,'#845e4b',boxDesk);
box(0,.93,.403,1.62,.022,.022,lobbyBrass,boxDesk);
for(let x=-.67;x<=.68;x+=.075)box(x,.434,.358,.019,.58,.021,lobbyFlute,boxDesk);
box(0,.535,.382,1.30,.33,.055,lobbyGraphite,boxDesk);
wallPlate({x:-1.82,y:.535,z:-.006,w:1.22,h:.285,code:'JOBTREE / PLANTA BAJA',title:'PUNTO DE ORIENTACIÓN',accent:'#edc487',bg:'#28222b',titleColor:'#fff4e9',stroke:'#9b7456'});
// A small desk directory, not a handheld prop or a fake interaction.
const deskMap=box(-.15,1.095,.05,.37,.205,.028,lobbyGraphite,boxDesk);deskMap.rotation.x=-.42;
const mapFace=box(-.15,1.095,.069,.337,.175,.009,lobbyFinish('#9c87a5'),boxDesk);mapFace.rotation.x=-.42;
box(-.15,1.037,.022,.28,.025,.145,lobbyBrass,boxDesk);
const directory=new THREE.Group();directory.name='Directorio de las tres rutas';directory.position.set(-1.79,1.80,-2.346);scene.add(directory);
box(0,0,0,1.89,1.05,.041,lobbyBrass,directory);
const directoryArt=document.createElement('canvas');directoryArt.width=900;directoryArt.height=500;
const da=directoryArt.getContext('2d');
da.fillStyle='#28222e';da.fillRect(0,0,900,500);
da.fillStyle='#eac28d';da.font='800 28px system-ui';da.fillText('JOBTREE / PLANTA BAJA',47,57);
da.fillStyle='#fff4e9';da.font='850 68px system-ui';da.fillText('¿A dónde vas?',47,135);
for(const [i,arr,route,color] of [[0,'←','Entrevista','#d4a9ff'],[1,'↑','Depósito','#ffc277'],[2,'↗','Ventas','#efcd8b']]){
 const y=172+i*98;
 da.fillStyle='#362b39';da.fillRect(45,y,809,80);
 da.fillStyle=color;da.fillRect(45,y,6,80);da.font='900 50px system-ui';da.fillText(arr,76,y+57);
 da.font='760 43px system-ui';da.fillText(route,170,y+56);
}
const directoryTex=new THREE.CanvasTexture(directoryArt);directoryTex.encoding=THREE.sRGBEncoding;directoryTex.anisotropy=4;
const directoryFace=new THREE.Mesh(new THREE.PlaneGeometry(1.854,1.015),new THREE.MeshBasicMaterial({map:directoryTex,toneMapped:false}));
directoryFace.position.z=.024;directory.add(directoryFace);
const lobbyPlant=new THREE.Group();lobbyPlant.name='Ficus del vestíbulo';lobbyPlant.position.set(-5.70,0,-1.72);scene.add(lobbyPlant);
function planterCylinder(top,bottom,height,y,color){
 const m=new THREE.Mesh(new THREE.CylinderGeometry(top,bottom,height,24),mat(color));
 m.position.y=y;lobbyPlant.add(m);
}
planterCylinder(.251,.210,.405,.207,'#463742');
planterCylinder(.257,.255,.046,.400,'#9d795b');
planterCylinder(.234,.233,.021,.421,'#473b32');
const frng=random(4741);
for(let i=0;i<14;i++){
 const a=i*2.399963, radius=.14+frng()*.31, h=.68+frng()*.53;
 const tip=V(Math.cos(a)*radius,h,Math.sin(a)*radius),start=V((frng()-.5)*.075,.433,(frng()-.5)*.075);
 const stem=new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(start,V(tip.x*.20,h-.089,tip.z*.20),tip),9,.009,7,false),mat('#5c6c44'));
 lobbyPlant.add(stem);
 const leafShape=new THREE.Shape();leafShape.moveTo(0,0);leafShape.bezierCurveTo(-.13,.09,-.17,.27,0,.46);leafShape.bezierCurveTo(.10,.34,.16,.12,0,0);
 const g=new THREE.ShapeGeometry(leafShape,10);const attr=g.getAttribute('position');
 for(let j=0;j<attr.count;j++){const x=attr.getX(j),y=attr.getY(j);attr.setZ(j,.049*Math.sin(y*Math.PI/.46)-Math.abs(x)*.43);}
 g.computeVertexNormals();
 const leafMat=new THREE.MeshStandardMaterial({color:new THREE.Color(['#2f5244','#40644e','#5b7656','#527753'][i%4]).convertSRGBToLinear(),side:THREE.DoubleSide,roughness:.71});
 const leaf=new THREE.Mesh(g,leafMat);leaf.position.copy(tip);leaf.rotation.set(Math.cos(a)*.79,a,-Math.sin(a)*.79);leaf.scale.setScalar(.55+frng()*.49);lobbyPlant.add(leaf);
 const vein=new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(0,.025,.003),V(0,.221,.078),V(0,.411,.012)),8,.003,5,false),mat('#718260'));leaf.add(vein);
}
for(const [x,z,col] of [[.16,2,'#b3cfaa'],[.16,1.4,'#c3ac72'],[.16,.73,'#c3ac72'],[.16,.06,'#c3ac72'],[.16,-.61,'#c3ac72'],[.16,-1.28,'#c3ac72'],[-.75,1.55,'#88a9a3'],[-1.43,1.55,'#88a9a3'],[-2.11,1.55,'#88a9a3'],[-2.79,1.38,'#88a9a3'],[-3.45,.97,'#88a9a3'],[-3.85,.31,'#88a9a3'],[-3.85,-.36,'#88a9a3'],[-3.85,-1.03,'#88a9a3'],[.87,.67,'#b4acd2'],[1.50,.67,'#b4acd2']])box(x,.023,z,.18,.014,.13,glow(col,.86));
// Double the rise and the run without making any individual step steeper.
const N=30,dx=(HUB.top-HUB.base)/N,stairRise=HUB.rise/N;
const railGold=glow('#e8b56c',.56),goldEdge=glow('#ffdc9b',.42);
const carpetMat=color=>new THREE.MeshBasicMaterial({color:new THREE.Color(color).convertSRGBToLinear(),toneMapped:false});
const stairCarpet=['#82192b','#861b30','#83172a','#85182c'].map(carpetMat);
const stairRisers=['#5f101c','#621222','#5e111f','#621323'].map(carpetMat);
const stairTreads=['#424047','#45424a'].map(carpetMat);
for(let i=0;i<N;i++){
 const x=HUB.base+dx*(i+.5),y=HUB.rise*(i+1)/N;
 box(x,y*.5,HUB.stairZ,dx+.004,y,1.73,stairTreads[i%2]);
 const edgeX=x-dx*.5;
 box(x,y+.009,HUB.stairZ,dx+.010,.018,1.49,stairCarpet[i%4]);
 box(edgeX-.006,y-stairRise*.50,HUB.stairZ,.018,stairRise+.006,1.49,stairRisers[i%4]);
 for(const side of [-1,1]){
  box(x,y+.029,HUB.stairZ+side*.70,dx+.009,.007,.022,goldEdge);

 }
 box(edgeX+.020,y+.029,HUB.stairZ,.024,.010,1.39,railGold);
}
const stairLandingX=(HUB.top+HUB.salesDoor)*.5;
box(stairLandingX,HUB.rise-.085,HUB.stairZ,1.16,.17,1.96,'#626974');
box(stairLandingX,HUB.rise+.009,HUB.stairZ,1.16,.018,1.49,stairCarpet[0]);
// The full-height wall forms the guard. Preserve the portal threshold and interaction.
const salesDoor=new THREE.Group();salesDoor.name='Puerta de Ventas / grafito y bronce';salesDoor.position.set(HUB.salesDoor,HUB.rise,HUB.stairZ);scene.add(salesDoor);
const doorGraphite=carpetMat('#28252d'),doorInset=carpetMat('#302c35'),doorJamb=carpetMat('#453b43'),doorBronze=carpetMat('#9b7858');
const smokedInsert=carpetMat('#514650');
box(.08,1.185,0,.13,2.37,1.78,doorGraphite,salesDoor);
box(.004,1.195,0,.035,2.19,1.57,doorInset,salesDoor);
for(const z of [-.914,.914]){
 box(-.04,1.216,z,.20,2.434,.115,doorJamb,salesDoor);
 box(-.146,1.226,z,.016,2.35,.023,doorBronze,salesDoor);
}
box(-.04,2.439,0,.20,.105,1.94,doorJamb,salesDoor);
box(-.151,2.436,0,.017,.021,1.82,doorBronze,salesDoor);
for(const z of [-.13,.21,.52])box(-.019,1.195,z,.016,2.15,.019,doorGraphite,salesDoor);
box(-.027,1.57,.30,.035,.81,.241,doorJamb,salesDoor);
box(-.049,1.57,.30,.022,.747,.179,smokedInsert,salesDoor);
box(-.077,1.01,-.46,.085,.137,.088,doorJamb,salesDoor);
box(-.142,1.027,-.402,.041,.034,.191,doorBronze,salesDoor);
wallPlate({x:HUB.salesDoor-.137,y:HUB.rise+2.68,z:HUB.stairZ,w:1.73,h:.31,yaw:-Math.PI/2,code:'03 / PLANTA ALTA',title:'SALA DE VENTAS',accent:'#e7b987',bg:'#2c2330',titleColor:'#fff0df',stroke:'#956f59'});
// Local enclosure only. Lobby lighting and the two ground-floor doors are not recolored.
const stairShaft=new THREE.Group(); stairShaft.name='Ventas / escalera y caja de escalera'; scene.add(stairShaft);
const shaftStart=2.16, shaftRun=HUB.top-shaftStart, shaftCenter=(shaftStart+HUB.top)*.5;
const shaftFacing=carpetMat('#17161d'), shaftTrim=carpetMat('#26242c');
const shaftCeiling=carpetMat('#28262f'), shaftCap=carpetMat('#39363f');
const brushedRail=new THREE.MeshStandardMaterial({
 color:new THREE.Color('#b99a77').convertSRGBToLinear(),roughness:.44,metalness:.20,
 emissive:new THREE.Color('#513727').convertSRGBToLinear(),emissiveIntensity:.32
});
const mountMetal=carpetMat('#54454a');
const handRail=new THREE.Group();handRail.name='Pasamanos continuos amurados';stairShaft.add(handRail);
function railRod(a,b,r,material){
 const v=b.clone().sub(a),m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,v.length(),14),material);
 m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());handRail.add(m);return m;
}
for(const side of [-1,1]){
 const wallZ=HUB.stairZ+side*.951,railZ=HUB.stairZ+side*.817;
 const start=2.27,end=HUB.salesDoor-.33;
 const H=x=>stairLevel(x)+.925;
 railRod(V(start,H(start),railZ),V(HUB.top,H(HUB.top),railZ),.031,brushedRail);
 railRod(V(HUB.top,H(HUB.top),railZ),V(end,H(end),railZ),.031,brushedRail);
 for(const x of [start,end])railRod(V(x,H(x),railZ),V(x,H(x),wallZ),.030,brushedRail);
 for(const x of [2.58,3.80,5.02,6.24,7.46,8.68,9.67]){
  const y=H(x);
  railRod(V(x,y-.068,wallZ+side*.01),V(x,y-.068,wallZ-side*.020),.048,mountMetal);
  railRod(V(x,y-.068,wallZ),V(x,y-.068,railZ),.014,mountMetal);
  railRod(V(x,y-.068,railZ),V(x,y-.017,railZ),.014,mountMetal);
 }
}
const tunnelEntryX=2.20, mouthHalf=.94, apron={x0:.60,x1:HUB.base,z0:HUB.stairZ-.77,z1:HUB.stairZ+.77};
const entryWall=carpetMat('#27252d'), entryPanel=carpetMat('#302d36'), entryTrim=carpetMat('#49404a');
for(const [lo,hi] of [[-2.414,HUB.stairZ-mouthHalf],[HUB.stairZ+mouthHalf,3.664]]){
 const mid=(lo+hi)*.5, span=hi-lo;
 box(tunnelEntryX,1.83,mid,.23,3.66,span,entryWall,stairShaft);
 box(tunnelEntryX-.122,1.94,mid,.034,3.04,span-.10,entryPanel,stairShaft);
 for(const y of [.105,3.49])box(tunnelEntryX-.144,y,mid,.075,.090,span,entryTrim,stairShaft);
 for(let z=lo+.44;z<hi-.21;z+=.54)box(tunnelEntryX-.143,1.87,z,.018,3.05,.016,entryTrim,stairShaft);
}
box(tunnelEntryX,3.375,HUB.stairZ,.26,.57,mouthHalf*2,entryWall,stairShaft);
for(const side of [-1,1]){
 const z=HUB.stairZ+side*(mouthHalf+.025);
 box(tunnelEntryX-.155,1.55,z,.14,3.10,.071,entryTrim,stairShaft);
 box(tunnelEntryX-.228,1.61,z,.022,2.69,.019,glow('#e2b175',.46),stairShaft);
}
wallPlate({x:tunnelEntryX-.193,y:2.03,z:-1.29,w:1.76,h:.57,yaw:-Math.PI/2,code:'03 / PLANTA ALTA',title:'VENTAS  ↗',detail:'Dirigí la reunión comercial',accent:'#f4ca83',bg:'#2c1726',titleColor:'#fff0df',detailColor:'#efd8c2',stroke:'#b48660'});
const rugMap=(()=>{
 const c=document.createElement('canvas');c.width=384;c.height=420;
 const ctx=c.getContext('2d'),t=ctx.createImageData(c.width,c.height),rng=random(96);
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
  const i=(y*c.width+x)*4;
  const grain=(rng()-.5)*22+3*Math.sin(x*2.3)+4*Math.sin(y*1.82);
  const motif=(Math.cos((x+y)*.056)+Math.cos((x-y)*.056)>1.34)?5:0;
  t.data[i]=121+grain+motif;t.data[i+1]=22+grain*.54+motif;t.data[i+2]=44+grain*.65+motif;t.data[i+3]=255;
 }
 ctx.putImageData(t,0,0);
 ctx.strokeStyle='#57192e';ctx.lineWidth=20;ctx.strokeRect(5,5,c.width-10,c.height-10);
 ctx.strokeStyle='#b88b58';ctx.lineWidth=2.7;ctx.strokeRect(11,11,c.width-22,c.height-22);
 ctx.strokeStyle='#a05449';ctx.lineWidth=1.4;ctx.strokeRect(18,18,c.width-36,c.height-36);
 const tex=new THREE.CanvasTexture(c);tex.encoding=THREE.sRGBEncoding;tex.anisotropy=4;return tex;
})();
const rugBase=new THREE.Color('#ffffff').convertSRGBToLinear(),rugBright=new THREE.Color('#ffddcc').convertSRGBToLinear();
const rugMat=new THREE.MeshBasicMaterial({map:rugMap,color:rugBase.clone().multiplyScalar(.84),toneMapped:false});
const rugX=(apron.x0+apron.x1)*.5,rugW=apron.x1-apron.x0,rugD=apron.z1-apron.z0;
box(rugX,.012,HUB.stairZ,rugW,.022,rugD,carpetMat('#5d1227'),stairShaft);
const runner=new THREE.Mesh(new THREE.PlaneGeometry(rugW,rugD),rugMat);
runner.rotation.x=-Math.PI/2;runner.position.set(rugX,.024,HUB.stairZ);stairShaft.add(runner);
const rugGold=new THREE.Color('#ae7a49').convertSRGBToLinear(),rugLit=new THREE.Color('#ffcf82').convertSRGBToLinear();
const rugWelter=new THREE.MeshBasicMaterial({color:rugGold.clone(),toneMapped:false});
for(const z of [apron.z0+.026,apron.z1-.026])box(rugX,.024,z,rugW-.046,.009,.014,rugWelter,stairShaft);
for(const x of [apron.x0+.026,apron.x1-.026])box(x,.024,HUB.stairZ,.014,.009,rugD-.053,rugWelter,stairShaft);
let rugPulse=0;
const insideRunner=(x,z)=>x>=apron.x0&&x<=apron.x1&&z>=apron.z0&&z<=apron.z1;
function updateSalesRunner(dt){
 const active=insideRunner(px,pz)&&streetEye<.10;
 rugPulse=reduceMotion?Number(active):lerp(rugPulse,Number(active),Math.min(1,dt*9));
 rugMat.color.copy(rugBase).lerp(rugBright,rugPulse).multiplyScalar(lerp(.84,1.64,rugPulse));
 rugWelter.color.copy(rugGold).lerp(rugLit,rugPulse);
 if(location.hash==='#qa')canvas.dataset.salesRug=rugPulse>.72?'encendida':rugPulse<.15?'apagada':'transicion';
}
for(const side of [-1,1]){
 const z=HUB.stairZ+side*1.02;
 // Plumb ends: no diagonal slab sticks out across the entry or hides the signage.
 const s0=stairLevel(shaftStart), profile=new THREE.Shape();
 profile.moveTo(shaftStart,s0-.32);profile.lineTo(HUB.top,HUB.rise-.32);
 profile.lineTo(HUB.top,HUB.rise+3.04);profile.lineTo(shaftStart,s0+3.04);profile.closePath();
 const panel=new THREE.Mesh(new THREE.ExtrudeGeometry(profile,{depth:.13,bevelEnabled:false}),shaftFacing);
 panel.position.z=z-.065;stairShaft.add(panel);
 box(stairLandingX,HUB.rise+1.18,z,1.20,3.36,.13,shaftFacing,stairShaft);
 const spine=box(shaftCenter,stairLevel(shaftCenter)+1.25,z-side*.071,Math.hypot(shaftRun,shaftRun*stairSlope),.032,.020,shaftTrim,stairShaft);
 spine.rotation.z=stairAngle;
 for(let x=2.30;x<HUB.top;x+=.68)box(x,stairLevel(x)+1.18,z-side*.080,.027,2.47,.019,shaftTrim,stairShaft);
}
const tunnelRoof=box(shaftCenter,stairLevel(shaftCenter)+2.97,HUB.stairZ,Math.hypot(shaftRun,shaftRun*stairSlope)+.13,.14,2.22,shaftCeiling,stairShaft);
tunnelRoof.rotation.z=stairAngle;
box(stairLandingX,HUB.rise+2.97,HUB.stairZ,1.27,.14,2.22,shaftCeiling,stairShaft);
box(HUB.salesDoor+.16,HUB.rise+1.15,HUB.stairZ,.17,3.69,2.23,shaftCap,stairShaft);
// Warm guide strips on the treads do the visual work; warm fill is kept in the shaft.
const sconceBody=carpetMat('#5f4844'),sconceGlow=glow('#ffd6a0',.74);
const pool=(()=>{
 const c=document.createElement('canvas');c.width=128;c.height=128;
 const g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,58);
 r.addColorStop(0,'rgba(232,160,93,.58)');r.addColorStop(.38,'rgba(224,147,88,.29)');
 r.addColorStop(.76,'rgba(196,125,74,.085)');r.addColorStop(1,'rgba(196,125,74,0)');
 g.fillStyle=r;g.fillRect(0,0,128,128);
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;
 return new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false,side:THREE.DoubleSide});
})();
for(const x of [3.15,5.30,7.45,9.84]){
 const y=stairLevel(x);
 box(x,y+2.78,HUB.stairZ,.23,.035,.82,glow('#c8ad98',.27),stairShaft);
 const l=new THREE.PointLight('#f4d7ad',x<8?.78:1.56,2.50,2);l.position.set(x,y+2.48,HUB.stairZ);stairShaft.add(l);
 for(const side of [-1,1]){
  const z=HUB.stairZ+side*.944;
  const fixture=new THREE.Group();
  fixture.name='Aplique con halo centrado';fixture.position.set(x,y+1.94,z);stairShaft.add(fixture);
  const wash=new THREE.Mesh(new THREE.PlaneGeometry(1.08,1.48),pool);
  wash.position.set(0,0,0);fixture.add(wash);
  box(0,0,-side*.036,.225,.37,.072,sconceBody,fixture);
  box(0,0,-side*.077,.108,.253,.022,sconceGlow,fixture);
  for(const dy of [-.15,.15])box(0,dy,-side*.075,.206,.023,.027,entryTrim,fixture);
 }
}
const lobbyPaths=[
 {key:'entrevista',x:-3.85,z:-2.40,color:'#d4b0ff',points:[[-1.13,1.90],[-1.77,1.55],[-2.50,1.25],[-3.33,.91],[-3.84,.39],[-3.85,-.25],[-3.85,-.94],[-3.85,-1.60]]},
 {key:'deposito',x:.16,z:-2.40,color:'#ffc277',points:[[.16,2.35],[.16,1.72],[.16,1.09],[.16,.46],[.16,-.17],[.16,-.80],[.16,-1.43]]},
 {key:'ventas',x:2.32,z:.67,color:'#ffd48f',points:[[.61,2.34],[.99,2.03],[1.36,1.65],[1.70,1.27],[1.87,.84]]}
].map(path=>({...path,mesh:path.points.map(([x,z])=>{const m=box(x,.027,z,.17,.009,.11,glow(path.color,.75));m.visible=false;return m;})}));
let activeLobbyPath='';
function guideLobbyWayfinding(){
 const inBox=streetEye<.12&&pz>RECEPTION.doorZ+.20&&pz<4.30;
 let best=null,score=.88;
 if(inBox)for(const p of lobbyPaths){const dx=p.x-px,dz=p.z-pz,d=Math.hypot(dx,dz);if(d<.42)continue;
  const s=(dx*-Math.sin(yaw)+dz*-Math.cos(yaw))/d+(p.key===activeLobbyPath?.027:0);
  if(s>score){score=s;best=p;}
 }
 activeLobbyPath=best?.key??'';
 const wave=reduceMotion?1:1+.12*Math.sin(clock*3);
 for(const path of lobbyPaths)for(let i=0;i<path.mesh.length;i++){
  const lamp=path.mesh[i];lamp.visible=path.key===activeLobbyPath&&!(path.key==='ventas'&&insideRunner(lamp.position.x,lamp.position.z));lamp.scale.set(wave,1,wave);
 }
 if(location.hash==='#qa')canvas.dataset.lobbyPath=activeLobbyPath;
}
function stairHeight(x,z){return Math.abs(z-HUB.stairZ)<stairHalf&&x>=HUB.base?stairLevel(x):0;}
let streetEye=0,returningFromSales=false;
function streetFence(x,z){
 const inStairLane=Math.abs(z-HUB.stairZ)<stairHalf;
 if(z>13.8||z<interviewRoom.endLimit||x< -6.48||x>(inStairLane?HUB.salesDoor-.63:6.53))return true;
 if(z< -11.72&&x> -1.14)return true;
 if(z<RECEPTION.doorZ+.47&&pz>RECEPTION.doorZ+.18&&Math.abs(x-RECEPTION.doorX)>RECEPTION.doorWidth/2-.18)return true;
 if(interviewRoom.block(x,z,px,pz))return true;
 if(z>HUB.door+.24&&Math.abs(x-.16)>3.40)return true;
 if(Math.abs(z-HUB.door)<.27&&(Math.abs(x-accessCenter)>accessHalf-.18||entryBlocked(x,z)))return true;
 if(x>-2.69&&x<-.95&&z>-.85&&z<.04)return true;
 if(z>=-2.26&&z<=3.66&&x>=tunnelEntryX-.20&&!inStairLane)return true;
 if(stairHeight(px,pz)>.10&&Math.abs(z-HUB.stairZ)>.75)return true;
 return false;
}
function streetNear(){
 if(pz>HUB.door-.38)return null;
 return interviewRoom.near(px,pz)||destinations.find(p=>pz> -2.11&&Math.hypot(p.x-px,p.z-pz)<p.r&&(p.key!=='ventas'||(px>=HUB.top&&streetEye>HUB.rise-.18&&Math.sin(yaw)<-.30)))||null;
}
function streetGuides(){if(pz<HUB.door-.38&&!streetGuides.jtEntered){streetGuides.jtEntered=true;jtMapStep('entryDoor')}
 const t=U('target'),d=receptionGuide?null:streetNear();U('headingCue').hidden=true;
 t.hidden=!d;
 if(d){t.textContent=d.url?'E · Entrar: '+d.title:'E · '+d.title;t.setAttribute('aria-label',t.textContent);t.dataset.kind='street';}
 if(location.hash==='#qa'){canvas.dataset.portal=d?.key??'';canvas.dataset.hubXY=[px,pz,streetEye,yaw].join(',');canvas.dataset.doors=interviewRoom.doors.join(',');canvas.dataset.receptionDepth=interviewRoom.lobbyDepth.toFixed(2);canvas.dataset.receptionGuide=receptionGuide?'walking':receptionVisitUsed?'done':'ready';canvas.dataset.receptionRegistered=String(interviewRoom.registered);canvas.dataset.interviewMapReady=String(interviewRoom.prepared);canvas.dataset.batanReady=String(interviewBatanReady);canvas.dataset.batanVisible=String(character.visible);canvas.dataset.batanThinking=interviewThinkingPose.toFixed(3);}
 return true;
}
let receptionGuide=null,receptionVisitUsed=false,lobbyFaceRequested=false;
const receptionThreshold=RECEPTION.doorZ-.35;
function beginReceptionGuide(){
 if(receptionVisitUsed||interviewRoom.registered)return;
 receptionVisitUsed=true;keys.clear();v=turn=0;
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){interviewRoom.registerWithLucia();return;}
 receptionGuide={x:-4.43,z:RECEPTION.deskZ+1.08,elapsed:0};
 U('goal').textContent='Vamos al mostrador de Lucía · Esc para cancelar';
}
function stopReceptionGuide(showRegistration){
 receptionGuide=null;keys.clear();v=turn=0;
 if(showRegistration)interviewRoom.registerWithLucia();
}
window.addEventListener('keydown',e=>{
 if(receptionGuide&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();stopReceptionGuide(false);}
},true);
function stepReceptionGuide(dt){
 const g=receptionGuide;g.elapsed+=dt;
 const dx=g.x-px,dz=g.z-pz,dist=Math.hypot(dx,dz),arrived=dist<.055;
 const ax=arrived?-5.45:g.x,az=arrived?RECEPTION.deskZ-.67:g.z;
 const targetYaw=Math.atan2(px-ax,pz-az);
 yaw+=angleWrap(targetYaw-yaw)*Math.min(1,dt*(arrived?6:5));
 const speed=arrived?0:Math.min(1.72,dist*9);
 if(!arrived){
  const step=Math.min(dist,speed*dt),nx=px+dx/dist*step,nz=pz+dz/dist*step;
  if(!streetFence(nx,pz))px=nx;if(!streetFence(px,nz))pz=nz;
 }
 bob+=speed*dt*5.4;swing=lerp(swing,speed/2.69,Math.min(1,dt*7));streetEye=0;
 if(arrived&&Math.abs(angleWrap(targetYaw-yaw))<.08){stopReceptionGuide(true);return;}
 if(g.elapsed>4.2)stopReceptionGuide(false);
}
function streetTick(dt){
 clock+=dt;tickAccess(dt);interviewRoom.tick(dt);if(interviewRoom.busy()){v=turn=0;return;}
 if(receptionGuide){stepReceptionGuide(dt);return;}
 const previousZ=pz;
 const forward=(Number(heldMove('KeyW'))-Number(heldMove('KeyS')))*2.69;
 const rotation=(Number(heldMove('KeyA'))-Number(heldMove('KeyD')))*1.55;
 turn=lerp(turn,rotation,Math.min(1,dt*11));yaw+=dt*turn;
 v=lerp(v,forward,Math.min(1,dt*11));const x=px-Math.sin(yaw)*v*dt,z=pz-Math.cos(yaw)*v*dt;
 if(!streetFence(x,pz))px=x;if(!streetFence(px,z))pz=z;
 if(previousZ>=receptionThreshold&&pz<receptionThreshold&&Math.abs(px-RECEPTION.doorX)<1.04)beginReceptionGuide();
 swing=lerp(swing,Math.abs(v)/2.69,Math.min(1,dt*7));bob+=dt*Math.abs(v)*5.4;
 streetEye=lerp(streetEye,stairHeight(px,pz),Math.min(1,dt*12));
 updateSalesRunner(dt);
 const sector=pz>HUB.door-.25?'00 / CALLE':streetEye>HUB.rise-.18&&px>=HUB.top?'01 / PLANTA ALTA':streetEye>.12?'01 / ESCALERA':pz< -2.70?(pz<interviewRoom.officeZ-.22?'02 / OFICINA DE BATÁN':pz<interviewRoom.passZ-.22?'02 / PASILLO DE ENTREVISTAS':'02 / RECEPCIÓN'):'00 / BOX DE INGRESO';
 if(U('where').textContent!==sector)U('where').textContent=sector;
 const d=streetNear();
 if(returningFromSales&&px<=HUB.base+.05)returningFromSales=false;
 const objective=d?(d.url?'Presioná E para entrar: ':'')+d.title+'.':pz< -2.72?(interviewRoom.hint||'Acercate al mostrador de Lucía.'):pz>HUB.door-.25?'Entrá por la puerta principal de Aurora.':streetEye>.15?(returningFromSales?'Bajá la escalera para volver al box.':'Seguí subiendo hasta la puerta de Ventas.'):'← Entrevista · ↑ Depósito · Ventas →';
 if(!receptionGuide&&U('goal').textContent!==objective)U('goal').textContent=objective;
 // Start as the street doors open; retain the stairs trigger for shortcuts into the box.
 const nearingMainDoor=accessOpen>.22&&pz>=HUB.door-.31&&pz<HUB.door+2.10&&Math.abs(px-accessCenter)<1.25;
 if(!receptionGuide)guideLobbyWayfinding();
 if(!lobbyFaceRequested&&pz<3.56&&pz>RECEPTION.doorZ&&Math.abs(px)<6.6){lobbyFaceRequested=true;prepareInterviewBatan();}
 const nearingSalesStairs=px>.70&&pz<2.23&&Math.abs(pz-HUB.stairZ)<1.1;
 if(jtWarmSales&&!salesWarmStarted&&(nearingMainDoor||nearingSalesStairs)){
  if(location.hash==='#qa')canvas.dataset.salesWarmTrigger=nearingMainDoor?'entrada':'escalera';
  salesWarmStarted=true;
  const warm=()=>import('../ventas/preparar-ventas.mjs').then(m=>m.prepareSales()).then(ok=>{canvas.dataset.ventasPrecarga=ok?'lista':'omitida';}).catch(()=>{canvas.dataset.ventasPrecarga='omitida';});
  canvas.dataset.ventasPrecarga='programada';
  if(typeof requestIdleCallback==='function')requestIdleCallback(warm,{timeout:750});else setTimeout(warm,80);
 }
 if(forward&&clock>nextStep){sound('step');nextStep=clock+.37;}
}
function streetStart(){
 dismiss();stopTalk();resetDirector();
 character.visible=false;parcel.visible=false;
 receptionGuide=null;receptionVisitUsed=false;
 const origin=new URLSearchParams(location.search).get('desde'),inside=origin==='interior';
 returningFromSales=origin==='ventas';
 px=returningFromSales?HUB.salesDoor-.84:.16;pz=returningFromSales?HUB.stairZ:inside?2.05:12.55;yaw=returningFromSales?Math.PI/2:0;streetEye=returningFromSales?HUB.rise:0;headPitch=returningFromSales?-.075:.025;v=turn=swing=0;badge=false;
 U('role').textContent='PREDIO AURORA · ACCESO PRINCIPAL';U('role').dataset.active='true';
 U('goal').textContent=returningFromSales?'Bajá la escalera para volver al box.':inside?'Elegí el destino en el box.':'Entrá por la puerta principal de Aurora.';
 U('where').textContent=returningFromSales?'01 / PLANTA ALTA':inside?'00 / BOX DE INGRESO':'00 / CALLE';
 const tip=document.createElement('p');tip.id='street-index';tip.textContent='Arrastrá para mirar alrededor.';document.body.append(tip);
}

// Aurora · integrated architecture. Decorative geometry: leave doors and all navigation coordinates untouched.
{
 const env=new THREE.Group();env.name='Aurora · arquitectura del acceso';scene.add(env);
 const mk=(x,y,z,w,h,d,c,p=env)=>box(x,y,z,w,h,d,c,p);
 const graphite='#293d44',frame='#385760',stone='#9eada7',amber='#9d7951',off='#dacdb8';
 const glassWall=new THREE.MeshStandardMaterial({color:'#31777b',roughness:.32,metalness:.28});
 const litGlass=new THREE.MeshBasicMaterial({color:'#5b9294'});
 const dimGlass=new THREE.MeshBasicMaterial({color:'#35646a'});
 const warmGlass=new THREE.MeshBasicMaterial({color:'#888978'});
 const aw=THREE.DoubleSide;
 const cl=new THREE.Color('#e1e5e0'),rand=random(31873);
 function surfaceCanvas(kind){
  const c=document.createElement('canvas');c.width=512;c.height=512;const g=c.getContext('2d');
  if(kind==='terrazzo'){
   g.fillStyle='#968f7f';g.fillRect(0,0,512,512);
   const pal=['#c1bba5','#827f71','#a5aba2','#e0d4b8','#6b6961','#aaa291'];
   for(let i=0;i<2400;i++){
    const x=rand()*512,y=rand()*512,n=rand()<.20?1.8+rand()*3:rand()*1.65;
    g.fillStyle=pal[i%pal.length];g.globalAlpha=.30+rand()*.36;g.beginPath();g.moveTo(x-n,y-.45*n);g.lineTo(x+.3*n,y-n);g.lineTo(x+n,y+.66*n);g.lineTo(x-.5*n,y+n);g.closePath();g.fill();
   }
   g.globalAlpha=1;g.strokeStyle='#777b70';g.lineWidth=2;g.strokeRect(1,1,510,510);
  }else{
   g.fillStyle=kind==='oak'?'#916246':'#809189';g.fillRect(0,0,512,512);
   for(let i=0;i<1300;i++){
    if(kind==='oak'){
     const y=rand()*512;g.strokeStyle=rand()>.53?'#d1a479':'#5f422f';g.lineWidth=.4+rand()*1.9;g.globalAlpha=.05+rand()*.22;
     g.beginPath();g.moveTo(0,y);for(let x=0;x<=512;x+=32)g.lineTo(x,y+Math.sin(x*.015+y*.087)*(1+rand()*2));g.stroke();
    }else{
     const shade=165+Math.floor(rand()*66);g.fillStyle='rgb('+shade+','+(shade+7)+','+(shade+3)+')';g.globalAlpha=.18+rand()*.16;
     g.fillRect(rand()*512,rand()*512,1+rand()*5,1+rand()*3);
    }
   }
   g.globalAlpha=1;g.strokeStyle=kind==='oak'?'#644a3b':'#626f68';g.lineWidth=kind==='oak'?2:4;g.strokeRect(1,1,510,510);
  }
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;
  return new THREE.MeshStandardMaterial({map:t,color:cl,roughness:kind==='oak'?.73:.91,side:aw});
 }
 const aggregate=surfaceCanvas('terrazzo'),oak=surfaceCanvas('oak'),precast=surfaceCanvas('precast');
 function face(mat,x,y,z,w,h,rx=0,ry=0,sx=1,sy=1,parent=env){
  const geo=new THREE.PlaneGeometry(w,h),u=geo.attributes.uv;
  for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*sx,u.getY(i)*sy);
  const m=new THREE.Mesh(geo,mat);m.rotation.set(rx,ry,0);m.position.set(x,y,z);parent.add(m);return m;
 }
 // Setback second storey. Recessed glazing, continuous sills, metal reveals and fins face the plaza.
 // The facade skin stays full height; its backing stops before the stairwell.
 mk(.02,4.95,3.265,13.76,2.48,1.37,graphite);
 mk(-2.385,4.95,1.655,8.95,2.48,1.85,graphite);
 mk(.02,6.31,2.37,14.01,.27,3.61,frame);
 mk(.02,6.48,2.40,13.94,.11,3.50,'#91a29d');
 mk(.02,3.69,3.87,14.06,.15,.55,graphite);
 mk(.02,3.55,4.00,13.99,.073,.20,amber);
 for(let b=0;b<11;b++){
  const x=-6.22+b*1.25,z=4.028;
  mk(x,4.96,z,1.16,2.25,.115,b%3===0?dimGlass:b%4===0?warmGlass:glassWall);
  // Reflected sky and a darker band at the base of each pane.
  mk(x,5.48,z+.067,1.105,.79,.010,b%4===0?warmGlass:litGlass);
  mk(x,4.19,z+.070,1.10,.32,.012,dimGlass);
  mk(x-.57,4.94,z+.116,.074,2.28,.18,frame);
  mk(x,4.83,z+.084,1.14,.041,.069,frame);
  if(b>6||b<2)for(const dx of [-.25,.25])mk(x+dx,4.96,z+.177,.054,2.29,.22,amber);
 }
 for(const y of [3.78,6.14])mk(.03,y,4.11,14,.10,.23,'#26393d');
 // Ground floor stone modules and two illuminated flank windows, with masonry between them.
 for(const [x,w] of [[-4.15,5.52],[4.40,5.25]]){
  face(precast,x,1.74,3.916,w,3.42,0,0,w/1.17,3);
  mk(x,.155,3.949,w,.31,.09,graphite);
  for(const y of [.36,1.45,2.58])mk(x,y,3.926,w,.017,.025,'#74847d');
 }
 for(const x of [-4.29,4.52]){
  mk(x,1.70,4.020,3.10,1.86,.19,graphite);
  for(const dx of [-.99,0,.99]){
   mk(x+dx,1.70,4.129,.92,1.65,.035,glassWall);
   mk(x+dx,1.98,4.151,.84,.64,.013,dx===0?litGlass:dimGlass);
   mk(x+dx,1.17,4.152,.84,.11,.012,warmGlass);
  }
  mk(x,.735,4.113,3.14,.07,.25,graphite);
  mk(x,2.65,4.104,3.13,.077,.25,graphite);
 }
 // Portal surround and an actual canopy box attached to the building.
 for(const x of [-1.48,1.80]){
  mk(x,1.55,4.01,.18,3.10,.40,graphite);
  mk(x,1.55,4.225,.056,3.04,.026,amber);
 }
 mk(.16,3.227,4.99,4.90,.29,2.79,graphite);
 mk(.16,3.39,6.403,4.91,.50,.081,graphite);
 mk(.16,3.160,6.454,4.94,.037,.024,amber);
 for(const x of [-1.22,.16,1.54])mk(x,3.068,5.45,.16,.021,.34,glow('#fff2dc',.82));
 mk(.16,3.06,4.25,3.24,.048,.065,glow('#fff1d4',.82));
 const brand=document.createElement('canvas');brand.width=1024;brand.height=192;const bc=brand.getContext('2d');
 bc.fillStyle='#191426';bc.fillRect(0,0,1024,192);bc.fillStyle='#bcfb63';bc.fillRect(30,30,7,129);
 bc.font='750 24px system-ui';bc.fillText('PREDIO AURORA',65,52);bc.font='850 78px system-ui';bc.fillStyle='#f5f6f7';bc.fillText('J O B T R E E',62,141);
 bc.font='700 22px system-ui';bc.textAlign='right';bc.fillStyle='#d8c3ef';bc.fillText('ACCESO 01',995,145);
 const bt=new THREE.CanvasTexture(brand);bt.encoding=THREE.sRGBEncoding;
 face(new THREE.MeshBasicMaterial({map:bt}),.16,3.402,6.453,4.07,.426);
 // Architectural landscape kept well outside the passage.
 const leafGeo=new THREE.IcosahedronGeometry(.25,1);
 for(const x of [-5.48,5.54]){
  mk(x,.233,5.44,2.04,.46,.92,graphite);mk(x,.474,5.44,2.08,.035,.96,stone);
  mk(x,.496,5.44,1.92,.022,.79,'#574a3c');
  for(let i=0;i<13;i++){
   const leaf=new THREE.Mesh(leafGeo,mat(['#48664a','#587857','#738d64','#6e866a'][i%4]));
   leaf.position.set(x+(rand()-.5)*1.70,.60+rand()*.27,5.44+(rand()-.5)*.55);
   leaf.scale.set(.67+rand()*.46,.52+rand()*.74,.60+rand()*.37);env.add(leaf);
  }
 }
 // Interior finish: aggregate floor and solid-panel surfaces, with warm oak accents.
 face(aggregate,-.01,.005,.51,13.68,6.27,-Math.PI/2,0,16,7);
 face(aggregate,.16,.004,5.68,6.85,3.55,-Math.PI/2,0,9,5);
 // Carry the Sales entrance finish around the interior only. Preserve portals and jambs.
 const lobbyPanelSet=new THREE.Group();lobbyPanelSet.name='Vestibulo / paneleria continua';env.add(lobbyPanelSet);
 function lobbyClad(x,z,width,bottom,height,yaw){
  const panel=new THREE.Group();panel.position.set(x,bottom,z);panel.rotation.y=yaw;lobbyPanelSet.add(panel);
  mk(0,height*.5,0,width,height,.034,entryWall,panel);
  mk(0,height*.5,.022,width-.035,height-.05,.022,entryPanel,panel);
  const cuts=Math.ceil(width/.56),w=width/cuts;
  for(let i=1;i<cuts;i++)mk(-width*.5+i*w,height*.5,.039,.016,height-.14,.018,entryTrim,panel);
  for(const y of [.071,height-.041])mk(0,y,.046,width,.081,.025,entryTrim,panel);
 }
 lobbyClad(-5.89,-2.443,1.98,.015,3.64,0);
 lobbyClad(-1.78,-2.443,2.11,.015,3.64,0);
 lobbyClad(1.60,-2.443,1.18,.015,3.64,0);
 lobbyClad(-3.85,-2.443,2.11,2.54,1.115,0);
 lobbyClad(.16,-2.443,1.77,2.52,1.135,0);
 lobbyClad(-6.83,.62,6.12,.015,3.64,Math.PI/2);
 lobbyClad(-4.13,3.678,5.43,.015,3.64,Math.PI);
 lobbyClad(1.93,3.678,.51,.015,3.64,Math.PI);
 lobbyClad(.16,3.678,3.35,2.77,.885,Math.PI);
 // Light coves, fixed to individual soffits. No mesh sits over the walking envelope of the stairs.
 function recessed(x,z,width,depth,bottom,parent,tag){
  const unit=new THREE.Group();unit.name=tag;unit.position.set(x,bottom,z);parent.add(unit);
  mk(0,-.021,0,width+.10,.055,depth+.08,'#36454a',unit);
  mk(0,-.052,0,width,.020,depth,glow('#f9eed8',.92),unit);
  mk(0,.033,0,width+.12,.07,depth+.10,'#6f807d',unit);
  return unit;
 }
 const soffit=new THREE.Group();soffit.name='Vestíbulo · cielorraso';env.add(soffit);
 mk(-2.45,3.727,.62,9.205,.13,6.12,carpetMat('#3b3942'),soffit);
 for(let z=-2.07;z<=3.44;z+=.63)mk(-2.45,3.654,z,9.165,.013,.022,entryTrim,soffit);
 for(const x of [-4.88,-1.15,.92])for(const z of [-1.20,1.88])recessed(x,z,.20,1.15,3.662,soffit,'Luminaria empotrada · vestíbulo');
 const stair=new THREE.Group();stair.name='Escalera · luz de techo y zócalo';env.add(stair);
 for(let i=0;i<N;i++){
  const x=HUB.base+dx*(i+.5),y=HUB.rise*(i+1)/N;
  // The graphite tread finish is kept intact rather than covered by bright terrazzo.
  if(i%3===1)mk(x,y-.02,-.182,.15,.032,.025,glow('#f7dca8',.62),stair);
 }
 for(const [x,y,z,c,intensity] of [[-3.58,3.32,1.36,'#fff0d7',3.25],[.63,3.32,1.44,'#eff9f4',2.15]]){
  const l=new THREE.PointLight(c,intensity,5.40,2);l.position.set(x,y,z);env.add(l);
 }
 // Static cladding, trims and housings share instancing per material.
 // This reduces draw calls without merging walkable geometry or moving anything.
 env.updateMatrixWorld(true);
 const buckets=new Map(),unitCube=new THREE.BoxGeometry(1,1,1);
 env.traverse(o=>{
  if(o.isMesh&&o.geometry.type==='BoxGeometry'&&!Array.isArray(o.material)){
   const group=buckets.get(o.material)||[];group.push(o);buckets.set(o.material,group);
  }
 });
 for(const [material,meshes] of buckets){
  if(meshes.length<3)continue;
  const batch=new THREE.InstancedMesh(unitCube,material,meshes.length);
  batch.name='Aurora · elementos fijos';batch.frustumCulled=false;
  meshes.forEach((m,i)=>{
   const {width,height,depth}=m.geometry.parameters;
   batch.setMatrixAt(i,m.matrixWorld.clone().scale(V(width,height,depth)));
   m.parent.remove(m);m.geometry.dispose();
  });
  env.add(batch);
 }
 if(location.hash==='#qa')canvas.dataset.auroraArchitecture='fachada-acceso-18';
}

function startStreetWithFixedDecal(){jtMapStep('street');
 paintRouteWrap('entrevista');
 if(location.hash==='#qa')canvas.dataset.doorPortrait=doorPortrait.naturalWidth?'fixed':'unavailable';
 window.addEventListener('resize',size);size();portrait();paintLobbyPortrait();restart();streetStart();syncLens();
 last=performance.now();requestAnimationFrame(frame);
}
let last=performance.now();
function frame(now){
 const dt=Math.min(.14,(now-last)/1000);last=now;if(!paused){step(dt);stepOffice(dt);}else if(modalMode==='sheet'){clock+=dt;moveNpc(dt);}pose(dt);
 if(window.location.hash==="#qa"){canvas.dataset.player=[px,pz,yaw].join(",");canvas.dataset.npc=[npc.x,npc.z,npc.carry,Number(!!npc.travel),Number(npc.delivered)].join(",");canvas.dataset.safe=String(Math.hypot(npc.x-px,npc.z-pz));canvas.dataset.gate=String(shutter.position.y);canvas.dataset.attempts=String(attempt);canvas.dataset.pack27=pkg27.position.toArray().join(',');canvas.dataset.pack72=parcel.position.toArray().join(',');canvas.dataset.arm=String(stopArm.rotation.z);}
 const inspect=conversation?.kind==='paper';
 inspectMix=lerp(inspectMix,inspect?1:0,Math.min(1,dt*5.8));
 lensK=(wideLens?.24:0)*(1-inspectMix);
 const homeFov=wideLens?(camera.aspect<.8?77:70):(camera.aspect<.8?72:63),readingFov=camera.aspect<.8?42:34;
 const fov=lerp(homeFov,readingFov,inspectMix);
 if(Math.abs(camera.fov-fov)>.04){camera.fov=fov;camera.updateProjectionMatrix();}
 const m=inspectMix;
 camera.position.set(lerp(px,3.18,m),lerp(1.67+streetEye+Math.sin(bob)*.028*swing,1.66,m),lerp(pz,-7.42,m));
 camera.rotation.set(lerp(headPitch+Math.cos(bob)*.008*swing,-.19,m),yaw+angleWrap(-yaw)*m,Math.sin(bob*.5)*.008*swing*(1-m));
 // Isolate before the doorway opens into view, not after crossing the threshold.
 const jtInSelectionWing=pz<interviewRoom.passZ+1.35&&px<-2.45;
 if(jtInSelectionWing)camera.layers.disable(jtLegacyWarehouseLayer);else camera.layers.enable(jtLegacyWarehouseLayer);
 if(location.hash==='#qa')canvas.dataset.selectionIsolation=String(jtInSelectionWing&&!(camera.layers.mask&(1<<jtLegacyWarehouseLayer)));
 streetSeatView();localBatanPose(clock,dt);const film=applyDirector(dt,fov);
 lensK*=1-.25*film; // Keep the warehouse lens visible through guided camera moves.
 const inSelection=pz<interviewRoom.passZ-.15;
 const inHall=inSelection&&pz>interviewRoom.officeZ;
 window.jtInterviewMusic?.(interviewRoom.seated?'seated':!inSelection?'outside':inHall?'hall':'office');
 sun.intensity=lerp(sun.intensity,inHall?.28:1.13,Math.min(1,dt*5));
 sky.intensity=lerp(sky.intensity,inHall?.37:.55,Math.min(1,dt*5));
 guides(now);
 if(hoverPoint&&!pointerAt&&canPick())hoverLot=hitParcel(...hoverPoint);
 if(!canPick())hoverLot=null;
 if(jtLuxorPreview&&!window.__jtDepotWarmRequested&&pz>-2.11&&Math.hypot(px-.16,pz+2.4)<3.6){
  window.__jtDepotWarmRequested=true;
  import('../deposito/luxor-textures.mjs').then(m=>m.prepareDepotTextures()).then(v=>{canvas.dataset.depotTextures=v?'cached':'local';}).catch(()=>{});
 }
 paintOfficeAside();U('workTools').hidden=true;
 lotLabels();drawParcelCue(27,cue27);drawParcelCue(72,cue72);
 pkg27.visible=readerPulse.visible=readerCap.visible=false;readerLight.intensity=0;renderFirstPerson(dt);requestAnimationFrame(frame);
}
doorPortrait.decode().then(startStreetWithFixedDecal,startStreetWithFixedDecal);
})();

function jtMapStep(key){
 if(!key||!['127.0.0.1','localhost'].includes(location.hostname))return;
 try{const ch=new BroadcastChannel('jt-v5-map');ch.postMessage(key);ch.close()}catch{}
}
