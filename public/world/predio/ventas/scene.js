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
const flash=new THREE.SpotLight('#fff4d1',0,11,.29,.66,1);const aim=new THREE.Object3D();aim.position.set(0,0,-9);camera.add(aim);camera.add(flash);flash.target=aim;
plane('floor',0,-.014,-9,14,26,-Math.PI/2);
plane('officeFloor',0,-.009,-1.11,13.75,9.55,-Math.PI/2);
plane('controlFloor',0,-.009,-9.15,13.75,6.45,-Math.PI/2);
bounds(-7,1.85,-9,.2,3.7,26,'metal');bounds(7,1.85,-9,.2,3.7,26,'metal');
bounds(-4.122,1.85,3.8,5.755,3.7,.2,'plaster');bounds(4.29,1.85,3.8,5.67,3.7,.2,'plaster');box(.16,3.18,3.8,2.84,1.03,.24,'#4c5d5f');bounds(-4.63,1.85,-21.9,4.55,3.7,.2,'metal');bounds(4.63,1.85,-21.9,4.55,3.7,.2,'metal');box(0,3.1,-21.92,4.6,1.16,.25,dark);
const ceiling=new THREE.Group();scene.add(ceiling);box(0,3.82,-9,14,.16,26,'#70787b',ceiling);
for(let z=2;z>-22;z-=3.7){
 box(0,3.53,z,13.8,.18,.19,dark,ceiling);
 for(let x of [-4.4,0,4.4]){
  box(x,3.39,z,1.72,.1,.22,dark2,ceiling);
  box(x,3.325,z,1.57,.035,.16,glow('#e7f8f9'),ceiling);
 }
}
for(let z=1.65;z>-19.6;z-=1.05)for(let x of [-1.65,1.65])box(x,.003,z,.04,.008,.66,accent);
for(let z of [0,-8.6,-16.5]){for(let x of [-4.8,4.8]){if(x>0&&z===-8.6)continue;box(x,2.68,z,3.1,.18,.13,dark);box(x,2.62,z,2.9,.06,.12,glow('#d5f4ee'));}}
for(let z of [-5.9,-12.4]){
 for(let x of [-5.12,5.12])bounds(x,1.65,z,3.7,3.3,.24,'wall');
 for(let x of [-3.1,3.1])box(x,1.6,z,.19,3.2,.35,dark2,scene,true);
 box(0,2.97,z,6.35,.36,.25,dark2);
 for(let x of [-2.88,2.88])box(x,.54,z,.08,.72,.34,yellow);
 for(let k=-7;k<=7;k++)box(k*.34,.006,z,.21,.012,.17,k%2===0?yellow:'#363f40');
}
// Area names on physical surfaces, not suspended over the route.
for(const x of [-6.891,6.891])plane('plaster',x,1.73,-4.31,16.15,3.45,0,x<0?Math.PI/2:-Math.PI/2);
for(const x of [-6.86,6.86])box(x,.12,-4.31,.038,.19,16.13,'#546162');
const officeFill=new THREE.PointLight('#f5d6ab',2.10,9.6,2);officeFill.position.set(-4.1,2.78,-1.74);scene.add(officeFill);
const controlFill=new THREE.PointLight('#d0def4',1.30,8.5,2);controlFill.position.set(4.5,2.80,-8.9);scene.add(controlFill);
const workA=new THREE.PointLight('#ffdcba',1.28,6.0,2);workA.position.set(-3.5,2.8,-2.9);scene.add(workA);
const workB=new THREE.PointLight('#c9dee9',1.39,6.0,2);workB.position.set(3.5,2.6,-9.2);scene.add(workB);
for(let x of [-5.7,5.7])for(let z of [-1.9,-7.8,-14.6,-19.5]){
 if(x>0&&z===-7.8)continue;box(x,1.87,z,.13,3.72,.17,'#597178');box(x,.45,z,.15,.7,.19,'#c3a34f');
}




for(let x of [-6.88,6.88])for(let z of [1,-3.9,-8.2,-10.6,-15.5,-19.5]){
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
 box(x,.99,z-.21,.34,.04,.25,dark2);box(x,1.12,z-.25,.08,.25,.09,dark2);box(x,1.35,z-.25,.61,.37,.08,'#202e38');
 box(x,1.35,z-.20,.55,.31,.012,glow('#72b8b0',.83));
 for(let i=0;i<4;i++)box(x-.1+i*.065,1.30+i*.026,z-.191,.12,.012,.011,glow(i%2?'#d9ecba':'#9fd9cd'));
 box(x,.992,z+.19,.57,.029,.20,'#40585a');
}
desk(-4.6,-3.15);desk(3.7,-9.37);
bounds(-5,1.14,-10.18,3.55,2.28,.26,'metal');bounds(5,1.6,-14.68,3.4,3.2,.22,'metal');
box(-3.35,1.4,-3.1,.034,1.05,2.2,glass);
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
for(let x of [-5.6,5.5])for(let z of [-15.8,-19.2]){
 if(x<0&&z===-19.2)continue;shelf(x,z);for(let h of [.45,1.16,1.8])for(let i of [-1,1])packageAt(x+i*.32,h,z,.55,.40,.65);
}
for(let z of [-7,-11.5,-17])for(let x of [-2.45,2.45])box(x,.26,z,.11,.52,.11,yellow);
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
belt(lane27,-20.37,1.16,5.74);belt(lane72,-19.38,1.17,3.83);
box(1.78,.39,loadZ,2.23,.11,1.0,'#576e76');
for(let i=0;i<7;i++)box(.91+i*.286,.445,loadZ,.073,.021,.91,'#a2b8b0');
box(retX,.23,loadZ,1.13,.37,1.14,'#6b4b37');
 for(const sx of [-1,0,1])box(retX+sx*.35,.385,loadZ,.30,.082,1.12,'#9b6542');
 for(const zz of [-.46,.46])box(retX,.10,loadZ+zz,1.15,.135,.16,'#3c342d');
for(let z of [-17.69,-19.26])box(retX,.012,z,1.24,.024,.046,'#eab866');


// Recepción y oficina: materiales sobrios; los colores funcionales no se reciclan como decoración.
const OFFICE={warm:'#e1ddd2',wood:'#a98258',dark:'#26383b',teal:'#255e62',violet:'#5b4b75',orange:'#a05b25'};
function wallPlate({x,y,z,w,h,yaw=0,code,title,detail='',accent=OFFICE.teal,bg='#f0f2ed'}){
 const p=new THREE.Group();p.position.set(x,y,z);p.rotation.y=yaw;scene.add(p);
 box(0,0,0,w,h,.032,'#27383f',p);
 const cv=document.createElement('canvas');cv.width=820;cv.height=Math.max(180,Math.round(820*h/w));
 const g=cv.getContext('2d'),H=cv.height;
 g.fillStyle=bg;g.fillRect(0,0,820,H);g.strokeStyle='#9ca6a0';g.lineWidth=4;g.strokeRect(3,3,814,H-6);
 g.fillStyle=accent;g.fillRect(0,0,13,H);
 g.textBaseline='middle';g.fillStyle=accent;g.font='850 '+Math.round(H*.135)+'px system-ui';g.fillText(code,32,H*.23,738);
 g.fillStyle='#203638';g.font='880 '+Math.round(H*.25)+'px system-ui';g.fillText(title,31,H*(detail?.49:.64),755);
 if(detail){g.fillStyle='#435657';g.font='650 '+Math.round(H*.128)+'px system-ui';g.fillText(detail,33,H*.78,744);}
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
plants(-5.53,-1.50,1.1);plants(5.45,-4.65,.92);plants(5.98,-11.25,.93);
for(let x of [-5.7,-3.75])box(x,1.43,-4.56,.057,2.85,.10,'#314649');
box(-4.72,2.64,-4.56,2.02,.077,.10,'#314649');
box(-4.72,1.13,-4.56,1.91,.025,.045,'#becdca');
box(-4.72,1.75,-4.56,1.89,1.65,.028,glass);
box(-4.72,.42,-4.56,1.94,.83,.09,'#9d7956');
// El propio lector ya lleva «FICHAJE» sobre su carcasa; no repetirlo en un poste alto.
// Identidad local en el frente de madera del mostrador, fuera del eje del lector.
box(-4.62,.911,-2.708,1.49,.118,.024,'#304547');
sign('01 / RECEPCIÓN',-4.62,.911,-2.692,1.45,.106,0,'#eceee3','#304547');
// Dintel de ingreso a Control. z=-5.715 queda delante del acabado violeta del travesaño.
box(0,3.045,-5.717,2.43,.222,.025,'#302b3a');
sign('02 / CONTROL DE DESPACHO',0,3.045,-5.701,2.40,.192,0,'#f5f1fb','#302b3a');
// El indicador fijo del muelle se ancla al paño derecho, nunca al recorrido de la cortina.
box(3.45,2.59,-21.763,1.83,.26,.025,'#284146');
sign('03 / MUELLE 04',3.45,2.59,-21.748,1.80,.229,0,'#e1f2e9','#284146');
wallPlate({x:2.60,y:.31,z:-17.876,w:1.12,h:.24,code:'R-01 / CONTROL',title:'Retención',accent:OFFICE.orange});
// La ficha empieza bien pasada la jamba, a la derecha del monitor (otro eje, otra escala).
wallPlate({x:6.852,y:1.68,z:-11.49,w:1.18,h:.52,yaw:-Math.PI/2,code:'SOP AUR-D04 / REV 01',title:'Regla de carga',detail:'Identificá · Verificá · Registrá',accent:OFFICE.violet,bg:'#e1ddd2'});
wallPlate({x:-6.81,y:1.68,z:-1.0,w:1.60,h:.86,yaw:Math.PI/2,code:'AURORA / PREVENCIÓN',title:'Cartelera de seguridad',detail:'Consultá los riesgos y EPP de tu tarea',accent:'#456255'});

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
 box(x,3.05,5.02,.19,.21,2.62,'#4d6871');
 box(x,.24,5.53,.37,.48,.35,'#505d58',scene,true);
}
box(.16,3.11,5.03,4.72,.12,2.70,'#7b9292');
box(.16,3.032,5.77,3.21,.035,.085,glow('#d6e2d5',.86));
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
wallPlate({x:.16,y:2.84,z:4.00,w:2.34,h:.39,code:'AURORA / ACCESO PRINCIPAL',title:'Entrada de personal',accent:'#285b61'});
wallPlate({x:.16,y:2.82,z:3.59,w:1.82,h:.34,yaw:Math.PI,code:'01 / RECEPCIÓN',title:'Acceso principal',accent:'#285b61'});

// Sector lateral de Recepción que antes estaba vacío: mobiliario fuera del eje de circulación.
function visitorChair(x,z){
 const seat='#446870',edge='#293e43';
 box(x,.47,z,.64,.12,.61,seat,scene,true);
 box(x+.29,.78,z,.12,.59,.63,seat);
 for(const dx of [-.245,.245])for(const dz of [-.24,.24])box(x+dx,.235,z+dz,.058,.44,.056,edge);
 box(x,.64,z-.305,.66,.050,.045,'#9d8b6d');box(x,.64,z+.305,.66,.050,.045,'#9d8b6d');
}
visitorChair(5.16,.35);visitorChair(5.16,1.18);
box(4.64,.39,1.92,.73,.095,.60,'#9d6d46',scene,true);
plane('wood',4.64,.44,1.92,.711,.571,-Math.PI/2);
for(const dx of [-.25,.25])for(const dz of [-.205,.205])box(4.64+dx,.16,1.92+dz,.058,.33,.058,'#41545c');
for(const [x,z,c] of [[4.46,1.92,'#263f5a'],[4.73,1.82,'#d5d1b8']])box(x,.456,z,.19,.032,.23,c);
wallPlate({x:6.81,y:3.04,z:1.21,w:1.04,h:.28,yaw:-Math.PI/2,code:'AURORA / RECEPCIÓN',title:'Espera',accent:'#285e61'});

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
const badgeScreen=new THREE.Mesh(new THREE.PlaneGeometry(.13,.102),cardTexture('08','VENTAS','#654062'));badgeScreen.rotation.x=-Math.PI/2;badgeScreen.position.set(.24,-.166,-.57); 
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
box(-1.96,.52,-16.98,.32,1.04,.29,'#40585e');
const button=box(-1.96,1.13,-16.98,.38,.31,.37,dark2);
box(-1.96,.055,-16.98,.48,.11,.50,'#677984');
box(-.58,.009,-16.85,2.13,.016,.055,'#e4cf6c');
const lamp=box(-1.96,1.17,-16.786,.11,.09,.044,glow('#f5b547'));
sign('LECTOR',-1.96,1.235,-16.791,.29,.085,0,'#e4ebeb','#273e42');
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
for(let f of BATAN_MESH){
 const p=f.p.map(a=>V(...a)),base=f.g==='helmet'?head:f.g==='scarf'?scarf:upper;
 const points=[];for(let i=1;i<p.length-1;i++)for(let v of [p[0],p[i],p[i+1]])points.push(...v.toArray());
 if(!points.length)continue;
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));g.computeVertexNormals();
 const m=new THREE.MeshStandardMaterial({color:f.c,side:THREE.DoubleSide,roughness:.71});
 base.add(new THREE.Mesh(g,m));
 if(f.e&&f.w>0){const eg=new THREE.BufferGeometry().setFromPoints(p);base.add(new THREE.LineLoop(eg,new THREE.LineBasicMaterial({color:f.e,transparent:true,opacity:.66}))); }
}
const gear=[];
for(let s of [-1,1]){
 let foot=box(0,0,0,.179,.115,.25,boot,character);box(0,-.045,.026,.184,.026,.25,band,foot);
 let hand=ico(.079,'#e1a76c');character.add(hand);
 gear.push({s,foot,hand,thigh:link(character,.20,.18,'#4b3e64'),shin:link(character,.157,.15,'#352c48'),bicep:link(character,.165,.16,'#7544a8'),arm:link(character,.133,.13,'#4a3970')});
}
const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=64;
let sh=shadowCanvas.getContext('2d'),gr=sh.createRadialGradient(32,32,3,32,32,32);gr.addColorStop(0,'#111b2190');gr.addColorStop(1,'#111b2100');sh.fillStyle=gr;sh.fillRect(0,0,64,64);
let shadow=new THREE.Mesh(new THREE.PlaneGeometry(1.4,1.25),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false}));shadow.position.y=.012;shadow.rotation.x=-Math.PI/2;character.add(shadow);
const parcel=packageAt(0,.27,0,.62,.52,.61,'#a96c42');labelPack(parcel,'72','#964d21',.62,.52,.61);parcel.position.set(-.75,.275,-3.1);
const beacon=new THREE.PointLight('#ffbd71',1.25,5);beacon.position.set(0,2.5,-20.9);scene.add(beacon);box(0,2.62,-21.31,.43,.13,.094,glow('#f6be62'));
const glove='#283945';const handRig=new THREE.Group();camera.add(handRig);
let scanner=box(.24,-.247,-.56,.20,.13,.3,'#324a50',handRig);
box(.24,-.176,-.58,.136,.011,.14,glow('#bbdca0',.65),handRig);box(.24,-.17,-.62,.09,.008,.034,glow('#d2ffb0'),handRig);
handRig.add(badgeScreen);let wrist=box(.29,-.31,-.45,.2,.16,.23,glove,handRig);wrist.rotation.z=-.23;
for(let i=0;i<4;i++)box(.174+i*.043,-.215,-.446,.037,.04,.09,'#58646c',handRig);
let phase=0, light=false,clock=0,yaw=0,px=.18,pz=6.38, headPitch=-.023, bob=0, v=0, turn=0, nextSub=0, walking=0, swing=0, paused=true, over=false, touchX=null;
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
 if(salesMode){say('Tomás','Tengo un lugar antes del resto de la ruta. ¿A cuál paso primero?',6);return;}
 if(guided){arrival={at:clock,x:px,z:pz,yaw,turning:false};startShot('entry');}
}
function armBadge(){
 badge=true;register('fichaje',{label:'Ingreso registrado',area:'Recepción',who:'Auxiliar de despacho',why:'Credencial del auxiliar validada para este turno.'});scanAt=clock;sound('radio');U('role').dataset.active='true';U('role').textContent='AUXILIAR DE DESPACHO · EN TURNO';
 U('goal').textContent='Fichaje registrado.';
 keys.clear();v=turn=0;yaw=0;headPitch=-.023;
 responseAt=clock+.46;

}
function restart(){
 if(U('panel').open)U('panel').close();stopTalk();resetDirector();resetJournal();arrival=null;responseAt=0;inspectMix=0;px=.18;pz=6.38;yaw=0;headPitch=-.023;resetAccess();resetOffice();v=turn=walking=swing=0;light=over=badge=selection=false;readerAnnounced=false;readerCueUntil=0;hoverLot=null;flashPick=null;attempt=0;focusYaw=null;visualRoute=null;resultAt=0;U('showClose').hidden=true;scanAt=-100;setPhase(0);setDockState('ready');setVisuals('en-espera','recepcion');
 U('role').dataset.active='false';U('role').textContent='AUXILIAR DE DESPACHO · SIN FICHAR';U('goal').textContent='Entrá por la puerta de Recepción.';pkg27.position.set(lane27,loadY,loadZ);stopArm.rotation.z=-1.25;
 npc={x:-.75,z:-2.3,a:Math.PI,travel:null,bend:0,carry:0,delivered:false,stroll:0};parcel.position.set(-.75,.245,-2.90);parcel.rotation.set(0,0,0);shutter.position.y=0;gate.visible=false;U('subtitle').hidden=true;
 if(salesMode){px=.05;pz=42.0;yaw=.23;headPitch=-.02;badge=true;setPhase(1);character.visible=parcel.visible=false;U('role').dataset.active='true';U('role').textContent='SUPERVISOR DE VENTAS';U('goal').textContent='Revisá la carpeta de Tomás antes de que salga.';salesReset();modal('intro','JOBTREE WORLD / ESCENA 03','Antes de salir a la ruta','<p>Sos supervisor de Ventas. Tomás está por salir, pero ayer quedaron dos comercios sin pedido. Antes de que se lleve la hoja, decidí cuál necesita una visita y cuál una llamada.</p><p><b>W / S</b> caminar · <b>A / D</b> girar · <b>E</b> interactuar.</p>',[['Entrar al turno',begin]]);return;}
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

function currentTarget(){if(salesMode)return salesState==='approved'?(salesResult&&!salesReported?salesBatanTarget:null):salesTarget;if(canPick())return lotTarget();return phase===0?(badge?{x:npc.x,z:npc.z,y:2.05,r:2.65,name:'Hablar con Batán'}:clockTarget):phase===1?boardTarget:phase===2?{...dockTarget,name:dockState==='denied'?'Reactivar lector de despacho':'Activar lector de despacho',locked:!readerReady()}:null;}
function target(){
 const t=currentTarget();
 if(!t||t.locked)return null;
 const dx=t.x-px,dz=t.z-pz,d=Math.hypot(dx,dz);
 if(d>t.r)return null;
 if(d>.85&&Math.abs(angleWrap(Math.atan2(-dx,-dz)-yaw))>1.02)return null;
 return t;
}
function doAction(){
 if(biTerminal.active)return;
 if(!paused&&!conversation&&biTerminal.canUse(px,pz,yaw)){keys.clear();v=turn=0;resetDirector();biTerminal.turnOn(camera);return;}
 const t=target();if(paused||entryBusy()||visualRoute||highShot()||!t)return;
 if(salesMode){if(salesState==='approved')reportToBatan();else reviewSales();return;}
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
 if(salesMode){npc.x=.65;npc.z=47.65;npc.a=Math.PI;character.visible=true;}
 character.position.set(npc.x,0,npc.z);character.rotation.y=npc.a;character.visible=highShot()||Math.hypot(npc.x-px,npc.z-pz)>1.06;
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
function blocked(x,z){if(salesRoomReady)return salesBlocked(x,z);return x<-6.72||x>6.72||z>7.78||z<-21.4||(z>accessZ+.14&&Math.abs(x)>3.43)||entryBlocked(x,z)||obstacles.some(b=>x>b[0]-.24&&x<b[1]+.24&&z>b[2]-.24&&z<b[3]+.24)||(Math.hypot(x-npc.x,z-npc.z)<PERSONAL&&Math.hypot(x-npc.x,z-npc.z)<Math.hypot(px-npc.x,pz-npc.z)-1e-4);}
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
function clear(x,z){if(salesRoomReady)return !salesBlocked(x,z);return x>=-6.62&&x<=6.62&&z>=-21.26&&z<=7.74&&(z<accessZ+.14||Math.abs(x)<3.38)&&!obstacles.some(([a,b,c,d])=>x>a-.33&&x<b+.33&&z>c-.33&&z<d+.33);}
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
function guides(now){
 if(biTerminal.moving){U("target").hidden=true;U("headingCue").hidden=true;drawFloorGuide(false,now);return;}
 if(!paused&&!conversation&&biTerminal.canUse(px,pz,yaw)){const t=U("target");t.hidden=false;t.textContent="E · Usar monitor de análisis";t.setAttribute("aria-label",t.textContent);t.dataset.kind="bi";U("headingCue").hidden=true;drawFloorGuide(false,now);return;}
 const prompt=U('target'),hint=U('headingCue'),best=target(),objective=currentTarget(),w=innerWidth,h=innerHeight;
 const picking=phase===1&&!paused&&!salesMode;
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
 let dest=salesMode?(salesResult?(pz<44?[[.10,43.42],[.4,45.8]].find(q=>q[1]>pz+.55)??[.4,45.8]:[.40,45.8]):[-.9,39.1]):phase===0?(badge?[npc.x+.5,npc.z+.62]:[clockTarget.x,clockTarget.z+.85]):phase===1?[2.28,-8.17]:[-1.50,-15.5];
 if(!salesMode&&phase>0&&!guidedClear(...dest)){const options=phase===1?[[1.51,-8.05],[2.5,-7.95],[2.14,-9.74]]:[[-1.72,-15.4],[-2.06,-15.78],[.09,-15.93]];
 dest=options.find(p=>guidedClear(...p))??dest;}

 const key=phase+':'+cell(px,pz)+':'+cell(...dest)+':'+(phase===0?'':cell(npc.x,npc.z));
 if(routeKey!==key||clock-lastRoute>.36||clock<lastRoute){route=salesMode?[[px,pz],dest]:course(px,pz,...dest);routeKey=key;lastRoute=clock;}
 const first=atDist(1.4)??atDist(.6),nearLocked=objective.locked&&Math.hypot(px-dockTarget.x,pz-dockTarget.z)<3.2,pathNeeded=!nearLocked&&!best&&route.length>1;
 const lead=first??[objective.x,objective.z];
 const angle=angleWrap(Math.atan2(-(lead[0]-px),-(lead[1]-pz))-yaw);
 hint.hidden=nearLocked||!!best||Math.abs(angle)<.93;
 if(!hint.hidden){const side=angle>0?'left':'right';hint.dataset.side=side;hint.textContent=side==='left'?'‹':'›';}
 drawFloorGuide(pathNeeded,now);

}
U('target').onclick=()=>doAction();

function step(dt){
 clock+=dt;tickAccess(dt);if(salesMode)salesTick(dt);else{stageEntry(dt);moveNpc(dt);animateDispatch(dt);updateReader();}
 if(pz>accessZ+.25&&phase===0&&!badge&&!arrival)U('goal').textContent='Entrá por la puerta de Recepción.';
 if(selection&&!canPick()){selection=false;document.body.dataset.selecting='false';hoverLot=null;if(phase===2)U('goal').textContent=goal[2];} const wanted=entryBusy()||conversation||highShot()?0:(keys.has('KeyW')?1:0)-(keys.has('KeyS')?1:0),spin=entryBusy()||conversation||highShot()?0:(keys.has('KeyA')?1:0)-(keys.has('KeyD')?1:0);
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
 if(!salesMode)guideTalk();

 tickDirector();
 U('where').textContent=salesMode?(pz>43.55?'04 / OFICINA DE BATÁN':'03 / MATINAL DE VENTAS'):pz>accessZ+.18?'00 / ACCESO':area[pz<-12.4?2:pz<-5.9?1:0];
 
 if(nextSub&&clock>nextSub){nextSub=0;U('subtitle').hidden=true;}
 if(resultAt&&clock>=resultAt){resultAt=0;U('showClose').hidden=false;}
}
function showDispatchClose(){
 if(salesMode){if(!salesReported||paused)return;modal('end','VENTAS / FIN DE LA MATINAL','Ruta liberada','<p>Los seis vendedores salieron. Batán recibió el aviso y registró el cierre de la matinal.</p>',[['Volver a jugar',restart],['Volver a la oficina',dismiss,true]]);return;}
 if(U('showClose').hidden||paused)return;
 modal('end','FIN DEL TURNO','Despacho completo',attempt?'<p>El 27 está en el camión. El 72 quedó en Retención. Se registraron '+attempt+' intentos bloqueados.</p>':'<p>El 27 está en el camión. El 72 quedó en Retención.</p>',[['Volver a jugar',restart],['Seguir recorriendo',dismiss,true]]);
}
U('showClose').onclick=showDispatchClose;
function toggleLight(){light=!light;U('controls').querySelector('[data-key="Space"]').setAttribute('aria-pressed',String(light));}
function action(code){if(code==='KeyE')doAction();else if(code==='Space')toggleLight();}
const relevant=['KeyA','KeyD','KeyW','KeyS','Space','KeyE'];
window.addEventListener('keydown',e=>{if(biTerminal.active)return;
 if(e.code==='Escape'&&shot&&!shot.fading){e.preventDefault();if(arrival){arrival=null;U('goal').textContent=pz>accessZ?'Entrá por la puerta de Recepción.':'Fichá con tu credencial para iniciar el turno.';}releaseShot();return;}
 if(!paused&&!entryBusy()&&!conversation&&['KeyA','KeyD','KeyW','KeyS'].includes(e.code)&&!highShot()&&!e.repeat&&(shot?.kind==='punch'||e.code==='KeyA'||e.code==='KeyD')){if(shot?.kind==='punch')headPitch=-.023;releaseShot();}
 if(conversation){
  if(e.code==='Space'||e.code==='Enter'||e.code==='NumpadEnter'){e.preventDefault();if(!e.repeat)nextTalk();}
  else if(e.code==='Escape'){e.preventDefault();if(conversation.kind==='paper')stopTalk();}
  else if(relevant.includes(e.code))e.preventDefault();
  return;
 }
 if(!paused&&e.code==='Enter'&&!U('showClose').hidden){e.preventDefault();if(!e.repeat)showDispatchClose();return;}
 if(paused||!relevant.includes(e.code))return;e.preventDefault();if(entryBusy())return;if(!e.repeat)action(e.code);keys.add(e.code);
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
 for(const mesh of parent.children){if(!mesh.isMesh||skip.has(mesh)||mesh.material.transparent)continue;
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
portalFinish(-5.9,'#62547e');
portalFinish(-12.4,'#34727a');
function industrialBumper(x,z){
 box(x,.07,z,.31,.13,.28,'#283136');
 const stem=new THREE.Mesh(new THREE.CylinderGeometry(.085,.098,.65,10),mat('#b57d2e'));stem.position.set(x,.425,z);scene.add(stem);
 const cap=new THREE.Mesh(new THREE.CylinderGeometry(.083,.085,.038,10),mat('#25343a'));cap.position.set(x,.753,z);scene.add(cap);
 box(x,.61,z+.088,.091,.064,.008,glow('#ffc86d',.64));
}
for(const x of [-2.50,2.47])industrialBumper(x,-17.02);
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
const stand=box(-.82,.58,.11,.36,1.16,.24,'#36494f',scene,true);
box(-.82,.075,.11,.52,.13,.39,'#293940');box(-.82,.70,.233,.105,.77,.015,'#596c70');
const standFace=box(-.82,1.15,.11,.40,.31,.28,'#243239');
box(-.82,1.149,.253,.36,.264,.024,'#304851');
const clockLamp=box(-.82,1.18,.259,.20,.11,.025,signalReady);
const clockRing=new THREE.Mesh(new THREE.RingGeometry(.151,.178,40),new THREE.MeshBasicMaterial({color:'#d6ff73',opacity:.8,transparent:true,depthWrite:false}));scene.add(clockRing);
clockRing.position.set(-.82,1.18,.285);
sign('FICHAJE',-.82,1.249,.254,.29,.080,0,'#ddf3f1','#175364');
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
 clockRing.visible=!badge&&!paused&&!arrival&&phase===0;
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
U('lens').onclick=()=>{wideLens=!wideLens;U('lens').textContent=wideLens?'Lente · Amplia':'Lente · Normal';U('lens').setAttribute('aria-pressed',String(wideLens));};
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
 if(location.hash==='#qa'){canvas.dataset.lens=lensK.toFixed(3);canvas.dataset.spotStrength=spotAlpha.toFixed(3);}
}

function size(){routeLayer.width=innerWidth;routeLayer.height=innerHeight;renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/Math.max(1,innerHeight);camera.fov=camera.aspect<.8?72:63;camera.updateProjectionMatrix();resizePost();}
// Short, event-driven camera cues. The player position is never changed by a shot.
const soft=n=>{n=clamp(n,0,1);return n*n*(3-2*n);};
let guided=!reduceMotion,shot=null,shotBlend=0,dockArrival=0,readerFramed=false;
const directedPose={p:V(0,0,0),at:V(0,0,0),q:new THREE.Quaternion(),fov:0,primed:false};
const shotPos=V(0,0,0),shotAim=V(0,0,0),shotMatrix=new THREE.Matrix4(),upAxis=V(0,1,0);
const upperKinds=['follow27','follow72','sales-handoff','sales-hold'];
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
 if((k==='batan-report'&&!conversation)||(k==='sales-hold'&&t>1.25)||(k==='sales-handoff'&&t>4.85)){releaseShot();return;}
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
  if(k==='batan-report'){shotPos.copy(camera.position);shotAim.set(.65,1.72,47.65);f=wide?58:51;}else if(k.startsWith('sales-')){
   if(k==='sales-paper'){shotPos.set(-.87,1.68,39.11);shotAim.set(-5.99,1.98,37.3);f=wide?65:55;}
   else {shotPos.set(k==='sales-handoff'?-.16:-.55,1.73,k==='sales-handoff'?36.25:39.32);shotAim.copy(salesPaper.position).lerp(salesActor.figure.position.clone().add(V(0,1.34,0)),k==='sales-hold'?.8:.52);f=wide?59:51;}
  }else if(k==='entry'){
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
const salesMode=true;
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
  const arms=[],legs=[];
  for(const s of [-1,1]){
   const shoulder=v(s*(o.width||.49)*.44,chest+.065,0);
   const upper=cube(figure,0,0,0,.128,1,.138,o.shirt);
   const fore=cube(figure,0,0,0,.101,1,.105,o.hairKind==='bun'?o.skin:o.shirt);
   const palm=rounded(figure,0,0,0,.121,.088,.121,o.skin);
   const hip=v(s*.104,base,0),knee=v(s*.122,sitting?.40:.47,sitting?.285:.047),ankle=v(s*.132,.118,sitting?.31:.033);
   const thigh=cube(figure,0,0,0,.183,1,.188,o.pants),calf=cube(figure,0,0,0,.133,1,.147,o.pants);
   segment(thigh,hip,knee);segment(calf,knee,ankle);
   const shoe=cube(figure,ankle.x,footFloor,ankle.z+.049,.157,.106,.239,'#273238');legs.push({s,hip,knee,ankle,thigh,calf,shoe});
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
  function walkPose(t,weight=1,rise=1){
   torso.position.y=(sitting?.28:0)*rise;head.position.y=chin+(sitting?.26:0)*rise;
   for(const arm of arms)arm.shoulder.y=chest+.065+(sitting?.23:0)*rise;
   for(const l of legs){const phase=t+(l.s<0?0:Math.PI),swing=Math.sin(phase),lift=Math.max(0,Math.cos(phase));
    const h=l.hip.clone(),k=l.knee.clone(),f=l.ankle.clone();
    h.y+=(sitting?.28:0)*rise;k.y+=(sitting?.055:0)*rise;k.z=blend(k.z,.047,rise)+.13*swing*weight;
    f.z=blend(f.z,.033,rise)+.23*swing*weight;f.y+=.094*lift*weight;
    l.shoe.position.set(f.x,footFloor+.094*lift*weight,f.z+.049);
    l.shoe.rotation.x=-.14*lift*weight;segment(l.thigh,h,k);segment(l.calf,k,f);
   }
  }
  return {figure,update,walkPose};
 }
 // Recepción: reutiliza la mesa V15 y su teclado real; NPC detrás del tablero, fuera de tránsito.
 const recep=makePerson({name:'Lidia, recepción',x:-4.60,z:-3.94,yaw:0,seat:true,width:.45,hairKind:'bun',hair:'#2b2428',skin:'#b77b5b',shirt:'#487674',iris:'#35372f',trim:'#35535a',pants:'#354754'});
 const chair=new THREE.Group();chair.position.set(-4.6,0,-4.04);root.add(chair);
 cube(chair,0,.45,0,.49,.079,.46,'#3c5051');cube(chair,0,.68,-.20,.44,.49,.085,'#3c5051');
 cube(chair,0,.245,0,.079,.38,.079,'#303c42');
 for(const s of [-1,1])cube(chair,s*.133,.061,0,.28,.063,.083,'#303c42');
 const form=sheet(root,'#eee2bd');form.position.set(-4.16,.988,-3.41);form.rotation.y=.28;
 const keyboard=new THREE.Group();keyboard.position.set(-4.60,1.005,-3.502);root.add(keyboard);
 cube(keyboard,0,0,0,.461,.035,.118,'#405454');
 for(let row=0;row<2;row++)for(let col=0;col<8;col++)cube(keyboard,(col-3.5)*.048,.022,row*.043-.022,.035,.011,.026,'#87908a');
 fuse(keyboard);
 cube(root,-4.60,1.35,-3.406,.546,.304,.013,glow('#6b9996',.75));
 for(let i=0;i<4;i++)cube(root,-4.67+(i%2)*.059,1.418-i*.049,-3.415,.21,.017,.011,glow(i===0?'#a4c7bf':'#d7d8bc',.67));
 // Control lateral izquierdo. Nada de este módulo pone obstáculos ni toca el centro del pasillo.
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
 fuse(chair);fuse(printer,new Set([led]));fuse(control);
 let t=0;const calm=(typeof reduceMotion==='boolean'&&reduceMotion);
 let isSales=false;
 function cycle(dt){
  t=(t+dt)%3150;
  const sec=t%14.0,beat=t*12.3;
  const type=.5+.5*Math.sin(beat),type2=.5+.5*Math.sin(beat+2.6);
  const review=smooth((sec-6.4)/.62)*(1-smooth((sec-9)/.72));
  const acknowledge=smooth((sec-10.0)/.42)*(1-smooth((sec-11.1)/.44));
  recep.update([blend(.17,.40,review)+.038*Math.sin(t*2.2),.36*review-.55*acknowledge,.04*Math.sin(t*.91)],
   [-.13,1.045+.048*type*(1-review),.45], [blend(.13,.43,review),1.041+(.041*type2)*(1-review),blend(.45,.51,review)],.09*acknowledge);

  // Una misma hoja pasa de una mano a otra. Después la alimenta la impresora.
  if(isSales)return;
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
  activeSheet.visible=q<10.60||q>15.0;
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
  if(location.hash==='#qa'){
   canvas.dataset.officeNpcs='3';canvas.dataset.officeRoutine=(q<4.34?'cotejo':q<6.15?'entrega':q<10.55?'lectura':q<15.15?'impresora':'archivo');
   canvas.dataset.officePaper=[...activeSheet.position.toArray().map(x=>x.toFixed(3)),String(activeSheet.visible)].join(',');
   canvas.dataset.officeHands=[recep.figure.children.length, type.toFixed(3), type2.toFixed(3)].join(',');
  }
 }
 function aside(){
  if(isSales)return null;
  const q=(t+3.15)%18;
  if(q>=11.64&&q<13.37)return {speaker:'Nico',text:'¿La impresora también está en su último turno?',x:-5.25,z:-7.73};
  if(q>=13.37&&q<15.17)return {speaker:'Mora',text:'Primero que despache una hoja.',x:-4.17,z:-9.10};
  return null;
 }
 return {makePerson,useSales(){isSales=true;analista.figure.visible=coord.figure.visible=activeSheet.visible=ghost.visible=false;},step:dt=>cycle(calm?dt*.42:dt),reset:()=>{t=0;cycle(0);},aside};
})();
function stepOffice(dt){ officeNpc.step(Math.max(0,Math.min(.15,dt))); }
function resetOffice(){ officeNpc.reset(); }

function readOfficeAside(){return officeNpc.aside();}

// Contrato de ejemplo: datos ficticios. Compatible con ejecución aislada y sin red.
const verifySales=x=>{
 const invalid={pasa:null,codigo:'ENTRADA_INVALIDA'};
 if(!x||typeof x!=='object'||!Array.isArray(x.focos)||!Array.isArray(x.comercios))return invalid;
 if(x.focos.some(v=>typeof v!=='string')||x.comercios.length!==2)return invalid;
 const known=['CERVEZA','NABS','EFICIENCIA','CORE'];
 if(x.focos.length!==4||x.focos.some(f=>!known.includes(f))||new Set(x.focos).size!==4)return {pasa:false,codigo:'FOCOS_INCOMPLETOS'};
 const ids=new Set();
 for(const c of x.comercios){
  if(!c||typeof c.id!=='string'||!c.id||typeof c.visitado!=='boolean'||!Number.isSafeInteger(c.pedidos)||c.pedidos<0||ids.has(c.id))return invalid;
  if(!c.visitado&&c.pedidos!==0)return invalid;ids.add(c.id);
 }
 if(!ids.has(x.visita)||!ids.has(x.llamada)||x.visita===x.llamada)return {pasa:false,codigo:'PLAN_NO_CUBRE_AMBOS'};
 const pendientes=x.comercios.filter(c=>!c.visitado&&c.pedidos===0);
 if(pendientes.length!==1)return invalid;
 if(x.visita!==pendientes[0].id)return {pasa:false,codigo:'NO_PRIORIZA_VISITA'};
 return {pasa:true,codigo:'RUTA_PRIORIZADA',visita:x.visita,llamada:x.llamada};
};

// Fork de V16: episodio comercial. Las decisiones y los datos son ficción.
const salesTarget={x:-1.60,y:.98,z:38.38,r:2.5,name:'Revisar la hoja de ruta'};
const salesBatanTarget={x:.65,y:1.72,z:47.65,r:2.85,name:'Avisar a Batán'};
const salesDesk=V(-1.60,.938,38.56);
const salesStart=V(-1.25,0,37.26);
const salesActor=officeNpc.makePerson({name:'Tomás, vendedor',x:salesStart.x,z:salesStart.z,yaw:.4,width:.49,hairKind:'glasses',hair:'#392d29',skin:'#c88d68',shirt:'#6c536c',iris:'#2c3535',trim:'#ad8dbe',pants:'#2f4147'});
const salesPaper=new THREE.Group();scene.add(salesPaper);
box(0,-.012,0,.32,.025,.45,'#b67c52',salesPaper);
const salesCV=document.createElement('canvas');salesCV.width=448;salesCV.height=620;
const salesCtx=salesCV.getContext('2d');const salesTex=new THREE.CanvasTexture(salesCV);salesTex.encoding=THREE.sRGBEncoding;
const salesFace=new THREE.Mesh(new THREE.PlaneGeometry(.304,.428),new THREE.MeshBasicMaterial({map:salesTex}));salesFace.rotateX(-Math.PI/2);salesFace.position.y=.004;salesPaper.add(salesFace);
let salesState='pending',salesAt=0,salesResult=false,salesReported=false,salesWork=0;const salesEvents=[];
function paintSalesPaper(status){
 const k=salesCtx;k.fillStyle='#f5efdd';k.fillRect(0,0,448,620);k.fillStyle='#412f53';k.fillRect(0,0,448,147);
 k.font='bold 33px sans-serif';k.fillStyle='#fff8dd';k.fillText('AURORA / VENTAS',27,52);k.font='bold 59px sans-serif';k.fillText('RUTA 08',26,115);
 k.fillStyle='#422e52';k.font='bold 28px sans-serif';k.fillText('MATINAL · 07:54',28,202);
 ['ALMACÉN DEL PUENTE','SIN VISITA','KIOSCO FAROL','VISITADO · SIN PEDIDO'].forEach((line,i)=>{k.fillStyle=i%2?'#644e68':'#252939';k.font=(i%2?'24px':'bold 27px')+' sans-serif';k.fillText(line,28,273+i*54);});
 k.fillStyle=status==='approved'?'#2e6654':status==='blocked'?'#933c3c':'#705442';k.fillRect(0,526,448,94);
 k.fillStyle='#fff';k.font='bold 27px sans-serif';k.fillText(status==='approved'?'SALIDA VALIDADA':status==='blocked'?'REVISAR COBERTURA':'PENDIENTE DE REVISIÓN',28,582);salesTex.needsUpdate=true;
}
function salesReset(){
 salesState='pending';salesAt=0;salesResult=false;salesReported=false;salesWork=0;salesEvents.length=0;salesPaper.visible=salesActor.figure.visible=true;salesPaper.position.copy(salesDesk);salesPaper.rotation.set(0,0,0);
 salesRoom.reset();officeNpc.useSales();salesActor.figure.position.copy(salesStart);salesActor.figure.rotation.y=.44;paintSalesPaper(salesState);salesTick(0);
}
const salesEpisode={
 ieri:'<p><b>Ayer · Real / compromiso</b></p><table class="gq-table"><thead><tr><th>Indicador</th><th>Real</th><th>Compromiso</th></tr></thead><tbody><tr><td>Volumen cerveza</td><td>8 hL</td><td>10 hL</td></tr><tr><td>Volumen NABs</td><td>3 hL</td><td>3 hL</td></tr><tr><td>Eficiencia de ventas</td><td>4/7</td><td>6/8</td></tr><tr><td>Tareas de valor · Core</td><td>2</td><td>4</td></tr></tbody></table><p><b>Tomás (PV):</b> Puente quedó sin visita. En Farol hice la visita, pero no hubo pedido.</p>',
 mes:'<p><b>Acumulado y disponibilidad</b></p><table class="gq-table"><thead><tr><th>Pilar</th><th>Avance</th><th>Herramienta</th></tr></thead><tbody><tr><td>Core</td><td>78 % de meta</td><td>Revisión de surtido en Puente</td></tr><tr><td>NABs</td><td>94 % de meta</td><td>Disponibilidad confirmada</td></tr></tbody></table><p><b>Stock:</b> la presentación de 500 ml está agotada. No la ofrezcas.</p>',
 plan:'<p><b>Compromiso propuesto por Tomás (PV)</b></p><ul class="gq-focos"><li>Volumen cerveza: 10 hL</li><li>Volumen NABs: 3 hL</li><li>Eficiencia: 6 ventas / 8 visitas</li><li>Tareas de valor Core: 4</li></ul><p><b>Puente:</b> sin visita. <b>Farol:</b> visitado, sin pedido. Hay tiempo para una visita y una llamada. ¿Qué priorizás?</p>'
};
function reviewSales(part=salesState==='blocked'?3:1){
 salesWork=clock||.001;startShot('sales-paper');
 salesRoom.setStage(part);
 const flow=[
  ['Ayer: resultados y desvíos',salesEpisode.ieri,'Lucía · PV','¿El cero de Puente cuenta como una visita sin venta?','Explicar: Puente quedó sin visita','No. Farol sí cuenta como visita sin pedido. Si mezclamos los dos, no vemos dónde falló la cobertura.'],
  ['Acumulado, acciones y stock',salesEpisode.mes,'Eva · PV','Para recuperar Core, ¿ofrezco la presentación de 500 ml?','Explicar: 500 ml sin stock','No. Usá el surtido disponible y revisá Core en el local. No prometas un producto agotado.'],
  ['La hoja de ruta',salesEpisode.plan,'Tomás · PV','Tengo tiempo para una visita y una llamada. ¿Qué me asignás?','','']
 ];
 const [title,body,who,ask,next,answer]=flow[part-1];
 const previous=part>1?'<p class="mesa-tu"><b>Vos · SPV:</b> '+flow[part-2][5]+'</p>':'';
 const talking='<p class="mesa-pv"><b>'+who+':</b> '+ask+'</p>';
 const actions=part<3?[[next,()=>reviewSales(part+1)],...(part>1?[['Atrás',()=>reviewSales(part-1),true]]:[])]:[
  ['Visitar al Farol primero',()=>decideSales(false)],['Visitar al Puente primero',()=>decideSales(true)],['Atrás',()=>reviewSales(2),true]];
 actions.push(['Volver sin decidir',()=>{salesRoom.setStage(0);dismiss();releaseShot();},true]);
 modal('sales','MATINAL SPV · '+part+'/3 · '+(10*part-9)+'–'+(10*part)+' MIN',title,previous+body+talking,actions);
}
function decideSales(visitPuente){
 const input={focos:['CERVEZA','NABS','EFICIENCIA','CORE'],comercios:[{id:'PUENTE',visitado:false,pedidos:0},{id:'FAROL',visitado:true,pedidos:0}],visita:visitPuente?'PUENTE':'FAROL',llamada:visitPuente?'FAROL':'PUENTE'};
 const verdict=verifySales(input),ok=verdict.pasa===true;
 salesEvents.push({hora:new Date().toISOString(),tipo:'plan',...input,...verdict});
 if(verdict.pasa===null){dismiss();releaseShot();U('goal').textContent='No se pudo verificar la hoja. Volvé a revisarla.';return;}

 dismiss();salesState=ok?'approved':'blocked';salesRoom.setStage(ok?4:3);salesAt=clock;salesResult=false;paintSalesPaper(salesState);startShot(ok?'sales-handoff':'sales-hold');
 register('ruta-'+clock,{label:ok?'Compromiso SPV/PV registrado':'Ruta no liberada',area:'Ventas',who:'Supervisor de ventas',status:ok?'Aprobada':'Revisar',why:ok?'Tomás (PV) asume cuatro focos, visita Puente y llama a Farol. El SPV compara real contra compromiso a la tarde.':'Elegir Farol primero dejaría a Puente otra jornada sin visita.'});
 U('goal').textContent=ok?'Acompañá la salida del equipo.':'Puente sigue sin visita. Revisá la hoja otra vez.';
 say('Tomás · PV',ok?'Tomo los cuatro focos. En Puente registro la visita; a Farol lo llamo.':'¿Y el Puente? Todavía no pasamos. Revisemos antes de salir.',5);
 sound(ok?'radio':'box');
}
function salesTick(dt){
 const elapsed=clock-salesAt,approved=salesState==='approved',walk=approved?soft((elapsed-1.38)/3.30):0;
 const count=salesRoom.tick(clock,approved?elapsed:-1);
 const a=salesActor.figure;
 const side=soft(walk/.25),forward=soft((walk-.20)/.80);
 a.position.set(lerp(lerp(salesStart.x,-2.95,side),-2.95,forward),Math.sin(clock*14)*.027*walk*(1-walk),lerp(salesStart.z,30.93,forward));a.rotation.y=lerp(lerp(.44,-1.56,side),Math.PI,forward);
 const reach=approved?soft((elapsed-.11)/.54):salesState==='blocked'?(.35+.12*Math.sin(clock*3)):0;
 const moveWeight=approved?soft((elapsed-1.38)/.32)*(1-soft((elapsed-4.47)/.3)):0;
 salesActor.walkPose(clock*11.2,moveWeight,1);
 const stride=Math.sin(clock*11.2)*moveWeight, grip=V(-.31,.985+stride*.08,.36);
 if(approved){
  a.updateMatrixWorld(true);
  const target=a.localToWorld(grip.clone());
  salesPaper.position.copy(salesDesk).lerp(target,reach);salesPaper.rotation.set(-.66*reach,a.rotation.y*reach,.14*reach);
  a.visible=walk<1;salesPaper.visible=a.visible;
  if(count+Number(walk>=1)===6&&!salesResult){salesResult=true;U('goal').textContent='Salieron los 6 vendedores. Avisale a Batán.';say('Batán','Estoy en la oficina, detrás tuyo. Avisame cuando haya salido el equipo.',5);if(guided)focusYaw=Math.atan2(px,pz-43.65);sound('radio');}
  if(!salesResult)U('goal').textContent='Salieron '+(count+Number(walk>=1))+' de 6 vendedores.';
 }
 a.updateMatrixWorld(true);
 const grasp=a.worldToLocal(salesPaper.position.clone());
 salesActor.update([.16+(1-reach)*.09,.16+.19*Math.sin(clock*.7),0],approved?[lerp(-.24,grasp.x,reach),lerp(1.04,grasp.y,reach),lerp(.31,grasp.z,reach)]:[-.19-.12*reach,1.00+.23*reach,.26+.26*reach],[.21,1.01+.11*stride,.25+.18*stride],salesState==='blocked'?.40:0);
 if(location.hash==='#qa'){canvas.dataset.salesTeam='5';canvas.dataset.salesTables='2';canvas.dataset.salesState=salesState;canvas.dataset.salesPaper=salesPaper.position.toArray().map(x=>x.toFixed(3)).join(',');canvas.dataset.salesActor=a.position.toArray().map(x=>x.toFixed(3)).join(',');canvas.dataset.salesDone=String(salesResult);canvas.dataset.salesDeparted=String(count+Number(walk>=1));canvas.dataset.salesReported=String(salesReported);}
}
const salesLimits=[];
function reportToBatan(){
 if(!salesResult||salesReported)return;
 startShot('batan-report');
 startTalk(['¿Ya salieron todos?','Bien. Salir no es cumplir los focos. Dejá el desvío de Puente en seguimiento.','Tomás registra la visita. Vos comparás real contra compromiso y en la vespertina vemos qué quedó pendiente.'],()=>{
  salesReported=true;salesEvents.push({hora:new Date().toISOString(),tipo:'parte_jdv',salieron:6,seguimiento:'pendiente',responsable:'PV/SPV'});register('batan-aviso',{label:'Parte de salida y seguimiento recibido por el JDV',area:'Jefatura de Ventas',who:'Supervisor de ventas',status:'Pendiente de revisión',why:'6/6 en ruta; Tomás visita Puente y registra resultado, SPV revisa los cuatro focos en la vespertina. No se dio la visita por realizada.'});
  U('goal').textContent='Batán recibió el aviso. Turno cerrado.';U('showClose').hidden=false;
 },'chat','Confirmar salida de los 6');
}
function salesBlocked(x,z){
 if(z>43.29)return Math.abs(x)>2.57||z>48.88||(z<43.81&&Math.abs(x)>.77)||(z>47.0&&z<47.6&&x>-.35&&x<1.85);
 return x<-6.05||x>6.05||z<31.8||z>43.46||salesLimits.some(([a,b,c,d])=>x>a-.20&&x<b+.20&&z>c-.20&&z<d+.20);
}
const salesRoom=(()=>{
 const root=new THREE.Group();scene.add(root);
 const wood='#a9825e',trim='#384c54',top='#ded7c8',fg='#63978e';
 function q(x,y,z,w,h,d,c){return box(x,y,z,w,h,d,c,root);}
 q(0,-.09,37.33,12.40,.17,12.1,'#6b7778');

 q(0,1.62,31.28,12.5,3.24,.14,'#a9a497');for(const x of [-3.53,3.53])q(x,1.62,43.46,5.45,3.24,.14,'#b6b0a1');q(0,2.93,43.46,1.61,.62,.14,'#b6b0a1');
 q(-6.20,1.62,37.37,.17,3.24,12.3,'#a7a597');q(6.20,1.62,37.37,.17,3.24,12.3,'#a4a397');
 q(0,3.23,37.37,12.5,.11,12.34,'#7e8b8b');
 // Revestimientos tomados del generador de materiales de V16; no se usan fotos como texturas.
 plane('officeFloor',0,.007,37.35,12.24,11.93,-Math.PI/2);
 plane('plaster',-6.096,1.62,37.37,12.16,3.14,0,Math.PI/2);
 for(let x=-5.83;x<-3.92;x+=.147)q(x,1.51,31.44,.062,2.97,.055,x%2?'#795b48':'#8b6b57');
 q(-6.05,.20,37.37,.07,.12,12.13,'#405459');
 wallPlate({x:-6.022,y:2.89,z:37.33,w:2.20,h:.24,yaw:Math.PI/2,code:'OPERACIONES COMERCIALES',title:'Mesa Sur',accent:'#526a5b',bg:'#e6e1d2'});
 for(let x=-5.1;x<6;x+=2.9){
  q(x,3.13,37.36,.12,.10,11.96,'#41525c');
  for(const z of [33.22,37.12,41.25]){
   q(x,3.04,z,.18,.085,2.17,'#35444b');
   q(x,2.987,z,.12,.027,2.12,glow('#e1ece3',1));
  }
 }
 for(const z of [33.65,36.22,38.89,41.57]){
  q(6.08,2.02,z,.12,1.52,2.05,'#40555d');q(5.998,2.02,z,.036,1.36,1.87,glow('#c6e7ec',.94));
  for(const w of [-.95,0,.95])q(5.973,2.02,z+w,.041,1.45,.042,'#71858b');
  q(5.911,1.29,z,.20,.05,2.07,'#8d9390');
 }
 const lightA=new THREE.PointLight('#dfedff',2.1,16,2),lightB=new THREE.PointLight('#fff0db',1.47,13,2);lightA.position.set(4.4,2.7,38);lightB.position.set(-3.7,2.60,36.5);scene.add(lightA,lightB);
 wallPlate({x:0,y:2.47,z:31.37,w:5.24,h:.69,code:'AURORA / VENTAS',title:'Sala de operaciones comerciales',detail:'Matinal · Cobertura · Hojas de ruta',accent:'#46696d',bg:'#eee9dd'});
 function teamScreen(x,z,theta,name){
  const group=new THREE.Group();group.position.set(x,2.06,z);group.rotation.y=theta;root.add(group);
  box(0,0,0,2.95,1.52,.12,'#25343e',group);
  const cv=document.createElement('canvas');cv.width=900;cv.height=450;
  const ctx=cv.getContext('2d');const tx=new THREE.CanvasTexture(cv);tx.encoding=THREE.sRGBEncoding;tx.anisotropy=4;
  const panel=new THREE.Mesh(new THREE.PlaneGeometry(2.79,1.40),new THREE.MeshBasicMaterial({map:tx,toneMapped:false}));panel.position.z=.069;group.add(panel);
  let old=-1;
  const data=[
   ['MATINAL · 30 MIN','01  Ayer','02  Acumulado y stock','03  Cuatro focos'],
   ['AYER · REAL / COMPROMISO','Cerveza 8 / 10 hL     NABs 3 / 3 hL','Eficiencia 4/7 vs. 6/8','Core 2 / 4 tareas'],
   ['ACUMULADO Y DISPONIBILIDAD','Core 78 %     NABs 94 %','Presentación 500 ml: sin stock','Acción: revisar surtido disponible'],
   ['COMPROMISO DEL DÍA','Cerveza 10 hL     NABs 3 hL','Eficiencia: 6 de 8 visitas','Cuatro tareas Core'],
   ['EN RUTA / A VERIFICAR','Puente: visita prioritaria','Farol: llamada de seguimiento','Responsable: Tomás · PV'],
   ['EQUIPO CENTRO','Resultado ayer: 5 de 8 visitas con venta','Consigna: revisar faltantes','Preparación de cartera'],
   ['EQUIPO CENTRO','¿Qué pasó en los dos locales sin stock?','Llamada y visita: acciones distintas','Plan de acción: revisar en vespertina']
  ];
  return part=>{
   if(part===old)return;old=part;const [head,...rows]=data[part];
   ctx.fillStyle='#10252d';ctx.fillRect(0,0,900,450);ctx.fillStyle='#23474d';ctx.fillRect(0,0,900,115);ctx.fillStyle='#83d4c1';ctx.fillRect(0,0,12,450);
   ctx.font='bold 29px sans-serif';ctx.fillStyle='#b1d8d5';ctx.fillText(name,36,39);
   ctx.font='bold 39px sans-serif';ctx.fillStyle='#f1f8ee';ctx.fillText(head,35,90,824);
   rows.forEach((v,i)=>{ctx.fillStyle=i===0?'#d5f5dc':'#d6e4e8';ctx.font=(i===0?'bold ':'')+'35px sans-serif';ctx.fillText(v,36,177+i*87,828);if(i<2){ctx.fillStyle='#42626d';ctx.fillRect(36,204+i*87,822,2);}});
   tx.needsUpdate=true;
  };
 }
 // Un monitor completo por equipo, ambos fijados a paredes reales.
 const mesaSur=teamScreen(-6.007,1.0*37.35,Math.PI/2,'MESA SUR · TU EQUIPO');
 q(5.983,2.05,36.0,.16,1.68,3.12,'#536068');
 const mesaCentro=teamScreen(5.878,36.0,-Math.PI/2,'MESA CENTRO · INÉS (SPV)');
 mesaSur(0);mesaCentro(5);
 const exitPanel=new THREE.Group();exitPanel.position.set(-3.09,0,31.58);root.add(exitPanel);
 box(0,1.16,0,1.52,2.30,.106,'#3c5962',exitPanel);box(0,1.20,.08,1.17,1.98,.055,'#5b7479',exitPanel);
 box(0,1.60,.112,.82,.75,.034,glow('#849ea6',.68),exitPanel);box(.37,1.02,.119,.18,.044,.069,'#d1c4a5',exitPanel);
 sign('SALIDA A RUTA',-3.09,2.52,31.50,1.25,.19,0,'#ecf6ea','#427465');
 function table(x,z,w,d,desktop){
  salesLimits.push([x-w/2,x+w/2,z-d/2,z+d/2]);
  q(x,.877,z,w,.091,d,wood);q(x,.925,z,w-.038,.017,d-.032,top);
  for(const xx of [-w/2+.12,w/2-.12])for(const zz of [-d/2+.12,d/2-.12])q(x+xx,.42,z+zz,.069,.87,.076,trim);
  for(const xx of [-w/2+.35,w/2-.35]){
   q(x+xx,.951,z+.13,.24,.024,.19,'#8f6553');
   q(x+xx,.970,z+.15,.215,.012,.159,'#ded3b6');
  }
  if(desktop)for(const xx of [-w*.23,w*.23]){
   q(x+xx,1.14,z-.19,.62,.34,.076,trim);q(x+xx,1.15,z-.141,.565,.277,.013,glow(fg,.80));
   for(let i=0;i<3;i++)q(x+xx-(i%2)*.08,1.21-i*.066,z-.132,.32,.015,.010,'#cee1d2');
   q(x+xx,.956,z+.09,.51,.026,.151,'#4b5c61');
  }
 }
 function chair(x,z,yaw=0){
  const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=yaw;root.add(g);
  box(0,.49,0,.51,.094,.52,'#52646f',g);box(0,.71,-.22,.49,.48,.081,'#52646f',g);
  box(0,.257,0,.08,.43,.08,trim,g);
  for(let a=0;a<4;a++){const b=box(0,.06,0,.46,.037,.056,trim,g);b.rotation.y=a*Math.PI/4;}
 }
 table(-1.55,38.05,2.70,1.44,false);
 table(3.24,36.98,3.83,1.70,false);
 chair(-2.61,37.02,0);chair(-2.58,39.04,Math.PI);chair(-.89,37.05,0);chair(-1.47,39.10,Math.PI);
 chair(2.18,35.81,0);chair(3.10,38.14,Math.PI);chair(4.30,35.81,0);chair(4.43,38.14,Math.PI);
 q(-5.75,.91,36.82,.56,.11,1.8,'#8b6d57');q(-5.74,1.03,36.81,.39,.18,.44,'#58646a');
 q(-2.16,.963,37.84,.48,.04,.29,'#3a555c');q(-2.16,1.077,37.721,.48,.22,.027,'#3a555c');
 q(2.63,.953,36.78,.53,.031,.266,'#263c49');q(2.63,1.05,36.66,.53,.235,.044,'#374f55');
 q(3.88,.964,37.14,.42,.024,.30,'#b69979');q(3.87,.984,37.15,.37,.012,.22,'#eee5c7');
 plants(-5.46,32.31,1.25);plants(5.44,41.73,1.06);
 q(-5.95,.64,40.64,.42,1.27,2.00,'#698086');q(-5.73,.92,40.64,.05,.27,1.95,'#608080');
 // Oficina visible al fondo de la sala, con umbral físico y el Batán original.
 q(0,-.074,46.14,5.42,.144,5.75,'#685e52');plane('officeFloor',0,.007,46.25,5.27,5.59,-Math.PI/2);
 q(0,1.60,49.04,5.46,3.20,.15,'#a5a094');q(0,3.15,46.24,5.48,.10,5.70,'#798489');
 for(const sx of [-2.70,2.70])q(sx,1.58,46.24,.158,3.17,5.73,'#9da298');
 for(const sx of [-.80,.80])q(sx,1.15,43.41,.11,2.30,.21,'#374d50');q(0,2.30,43.41,1.70,.10,.20,'#374d50');
 wallPlate({x:0,y:2.65,z:43.36,w:2.22,h:.34,yaw:Math.PI,code:'AURORA / COORDINACIÓN',title:'Batán · Jefatura de Ventas',accent:'#57664f'});
 q(.83,.86,47.25,2.22,.10,.70,'#8b684c');q(.81,.93,47.25,2.17,.08,.67,'#c4a67f');
 for(const x of [-.15,1.8])q(x,.40,47.25,.085,.83,.51,'#3e5050');
 q(1.38,1.16,47.22,.48,.29,.10,'#485f62');q(1.38,1.16,47.159,.43,.24,.016,glow('#81ada8',.83));
 q(1.38,1.00,47.07,.31,.02,.115,'#48585a');
 chair(-1.16,47.25,Math.PI/2);plants(-2.11,48.20,.85);q(0,2.97,46.44,.12,.046,2.24,glow('#f2e6c8',1));
 const warm=new THREE.PointLight('#ffdfae',2.08,9,2);warm.position.set(.08,2.65,46.41);scene.add(warm);
 wallPlate({x:-1.3,y:1.76,z:48.94,w:1.88,h:.64,yaw:Math.PI,code:'JDV / SEGUIMIENTO',title:'Salida a ruta',detail:'Confirmación del supervisor',accent:'#5f674b'});
 const opts=[
  ['Lucía','bun','#875d61','#b6876b','#352528',-2.57,37.02,0,true],
  ['Eva','fringe','#477671','#c3866b','#764930',-2.57,39.06,Math.PI,true],
  ['Martín','glasses','#557086','#ad7755','#39302a',2.18,35.81,0,true],
  ['Rocío','bun','#92714e','#ac724b','#272424',3.11,38.14,Math.PI,true],
  ['Bruno','fringe','#446878','#b88c69','#433129',4.38,38.14,Math.PI,true]
 ];
 let stage=0;
 const ines=officeNpc.makePerson({name:'Inés, supervisora Mesa Centro',x:4.47,z:35.61,yaw:.12,seat:false,width:.48,hairKind:'bun',hair:'#44362d',skin:'#ac7865',shirt:'#496377',iris:'#34363e',trim:'#94adb7',pants:'#344952'});
 const members=opts.map(([name,hairKind,shirt,skin,hair,x,z,yaw,seat])=>officeNpc.makePerson({name:name+', ventas',x,z,yaw,seat,width:.46,hairKind,shirt,skin,hair,iris:'#3b3a34',trim:'#435d60',pants:'#313e50'}));
 q(-4.44,1.30,35.58,.039,.24,.057,'#887868');
 return {setStage(n){stage=n;mesaSur(stage);},reset(){stage=0;mesaSur(0);exitPanel.position.x=-3.09;members.forEach((m,i)=>{m.figure.visible=true;m.figure.position.set(opts[i][5],0,opts[i][6]);m.figure.rotation.y=opts[i][7];m.walkPose(0,0,0);});},tick(t,elapsed=-1){
  const qC=t%11,explain=soft((qC-1.3)/.3)*(1-soft((qC-5.0)/.65)),ask=soft((qC-5.4)/.35)*(1-soft((qC-8.1)/.45));
  mesaCentro(qC<5.25?5:6);
  ines.update([.09,.36*explain-.44*ask,0],[-.19-.21*explain,1.03+.28*explain,.29],[.25,1.00+.10*ask,.33+.11*ask],.44*explain);
  if(elapsed<0&&!paused&&(modalMode==='')&&Math.hypot(px-3.15,pz-37.0)<2.05&&nextSub<clock){
   if(qC<2.9)say('Inés · SPV, Mesa Centro','¿Alguien sabe por qué quedaron dos locales sin pedido?',3.2);
   else if(qC>5.5&&qC<8.0)say('Martín · PV, Mesa Centro','En uno no había stock. En el otro el dueño pidió que vuelva a la tarde.',3.6);
  }
  let out=0;exitPanel.position.x=-3.09+1.57*(soft(elapsed/.80)-(elapsed>9?soft((elapsed-9)/.8):0));
  for(let i=0;i<members.length;i++){
   const fig=members[i].figure;
   const march=elapsed-1.30-i*.68;
   if(march>0){
    const [,, ,,,ox,oz]=opts[i],step=t*11.8;
    const rise=soft(march/.39),cross=soft((march-.27)/1.16),move=soft((march-1.24)/2.19),exit=soft((march-3.17)/1.30);
    const walking=soft((march-.27)/.27)*(1-soft((march-4.19)/.29));
    members[i].walkPose(step,walking,rise);
    const ax=lerp(ox,.14,cross),az=lerp(oz,32.25,move);
    fig.position.set(lerp(ax,-3.09,exit),Math.sin(step)*.021,lerp(az,30.85,exit));fig.rotation.y=exit>.1?lerp(-1.56,Math.PI-6.283,soft((exit-.60)/.40)):cross<.95?(ox>.14?-Math.PI/2:Math.PI/2):Math.PI;
    fig.visible=exit<1;if(!fig.visible)out++;
    const arm=.23*Math.sin(step)*walking;members[i].update([.09,0,0],[-.19,lerp(.98,.87,rise),.14+arm],[.20,lerp(.99,.87,rise),.14-arm],0);continue;
   }
   const q=t+i*2.69,k=.5+.5*Math.sin(q*8),reading=.5+.5*Math.sin(q*.75),head=[.14+.18*reading,.21*Math.sin(q*.93),.024*Math.sin(q*.72)];
   if(i<2){
    const listen=stage===i+1 || stage===3;
    members[i].update([head[0],listen?.34*(i===0?1:-1):head[1],0],[-.13,.98,.31],[.21,listen?1.27:1.01,listen?.42:.28],listen?.28:.05);continue;
   }
   if(i===2){members[i].update([.12,.34*ask,0],[-.18,1.00,.35],[.22,1.01+.32*ask,.29+.14*ask],.37*ask);continue;}
   if(i===4){members[i].update([.24,-.31+.35*reading,0],[-.18,.975,.43],[.18+.1*reading,1.07+.2*reading,.35],.13*reading);continue;}
   members[i].update(head,[-.12,.98+.045*k,.37],[.14,.99+.046*(1-k),.39],0);
  }
  return out;
 }};
})();

function salesLog(){
 const rows=salesEvents.map(e=>e.tipo==='plan'?'<p><b>Ruta '+e.visita+' primero</b> · '+(e.pasa?'Aprobada':e.pasa===null?'No verificada':'Retenida')+' <small>'+e.codigo+'</small></p>':'<p><b>Parte al JDV</b> · 6 salieron. Visita y resultado: pendiente de revisión.</p>').join('');
 modal('sales-log','VENTAS / REGISTRO DE TURNO','Bitácora comercial',rows,[['Descargar JSON',()=>{
  const u=URL.createObjectURL(new Blob([JSON.stringify({caso:'RUTA_08',origen:'Simulación local',eventos:salesEvents},null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download='JobTree-Ventas-Bitacora.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1200);
 }],['Volver',dismiss,true]]);
}

var salesRoomReady=true;
const biTerminal=createWorldBITerminal({T:THREE,scene,box,glow,wallPlate,walkColliders:salesLimits});
let biFromLink=/^#informe=aurora-rechazos-v1:(all|49|50)(?::(bar|column|line|pie|table))?$/.test(location.hash);
if(salesMode){U('readSop').hidden=true;U('readSop').style.display='none';U('readRegister').textContent='Bitácora comercial';U('readRegister').onclick=salesLog;}
window.addEventListener('resize',size);size();portrait();restart();
let last=performance.now(),lastBIPaint=0;
function frame(now){
 const dt=Math.min(.14,(now-last)/1000);last=now;if(biTerminal.moving){keys.clear();clock+=dt;stepOffice(dt);}else if(!paused){step(dt);stepOffice(dt);}else if(modalMode==='sheet'||(salesMode&&modalMode==='sales')){clock+=dt;if(!salesMode)moveNpc(dt);}pose(dt);
 if(window.location.hash==="#qa"){canvas.dataset.player=[px,pz,yaw].join(",");canvas.dataset.npc=[npc.x,npc.z,npc.carry,Number(!!npc.travel),Number(npc.delivered)].join(",");canvas.dataset.lit=String(light);canvas.dataset.safe=String(Math.hypot(npc.x-px,npc.z-pz));canvas.dataset.gate=String(shutter.position.y);canvas.dataset.attempts=String(attempt);canvas.dataset.pack27=pkg27.position.toArray().join(',');canvas.dataset.pack72=parcel.position.toArray().join(',');canvas.dataset.arm=String(stopArm.rotation.z);}
 const inspect=conversation?.kind==='paper';
 inspectMix=lerp(inspectMix,inspect?1:0,Math.min(1,dt*5.8));
 lensK=(wideLens?.24:0)*(1-inspectMix);
 const homeFov=wideLens?(camera.aspect<.8?77:70):(camera.aspect<.8?72:63),readingFov=camera.aspect<.8?42:34;
 const fov=lerp(homeFov,readingFov,inspectMix);
 if(Math.abs(camera.fov-fov)>.04){camera.fov=fov;camera.updateProjectionMatrix();}
 const m=inspectMix;
 camera.position.set(lerp(px,3.18,m),lerp(1.67+Math.sin(bob)*.028*swing,1.66,m),lerp(pz,-7.42,m));
 camera.rotation.set(lerp(headPitch+Math.cos(bob)*.008*swing,-.19,m),yaw+angleWrap(-yaw)*m,Math.sin(bob*.5)*.008*swing*(1-m));
 const film=applyDirector(dt,fov);
 if(biFromLink){biFromLink=false;dismiss();px=-3.48;pz=41.32;yaw=Math.PI/2;biTerminal.turnOn(camera);}
 if(biTerminal.moving){biTerminal.update(camera,dt);lensK=0;}
 lensK*=1-.83*film;
 handRig.visible=!biTerminal.moving&&m<.20&&(film<.23||badge&&phase===0&&clock-scanAt<.46);

 handRig.scale.setScalar(.82);handRig.position.set(.055+Math.sin(bob*.5)*.016*swing,-.078+Math.cos(bob)*.018*swing+.145*Math.sin(clamp((clock-scanAt)/.54,0,1)*Math.PI),0);
 flash.intensity=lerp(flash.intensity,light?3.2*(1-soft((camera.position.y-2.05)/1.25))*(1-.73*film):0,Math.min(1,dt*8));
 guides(now);if(routeOnScreen>0&&clock-scanAt>.65)handRig.visible=false;
 if(hoverPoint&&!pointerAt&&canPick())hoverLot=hitParcel(...hoverPoint);
 if(!canPick())hoverLot=null;
 paintOfficeAside();U('workTools').hidden=salesMode?(!registerAvailable()||!salesEvents.length):!registerAvailable();
 if(!biTerminal.active||now-lastBIPaint>125){lastBIPaint=now;lotLabels();drawParcelCue(27,cue27);drawParcelCue(72,cue72);renderFirstPerson(dt);}requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();
