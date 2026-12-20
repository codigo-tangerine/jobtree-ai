'use strict';
window.__startJobTree=function(){
const U=id=>document.getElementById(id),V=(x,y,z)=>new THREE.Vector3(x,y,z), clamp=THREE.MathUtils.clamp, lerp=THREE.MathUtils.lerp, TAU=Math.PI*2;
const canvas=U('scene');canvas.tabIndex=-1;let renderer;
try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});}
catch(e){U('error').hidden=false;U('error').textContent='Este recorrido necesita WebGL. Abrí el archivo en Chrome, Edge o Firefox con aceleración gráfica habilitada.';return;}
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));if('outputColorSpace' in renderer)renderer.outputColorSpace=THREE.SRGBColorSpace;else renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.88;
const scene=new THREE.Scene();scene.background=new THREE.Color('#738a8f');scene.fog=new THREE.FogExp2('#5b6e74',.011);
const camera=new THREE.PerspectiveCamera(63,1,.04,80);scene.add(camera);camera.rotation.order='YXZ';
const mats={};
function mat(c){return mats[c]??=new THREE.MeshStandardMaterial({color:c,roughness:.76,metalness:.03});}
function random(seed){return()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
function material(kind,atlas=window.__jtLuxorAtlas){
 const n=192, cv=document.createElement('canvas');cv.width=cv.height=n;const cc=cv.getContext('2d');
 const normal=document.createElement('canvas');normal.width=normal.height=n;const cn=normal.getContext('2d');
 const rough=document.createElement('canvas');rough.width=rough.height=n;const cr=rough.getContext('2d');
 const m=kind==='metal',row=kind==='floor'?0:m?1:-1;
 if(atlas&&row>=0){
  for(const [layer,ctx] of [[0,cc],[1,cn],[2,cr]]){
   const plane=ctx.createImageData(n,n);
   for(let y=0;y<n;y++){
    const start=((row*n+y)*576+layer*n)*4;
    plane.data.set(atlas.subarray(start,start+n*4),y*n*4);
   }
   ctx.putImageData(plane,0,0);
  }
 }else{
 const p=cc.createImageData(n,n),q=cn.createImageData(n,n),r=cr.createImageData(n,n),rand=random({floor:29,controlFloor:61,officeFloor:43,wood:113,metal:97,plaster:19,wall:221}[kind]??121);
 const w=kind==='wood',f=kind.endsWith('Floor')||kind==='floor',office=kind==='officeFloor',con=kind==='controlFloor';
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
 }
 const tex=(im,col=false)=>{const t=new THREE.CanvasTexture(im);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());if(col){if('colorSpace' in t)t.colorSpace=THREE.SRGBColorSpace;else t.encoding=THREE.sRGBEncoding;}return t;};
 const orm=tex(rough);
 return {map:tex(cv,true),normalMap:tex(normal),roughnessMap:orm,metalnessMap:orm,aoMap:orm,roughness:1,metalness:m?.28:.035,normalScale:new THREE.Vector2(m?.85:.58,m?.85:.58)};
}
const surfaces=Object.fromEntries(['floor','metal','wall','officeFloor','controlFloor','plaster','wood'].map(k=>[k,new THREE.MeshStandardMaterial({...material(k),side:THREE.DoubleSide})]));
const act2Surfaces={};
let splitAct2Textures=false, act2Atlas=null, act2Applied=false;
function applyAct2Textures(){
 if(act2Applied||!act2Atlas||phase<4)return;
 for(const [k,target] of Object.entries(act2Surfaces)){Object.assign(target,material(k,act2Atlas));target.needsUpdate=true;}
 act2Atlas=null;act2Applied=true;jtMapStep('d2');document.documentElement.dataset.act2Textures='luxor';
 performance.mark('jt-depot-act2-textures-applied');
}
function prepareAct2Textures(){
 if(!window.__prepareDepotAct2)return;
 window.__prepareDepotAct2().then(atlas=>{if(!atlas)return;act2Atlas=atlas;applyAct2Textures();}).catch(()=>{});
}
function tile(kind,w,h){
 const g=new THREE.PlaneGeometry(w,h),uv=g.attributes.uv,t=kind==='floor'?2.65:kind==='metal'?2.75:kind==='wood'?1.7:kind==='officeFloor'?2.96:kind==='controlFloor'?1.76:2.46;
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/t,uv.getY(i)*h/t);g.setAttribute('uv2',uv.clone());return new THREE.Mesh(g,splitAct2Textures&&(kind==='floor'||kind==='metal')?(act2Surfaces[kind]??=surfaces[kind].clone()):surfaces[kind]);
}
const obstacles=[];
// Acto 2 shared handles (declared early: clear()/blocked() run during boot).
var act2Door=0,act2Workers=[],act2Fork={x:-99,z:-99},convBlock=[];
// Estado de performance (zonas/warm-up/calidad adaptativa); lo llena perfInit().
const PERF={ready:false,warming:false,warmDone:false,warmStep:0,warmAt:0,warmSkipped:false,zones:{},zonesOn:{entry:true},zoneQueue:[],zoneNextAt:0,silhouettes:{},act1North:null,act1Dock:null,rig:'act1',rigAct1:[],rigAct2:[],rigLatched:false,ema:16,slowFrames:0,fastFrames:0,quality:0,qualityAt:0,ratio:0,sizeW:0,sizeH:0,ratios:[1.5,1.15,1],noPost:false,safe:false,safeFrames:0,safeWindowAt:0,frame:0,objFrame:-1,objCache:null,grid:null,guideAt:0,guideRoute:null,rollers:null,dummy:null,convAngle:0,hint:null,forced:[]};
// Activación por necesidad tras Omar: cola de subsistemas con latch de una
// vía, uno cada 0,5 s y presupuesto de 4 ms por frame. Nada arranca en el
// frame en que termina el diálogo: solo objetivo Paso 3 + ruta.
const ACT={queue:[],done:{},degraded:{},history:[],nextAt:0,lastMs:0,routeHoldUntil:0,boardsDirty:false,monitorDirty:false};
function actQueue(name,essential=false){
 if(essential)delete ACT.degraded[name];
 if(name!=='boards'&&ACT.done[name]&&!ACT.degraded[name])return; // tableros: se re-encolan por cambio de datos
 if(!ACT.queue.includes(name))ACT.queue.push(name);
}
function actOn(name){return !!ACT.done[name]&&!ACT.degraded[name];}
// Entrada segura Acto 2: Paso 1 (puerta) y Paso 2 (presentarse con Omar).
// Solo se simula la vista de entrada; el resto del piso queda congelado.
function entrySafe(){return phase===4||(phase>=5&&!!a2&&(a2.sub==='door'||a2.sub==='omar-intro'));}
// V17 · Depósito agrandado: el piso pasa de x10,5..26,5 / z-22..-4 a
// x10,5..32,5 / z-25..-2,25 (~1,76x de superficie). MX/MZ trasladan cada
// puesto construido con las coordenadas viejas a su zona nueva: meseta en
// Depósito/lector (oeste), estiramiento en el centro (cinta y caminos más
// largos) y meseta +6 m en el este (jaulas, carril, Control). Solo se
// traslada el centro/origen de cada elemento: ningún mueble se deforma.
let MAP_ON=false;
const MX=x=>x<=16?x:x>=22?x+6:x+(x-16);
const MZ=z=>z<=-20?z-3:z<=-14?z-3+(z+20)*.5:z<=-10.5?z+(z+14)*.5:z+1.75;
function box(x,y,z,w,h,d,c,parent=scene,solid=false){
 if(MAP_ON&&parent===scene){x=MX(x);z=MZ(z);}
 let b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),typeof c==='string'?mat(c):c);b.position.set(x,y,z);parent.add(b);
 if(solid)obstacles.push([x-w/2,x+w/2,z-d/2,z+d/2]);return b;
}
function plane(kind,x,y,z,w,h,rx=0,ry=0){if(MAP_ON){x=MX(x);z=MZ(z);}let m=tile(kind,w,h);m.position.set(x,y,z);m.rotation.set(rx,ry,0);scene.add(m);}
function glow(c,p=1){return new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(p)});}
const yellow='#ce922f',dark='#314653',dark2='#202b34',accent='#9aadb0',glass=new THREE.MeshStandardMaterial({color:'#88b9ba',transparent:true,opacity:.18,depthWrite:false,roughness:.16});
function bounds(x,y,z,w,h,d,kind='wall'){
 let solid=box(x,y,z,w,h,d,'#64777e',scene,true);
 if(d>.7){plane(kind,x-w/2-.002,y,z,d,h,0,Math.PI/2);plane(kind,x+w/2+.002,y,z,d,h,0,Math.PI/2);}
 if(w>.7){plane(kind,x,y,z-d/2-.003,w,h);plane(kind,x,y,z+d/2+.003,w,h);}
 return solid;
}
function sign(str,x,y,z,w=2,h=.42,yaw=0,fg='#ddfca2',bg='#20333c'){
 if(MAP_ON){x=MX(x);z=MZ(z);}
 const c=document.createElement('canvas');c.width=640;c.height=128;let p=c.getContext('2d');p.fillStyle=bg;p.fillRect(0,0,640,128);
 p.fillStyle=fg;p.fillRect(15,24,12,80);p.font='900 64px system-ui';p.textBaseline='middle';p.fillText(str,50,65,566);
 const t=new THREE.CanvasTexture(c);if('colorSpace' in t)t.colorSpace=THREE.SRGBColorSpace;else t.encoding=THREE.sRGBEncoding;t.anisotropy=4;
 const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}));o.position.set(x,y,z);o.rotation.y=yaw;scene.add(o);return o;
}
// Carteles secundarios del piso: solo aparecen cerca de su zona, para que la
// vista de entrada quede limpia (CAMIÓN 04, LECTOR DE LOTES, CONTROL, PISO).
const secondarySigns=[];
// V17: todo precargado y visible desde el arranque; ningún cartel aparece
// por cercanía (sin pop-in ni revelado por zonas).
function zoneSign(o,x,z,r=7.5){if(MAP_ON){x=MX(x);z=MZ(z);}o.visible=true;secondarySigns.push({o,x,z,r});return o;}
// Only the plaster soffit gets baked-in bounce: the downlights still illuminate the room.
const pearlCeiling=new THREE.MeshStandardMaterial({color:'#eeebe2',roughness:.56,metalness:0,emissive:'#f5f1e9',emissiveIntensity:.24});
const pearlWorkCeiling=pearlCeiling.clone(),pearlPassageCeiling=pearlCeiling.clone();
const ceilingOff=new THREE.MeshStandardMaterial({color:'#414e55',roughness:.84,metalness:.08});
const ceilingOn=[new THREE.MeshBasicMaterial({color:'#fff5dd',toneMapped:false}),new THREE.MeshBasicMaterial({color:'#e7f8ff',toneMapped:false})];
const depotFixtures={receiving:[],printer:[],control:[],dock:[],passage:[],floor:[]};
function depotFixture(zone,mesh,warm=false){mesh.material=ceilingOff;mesh.userData.depotTube=true;depotFixtures[zone].push({mesh,lit:ceilingOn[warm?0:1]});return mesh;}
// Interior bounce is intentionally weak and fixed; directional light comes from real openings/fixtures.
const sky=new THREE.HemisphereLight('#d5e3ec','#514b43',.245);scene.add(sky);
function depotSpot(color,dist,angle){
 const light=new THREE.SpotLight(color,0,dist,angle,.62,2);scene.add(light,light.target);return light;
}

const doorDay=depotSpot('#dbeafa',8,.51);doorDay.position.set(.16,4.65,6.6);doorDay.target.position.set(.16,.25,2.6);

plane('floor',0,-.014,-9,14,26,-Math.PI/2);
plane('officeFloor',0,-.009,-1.11,13.75,9.55,-Math.PI/2);
plane('controlFloor',0,-.009,-9.15,13.75,6.45,-Math.PI/2);
bounds(-7,1.85,-9,.2,3.7,26,'metal');
// East wall in two segments: the gap at z -14.85..-12.35 (2.5 m, centro
// -13.6, alineado con el pasaje) es la puerta del Acto 2.
bounds(7,1.85,-18.425,.2,3.7,7.15,'metal');bounds(7,1.85,-3.675,.2,3.7,17.35,'metal');
bounds(-4.122,1.85,3.8,5.755,3.7,.2,'plaster');bounds(4.29,1.85,3.8,5.67,3.7,.2,'plaster');box(.16,3.18,3.8,2.84,1.03,.24,'#4c5d5f');bounds(-4.63,1.85,-21.9,4.55,3.7,.2,'metal');bounds(4.63,1.85,-21.9,4.55,3.7,.2,'metal');box(0,3.1,-21.92,4.6,1.16,.25,dark);
const ceiling=new THREE.Group();scene.add(ceiling);box(0,3.82,-9,14,.16,26,pearlCeiling,ceiling);
for(let z=2;z>-22;z-=3.7){
 box(0,3.53,z,13.8,.18,.19,dark,ceiling);
 for(let x of [-4.4,0,4.4]){
  box(x,3.39,z,1.72,.1,.22,dark2,ceiling);
  depotFixture(z>-5.9?'receiving':z>-12.4?'control':'dock',box(x,3.325,z,1.57,.035,.16,ceilingOff,ceiling),z>-5.9);
 }
}
for(let z=1.65;z>-19.6;z-=1.05)for(let x of [-1.65,1.65])box(x,.003,z,.04,.008,.66,accent);
for(let z of [0,-8.6,-16.5]){for(let x of [-4.8,4.8]){if(x>0&&z===-8.6)continue;box(x,2.68,z,3.1,.18,.13,dark);depotFixture(z===0?'receiving':z===-8.6?'printer':'dock',box(x,2.58,z,2.9,.06,.12,ceilingOff),z===0);}}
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

for(let x of [-5.7,5.7])for(let z of [-1.9,-7.8,-14.6,-19.5]){
 if(x>0&&z===-7.8)continue;box(x,1.87,z,.13,3.72,.17,'#597178');box(x,.45,z,.15,.7,.19,'#c3a34f');
}




for(let x of [-6.88,6.88])for(let z of [1,-3.9,-8.2,-10.6,-15.5,-19.5]){
 box(x,2.38,z,.1,.65,1.8,dark);box(x*.995,2.39,z,.035,.55,1.64,glow('#badadf',.77));
}
function desk(x,z){
 const _m=MAP_ON;if(_m){x=MX(x);z=MZ(z);MAP_ON=false;}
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
 MAP_ON=_m;
}
desk(-4.6,-3.15);desk(3.7,-9.37);
bounds(-5,1.14,-10.18,3.55,2.28,.26,'metal');bounds(5,1.6,-14.68,3.4,3.2,.22,'metal');
box(-3.35,1.4,-3.1,.034,1.05,2.2,glass);
function shelf(x,z){
 const _m=MAP_ON;if(_m){x=MX(x);z=MZ(z);MAP_ON=false;}
 for(let s of [-1,1])for(let d of [-1,1])box(x+s*.67,1,z+d*.48,.092,2,.11,'#3f535f');;
 for(let h of [.17,.88,1.58]){
 box(x,h,z,1.5,.085,1.12,'#575249',scene,h<.3);
 box(x,h-.003,z+.56,1.53,.080,.031,'#809397');
 box(x,h+.023,z+.579,1.47,.015,.009,'#b1c0bb');
 }
 MAP_ON=_m;
}
function packageAt(x,y,z,w=.55,h=.44,d=.49,c='#bb9765',parent=scene){
 if(MAP_ON&&parent===scene){x=MX(x);z=MZ(z);}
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
 const map=new THREE.CanvasTexture(c);if('colorSpace' in map)map.colorSpace=THREE.SRGBColorSpace;else map.encoding=THREE.sRGBEncoding;map.anisotropy=4;return new THREE.MeshBasicMaterial({map,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-3});
}
function labelPack(g,id,c,w,h,d,sideOnly=false){
 const material=cardTexture(id,'LOTE',c);
 // Acto 2: una sola etiqueta por cara visible (laterales de la cinta), sin tapa duplicada.
 const faces=sideOnly?[1,3]:[0,1,2,3];
 for(const k of faces){
  const f=new THREE.Mesh(new THREE.PlaneGeometry(k%2?d*.72:w*.72,h*.62),material);
  f.position.set(Math.sin(k*Math.PI/2)*(w/2+.012),.012,Math.cos(k*Math.PI/2)*(d/2+.012));f.rotation.y=k*Math.PI/2;g.add(f);
 }
 if(!sideOnly){
  const topLabel=new THREE.Mesh(new THREE.PlaneGeometry(w*.67,d*.49),material);
  topLabel.rotation.x=-Math.PI/2;topLabel.position.set(0,h*.5+.010,0);g.add(topLabel);
 }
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
 if(MAP_ON){x=MX(x);z=MZ(z);}
 const p=new THREE.Group();p.position.set(x,y,z);p.rotation.y=yaw;scene.add(p);
 box(0,0,0,w,h,.032,'#27383f',p);
 const cv=document.createElement('canvas');cv.width=820;cv.height=Math.max(180,Math.round(820*h/w));
 const g=cv.getContext('2d'),H=cv.height;
 g.fillStyle=bg;g.fillRect(0,0,820,H);g.strokeStyle='#9ca6a0';g.lineWidth=4;g.strokeRect(3,3,814,H-6);
 g.fillStyle=accent;g.fillRect(0,0,13,H);
 g.textBaseline='middle';g.fillStyle=accent;g.font='850 '+Math.round(H*.135)+'px system-ui';g.fillText(code,32,H*.23,738);
 g.fillStyle='#203638';g.font='880 '+Math.round(H*.25)+'px system-ui';g.fillText(title,31,H*(detail?.49:.64),755);
 if(detail){g.fillStyle='#435657';g.font='650 '+Math.round(H*.128)+'px system-ui';g.fillText(detail,33,H*.78,744);}
 const t=new THREE.CanvasTexture(cv);if('colorSpace' in t)t.colorSpace=THREE.SRGBColorSpace;else t.encoding=THREE.sRGBEncoding;t.anisotropy=4;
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
 if(MAP_ON){x=MX(x);z=MZ(z);}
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

wallPlate({x:.16,y:2.84,z:4.00,w:2.34,h:.39,code:'AURORA / ACCESO PRINCIPAL',title:'Entrada de personal',accent:'#285b61'});
wallPlate({x:.16,y:2.82,z:3.59,w:1.82,h:.34,yaw:Math.PI,code:'01 / RECEPCIÓN',title:'Acceso principal',accent:'#285b61'});

// Sector lateral de Recepción que antes estaba vacío: mobiliario fuera del eje de circulación.
function visitorChair(x,z){
 const _m=MAP_ON;if(_m){x=MX(x);z=MZ(z);MAP_ON=false;}
 const seat='#446870',edge='#293e43';
 box(x,.47,z,.64,.12,.61,seat,scene,true);
 box(x+.29,.78,z,.12,.59,.63,seat);
 for(const dx of [-.245,.245])for(const dz of [-.24,.24])box(x+dx,.235,z+dz,.058,.44,.056,edge);
 box(x,.64,z-.305,.66,.050,.045,'#9d8b6d');box(x,.64,z+.305,.66,.050,.045,'#9d8b6d');
 MAP_ON=_m;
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
const badgeScreen=new THREE.Mesh(new THREE.PlaneGeometry(.13,.102),cardTexture('04','DESPACHO','#235a6a'));badgeScreen.rotation.x=-Math.PI/2;badgeScreen.position.set(.24,-.166,-.57); 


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
const sheetTex=new THREE.CanvasTexture(sheetCanvas);if('colorSpace' in sheetTex)sheetTex.colorSpace=THREE.SRGBColorSpace;else sheetTex.encoding=THREE.sRGBEncoding;sheetTex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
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
const dockCtx=dockCanvas.getContext('2d'),dockTex=new THREE.CanvasTexture(dockCanvas);if('colorSpace' in dockTex)dockTex.colorSpace=THREE.SRGBColorSpace;else dockTex.encoding=THREE.sRGBEncoding;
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
const down=V(0,1,0),_alignDir=V(0,0,0);
function align(q,a,b){q.position.copy(a).add(b).multiplyScalar(.5);_alignDir.copy(b).sub(a);const len=Math.max(.001,_alignDir.length());q.scale.y=len;q.quaternion.setFromUnitVectors(down,_alignDir.multiplyScalar(1/len));}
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
const beacon=new THREE.PointLight('#ffbd71',.32,3.05);beacon.position.set(0,2.5,-20.9);scene.add(beacon);box(0,2.62,-21.31,.43,.13,.094,glow('#f6be62'));
const glove='#283945';const handRig=new THREE.Group();camera.add(handRig);
let scanner=box(.24,-.247,-.56,.20,.13,.3,'#324a50',handRig);
box(.24,-.176,-.58,.136,.011,.14,glow('#bbdca0',.65),handRig);box(.24,-.17,-.62,.09,.008,.034,glow('#d2ffb0'),handRig);
handRig.add(badgeScreen);let wrist=box(.29,-.31,-.45,.2,.16,.23,glove,handRig);wrist.rotation.z=-.23;
for(let i=0;i<4;i++)box(.174+i*.043,-.215,-.446,.037,.04,.09,'#58646c',handRig);
let phase=0,clock=0,yaw=0,px=.18,pz=6.38, headPitch=-.023, bob=0, v=0, turn=0, nextSub=0, walking=0, swing=0, paused=true, over=false, touchX=null;
const PERSONAL=1.48;
let attempt=0,dockState='ready',dockAt=0,hintAt=0,hintIndex=0;
let badge=false,selection=false,scanAt=-100,visualRoute=null,display27='en-espera',display72='recepcion',focusYaw=null,resultAt=0;
const contact72=V(lane72,loadY-.07,-17.72),ready72=V(lane72,loadY-.07,loadZ), reject72=V(lane72,loadY-.07,-19.61), park72=V(retX,.68,loadZ),out27=V(lane27,.83,-23.60);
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
function refreshMonitors(){ACT.monitorDirty=true;} // coalescido: se dibuja en perfTick, nunca apilado con una activación
function refreshMonitorsNow(){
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
   ['Verificá el cierre','Confirmá el 27 en el camión y el 72 en Retención R-01. No informes una entrega sin evidencia de recepción.'],
   ['Salí al piso de trabajo','Cerrado el despacho, la puerta lateral se abre. Seguí la ruta turquesa: primero presentate con Omar y después andá a Depósito con Batán.'],
   ['Escaneá y ruteá','Escaneá cada lote bajo el arco, revisá el manifiesto con Sofi y recién ahí activá el desviador en el lector: la caja viaja por la cinta continua, la curva y el ramal, sin salir de los rodillos. Frágil va con cinta lenta; pesado, por el ramal ancho con ayuda de Tito; refrigerado, por el túnel de frío y contra reloj. Si el ramal está ocupado, el sensor ámbar la hace acumular detrás. Confirmá cada llegada con E. Los puentes móviles de cinta se levantan para el paso peatonal y el carril del autoelevador se cruza solo por la cebra, con luz verde.']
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
 const english=window.jtDepotEnglish;
 const rows=[['ID','Simulated time','Area','Owner','Lot','Event','Status','Evidence'],...journal.map(e=>[e.id,e.time,english(e.area),english(e.who),e.lot,english(e.label),english(e.status),english(e.why)])];
 const uri=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(r=>r.map(csvCell).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
 const a=document.createElement('a');a.href=uri;a.download='Aurora-'+shiftId()+'-shift-log.csv';a.click();setTimeout(()=>URL.revokeObjectURL(uri),2000);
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

const goal=['Acercate a Batán en Recepción.','Andá a Control y revisá la planilla.','Andá al lector del muelle.','Despacho cerrado.','Salí por la puerta al piso de trabajo.','Presentate con Omar.','Cerrá el turno con Omar.'];
const area=['01 / RECEPCIÓN','02 / CONTROL','03 / MUELLE 04','04 / PISO DE TRABAJO'];
function setPhase(n){phase=n;applyAct2Textures();hintIndex=0;hintAt=clock+9;if(n<4)U('goal').textContent=goal[n];document.body.dataset.phase=n;}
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
 keys.clear();paused=true;modalMode=mode;const el=U('panel');el.dataset.mode=mode;el.setAttribute('aria-label',mode==='sheet'?'Leer planilla':title);if(mode!=='sheet')el.removeAttribute('aria-describedby');U('eyebrow').textContent=eye;U('title').textContent=title;U('body').replaceChildren(...new DOMParser().parseFromString(body,'text/html').body.childNodes);U('actions').replaceChildren();
 for(let [t,f,a] of buttons){let b=document.createElement('button');b.textContent=t;if(a)b.className='alt';b.onclick=f;U('actions').appendChild(b);}
 if(!el.open)el.showModal();
}
function dismiss(){if(U('panel').open)U('panel').close();paused=false;modalMode='';try{document.activeElement?.blur?.();canvas.focus?.();}catch{}}
let _voiceCache=null,_voiceTried=false,_speakToken=0;
function speakLocal(text){
 text=window.jtDepotEnglishSpeech(text); if(!text)return;
 // Diferida y con voz cacheada: la síntesis nunca bloquea una transición
 // (fin de diálogo de Omar incluido). Si el diálogo cerró, no habla.
 const token=++_speakToken;
 setTimeout(()=>{
  try{
   if(token!==_speakToken||!soundOn||!('speechSynthesis' in window))return;
   if(!_voiceTried){_voiceTried=true;_voiceCache=speechSynthesis.getVoices().filter(v=>v.localService&&/^en(?:[-_]|$)/i.test(v.lang)).sort((a,b)=>Number(/^en[-_]US$/i.test(b.lang))-Number(/^en[-_]US$/i.test(a.lang)))[0]||null;}
   if(!_voiceCache)return;
   speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.voice=_voiceCache;u.lang=_voiceCache.lang;u.rate=.91;u.pitch=.88;u.volume=.9;speechSynthesis.speak(u);
  }catch{}
 },0);
}
function endAdvice(){_speakToken++;try{window.speechSynthesis?.cancel()}catch{}}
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
 renderer.setPixelRatio(PERF.ratio||Math.min(devicePixelRatio||1,1.5));PERF.sizeW=0;size();
 if(location.hash==='#qa'){try{const p=ctx.getImageData(0,0,n,n).data;let different=0;for(let i=0;i<p.length;i+=16){if(p[i]!==p[0]||p[i+1]!==p[1]||p[i+2]!==p[2])different++;}art.dataset.meshPixels=String(different);}catch{}}
}
function paintDialogue(){
 if(!conversation)return;
 const n=conversation.index,entry=conversation.lines[n];
 U('talkLine').textContent=entry;U('talkCount').textContent=(n+1)+' / '+conversation.lines.length;
 const nameEl=U('talkNameText');if(nameEl)nameEl.textContent=conversation.name||'Batán';
 const portraitEl=document.querySelector('.talkPortrait'),isBatan=(conversation.name||'Batán')==='Batán';
 if(portraitEl)portraitEl.style.display=isBatan?'':'none';
 U('talk').style.gridTemplateColumns=isBatan?'':'minmax(0,1fr)';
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
function startTalk(lines,after,kind='chat',last='Continuar',name='Batán'){
 keys.clear();v=turn=0;U('subtitle').hidden=true;nextSub=0;
 conversation={kind,lines,after,index:0,last,name};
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
  setPhase(2);jtMapStep('depSheet');walkNpc([[.7,-10.9],[.7,-14.25],[.88,-16.99]]);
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
 if(U('panel').open)U('panel').close();stopTalk();resetDirector();resetJournal();resetAct2();resetFloorPlus();perfReset();arrival=null;responseAt=0;inspectMix=0;px=.18;pz=6.38;yaw=0;headPitch=-.023;resetAccess();resetOffice();v=turn=walking=swing=0;over=badge=selection=false;readerAnnounced=false;readerCueUntil=0;hoverLot=null;flashPick=null;attempt=0;focusYaw=null;visualRoute=null;resultAt=0;U('showClose').hidden=true;U('showClose').textContent='Ver cierre';scanAt=-100;setPhase(0);setDockState('ready');setVisuals('en-espera','recepcion');
 U('role').dataset.active='false';U('role').textContent='AUXILIAR DE DESPACHO · SIN FICHAR';U('goal').textContent='Entrá por la puerta de Recepción.';pkg27.position.set(lane27,loadY,loadZ);stopArm.rotation.z=-1.25;
 npc={x:-.75,z:-2.3,a:Math.PI,travel:null,bend:0,carry:0,delivered:false,stroll:0};parcel.position.set(-.75,.245,-2.90);parcel.rotation.set(0,0,0);shutter.position.y=0;gate.visible=false;U('subtitle').hidden=true;
 modal('intro','JOBTREE WORLD /  ESCENA 01','Último turno','<p>Sos el auxiliar de despacho. Batán prepara las cajas; vos cotejás las etiquetas con la planilla y autorizás qué se carga en el camión 04.</p><p><b>W / S</b> caminar · <b>A / D</b> girar · <b>E</b> interactuar.<br>También podés arrastrar para mirar o usar los botones.</p>',[['Entrar al turno',()=>{begin();prepareAct2Textures();jtMapStep('depStart');}]]);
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

function currentTarget(){if(canPick())return lotTarget();if(phase>=4)return act2Target();return phase===0?(badge?{x:npc.x,z:npc.z,y:2.05,r:2.65,name:'Hablar con Batán'}:clockTarget):phase===1?boardTarget:phase===2?{...dockTarget,name:dockState==='denied'?'Reactivar lector de despacho':'Activar lector de despacho',locked:!readerReady()}:null;}
function target(){
 const t=currentTarget();
 if(!t||t.locked)return null;
 const dx=t.x-px,dz=t.z-pz,d=Math.hypot(dx,dz);
 if(d>t.r)return null;
 // Acto 2: dentro del radio generoso, E funciona sin importar la puntería exacta.
 if(d>.85&&!t.act2&&Math.abs(angleWrap(Math.atan2(-dx,-dz)-yaw))>1.02)return null;
 return t;
}
function doAction(force=false){
 if(paused||conversation||entryBusy()||visualRoute||highShot())return;
 let t=target();
 if(!t&&force&&phase>=4){const c=currentTarget();if(c&&!c.locked&&Math.hypot(c.x-px,c.z-pz)<=(c.r||2.7)+1.0)t=c;}
 if(!t){if(optionalAction())return;if(phase>=4&&typeof a2LockedHint==='function')a2LockedHint();return;}
 if(t.act2){act2Action(t);return;}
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
 setPhase(3);jtMapStep('depChoice');over=true;resultAt=0;U('goal').textContent='Seguí el recorrido de las dos cajas.';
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
   openAct2Door();
  }
 }
}
function moveNpc(dt){
 // Batán no viaja durante la entrada segura: su caminata arranca tras Omar.
 if(entrySafe())return;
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
    // Repath máx. 2 Hz: bloqueado, espera quieto en vez de recalcular por frame.
    if(clock-(base.repathAt||0)<.5)return;
    base.repathAt=clock;
    const angle=Math.atan2(vz,vx), candidates=(base.side===-1?[-1,1]:[1,-1]).flatMap(k=>[.63,1.14,1.60,2.02,2.65,Math.PI].map(q=>[angle+k*q,k]));
    const opts=candidates.map(([ang,k])=>[npc.x+Math.cos(ang)*step,npc.z+Math.sin(ang)*step,k]).filter(([x,z])=>clear(x,z)&&(Math.hypot(x-px,z-pz)>=PERSONAL||Math.hypot(x-px,z-pz)>cur+.001));
    if(!opts.length)return;
    [nx,nz,base.side]=opts[0];vx=nx-npc.x;vz=nz-npc.z;
   }else if(cur>PERSONAL+.28){base.side=0;}
   npc.x=nx;npc.z=nz;const wantA=Math.atan2(vx,vz);npc.a+=angleWrap(wantA-npc.a)*Math.min(1,dt*8);if(Math.sin(npc.a)*vx+Math.cos(npc.a)*vz<0.9*Math.hypot(vx,vz))npc.a=wantA;npc.stroll+=step;

  }
 }else if(phase===0&&npc.carry!==1){
  npc.bend+=dt;
  if(npc.bend>=.72&&npc.carry===0)npc.carry=2;
  if(npc.bend>=1.45){npc.carry=1;npc.bend=0;}
 }else if(phase===2&&npc.bend>0){
  npc.bend+=dt;
  if(npc.bend>=.83&&npc.carry===1){npc.carry=0;npc.delivered=true;jtMapStep('depBatan');sound('box');parcel.position.copy(contact72);parcel.rotation.y=0;setVisuals('en-espera','en-espera');}
  if(npc.delivered)parcel.position.lerpVectors(contact72,ready72,soft((npc.bend-.83)/.57));
  if(npc.bend>1.4){npc.bend=0;if(npc.delivered&&!npc.steppedAside){npc.steppedAside=true;walkNpc([[1.57,-16.97],[2.58,-17.12]]);}}
 }else if(phase===0){
  const facing=conversation?.kind==='chat'&&conversation.lines.length>1?Math.atan2(px-npc.x,pz-npc.z):-.24;
  npc.a+=angleWrap(facing-npc.a)*Math.min(1,dt*(shot?.kind==='face'?5:.8));
 }else if(phase>=4){
  const batanPaso=a2&&a2.sub==='batan-intro';
  const pd=Math.hypot(px-npc.x,pz-npc.z);
  const facing=batanPaso?(pd<6?Math.atan2(px-npc.x,pz-npc.z):.18):(pd<3.4?Math.atan2(px-npc.x,pz-npc.z):2.6);
  npc.a+=angleWrap(facing-npc.a)*Math.min(1,dt*2.2);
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
 character.position.set(npc.x,0,npc.z);character.rotation.y=npc.a;character.visible=(a2&&a2.sub==='batan-intro')||highShot()||Math.hypot(npc.x-px,npc.z-pz)>1.06;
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
function inAct2Area(x,z){return (x>6.6&&x<10.65&&z>-15.02&&z<-12.18)||(x>=10.4&&x<38.28&&z>-28.72&&z<-2.53);}
function blocked(x,z){
 const inA2=inAct2Area(x,z);
 if(!inA2&&(x<-6.72||x>6.72||z>7.78||z<-21.4))return true;
 if(act2Door<.72&&Math.abs(x-7)<.34&&Math.abs(z+13.6)<.96)return true;
 // El NPC objetivo del paso (Omar en Paso 2 y en el cierre) nunca bloquea:
 // se lo puede rodear o atravesar hasta el anillo.
 if(act2Workers.some(w=>w.name!=='Tito'&&!(w.name==='Omar'&&a2&&(a2.sub==='omar-intro'||a2.sub==='omar-close'))&&Math.hypot(x-w.x,z-w.z)<.40&&Math.hypot(x-w.x,z-w.z)<Math.hypot(px-w.x,pz-w.z)-1e-4))return true;
 if(Math.hypot(x-act2Fork.x,z-act2Fork.z)<.85&&Math.hypot(x-act2Fork.x,z-act2Fork.z)<Math.hypot(px-act2Fork.x,pz-act2Fork.z)-1e-4)return true;
 // Puentes móviles de cinta: cerrados solo mientras pasa una caja; si ya estás adentro, podés salir.
 if(convBlock.some(b=>b.closed()&&x>b.x1-.2&&x<b.x2+.2&&z>b.z1-.2&&z<b.z2+.2&&!(px>b.x1-.2&&px<b.x2+.2&&pz>b.z1-.2&&pz<b.z2+.2)))return true;
 return (z>accessZ+.14&&Math.abs(x)>3.43)||entryBlocked(x,z)||obstacles.some(b=>x>b[0]-.24&&x<b[1]+.24&&z>b[2]-.24&&z<b[3]+.24)||(Math.hypot(x-npc.x,z-npc.z)<PERSONAL&&Math.hypot(x-npc.x,z-npc.z)<Math.hypot(px-npc.x,pz-npc.z)-1e-4&&!(a2&&a2.sub==='batan-intro'));
}
const routeLayer=U('routeLayer'),routeCtx=routeLayer.getContext('2d');let routeOnScreen=0;
const _fwd=V(0,0,0),_proj=V(0,0,0),_chev=[[-.20,.10],[0,-.17],[.20,.10],[.12,.14],[0,.02],[-.12,.14]],_poly=[0,0,0,0,0,0,0,0,0,0,0,0];
function drawFloorGuide(on,now,routeArr,pulse=false){
 // 30 Hz (15 Hz en modo seguro): entre redibujos queda la pintura anterior.
 // Solo por tiempo: una ruta nueva no fuerza redibujo fuera de cadencia.
 if(on&&routeArr&&now-PERF.guideAt<(PERF.safe?66:33))return;
 if(!on&&PERF.guideRoute===null)return; // ya está limpia: no borrar por frame
 PERF.guideAt=now;PERF.guideRoute=on?routeArr:null;
 const W=routeLayer.width,H=routeLayer.height;routeOnScreen=0;routeCtx.clearRect(0,0,W,H);if(!on||!routeArr||routeArr.length<2)return;
 camera.getWorldDirection(_fwd);
 let count=0;const start=(phase===0&&badge?1.0:1.25)+(reduceMotion?0:((now*(pulse?.0016:.00095))%1.05));
 const scale=pulse?1.55:1.35;
 for(let d=start;d<14.5;d+=1.05){
  const at=atDist(routeArr,d);if(!at)break;const x=at[0],z=at[1],a=at[2],dx=x-camera.position.x,dz=z-camera.position.z;
  if(dx*_fwd.x+dz*_fwd.z<.52)continue;
  // Mark only visible floor; never paint the route through a solid wall.
  let hidden=false;const len=Math.hypot(dx,dz);
  for(let k=.4;k<len-.25;k+=.28){const f=k/len,xx=camera.position.x+dx*f,zz=camera.position.z+dz*f;
   // Solo obstáculos de la celda espacial del punto, no todos.
   const near=PERF.grid?PERF.grid.get(Math.floor(xx/2)+','+Math.floor(zz/2)):null;
   const hit=near?near.some(i=>{const b=obstacles[i];return xx>b[0]&&xx<b[1]&&zz>b[2]&&zz<b[3];}):!PERF.grid&&obstacles.some(b=>xx>b[0]&&xx<b[1]&&zz>b[2]&&zz<b[3]);
   if(hit){hidden=true;break;}}
  if(hidden)continue;
  const c=Math.cos(a),si=Math.sin(a);let off=true;
  for(let i=0;i<6;i++){const u=_chev[i][0]*scale,v=_chev[i][1]*scale;_proj.set(x+u*c+v*si,.031,z-u*si+v*c).project(camera);const o=lensOutput(_proj.x,_proj.y);_poly[i*2]=(o[0]+1)*W*.5;_poly[i*2+1]=(1-o[1])*H*.5;if(_poly[i*2]>=0&&_poly[i*2]<=W&&_poly[i*2+1]>=0&&_poly[i*2+1]<=H)off=false;}
  if(off)continue;
  routeCtx.beginPath();for(let i=0;i<6;i++)i?routeCtx.lineTo(_poly[i*2],_poly[i*2+1]):routeCtx.moveTo(_poly[i*2],_poly[i*2+1]);routeCtx.closePath();
  routeCtx.lineJoin='round';routeCtx.strokeStyle='#102e3a';routeCtx.lineWidth=pulse?8:6;routeCtx.stroke();routeCtx.fillStyle=pulse?'#a8fff4':'#54f2df';routeCtx.fill();routeCtx.strokeStyle='#e2fffb';routeCtx.lineWidth=1.4;routeCtx.stroke();count++;
 }
 routeOnScreen=count;if(location.hash==='#qa')canvas.dataset.route=String(count);
}
const GRID=.38,X0=-6.4,Z0=-21.1,NX=35,NZ=77;
function loc(i){return [X0+(i%NX)*GRID,Z0+Math.floor(i/NX)*GRID];}
function cell(x,z){return clamp(Math.round((z-Z0)/GRID),0,NZ-1)*NX+clamp(Math.round((x-X0)/GRID),0,NX-1);}
function clear(x,z){const inA2=inAct2Area(x,z);return ((x>=-6.62&&x<=6.62&&z>=-21.26&&z<=7.74&&(z<accessZ+.14||Math.abs(x)<3.38))||inA2)&&!(act2Door<.72&&Math.abs(x-7)<.4&&Math.abs(z+13.6)<1.0)&&!obstacles.some(([a,b,c,d])=>x>a-.33&&x<b+.33&&z>c-.33&&z<d+.33);}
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
const _at=[0,0,0];
function atDist(routeArr,d){for(let i=1;i<routeArr.length;i++){const a=routeArr[i-1],b=routeArr[i],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);if(len<.001)continue;if(d<=len){_at[0]=a[0]+dx*d/len;_at[1]=a[1]+dz*d/len;_at[2]=Math.atan2(-dx,-dz);return _at;}d-=len;}return null;}
let _objPainted='';
function paintObjectiveCard(stepText,goalText,metaText){
 // Sin caché ciega: si otro código tocó el DOM, la tarjeta se re-sincroniza entera.
 const s=U('objStep'),m=U('objMeta'),g=U('goal');
 const key=stepText+'|'+goalText+'|'+metaText;
 if(key===_objPainted&&s&&s.textContent===stepText&&m&&m.textContent===metaText&&g.textContent===goalText)return;
 _objPainted=key;
 if(s)s.textContent=stepText;if(m)m.textContent=metaText;
 if(g.textContent!==goalText)g.textContent=goalText;
}
function guides(now){
 const prompt=U('target'),hint=U('headingCue'),best=target(),objective=currentTarget(),w=innerWidth,h=innerHeight;
 const picking=phase===1&&!paused;
 highFrame.visible=goldFloor.visible=paperPad.visible=picking&&!conversation;
 shine.opacity=picking?.79+.21*Math.sin(now*.0035):0;goldFloor.material.opacity=.72+.28*Math.sin(now*.0035);
 paperGlow.intensity=picking&&!conversation?1.22+.18*Math.sin(now*.0035):0;
 if(location.hash==='#qa')canvas.dataset.paperCue=String(highFrame.visible);
 // Acto 2: la tarjeta siempre dice paso, acción, destino y distancia.
 let a2info=null,a2route=null,a2dist=0;
 if(phase>=4&&typeof a2Objective==='function'){
  a2info=a2Objective();
  // Durante follow/returning/scanning no hay BFS: marcador simple en el fin
  // del ramal y distancia recta. La ruta turquesa vuelve al confirmar.
  const noRoute=a2info&&['follow','returning','scanning'].includes(a2info.sub);
  if(a2info&&a2info.dest&&!a2info.free&&!noRoute){a2route=a2RouteTo(a2info.dest,a2info);a2dist=a2route&&a2route.length>1?routeLength(a2route):Math.hypot(a2info.dest[0]-px,a2info.dest[1]-pz);}
  else if(a2info&&a2info.dest)a2dist=Math.hypot(a2info.dest[0]-px,a2info.dest[1]-pz);
  const crossWait=!!a2info&&!a2info.free&&crossLightRed&&a2route&&Math.hypot(px-28.6,pz+15.8)<3.4&&a2route.some(p=>p[0]>29.05&&p[1]>-16.5&&p[1]<-15.1);
  if(a2info)paintObjectiveCard(a2info.free?'ACTO 2 · TURNO CERRADO':'ACTO 2 · PASO '+a2info.step+'/12',crossWait?'Esperá: autoelevador cruzando':a2info.text,a2info.free?'':crossWait?'Cruce peatonal · luz roja · '+a2info.targetName+' · '+a2dist.toFixed(1).replace('.',',')+' m':(a2info.meta?a2info.meta+' · ':'')+a2info.targetName+' · '+a2dist.toFixed(1).replace('.',',')+' m');
  updateA2Ring(a2info,now);
 }else paintObjectiveCard('',U('goal').textContent,'');
 if(entryBusy()||conversation||selection||visualRoute||highShot()||shot?.kind==='dock-sweep'||shot?.kind==='deposit'||!objective||paused){drawFloorGuide(false,now,null);prompt.hidden=true;hint.hidden=true;return;}
 camera.updateMatrixWorld();
 prompt.hidden=!best;
 if(best){
  const txt=(best.key||'E')+' · '+best.name, punch=phase===0&&!badge;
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
 if(phase>=4){
  const dest=a2info?.dest;
  const angle=dest?angleWrap(Math.atan2(-(dest[0]-px),-(dest[1]-pz))-yaw):0;
  hint.hidden=!dest||!!best||Math.abs(angle)<.62||a2dist<2.2;
  if(!hint.hidden){const side=angle>0?'left':'right';hint.dataset.side=side;hint.textContent=Math.abs(angle)>2.6?'↩':side==='left'?'‹':'›';}
  const showRoute=!!a2route&&!best&&!['follow','returning','scanning'].includes(a2info.sub);
  drawFloorGuide(showRoute,now,a2route,!!a2info&&clock<a2info.pulseUntil);
  return;
 }
 let dest=phase===0?(badge?[npc.x+.5,npc.z+.62]:[clockTarget.x,clockTarget.z+.85]):phase===1?[2.28,-8.17]:phase===4?[6.2,-13.6]:[-1.50,-15.5];
 if(phase>0&&!guidedClear(...dest)){const options=phase===1?[[1.51,-8.05],[2.5,-7.95],[2.14,-9.74]]:[[-1.72,-15.4],[-2.06,-15.78],[.09,-15.93]];
 dest=options.find(p=>guidedClear(...p))??dest;}

 const key=phase+':'+cell(px,pz)+':'+cell(...dest)+':'+(phase===0?'':cell(npc.x,npc.z));
 if(routeKey!==key||clock-lastRoute>.36||clock<lastRoute){route=course(px,pz,...dest);routeKey=key;lastRoute=clock;}
 const first=atDist(route,1.4)??atDist(route,.6),nearLocked=objective.locked&&Math.hypot(px-dockTarget.x,pz-dockTarget.z)<3.2,pathNeeded=!nearLocked&&!best&&route.length>1;
 const lead=first??[objective.x,objective.z];
 const angle=angleWrap(Math.atan2(-(lead[0]-px),-(lead[1]-pz))-yaw);
 hint.hidden=nearLocked||!!best||Math.abs(angle)<.93;
 if(!hint.hidden){const side=angle>0?'left':'right';hint.dataset.side=side;hint.textContent=side==='left'?'‹':'›';}
 drawFloorGuide(pathNeeded,now,route);

}
U('target').onclick=()=>doAction();

function step(dt){
 clock+=dt;tickAccess(dt);stageEntry(dt);moveNpc(dt);animateDispatch(dt);updateReader();tickAct2(dt);
 if(pz>accessZ+.25&&phase===0&&!badge&&!arrival)U('goal').textContent='Entrá por la puerta de Recepción.';
 if(selection&&!canPick()){selection=false;document.body.dataset.selecting='false';hoverLot=null;if(phase===2)U('goal').textContent=goal[2];} const boxShot=shot?.kind==='followBox'&&!shot.fading;
 // El follow nunca bloquea el input: cualquier tecla de movimiento (incluso
 // ya sostenida al activar el desviador) devuelve la cámara al instante.
 if(boxShot&&['KeyW','KeyA','KeyS','KeyD'].some(k=>keys.has(k)))releaseShot();
 const wanted=entryBusy()||conversation||highShot()?0:(keys.has('KeyW')?1:0)-(keys.has('KeyS')?1:0),spin=entryBusy()||conversation||highShot()?0:(keys.has('KeyA')?1:0)-(keys.has('KeyD')?1:0);
 v=lerp(v,wanted*2.78,Math.min(1,dt*13));turn=lerp(turn,spin*1.8,Math.min(1,dt*11));
 if(spin)focusYaw=null;
 if(focusYaw!==null){const diff=angleWrap(focusYaw-yaw);yaw+=diff*Math.min(1,dt*3.2);if(Math.abs(diff)<.025)focusYaw=null;}
 // Subpasos en tirones: el input W no se pierde ni choca de una contra la pared.
 const subSteps=Math.max(1,Math.ceil(dt/.033)),sdt=dt/subSteps;
 for(let s=0;s<subSteps;s++){
  yaw+=sdt*turn;
  const x=px-Math.sin(yaw)*v*sdt,z=pz-Math.cos(yaw)*v*sdt;
  if(!blocked(x,pz))px=x;if(!blocked(px,z))pz=z;
 }
 bob+=dt*Math.abs(v)*5.5;swing=lerp(swing,Math.abs(v)/2.78,Math.min(1,dt*7));
 if(wanted&&Math.abs(v)>.5&&clock>nextStep){sound('step');nextStep=clock+.34;}
 if(dockState==='denied'){
  const t=clock-dockAt;beacon.intensity=.32+.48*Math.max(0,Math.sin(t*7));floorStop.material.opacity=.50+.35*Math.max(0,Math.sin(t*7));
 }else beacon.intensity=.32;
 guideTalk();

 tickDirector();
 U('where').textContent=px>=10.4?area[3]:px>6.85?'04 / PASAJE':pz>accessZ+.18?'00 / ACCESO':area[pz<-12.4?2:pz<-5.9?1:0];
 
 if(nextSub&&clock>nextSub){nextSub=0;U('subtitle').hidden=true;}
 if(resultAt&&clock>=resultAt){resultAt=0;if(phase===4)U('showClose').hidden=false;}
}
function showDispatchClose(){
 if(U('showClose').hidden||paused)return;
 if(phase>=6){showAct2Report();return;}
 if(phase>=4){
  perfStartWarmup();
  modal('end','ACTO 1 CERRADO','Despacho completo',(attempt?'<p>El 27 está en el camión. El 72 quedó en Retención. Se registraron '+attempt+' intentos bloqueados.</p>':'<p>El 27 está en el camión. El 72 quedó en Retención.</p>')+'<p>Pero el turno no terminó: se abrió la puerta lateral. Del otro lado está todo el equipo trabajando y entraron cinco lotes nuevos a Depósito.</p>',[['Continuar al piso de trabajo',()=>{dismiss();U('showClose').hidden=true;focusYaw=Math.atan2(px-7,pz+13.6);startShot('door');}],['Seguir recorriendo',dismiss,true],['Volver a jugar',restart,true]]);
  return;
 }
 modal('end','FIN DEL TURNO','Despacho completo',attempt?'<p>El 27 está en el camión. El 72 quedó en Retención. Se registraron '+attempt+' intentos bloqueados.</p>':'<p>El 27 está en el camión. El 72 quedó en Retención.</p>',[['Volver a jugar',restart],['Seguir recorriendo',dismiss,true]]);
}
U('showClose').onclick=showDispatchClose;
function action(code){if(code==='KeyE'||code==='KeyF')doAction();}
const relevant=['KeyA','KeyD','KeyW','KeyS','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyE','KeyF'];
const codeMap={ArrowUp:'KeyW',ArrowDown:'KeyS',ArrowLeft:'KeyA',ArrowRight:'KeyD'};
window.addEventListener('keydown',e=>{
 const code=codeMap[e.code]||e.code;
 if(['KeyA','KeyD','KeyW','KeyS'].includes(code)&&e.target instanceof HTMLButtonElement)e.target.blur();
 if(e.code==='Escape'&&shot&&!shot.fading){e.preventDefault();if(arrival){arrival=null;U('goal').textContent=pz>accessZ?'Entrá por la puerta de Recepción.':'Fichá con tu credencial para iniciar el turno.';}releaseShot();return;}
 // Cualquier tecla de movimiento devuelve el control de cámara al instante:
 // ninguna toma guiada (puerta, vistazo al objetivo) puede trabar el WASD.
 if(!paused&&!entryBusy()&&!conversation&&['KeyA','KeyD','KeyW','KeyS'].includes(code)&&!highShot()&&!e.repeat&&shot){if(shot?.kind==='punch')headPitch=-.023;releaseShot();}
 if(conversation){
  if(e.code==='Space'||e.code==='Enter'||e.code==='NumpadEnter'){e.preventDefault();if(!e.repeat)nextTalk();}
  else if(e.code==='Escape'){e.preventDefault();if(conversation.kind==='paper')stopTalk();}
  else if(relevant.includes(e.code))e.preventDefault();
  return;
 }
 if(!paused&&e.code==='Enter'&&!U('showClose').hidden){e.preventDefault();if(!e.repeat)showDispatchClose();return;}
 if(paused||!relevant.includes(e.code))return;e.preventDefault();if(entryBusy())return;if(!e.repeat)action(code);keys.add(code);
});
window.addEventListener('keyup',e=>keys.delete(codeMap[e.code]||e.code));window.addEventListener('blur',()=>keys.clear());
for(let b of U('controls').querySelectorAll('button')){
 b.addEventListener('pointerdown',e=>{if(paused||conversation||entryBusy())return;e.preventDefault();if(!highShot()&&shot&&['KeyA','KeyD','KeyW','KeyS'].includes(b.dataset.key)){if(shot?.kind==='punch')headPitch=-.023;releaseShot();}b.setPointerCapture(e.pointerId);action(b.dataset.key);keys.add(b.dataset.key);});
 for(let ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>keys.delete(b.dataset.key));
 b.addEventListener('click',e=>{if(!paused&&!conversation&&e.detail===0)action(b.dataset.key);});
}
canvas.addEventListener('pointerdown',e=>{
 if(paused||conversation||entryBusy())return;
 canvas.focus?.();
 pointerAt=[e.clientX,e.clientY];pointerMoved=false;touchX=e.clientX;
 canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove',e=>{
 if(!pointerAt){hoverPoint=[e.clientX,e.clientY];hoverLot=hitParcel(e.clientX,e.clientY);canvas.style.cursor=(hoverLot||a2ClickHit(e.clientX,e.clientY))?'pointer':'default';return;}
 if(Math.hypot(e.clientX-pointerAt[0],e.clientY-pointerAt[1])>8)pointerMoved=true;
 if(!pointerMoved||paused||conversation||highShot())return;
 if(shot?.kind==='punch')headPitch=-.023;releaseShot();focusYaw=null;yaw-=(e.clientX-touchX)*.006;touchX=e.clientX;hoverLot=null;
});
canvas.addEventListener('pointerup',e=>{
 if(pointerAt&&!pointerMoved){
  // Tocar la caja/lector/persona del paso actual = misma acción que E.
  if(a2ClickHit(e.clientX,e.clientY))doAction(true);
  else{const lot=hitParcel(e.clientX,e.clientY);if(lot)pick(lot);}
 }
 pointerAt=null;touchX=null;
});
for(let ev of ['pointercancel','lostpointercapture','pointerleave'])canvas.addEventListener(ev,()=>{pointerAt=null;touchX=null;hoverPoint=null;hoverLot=null;canvas.style.cursor='default';});
U('panel').addEventListener('cancel',e=>{e.preventDefault();if(modalMode==='sheet'||modalMode==='dock'||modalMode==='sidecard'){endAdvice();dismiss();}});
function fuse(parent,skip=new Set()){
 const groups=new Map();
 for(const mesh of parent.children){if(!mesh.isMesh||skip.has(mesh)||mesh.userData.depotTube||mesh.material.transparent)continue;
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
function contact(x,z,w,d,y=.018,parent=scene){
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),contactMat);m.rotation.x=-Math.PI/2;m.position.set(x,y,z);parent.add(m);return m;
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
// Acto 2: el raycast de clic solo prueba las hitboxes invisibles generosas del
// objetivo actual. Columna guía, anillo, carteles, etiquetas y postes nunca bloquean.
function a2ClickHit(x,y){
 if(phase<4||paused||conversation||!a2)return false;
 const t=currentTarget();if(!t||t.locked)return false;
 if(Math.hypot(t.x-px,t.z-pz)>(t.r||2.7)+1.0)return false;
 camera.updateMatrixWorld();scene.updateMatrixWorld();
 pointerNdc.set(...lensInput(2*x/innerWidth-1,1-2*y/innerHeight));pickRay.setFromCamera(pointerNdc,camera);pickRay.far=9;
 return pickRay.intersectObjects([a2HitPrimary,a2HitBox],false).length>0;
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
 readerCap.material.opacity=active?.86+.12*Math.sin(clock*5.5):0;readerLight.intensity=active?.29+.06*Math.sin(clock*5.5):0;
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
   ${THREE.ShaderChunk.colorspace_fragment?'#include <colorspace_fragment>':'#include <encodings_fragment>'}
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
 // Sin cambio de tamaño no hay realloc de render-targets.
 if(sceneRT.width===viewSize.x&&sceneRT.height===viewSize.y)return;
 sceneRT.setSize(viewSize.x,viewSize.y);focusRT.setSize(viewSize.x,viewSize.y);
}
function renderFirstPerson(dt){
 const hot=canPick()?hoverLot:null;
 if(hot)spotLot=hot;
 spotAlpha=lerp(spotAlpha,hot?1:0,reduceMotion?1:Math.min(1,dt*9.5));
 if(!hot&&spotAlpha<.012){spotAlpha=0;spotLot=null;}
 document.body.dataset.spot=hot?String(hot):'';
 // Lento sostenido: sin render-target de lente ancha, directo a pantalla.
 if(PERF.noPost||lensK<.001&&spotAlpha===0){renderer.render(scene,camera);return;}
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

function size(){const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight,ratio=renderer.getPixelRatio();if(w===PERF.sizeW&&h===PERF.sizeH&&ratio===PERF.sizeRatio)return;PERF.sizeW=w;PERF.sizeH=h;PERF.sizeRatio=ratio;if(routeLayer.width!==w)routeLayer.width=w;if(routeLayer.height!==h)routeLayer.height=h;renderer.setSize(w,h,false);camera.aspect=w/Math.max(1,h);camera.fov=camera.aspect<.8?72:63;camera.updateProjectionMatrix();resizePost();}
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
let a2ShotAim=null;
function glanceAt(x,y,z,dur=1.5){if(!guided||conversation||paused)return;a2ShotAim={x,y,z,until:clock+dur};startShot('a2');}
function tickDirector(){
 if(!shot||shot.fading)return;
 const t=clock-shot.at,k=shot.kind;
 if(k==='a2'&&(!a2ShotAim||clock>=a2ShotAim.until))releaseShot();
 else if(k==='followBox'&&(!(phase>=4&&a2&&(a2.sub==='follow'||a2.sub==='returning'))||t>6))releaseShot(); // follow acotado: máx. 6 s
 else if(k==='reader'&&t>.92){
  // Leave the first-person view naturally pointing to the usable button.
  yaw+=angleWrap(Math.atan2(px-dockTarget.x,pz-dockTarget.z)-yaw)*.94;
  releaseShot();
 }else if((k==='follow72'&&t>2.72)||(k==='follow27'&&t>6.26)||(k==='door'&&t>2.4)||(k==='face'&&!conversation))releaseShot();
}
function applyDirector(dt,homeFov){
 if(inspectMix>.72&&shot&&!shot.fading)releaseShot();
 const k=shot?.kind,t=shot?clock-shot.at:0,active=shot&&!shot.fading;
 shotBlend=lerp(shotBlend,active?1:0,Math.min(1,dt*(active?5.3:5.6)));
 if(!active&&shotBlend<.012){shotBlend=0;shot=null;directedPose.primed=false;}
 const wide=camera.aspect<.8;
 if(active){
  let f=homeFov;
  shotPos.copy(camera.position);shotPos.y=camera.position.y;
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
  }else if(k==='door'){
   shotPos.y=camera.position.y;shotAim.set(8.6,1.45,-13.6);f=wide?66:58;
  }else if(k==='a2'&&a2ShotAim){
   shotPos.y=camera.position.y;shotAim.set(a2ShotAim.x,a2ShotAim.y,a2ShotAim.z);f=wide?62:55;
  }else if(k==='followBox'){
   const lot=typeof currentLot==='function'?currentLot():null,g=lot?lotBoxes[lot.num]:null;
   if(g){const dx=px-g.position.x,dz=pz-g.position.z,dl=Math.max(.001,Math.hypot(dx,dz));shotPos.set(clamp(g.position.x+dx/dl*4.7,11.2,36.8),3.05,clamp(g.position.z+dz/dl*4.7,-28.2,-9.5));shotAim.copy(g.position);f=wide?62:56;}
   else releaseShot(); // si la toma falla, vuelve la vista del jugador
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
// V16 · Personajes de apoyo.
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
  const vest=rounded(torso,0,chest-.075,.008,o.width||.49,sitting?.49:.55,.30,o.shirt);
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
   head.rotation.set(clamp(looking[0],-.12,.30),clamp(looking[1],-.65,.65),clamp(looking[2]||0,-.08,.08));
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
 function cycle(dt){
  t=(t+dt)%3150;
  const sec=t%14.0,beat=t*12.3;
  const type=.5+.5*Math.sin(beat),type2=.5+.5*Math.sin(beat+2.6);
  const review=smooth((sec-6.4)/.62)*(1-smooth((sec-9)/.72));
  const acknowledge=smooth((sec-10.0)/.42)*(1-smooth((sec-11.1)/.44));
  recep.update([blend(.17,.40,review)+.038*Math.sin(t*2.2),.36*review-.55*acknowledge,.04*Math.sin(t*.91)],
   [-.13,1.045+.048*type*(1-review),.45], [blend(.13,.43,review),1.041+(.041*type2)*(1-review),blend(.45,.51,review)],.09*acknowledge);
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
  const q=(t+3.15)%18;
  if(q>=11.64&&q<13.37)return {speaker:'Nico',text:'¿La impresora también está en su último turno?',x:-5.25,z:-7.73};
  if(q>=13.37&&q<15.17)return {speaker:'Mora',text:'Primero que despache una hoja.',x:-4.17,z:-9.10};
  return null;
 }
 return {step:dt=>cycle(calm?dt*.42:dt),reset:()=>{t=0;cycle(0);},aside};
})();
function stepOffice(dt){ if(phase>=4)return; officeNpc.step(Math.max(0,Math.min(.15,dt))); }
function resetOffice(){ officeNpc.reset(); }
function readOfficeAside(){return officeNpc.aside();}
// ================= ACTO 2 · PISO DE TRABAJO =================
// Physical extension east of the dock: door at x=7,z=-13.6 -> glass passage
// -> work floor x 10.5..38.5, z -29..-2.25 (V18: depósito mucho más
// ancho/largo: boulevard central, corredores laterales y muelles separados).
// Act 1 geometry/flow untouched.
const A2S=new THREE.Group();scene.add(A2S);
const gWarm=glow('#e7f8f9'),gAmber=glow('#ffd9a0'),gTeal=glow('#9fe8dd');
// a2box traslada el centro con MX/MZ mientras MAP_ON; la envolvente, el
// carril, la cinta troncal y la red de ramales se escriben en coordenadas
// reales nuevas con MAP_ON=false.
const a2box=(x,y,z,w,h,d,c,solid=false)=>box(MAP_ON?MX(x):x,y,MAP_ON?MZ(z):z,w,h,d,c,A2S,solid);
// Floors, walls, ceiling (envolvente nueva, coordenadas reales)
MAP_ON=false;
splitAct2Textures=true;
plane('floor',24.5,-.014,-15.625,28.2,27.0,-Math.PI/2);
plane('officeFloor',24.5,-.009,-5.725,27.9,6.95,-Math.PI/2);
plane('controlFloor',24.5,-.009,-21.25,27.9,15.5,-Math.PI/2);
plane('controlFloor',8.75,-.009,-13.6,3.6,3.0,-Math.PI/2);
bounds(24.5,1.85,-2.25,28,3.7,.2,'plaster');bounds(24.5,1.85,-29,28,3.7,.2,'metal');
bounds(38.5,1.85,-15.625,.2,3.7,26.75,'metal');
splitAct2Textures=false;
// Pasaje y salida al piso con el mismo eje (z -14.85..-12.35, 2.5 m):
// puerta, pasaje y vano este quedan alineados, sin pared invisible escalonada.
bounds(10.5,1.85,-21.925,.2,3.7,14.15,'wall');bounds(10.5,1.85,-7.3,.2,3.7,10.1,'wall');
bounds(8.75,1.85,-14.95,3.7,3.7,.2,'wall');bounds(8.75,1.85,-12.25,3.7,3.7,.2,'wall');
a2box(7,3.12,-13.6,.24,1.16,2.6,'#4c5d5f');a2box(10.5,3.12,-13.6,.24,1.16,2.6,'#4c5d5f');
a2box(24.5,3.82,-15.625,28,.16,26.75,pearlWorkCeiling);a2box(8.75,3.82,-13.6,3.7,.16,3.0,pearlPassageCeiling);a2box(8.6,3.50,-13.6,1.05,.13,.29,dark2);depotFixture('passage',a2box(8.6,3.42,-13.6,1.0,.04,.20,ceilingOff),true);
for(let z=-3.8;z>-28.5;z-=3.6){a2box(24.5,3.53,z,27.9,.18,.19,dark);for(let x of [13,21.5,30,36]){a2box(x,3.39,z,1.72,.1,.22,dark2);depotFixture('floor',a2box(x,3.325,z,1.57,.035,.16,ceilingOff),x<22);}}
for(const [x,z] of [[15.5,-18.2],[26.3,-9.65],[36,-8.85],[13,-22.65],[30.8,-22.6]]){
 a2box(x,3.39,z,1.72,.1,.22,dark2);
 depotFixture('floor',a2box(x,3.325,z,1.57,.035,.16,ceilingOff),false);
}
// Sin tiras luminosas flotantes: la luz del piso cuelga del techo (vigas de arriba).
// Passage glass + frames
for(const z of [-14.85,-12.35]){a2box(8.75,1.75,z,3.4,1.5,.03,glass);a2box(8.75,.5,z,3.4,1.0,.07,'#9d7956');for(let x of [7.3,8.75,10.2])a2box(x,1.6,z,.09,3.2,.09,dark2);}
const doorLeaf=new THREE.Group();doorLeaf.position.set(7,0,-13.6);scene.add(doorLeaf);
box(0,1.25,0,.1,2.5,1.72,'#33525c',doorLeaf);box(-.06,1.62,0,.03,1.15,1.45,glass,doorLeaf);
box(-.075,1.02,0,.03,.09,1.5,gTeal,doorLeaf);box(-.09,1.05,.68,.05,.5,.06,'#afbeb6',doorLeaf);
box(0,2.56,0,.14,.12,1.8,yellow,doorLeaf);
sign('04 / PISO DE TRABAJO',6.84,2.86,-13.6,2.5,.34,-Math.PI/2,'#eaffd8','#1d3a34');
sign('PISO DE TRABAJO',10.64,2.86,-13.6,2.3,.32,Math.PI/2,'#eaffd8','#1d3a34');
// Floor guide line (appears when the door opens)
const guideStrips=new THREE.Group();guideStrips.visible=false;scene.add(guideStrips);
for(let i=0;i<=10;i++){const t=i/10,x=lerp(2.4,6.55,t),z=lerp(-16.9,-13.6,t);const s=box(x,.02,z,.34,.012,.13,glow('#8ff5e2'));s.rotation.y=Math.atan2(-(6.55-2.4),-(-13.6+16.9))+Math.PI/2;guideStrips.attach(s);}
for(let x=7.4;x<10.4;x+=.55)box(x,.02,-13.6,.34,.012,.13,glow('#8ff5e2'),guideStrips);
for(let i=0;i<=10;i++){const t=i/10;box(lerp(10.9,14.2,t),.02,lerp(-13.6,-17.6,t),.34,.012,.13,glow('#8ff5e2'),guideStrips);}
// Desde acá los puestos se construyen con coordenadas viejas y MX/MZ los
// traslada a su zona nueva, separados por varios metros.
MAP_ON=true;
// Zone signs on physical supports / walls (un cartel por zona)
zoneSign(wallPlate({x:12.3,y:2.62,z:-4.14,w:1.7,h:.42,yaw:Math.PI,code:'04 / PISO DE TRABAJO',title:'Oficina',accent:OFFICE.teal}),12.3,-4.14,8);
zoneSign(wallPlate({x:18.3,y:2.62,z:-4.14,w:1.7,h:.42,yaw:Math.PI,code:'04 / PISO DE TRABAJO',title:'Ventas',accent:'#7a4a6e'}),18.3,-4.14,8);
zoneSign(wallPlate({x:10.64,y:2.3,z:-9.8,w:1.5,h:.5,yaw:Math.PI/2,code:'RRHH',title:'Recursos Humanos',detail:'Ingresos y legajos',accent:'#456255'}),10.64,-9.8,7);
zoneSign(wallPlate({x:23.8,y:2.62,z:-4.14,w:1.7,h:.42,yaw:Math.PI,code:'GERENCIA',title:'Gerencia',accent:OFFICE.violet}),23.8,-4.14,8);
wallPlate({x:31.36,y:2.95,z:-10.5,w:1.9,h:.4,yaw:-Math.PI/2,code:'CONTROL',title:'Analista de control',accent:OFFICE.violet});
zoneSign(wallPlate({x:10.64,y:2.6,z:-17.67,w:2.1,h:.44,yaw:Math.PI/2,code:'DEPÓSITO',title:'Depósito · Cinta de lotes',accent:OFFICE.orange}),10.64,-17.67,9);
zoneSign(wallPlate({x:10.64,y:2.3,z:-11.05,w:1.4,h:.4,yaw:Math.PI/2,code:'SEGURIDAD',title:'Seguridad e Higiene',accent:'#8a6d1f'}),10.64,-11.05,6.5);
// Oficina / Ventas desks, RRHH table, chairs, plants
desk(12.3,-6.2);desk(14.6,-6.2);desk(17.2,-6.2);desk(19.4,-6.2);
for(const [x,z] of [[12.3,-5.5],[17.2,-5.5],[14.6,-5.5]]){a2box(x,.45,z,.49,.08,.46,'#3c5051',true);a2box(x,.72,z+.22,.44,.55,.08,'#3c5051');a2box(x,.22,z,.08,.44,.08,'#303c42');}
a2box(12.7,.78,-10.35,1.7,.08,.85,'#805637',true);for(const dx of [-.75,.75])a2box(12.7+dx,.38,-10.35,.09,.76,.7,'#354650');
// Puesto de Mara (RRHH): escritorio a nivel, monitor corrido al este y de
// frente a ella, teclado centrado frente a ella y silla en su lugar. Así
// su cara y torso quedan visibles desde la senda sur y el monitor no le
// tapa la cara. Coordenadas reales: MAP_ON=false.
MAP_ON=false;
a2box(12.7,.78,-8.55,1.7,.08,.85,'#805637',true);for(const dx of [-.75,.75])a2box(12.7+dx,.38,-8.55,.09,.76,.7,'#354650');
a2box(13.2,.84,-8.6,.34,.04,.25,'#202e38');a2box(13.2,.99,-8.85,.08,.26,.08,'#202e38');a2box(13.2,1.12,-8.85,.55,.44,.08,'#202e38');a2box(13.2,1.12,-8.80,.49,.38,.012,glow('#72b8b0',.83));
a2box(12.7,.845,-8.35,.57,.03,.20,'#40585a');
a2box(12.7,.45,-7.85,.49,.08,.46,'#3c5051',true);a2box(12.7,.72,-7.63,.44,.55,.08,'#3c5051');a2box(12.7,.22,-7.85,.08,.44,.08,'#303c42');
MAP_ON=true;
for(const [x,z] of [[12.1,-11.05],[13.3,-11.05]])visitorChair(x,z);
plants(11.15,-5.1,1.05);plants(20.6,-5.15,.95);plants(25.9,-12.15,.9);plants(11.15,-20.9,1.0);
// Gerencia glass office
for(const [x,z,w,d] of [[21.9,-6.7,.06,4.0],[22.55,-8.7,1.3,.06],[25.15,-8.7,1.5,.06]]){a2box(x,1.75,z,w,1.6,d,glass);a2box(x,.48,z,w===.06?.09:w,.96,d===.06?.09:d,'#9d7956',true);}
for(const [x,z] of [[21.9,-8.7],[21.9,-4.7],[25.9,-8.7],[22.2,-8.7],[24.4,-8.7]])a2box(x,1.6,z,.1,3.2,.1,dark2);
a2box(23.8,3.06,-8.7,4.1,.14,.12,dark2);a2box(21.9,3.06,-6.7,.12,.14,4.1,dark2);
desk(23.8,-5.75);a2box(23.8,.45,-6.55,.52,.08,.48,'#4a3f57',true);a2box(23.8,.75,-6.8,.46,.6,.08,'#4a3f57');
plants(25.5,-5.2,.9);
// Sin mezzanine: la oficina es toda a nivel del piso y el sector donde
// estaba la plataforma queda libre y caminable, sin paredes invisibles.
// Aldo trabaja en Gerencia, de pie junto a su escritorio (ver W.aldo).
MAP_ON=true;
a2box(12.2,.42,-4.62,.8,.84,.7,'#8a6b52',true);a2box(15.1,.32,-4.62,.65,.64,.65,'#6e7f74',true);

// Control desk + monitor wall (Sofi), Taller bench + printer (Leo)
a2box(30.72,.9,-10.5,.85,.12,2.1,'#805637',true);a2box(30.72,.44,-11.35,.7,.86,.12,'#354650');a2box(30.72,.44,-9.65,.7,.86,.12,'#354650');
a2box(30.0,.45,-10.5,.48,.08,.48,'#3c5051',true);a2box(29.76,.72,-10.5,.08,.55,.44,'#3c5051');
a2box(21.3,.88,-11.8,2.2,.1,.85,'#6e5a44',true);for(const lx of [20.675,21.625])a2box(lx,.42,-11.8,.1,.84,.7,'#394851');
a2box(20.75,1.08,-11.85,.62,.3,.45,'#6e7775');a2box(20.75,1.26,-11.85,.5,.07,.36,'#a4a89a');a2box(20.75,1.06,-11.6,.42,.03,.03,'#27343a');
for(const [x,z,w,d] of [[12.7,-8.38,2.0,1.35],[12.3,-4.28,2.32,1.24],[14.6,-4.28,2.32,1.24],[18.4,-4.28,2.32,1.24],[22.8,-4.28,2.32,1.24],[29.8,-4.18,2.32,1.24],[36.55,-8.76,1.24,2.48],[26.6,-10.62,2.55,1.24]])contact(x,z,w,d,.018,A2S);
a2box(21.5,1.0,-11.8,.5,.14,.34,'#8a4a3a');for(let i=0;i<4;i++)a2box(21.32+i*.06,1.1,-11.62,.035,.05,.16,'#c8c2b0');
shelf(30.55,-19.55);shelf(12.1,-20.6);shelf(14.1,-20.6);
for(let h of [.45,1.16,1.8])for(let i of [-1,1]){packageAt(12.1+i*.32,h,-20.6,.55,.4,.65);packageAt(30.55+i*.32,h,-19.55,.55,.4,.65);}
// Seguridad checkpoint booth
a2box(11.35,.95,-11.55,1.15,.09,.7,'#5d6e66',true);a2box(11.35,.46,-11.55,1.05,.86,.6,'#46565a');
a2box(12.15,.62,-11.55,.09,1.24,.09,yellow);const segArm=a2box(12.15,1.18,-11.05,.07,.07,1.0,'#e24236');
// Carril perimetral del autoelevador (coordenadas reales nuevas): contra la
// pared este, del muelle (sur) a Calidad (norte), separado de la senda
// peatonal por baranda. Un solo cruce, lejos de los ramales y de Calidad.
MAP_ON=false;
a2box(34.82,.008,-16.975,1.36,.01,11.95,'#3d4a4d'); // carpeta del carril
for(let z=-22.7;z<-11.2;z+=.85){a2box(34.2,.014,z,.09,.012,.5,yellow);a2box(35.44,.014,z,.09,.012,.5,yellow);}
// Senda peatonal ancha (2,6 m) al oeste de la baranda: corredor de personal
// con lugar para cruzarse sin tocar ramales, postes ni la baranda.
a2box(32.6,.007,-16.975,2.6,.008,11.95,'#46585a');
for(let z=-22.7;z<-11.2;z+=.85){a2box(31.45,.013,z,.07,.011,.5,'#cfe3d8');a2box(33.75,.013,z,.07,.011,.5,'#cfe3d8');}
// Baranda oeste con única abertura en el cruce (z=-15.8) + cierres en los extremos.
for(const [z0,z1] of [[-22.9,-16.45],[-15.15,-11.0]]){
 const mid=(z0+z1)/2,len=z1-z0;
 a2box(34.08,.95,mid,.07,.09,len,yellow,true);a2box(34.08,.55,mid,.06,.07,len,'#8a9296');
 for(let z=z0+.1;z<z1;z+=1.18)a2box(34.08,.5,z,.09,1.0,.09,'#4a565e');
}
for(const z of [-11.0,-23.0]){a2box(34.79,.95,z,1.42,.09,.07,yellow,true);a2box(34.79,.55,z,1.42,.07,.06,'#8a9296');for(const x of [34.15,34.82,35.45])a2box(x,.5,z,.09,1.0,.09,'#4a565e');}
// Cebra del único cruce peatonal + bolardos en las esquinas (fuera de la senda).
for(let x=34.28;x<35.45;x+=.29)a2box(x,.015,-15.8,.17,.013,1.08,'#eef2e8');
for(const [x,z] of [[33.95,-16.58],[33.95,-15.02],[35.58,-15.02]]){a2box(x,.38,z,.17,.76,.17,yellow,true);a2box(x,.72,z,.18,.12,.18,'#2c343a');}
// Carteles del cruce: nivelados, separados y sobre pared/poste. CRUCE
// PEATONAL mira al sur en el poste del bolardo sur: quien viene por la
// senda lo lee antes de cruzar. CARRIL AUTOELEVADOR va en la pared este.
// Ninguno se solapa con el otro ni con el semáforo.
a2box(33.95,1.65,-16.58,.08,2.6,.08,dark,true);
zoneSign(sign('CRUCE PEATONAL',33.95,2.75,-16.58,1.4,.24,Math.PI,'#20333c','#e8c832'),33.95,-16.58,7);
zoneSign(sign('CARRIL AUTOELEVADOR',38.38,2.9,-15.8,2.2,.3,-Math.PI/2,'#ffe9b0','#4a3d16'),38.38,-15.8,8);
// Cinta troncal larga de Depósito (x11..20,4) + arco lector + cinta lenta
// pegada al borde norte de la cinta. Boulevard norte libre de ~4 m.
const beltY=.47,scanX=16.8,beltZ=-20.45;
// El tronco fijo termina antes del puente móvil: la abertura del puente
// (x20,4..24,2 = 3,8 m) es el paso peatonal y no lleva obstáculo fijo.
a2box(15.7,.32,beltZ,9.4,.13,.95,'#202f38',true);a2box(15.7,.407,beltZ,9.4,.05,.82,'#394951');
for(const dz of [-.43,.43]){a2box(15.7,.49,beltZ+dz,9.4,.145,.086,'#466d85');a2box(15.7,.567,beltZ+dz,9.4,.017,.055,'#b1bdba');}
for(let x=11.2;x<20.3;x+=1.35){const r=new THREE.Mesh(new THREE.CylinderGeometry(.031,.031,.72,8),mat('#829390'));r.position.set(x,.444,beltZ);r.rotation.x=Math.PI/2;A2S.add(r);a2box(x,.15,beltZ,.14,.31,.7,'#3d545d');}
for(const dz of [-.62,.62])a2box(scanX,1.05,beltZ+dz,.11,2.1,.11,'#33525c',true);
a2box(scanX,2.16,beltZ,.14,.16,1.36,'#33525c');a2box(scanX,2.05,beltZ,.05,.05,1.1,gTeal);
sign('LECTOR DE LOTES',scanX,2.38,beltZ+.82,1.3,.22,0,'#eaffd8','#1d3a34');
const laser=a2box(scanX,1.15,beltZ,.012,1.5,.9,new THREE.MeshBasicMaterial({color:'#ff5040',transparent:true,opacity:.16,depthWrite:false}));laser.raycast=()=>{};
a2box(17.9,.55,-19.78,.2,1.1,.2,'#40585e');a2box(17.9,1.16,-19.78,.26,.14,.26,dark2);
const cintaLamp=box(17.9,1.28,-19.78,.13,.09,.13,glow('#8a8f7a'),A2S);
zoneSign(sign('CINTA LENTA',17.9,.92,-19.66,.62,.16,0,'#fff3cf','#4a3d16'),17.9,-19.66,6);
MAP_ON=true;
// Dock Camión 04 (shutter) + Camión 07 (truck) + barrier light
for(let i=0;i<11;i++)a2box(17.5,.22+i*.24,-25.82,3.1,.2,.1,i%2?'#5f747b':'#546a72');
a2box(17.5,2.95,-25.8,3.3,.3,.14,dark);sign('CAMIÓN 04',17.5,2.95,-25.7,1.3,.26,0,'#e1f2e9','#284146');
a2box(17.5,.16,-23.9,1.25,.3,1.15,'#6b4b37',true);
const truck07=new THREE.Group();truck07.position.set(29.5,0,-27.7);scene.add(truck07);
box(0,.33,-.6,3.3,.66,2.6,'#5d7a72',truck07);box(0,.53,-.6,2.85,.04,2.5,'#a9aa8f',truck07);
for(let x of [-1.55,1.55]){box(x,1.4,-.6,.15,2.0,2.6,'#9db8ae',truck07);box(x,.47,.78,.21,.14,.05,glow('#ff7771'),truck07);}
box(0,2.42,-.6,3.3,.16,2.6,'#87a29a',truck07);box(0,1.5,-1.88,3.15,1.85,.08,'#6d8d84',truck07);
for(let x of [-1.35,1.35]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.3,14),mat('#22282c'));w.position.set(x,.42,.35);w.rotation.z=Math.PI/2;truck07.add(w);}
zoneSign(sign('CAMIÓN 07',20.4,2.95,-24.0,1.3,.26,0,'#eaffd8','#27473c'),20.4,-24.0,9);
a2box(23,.16,-24.5,1.25,.3,1.15,'#6b4b37',true);
// Barrera del ramal Camión 07: poste al este del ramal, fuera del boulevard.
a2box(21,.62,-20.0,.14,1.24,.14,'#6b4a3e');
const barrierLamp=box(26.0,1.38,-23.0,.2,.16,.2,glow('#7ee787'),A2S);
const barrierArm=new THREE.Group();barrierArm.position.set(26.0,.62,-23.0);scene.add(barrierArm);
box(-.25,0,0,.5,.34,.05,'#e24236',barrierArm);box(-.25,.1,0,.5,.07,.055,'#ffe1bd',barrierArm);
barrierArm.rotation.z=-.3;
// Retención / Calidad cages
function cage(cx,cz,title,accent){
 const _m=MAP_ON;if(_m){cx=MX(cx);cz=MZ(cz);MAP_ON=false;}
 for(const dx of [-.85,.85])for(const dz of [-.95,.95])a2box(cx+dx,1.15,cz+dz,.09,2.3,.09,'#46565e',true);
 a2box(cx,2.32,cz,1.8,.08,2.0,'#46565e');
 for(let i=0;i<7;i++){a2box(cx+.85,1.15,cz-.84+i*.28,.035,2.2,.035,'#7d929a');a2box(cx-.56+i*.19,1.15,cz-.95,.035,2.2,.035,'#7d929a');a2box(cx-.56+i*.19,1.15,cz+.95,.035,2.2,.035,'#7d929a');}
 for(let i=0;i<4;i++)a2box(cx-.85,1.15,cz+.35+i*.2,.035,2.2,.035,'#7d929a');
 a2box(cx,.16,cz,1.25,.3,1.15,'#6b4b37',true);
 zoneSign(wallPlate({x:cx-.92,y:2.62,z:cz,w:1.25,h:.34,yaw:-Math.PI/2,code:'CONTROL',title,accent}),cx,cz,7.5);
 MAP_ON=_m;
}
cage(30.35,-16.9,'Retención',OFFICE.orange);cage(30.35,-13.55,'Calidad','#2e6e5e');
// Manifest board + Sofi monitor wall (dynamic canvases)
const boardCv=document.createElement('canvas');boardCv.width=640;boardCv.height=800;
const boardTex=new THREE.CanvasTexture(boardCv);if('colorSpace' in boardTex)boardTex.colorSpace=THREE.SRGBColorSpace;
const boardMesh=new THREE.Mesh(new THREE.PlaneGeometry(.92,1.15),new THREE.MeshBasicMaterial({map:boardTex,toneMapped:false}));
// Tablero del manifiesto: en la pared oeste, a la entrada de Depósito,
// nunca en el centro del pasillo ni junto al lector.
boardMesh.position.set(10.68,1.62,-17.5);boardMesh.rotation.y=Math.PI/2;scene.add(boardMesh);
box(10.63,1.62,-17.5,.05,1.22,.98,'#3a4a52',A2S);
const monCv=document.createElement('canvas');monCv.width=1000;monCv.height=560;
const monTex=new THREE.CanvasTexture(monCv);if('colorSpace' in monTex)monTex.colorSpace=THREE.SRGBColorSpace;
a2box(31.34,2.05,-10.5,.1,1.55,2.75,'#182b33');
const monMesh=new THREE.Mesh(new THREE.PlaneGeometry(2.6,1.45),new THREE.MeshBasicMaterial({map:monTex,toneMapped:false}));
monMesh.position.set(37.28,2.05,-8.75);monMesh.rotation.y=-Math.PI/2;scene.add(monMesh);
for(const dz of [-1.233,1.85]){a2box(31.36,2.05,-10.5+dz,.08,1.0,.85,'#182b33');a2box(31.31,2.05,-10.5+dz,.03,.88,.73,gTeal);}
a2box(16.4,2.32,-17.68,.08,.55,.08,'#33525c'); // poste del cartel del lector (coords viejas -> MX/MZ)
fuse(A2S,new Set([cintaLamp,barrierLamp,laser,barrierArm]));
MAP_ON=false; // la red de cintas se escribe en coordenadas reales nuevas
// ================= RED CONTINUA DE CINTAS · ACTO 2 =================
// Una sola cinta física: tronco de Depósito -> curva -> bifurcaciones con
// desviador a Camión 04 / Camión 07 / Retención / Calidad. La caja nunca
// sale de los rodillos. Donde la cinta cruza el paso peatonal hay un tramo
// puente móvil que se levanta (paso libre) y baja solo para que pase la caja.
// El carril del autoelevador y la senda peatonal quedan libres: los ramales
// de Retención/Calidad terminan en tarima de espera antes de la senda.
const CONV_Y=.745; // centro de caja apoyada sobre rodillos (tope .475 + media caja .27)
const convStatic=new THREE.Group();scene.add(convStatic);
const convRollers=[],convLampMats={green:glow('#51e07a'),red:glow('#ff4038'),amber:glow('#ffb02e'),off:glow('#5a6a62'),blue:glow('#54c8ff')};
const convLamps={},convEndLamps={};
let convVel=0,convRouteDest=null,convArchFlash=-9,convHum=null;
const _stripeCv=document.createElement('canvas');_stripeCv.width=64;_stripeCv.height=16;
{const g=_stripeCv.getContext('2d');g.fillStyle='#8fa5a2';g.fillRect(0,0,64,16);g.fillStyle='#3d4c52';g.fillRect(0,0,14,16);g.fillStyle='#c7d4d0';g.fillRect(30,0,6,16);}
const _stripeTex=new THREE.CanvasTexture(_stripeCv);_stripeTex.wrapS=_stripeTex.wrapT=THREE.RepeatWrapping;
const rollerMat=new THREE.MeshStandardMaterial({map:_stripeTex,roughness:.45,metalness:.35});
const rollerGeoZ=new THREE.CylinderGeometry(.032,.032,.8,10);rollerGeoZ.rotateX(Math.PI/2);
const rollerGeoX=new THREE.CylinderGeometry(.032,.032,.8,10);rollerGeoX.rotateZ(Math.PI/2);
function convRoller(x,z,horiz,parent=scene,yaw=0,tag='main'){
 const m=new THREE.Mesh(horiz?rollerGeoZ:rollerGeoX,rollerMat);m.position.set(x,.444,z);
 if(yaw){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=yaw;m.position.set(0,.444,0);g.add(m);parent.add(g);}
 else parent.add(m);
 convRollers.push({m,axis:horiz?'z':'x',tag});return m;
}
function convSeg(x1,z1,x2,z2,w=.95,opt={}){
 const horiz=z1===z2,len=Math.hypot(x2-x1,z2-z1),cx=(x1+x2)/2,cz=(z1+z2)/2,P=opt.parent||convStatic;
 const ox=opt.ox||0,oz=opt.oz||0;
 box(cx+ox,.35,cz+oz,horiz?len:w,.17,horiz?w:len,'#2c3e47',P);
 box(cx+ox,.44,cz+oz,horiz?len:w-.1,.025,horiz?w-.1:len,'#394951',P);
 for(const s of[-1,1]){
  const rx=cx+ox+(horiz?0:s*(w/2-.04)),rz=cz+oz+(horiz?s*(w/2-.04):0);
  box(rx,.52,rz,horiz?len:.07,.15,horiz?.07:len,'#466d85',P);
  box(rx,.605,rz,horiz?len:.095,.022,horiz?.095:len,'#e8c832',P); // borde de seguridad amarillo
 }
 const legs=Math.max(2,Math.round(len/1.25)+1);
 for(let i=0;i<legs;i++){const t=legs===1?.5:i/(legs-1),lx=lerp(x1,x2,t)+ox,lz=lerp(z1,z2,t)+oz;
  for(const s of[-1,1])box(lx+(horiz?0:s*(w/2-.12)),.14,lz+(horiz?s*(w/2-.12):0),.09,.28,.09,'#3d545d',P);
  box(lx,.03,lz,horiz?.16:w-.1,.05,horiz?w-.1:.16,'#26363f',P);}
 // Motor al costado del extremo
 box(x2+ox+(horiz?0:w/2+.14),.3,z2+oz+(horiz?w/2+.14:0),.3,.42,.3,'#37474f',P);
 box(x2+ox+(horiz?0:w/2+.14),.55,z2+oz+(horiz?w/2+.14:0),.2,.09,.2,'#546e7a',P);
 const n=Math.max(2,Math.floor(len/.24));
 for(let i=0;i<n;i++){const t=(i+.5)/n;convRoller(lerp(x1,x2,t)+ox,lerp(z1,z2,t)+oz,horiz,P===convStatic?scene:P,0,opt.tag||'main');}
 if(opt.stop){ // tope de fin de ramal con goma
  box(x2+ox,.58,z2+oz,horiz?.07:w,.3,horiz?w:.07,'#8e3b32',P);
  box(x2+ox-(horiz?.05:0),.58,z2+oz-(horiz?0:.05),horiz?.03:w-.08,.2,horiz?w-.08:.03,'#2b2f33',P);}
 if(!opt.noObs)obstacles.push([Math.min(x1,x2)-(horiz?0:w/2),Math.max(x1,x2)+(horiz?0:w/2),Math.min(z1,z2)-(horiz?w/2:0),Math.max(z1,z2)+(horiz?w/2:0)]);
}
function convPlatform(x1,x2,z1,z2){
 const cx=(x1+x2)/2,cz=(z1+z2)/2;
 box(cx,.35,cz,x2-x1,.17,z2-z1,'#2c3e47',convStatic);
 box(cx,.445,cz,x2-x1-.08,.025,z2-z1-.08,'#42565f',convStatic);
 for(let x=x1+.22;x<x2-.1;x+=.3)for(let z=z1+.22;z<z2-.1;z+=.3){
  const b=new THREE.Mesh(new THREE.CylinderGeometry(.038,.038,.03,8),mat('#9db3ae'));b.position.set(x,.462,z);convStatic.add(b);}
 for(const [lx,lz] of [[x1+.15,z1+.15],[x2-.15,z1+.15],[x1+.15,z2-.15],[x2-.15,z2-.15]])box(lx,.14,lz,.1,.28,.1,'#3d545d',convStatic);
 obstacles.push([x1,x2,z1,z2]);
}
function arcRail(cx,cz,r,a0,a1){
 const n=Math.max(4,Math.round(Math.abs(a1-a0)/.22));
 for(let i=0;i<=n;i++){const a=lerp(a0,a1,i/n),m=box(cx+r*Math.cos(a),.58,cz+r*Math.sin(a),.2,.13,.05,'#e8c832',convStatic);m.rotation.y=-(a+Math.PI/2);}
}
function arcRollers(cx,cz,r,a0,a1,tag='main'){
 const n=Math.max(3,Math.round(Math.abs(a1-a0)/.3));
 for(let i=0;i<=n;i++){const a=lerp(a0,a1,i/n);convRoller(cx+r*Math.cos(a),cz+r*Math.sin(a),true,scene,Math.PI/2-a,tag);}
}
function convLampPost(x,z,store,key,h=1.25){
 box(x,h/2,z,.07,h,.07,'#46565e',convStatic,true);
 box(x,h+.08,z,.17,.2,.17,dark2,convStatic);
 const lamp=box(x,h+.08,z,.19,.12,.19,convLampMats.amber,scene);store[key]=lamp;return lamp;
}
function convDiverter(x,z,armDir){
 const g=new THREE.Group();g.position.set(x,.62,z);scene.add(g);
 const post=new THREE.Mesh(new THREE.CylinderGeometry(.07,.09,.62,10),mat('#c96a2e'));post.position.set(x,.31,z);scene.add(post);
 box(x,.06,z,.34,.16,.34,'#37474f',convStatic); // carcasa fija del desviador
 box(x,.34,z,.3,.42,.3,'#46565e',convStatic); // housing estático: sin brazo, sin barrido
 box(armDir[0]*.22,-.12,armDir[1]*.22,armDir[0]?.44:.06,.3,armDir[1]?.44:.06,'#e07b2e',g); // placa corta: solo cambia de estado
 box(armDir[0]*.22,-.02,armDir[1]*.22,armDir[0]?.44:.07,.05,armDir[1]?.44:.07,'#ffe1bd',g);
 return {g,target:0};
}
// Tronco principal largo: rodillos vivos sobre la cinta + borde amarillo
for(let x=11.05;x<20.3;x+=.24)convRoller(x,beltZ,true);
for(const s of[-1,1])box(15.7,.605,beltZ+s*.43,9.4,.022,.095,'#e8c832',convStatic);
// Boulevard central sur + corredores laterales: piso pintado, sin obstáculos.
// Entre ramales 04/07 quedan 4,75 m libres; a los costados, 2,6 m por lado.
box(21.95,.006,-24.35,4.5,.008,5.5,'#46585a',convStatic);
box(17.0,.006,-24.35,2.6,.008,5.5,'#42565a',convStatic);
box(26.6,.006,-24.35,2.6,.008,5.5,'#42565a',convStatic);
box(17.0,.006,-18.15,13.0,.008,3.1,'#42565a',convStatic); // boulevard norte
for(let z=-21.9;z>-26.9;z-=.9){box(19.95,.013,z,.07,.011,.5,'#cfe3d8',convStatic);box(23.95,.013,z,.07,.011,.5,'#cfe3d8',convStatic);box(15.85,.013,z,.07,.011,.5,'#9fc4bb',convStatic);box(27.75,.013,z,.07,.011,.5,'#9fc4bb',convStatic);}
for(let x=11.2;x<23.2;x+=.9)box(x,.013,-16.75,.5,.011,.07,'#9fc4bb',convStatic);
// Bifurcación Camión 04 corrida al oeste (curva al sur) + ramal largo pesado.
// Así el 04 y el 07 quedan separados por el boulevard, no pegados.
convPlatform(17.4,19.55,-21.65,-19.97);
arcRail(18.3,-21.15,1.18,0,Math.PI/2);arcRail(18.3,-21.15,.24,0,Math.PI/2);arcRollers(18.3,-21.15,.7,0,Math.PI/2,'CAMIÓN 04');
convSeg(19,-21.5,19,-27.3,1.15,{stop:true,tag:'CAMIÓN 04'});
box(17.3,.4,-26.9,.62,.09,1.1,'#576e76',convStatic); // mesa de transferencia (Tito)
for(let i=0;i<3;i++)box(17.12+i*.18,.455,-26.9,.06,.02,1.02,'#a2b8b0',convStatic);
convLampPost(17.55,-21.4,convLamps,'CAMIÓN 04');
convLampPost(17.6,-27.1,convEndLamps,'CAMIÓN 04',1.0);
// Puente móvil 1: paso peatonal norte-sur de 3,8 m (x20,4..24,2). Dos hojas
// inclinadas bisagradas en los bordes: levantadas quedan a los costados del
// pasaje, nunca como pared en el medio. Sin poste ni cartel a la altura de
// los ojos: cebra en el piso + cartel chico bien alto.
const bridge1={g:new THREE.Group(),amount:1,target:1,leaves:[]};
for(const [hx,dir] of [[20.4,1],[24.2,-1]]){
 const leaf=new THREE.Group();leaf.position.set(hx,0,beltZ);scene.add(leaf);
 convSeg(0,0,dir*1.9,0,.95,{parent:leaf,noObs:true});
 box(dir*1.9,.72,0,.06,.5,.95,'#e8c832',leaf); // baranda de punta, solo en la hoja
 bridge1.leaves.push({g:leaf,sign:dir});
}
bridge1.g=bridge1.leaves[1].g;
for(const s of[-1,1]){box(20.32,.5,beltZ+s*.58,.1,1.0,.1,'#c96a2e',convStatic,true);box(24.28,.5,beltZ+s*.58,.1,1.0,.1,'#46565e',convStatic,true);}
convLampPost(20.0,-19.35,convLamps,'puente1',1.45);
zoneSign(sign('PASO PEATONAL',22.3,3.08,-19.35,1.1,.2,0,'#20333c','#e8c832'),22.3,-19.35,7);
zoneSign(sign('PASO PEATONAL',22.3,3.08,-21.55,1.1,.2,Math.PI,'#20333c','#e8c832'),22.3,-21.55,7);
for(let x=20.75;x<24.0;x+=.55)for(const zz of[-19.45,-21.45])box(x,.015,zz,.3,.013,.5,'#eef2e8',convStatic);
// Cruce / curva principal: al norte Retención-Calidad, al sur Camión 07
convPlatform(23.9,25.55,-21.65,-19.27);
arcRail(24.1,-19.75,1.18,-Math.PI/2,0);arcRollers(24.1,-19.75,.7,-Math.PI/2,0,'norte');
arcRail(24.1,-21.15,1.18,0,Math.PI/2);arcRollers(24.1,-21.15,.7,0,Math.PI/2,'CAMIÓN 07');
sign('DESVIADOR',24.55,.5,-19.38,.38,.09,0,'#fff3cf','#4a3d16'); // rótulo chico en la carcasa
convSeg(24.8,-21.5,24.8,-27.3,.95,{stop:true,tag:'CAMIÓN 07'});
box(24.8,.16,-27.0,1.25,.3,1.15,'#6b4b37',convStatic,true); // tarima de espera Camión 07
convLampPost(26.3,-21.4,convLamps,'CAMIÓN 07');
convLampPost(26.2,-27.1,convEndLamps,'CAMIÓN 07',1.0);
// Tronco norte largo hacia Retención / Calidad (antes de la senda peatonal)
convSeg(24.8,-19.3,24.8,-17.0,.95,{tag:'norte'});
// Puente móvil 2: paso este-oeste de 3,8 m (z-17,0..-13,2), dos hojas
// inclinadas a los bordes. El corredor entre Retención y Calidad queda
// despejado: sin poste sensor ni cartel en la garganta.
const bridge2={g:new THREE.Group(),amount:1,target:1,leaves:[]};
for(const [hz,dir] of [[-17.0,1],[-13.2,-1]]){
 const leaf=new THREE.Group();leaf.position.set(24.8,0,hz);scene.add(leaf);
 convSeg(0,0,0,dir*1.9,.95,{parent:leaf,noObs:true,tag:'CALIDAD'});
 box(0,.72,dir*1.9,.95,.5,.06,'#e8c832',leaf);
 bridge2.leaves.push({g:leaf,sign:-dir});
}
bridge2.g=bridge2.leaves[1].g;
for(const s of[-1,1]){box(24.8+s*.58,.5,-17.07,.1,1.0,.1,'#c96a2e',convStatic,true);box(24.8+s*.58,.5,-13.13,.1,1.0,.1,'#46565e',convStatic,true);}
convLampPost(23.55,-17.6,convLamps,'puente2',1.45);
zoneSign(sign('PASO PEATONAL',23.55,3.08,-15.1,1.1,.2,-Math.PI/2,'#20333c','#e8c832'),23.55,-15.1,7);
zoneSign(sign('PASO PEATONAL',26.05,3.08,-15.1,1.1,.2,Math.PI/2,'#20333c','#e8c832'),26.05,-15.1,7);
for(let z=-16.65;z<-13.5;z+=.55)for(const xx of[23.55,26.05])box(xx,.015,z,.5,.013,.3,'#eef2e8',convStatic);
convSeg(24.8,-13.2,24.8,-12.6,.95,{tag:'CALIDAD'});
// Ramal Retención largo (al este, tarima antes del corredor de personal)
convPlatform(24.8,28.3,-18.95,-17.75);
arcRail(25.5,-17.65,1.18,Math.PI,Math.PI*1.5);arcRollers(25.5,-17.65,.7,Math.PI,Math.PI*1.5,'RETENCIÓN');
convSeg(25.2,-18.35,29.0,-18.35,.95,{stop:true,tag:'RETENCIÓN'});
box(28.4,.16,-18.35,1.15,.3,1.15,'#6b4b37',convStatic,true);
zoneSign(sign('RETENCIÓN',28.3,2.7,-18.35,1.1,.24,-Math.PI/2,'#ffe9d2','#6e4520'),28.3,-18.35,7);
for(const sz of[-18.9,-17.8])box(29.0,.65,sz,.06,1.3,.06,'#46565e',convStatic,true);
convLampPost(23.5,-18.9,convLamps,'RETENCIÓN');
convLampPost(29.2,-19.1,convEndLamps,'RETENCIÓN',1.0);
// Ramal Calidad largo con túnel de frío, separado de Retención por el paso
convPlatform(24.8,28.3,-13.9,-12.75);
arcRail(25.5,-12.625,1.18,Math.PI,Math.PI*1.5);arcRollers(25.5,-12.625,.7,Math.PI,Math.PI*1.5,'CALIDAD');
convSeg(25.2,-13.325,29.0,-13.325,.95,{stop:true,tag:'CALIDAD'});
box(28.4,.16,-13.325,1.15,.3,1.15,'#6b4b37',convStatic,true);
zoneSign(sign('CALIDAD',28.3,2.7,-13.325,1.1,.24,-Math.PI/2,'#dff6ff','#1d4a5c'),28.3,-13.325,7);
convLampPost(23.5,-12.5,convLamps,'CALIDAD');
convLampPost(29.2,-14.05,convEndLamps,'CALIDAD',1.0);
const coldMat=new THREE.MeshStandardMaterial({color:'#7fd4f2',transparent:true,opacity:.34,roughness:.2,depthWrite:false});
for(const sx of[27.3,27.9])for(const sz of[-13.9,-12.75])box(sx,.72,sz,.07,1.44,.07,'#3a6a7d',convStatic,true);
box(27.6,1.48,-13.325,.72,.1,1.24,'#2e5a6e',convStatic);
for(const sz of[-13.9,-12.75])box(27.6,.95,sz,.66,.95,.03,coldMat,scene);
box(27.6,1.4,-13.325,.6,.05,1.05,convLampMats.blue,scene);
for(let i=0;i<6;i++)box(27.6,1.24,-13.725+i*.16,.03,.34,.11,coldMat,scene); // cortina de frío (sobre la caja)
zoneSign(sign('FRÍO',27.6,1.68,-12.68,.62,.2,0,'#dff6ff','#1d4a5c'),27.6,-12.68,6.5);
// Desviadores físicos en cada bifurcación (compuerta estática, sin brazo)
const convDiv={
 'CAMIÓN 04':convDiverter(17.7,-20.03,[1,0]),
 cruce:convDiverter(24.55,-19.55,[1,0]),
 'RETENCIÓN':convDiverter(23.55,-18.2,[0,1]),
 'CALIDAD':convDiverter(23.55,-12.55,[0,1])
};
// Franjas de color por destino junto a cada ramal (piso pintado, sin obstáculo).
box(18.32,.02,-27.9,.07,.012,1.5,'#54c8ff',convStatic);
box(24.12,.02,-27.9,.07,.012,1.5,'#51e07a',convStatic);
box(27.8,.02,-18.35,.75,.012,.07,'#ffb02e',convStatic);
box(27.8,.02,-13.325,.75,.012,.07,'#7fd4f2',convStatic);
// Arco lector: barra de barrido + luz de confirmación
const scanBar=box(scanX,1.98,beltZ,.09,.07,.95,glow('#ff5040'),scene);scanBar.visible=false;
const scanLamp=box(scanX+.09,2.16,beltZ+.45,.12,.12,.12,convLampMats.off,scene);
fuse(convStatic);
convBlock=[
 {x1:20.4,x2:24.2,z1:beltZ-.48,z2:beltZ+.48,closed:()=>bridge1.amount<.5},
 {x1:24.32,x2:25.28,z1:-17.0,z2:-13.2,closed:()=>bridge2.amount<.5}
];
function convSound(kind){
 if(!audio||!soundOn||audio.state!=='running')return;
 try{
  const t=audio.currentTime,g=audio.createGain();g.connect(audio.destination);
  if(kind==='beep'||kind==='thud'){
   const o=audio.createOscillator();o.type='sine';
   o.frequency.setValueAtTime(kind==='beep'?880:78,t);
   if(kind==='thud')o.frequency.exponentialRampToValueAtTime(44,t+.16);
   g.gain.setValueAtTime(kind==='beep'?.045:.13,t);g.gain.exponentialRampToValueAtTime(.001,t+(kind==='beep'?.1:.2));
   o.connect(g);o.start(t);o.stop(t+.22);
  }else if(buffer){
   const n=audio.createBufferSource();n.buffer=buffer;const f=audio.createBiquadFilter();
   f.type=kind==='hiss'?'highpass':'bandpass';f.frequency.value=kind==='hiss'?3200:320;f.Q.value=.8;
   const d=kind==='hiss'?.32:.13;
   g.gain.setValueAtTime(kind==='hiss'?.035:.11,t);g.gain.exponentialRampToValueAtTime(.001,t+d);
   n.connect(f).connect(g);n.start(t,.2,d);
  }
 }catch{}
}
// Desviador/puente: lerp acotado a un ángulo destino en tiempo fijo.
// Sin IK, sin búsqueda de colisiones, sin normalizar ángulos en bucle.
let convClunkAt=0;
function armDiverter(d,target){d.from=d.g.rotation.y;d.target=clamp(target,-.3,.3);d.t0=clock;d.dur=.3;}
function armBridge(b,target){b.from=b.amount;b.target=target;b.t0=clock;b.dur=.8;}
function setConvRoute(dest){
 convRouteDest=dest;
 for(const d of['CAMIÓN 04','CAMIÓN 07','RETENCIÓN','CALIDAD'])
  if(convLamps[d])convLamps[d].material=d===dest?convLampMats.green:convLampMats.red;
 // Solo se mueve el desviador del ramal elegido; los demás quedan quietos.
 if(dest==='CAMIÓN 04')armDiverter(convDiv['CAMIÓN 04'],.3);
 else{
  armDiverter(convDiv.cruce,dest==='CAMIÓN 07'?.3:-.3);
  if(dest==='RETENCIÓN'||dest==='CALIDAD')armDiverter(convDiv[dest],.3);
 }
 if(dest!=='CAMIÓN 04')armBridge(bridge1,0);
 if(dest==='CALIDAD')armBridge(bridge2,0);
 if(convLamps.puente1)convLamps.puente1.material=bridge1.target?convLampMats.green:convLampMats.red;
 if(convLamps.puente2)convLamps.puente2.material=bridge2.target?convLampMats.green:convLampMats.red;
 convSound('hiss');convClunkAt=clock+.55;
}
function clearConvRoute(){
 convRouteDest=null;
 for(const d of['CAMIÓN 04','CAMIÓN 07','RETENCIÓN','CALIDAD']){
  if(convLamps[d])convLamps[d].material=convLampMats.amber;
  if(convEndLamps[d])convEndLamps[d].material=convLampMats.off;
 }
 for(const k in convDiv)armDiverter(convDiv[k],0);
 armBridge(bridge1,1);armBridge(bridge2,1);
 if(convLamps.puente1)convLamps.puente1.material=convLampMats.green;
 if(convLamps.puente2)convLamps.puente2.material=convLampMats.green;
}
function poseBridges(){for(const l of bridge1.leaves)l.g.rotation.z=l.sign*1.32*bridge1.amount;for(const l of bridge2.leaves)l.g.rotation.x=l.sign*1.32*bridge2.amount;}
function resetConveyor(){clearConvRoute();bridge1.amount=1;bridge2.amount=1;bridge1.from=bridge2.from=1;poseBridges();for(const k in convDiv){convDiv[k].g.rotation.y=0;convDiv[k].from=0;}convVel=0;}
function arcPts(cx,cz,r,a0,a1){
 const pts=[],n=7;
 for(let i=1;i<=n;i++){const a=lerp(a0,a1,i/n);pts.push([cx+r*Math.cos(a),cz+r*Math.sin(a)]);}
 return pts;
}
// Polilínea precomputada y cacheada por destino+slot de acumulación:
// tronco -> curva -> bifurcación -> ramal -> tope. Nunca se regenera por frame.
const CONV_PATHS={};
function destPath(dest,slot=0){
 const key=dest+':'+slot;
 if(CONV_PATHS[key])return CONV_PATHS[key];
 const back=slot*.78;
 let pts;
 if(dest==='CAMIÓN 04')pts=[[scanX,beltZ],[18.3,beltZ],...arcPts(18.3,-21.15,.7,Math.PI/2,0),[19,-27.0+back]];
 else if(dest==='CAMIÓN 07')pts=[[scanX,beltZ],[24.1,beltZ],...arcPts(24.1,-21.15,.7,Math.PI/2,0),[24.8,-27.0+back]];
 else if(dest==='RETENCIÓN')pts=[[scanX,beltZ],[24.1,beltZ],...arcPts(24.1,-19.75,.7,-Math.PI/2,0),[24.8,-17.65],...arcPts(25.5,-17.65,.7,Math.PI,Math.PI*1.5),[28.4-back,-18.35]];
 else pts=[[scanX,beltZ],[24.1,beltZ],...arcPts(24.1,-19.75,.7,-Math.PI/2,0),[24.8,-12.625],...arcPts(25.5,-12.625,.7,Math.PI,Math.PI*1.5),[28.4-back,-13.325]];
 CONV_PATHS[key]=pts;return pts;
}
// Una sola animación por caja: encolar reemplaza cualquier animación previa
// de esa caja. Distancias acumuladas y watchdog (máx. 8 s) quedan fijados acá.
function queueConvAnim(an){
 an.pts=an.pts||[[an.g.position.x,an.g.position.z]];
 an.vmax=an.vmax||an.speed||1.2;an.accel=an.accel||1.7;
 an.dist=0;an.vel=0;an.seg=1;an.done=false;an.cum=[0];
 for(let s=1;s<an.pts.length;s++)an.cum.push(an.cum[s-1]+Math.hypot(an.pts[s][0]-an.pts[s-1][0],an.pts[s][1]-an.pts[s-1][1]));
 an.total=an.cum[an.cum.length-1];
 an.startedAt=clock;an.deadline=clock+(an.maxT||8);
 a2.anims=a2.anims.filter(x=>x.g!==an.g);
 a2.anims.push(an);return an;
}
function pathDistTo(pts,x,z){
 let d=0,best=0,bd=1e9;
 for(let i=1;i<pts.length;i++){
  const [ax,az]=pts[i-1],[bx,bz]=pts[i],len=Math.hypot(bx-ax,bz-az);
  const t=len?clamp(((x-ax)*(bx-ax)+(z-az)*(bz-az))/(len*len),0,1):0;
  const dd=Math.hypot(x-lerp(ax,bx,t),z-lerp(az,bz,t));
  if(dd<bd){bd=dd;best=d+len*t;}
  d+=len;
 }
 return best;
}
function tickConv(dt){
 if(!a2||(phase<4&&!a2.anims.length))return;
 // Puentes/desviadores recién en el paso de elegir ruta; el lector, en el
 // de escaneo. Antes: cinta estática completa, sin tick ambiental.
 // Cada brazo interpola en tiempo fijo y se detiene: no bloquea la caja.
 if(actOn('diverter')){
  for(const b of[bridge1,bridge2]){
   if(b.t0===undefined)continue;
   const t=clamp((clock-b.t0)/(b.dur||.8),0,1);
   b.amount=lerp(b.from??b.amount,b.target,soft(t));
  }
  poseBridges();
  for(const k in convDiv){const d=convDiv[k];if(d.t0===undefined)continue;
   const t=clamp((clock-d.t0)/(d.dur||.3),0,1);
   d.g.rotation.y=lerp(d.from??0,d.target,soft(t));}
  if(convClunkAt&&clock>=convClunkAt){convClunkAt=0;convSound('clunk');}
 }
 scanLamp.material=clock-convArchFlash<1.4?convLampMats.green:(a2.sub==='scanning'?convLampMats.amber:convLampMats.off);
 scanBar.visible=actOn('readerLot')&&a2.sub==='scanning';
 if(scanBar.visible)scanBar.position.z=beltZ+Math.sin(clock*9)*.38;
 let moving=0;
 for(let i=a2.anims.length-1;i>=0;i--){
  const an=a2.anims[i];
  if(an.done){a2.anims.splice(i,1);continue;}
  // Watchdog del follow/returning: a los 8 s la caja queda visible en el
  // tope del ramal y el paso avanza igual. Nunca soft-lock.
  if(clock>=an.deadline){
   an.done=true;a2.anims.splice(i,1);
   const last=an.pts[an.pts.length-1];an.g.position.set(last[0],CONV_Y,last[1]);
   register('recuperacion-cinta-'+a2.seed+'-'+(an.lotNum||'lote')+'-'+Math.floor(clock),{label:'Recorrido de cinta recuperado',lot:an.lotNum||'—',area:'Depósito',who:'Control de despacho',status:'Recuperado',why:'El sensor de fin de ramal confirmó la caja en '+(an.dest||'destino')+' tras el tiempo máximo de tránsito; el paso avanzó sin trabarse.'});
   if(an.onDone)an.onDone();
   continue;
  }
  if(an.delay>0){an.delay-=dt;continue;}
  if(an.holdT>0){an.holdT-=dt;continue;}
  const hold=(an.holds||[]).find(h=>!h.done&&an.dist>=h.at);
  if(hold){hold.done=true;an.holdT=hold.dur;an.vel=0;if(hold.fn)hold.fn();continue;}
  const remain=Math.max(0,an.total-an.dist);
  const vTop=Math.min(an.vmax,Math.sqrt(2*an.accel*remain)+.04);
  an.vel=an.vel<vTop?Math.min(vTop,an.vel+an.accel*dt):Math.max(vTop,an.vel-an.accel*1.4*dt);
  an.dist+=an.vel*dt;moving=Math.max(moving,Math.abs(an.vel)*(an.rollerSign||1));
  for(const ev of an.events||[])if(!ev.done&&an.dist>=ev.at){ev.done=true;ev.fn();}
  const d=clamp(an.dist,0,an.total);
  // Índice de segmento monótono y acotado: avanza como mucho los segmentos
  // de la polilínea precomputada, sin bucle hasta llegar.
  for(let n=0;n<an.pts.length&&an.seg<an.cum.length-1&&an.cum[an.seg]<d;n++)an.seg++;
  const s=clamp(an.seg,1,an.cum.length-1);
  const segLen=Math.max(.001,an.cum[s]-an.cum[s-1]),f=clamp((d-an.cum[s-1])/segLen,0,1);
  const x=lerp(an.pts[s-1][0],an.pts[s][0],f),z=lerp(an.pts[s-1][1],an.pts[s][1],f);
  an.g.position.set(x,CONV_Y,z); // siempre apoyada en rodillos
  if(!an.keepYaw){
   const dx=an.pts[s][0]-an.pts[s-1][0],dz=an.pts[s][1]-an.pts[s-1][1];
   if(dx||dz){const want=Math.atan2(dx,dz);an.g.rotation.y+=angleWrap(want-an.g.rotation.y)*Math.min(1,dt*7);}
  }
  // Túnel de frío: adentro, la cuenta regresiva se pausa.
  const lot=currentLot();
  if(lot&&lot.kind==='refrigerado'&&a2.frioDeadline&&Math.hypot(x-27.6,z+13.325)<.45)a2.frioDeadline+=dt;
  if(an.dist>=an.total-.001){
   an.done=true;
   const last=an.pts[an.pts.length-1];an.g.position.set(last[0],CONV_Y,last[1]);
   a2.anims.splice(i,1);if(an.onDone)an.onDone();
  }
 }
 convVel=lerp(convVel,moving,Math.min(1,dt*6));
 // Solo giran los rodillos del tronco y del ramal elegido, a media cadencia;
 // los demás ramales quedan estáticos durante el follow.
 if(Math.abs(convVel)>.02&&actOn('convTick')){
  PERF.convAngle+=convVel*dt/.032;
  const tags=convRouteDest?['main',convRouteDest,...(convRouteDest==='RETENCIÓN'||convRouteDest==='CALIDAD'?['norte']:[])]:['main'];
  for(const r of convRollers)if(r.m&&tags.includes(r.tag))r.m.rotation[r.axis]+=convVel*dt/.032;
  if(PERF.frame%2===0)perfUpdateRollers(tags);
 }
 // Zumbido de rodillos mientras la cinta se mueve
 try{
  if(audio&&soundOn&&audio.state==='running'&&Math.abs(convVel)>.06){
   if(!convHum){const o=audio.createOscillator(),g=audio.createGain();o.type='triangle';o.frequency.value=62;g.gain.value=0;o.connect(g).connect(audio.destination);o.start();convHum={o,g};}
   convHum.o.frequency.value=52+Math.abs(convVel)*34;
   convHum.g.gain.setTargetAtTime(.011+Math.abs(convVel)*.008,audio.currentTime,.08);
  }else if(convHum)convHum.g.gain.setTargetAtTime(0,audio.currentTime,.08);
 }catch{}
 if(location.hash==='#qa'){const lot=currentLot(),g=lot?lotBoxes[lot.num]:null;
  canvas.dataset.conv=[convRouteDest||'-',bridge1.amount.toFixed(2),bridge2.amount.toFixed(2),g?g.position.y.toFixed(3):'-',convVel.toFixed(2)].join(',');}
}

// ---- Workers (same construction language as Act 1 office NPCs) ----
function nameSprite(name,role){
 const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');
 g.fillStyle='rgba(18,30,36,.88)';g.beginPath();g.roundRect(56,14,400,100,18);g.fill();
 g.strokeStyle='rgba(190,220,200,.75)';g.lineWidth=3;g.stroke();
 g.textAlign='center';g.fillStyle='#f4f7ec';g.font='900 44px system-ui';g.fillText(name,256,62,380);
 g.fillStyle='#bfe3cf';g.font='750 30px system-ui';g.fillText(role,256,100,380);
 const t=new THREE.CanvasTexture(c);if('colorSpace' in t)t.colorSpace=THREE.SRGBColorSpace;
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,opacity:0}));
 s.scale.set(.72,.18,1);s.position.y=1.98;s.visible=false;s.raycast=()=>{};return s;
}
function makeWorker(o){
 const figure=new THREE.Group(),torso=new THREE.Group(),head=new THREE.Group();
 figure.name=o.name;figure.position.set(o.x,o.y||0,o.z);figure.rotation.y=o.yaw||0;scene.add(figure);figure.add(torso,head);
 const rounded=(p,x,y,z,w,h,d,c)=>{const m=new THREE.Mesh(new THREE.IcosahedronGeometry(1,0),mat(c));m.scale.set(w/2,h/2,d/2);m.position.set(x,y,z);p.add(m);return m;};
 const cube=(p,x,y,z,w,h,d,c)=>box(x,y,z,w,h,d,c,p);
 const sitting=o.seat,base=sitting?.58:.86,chest=sitting?.99:1.18,chin=sitting?1.16:1.42;
 rounded(torso,0,base+.025,.012,.40,.23,.31,o.pants);
 // Torso con frente en z≈.16: chaleco, fajas, credencial y radio quedan
 // apoyados sobre la superficie, nunca enterrados ni recortados.
 const vest=rounded(torso,0,chest-.075,.008,o.width||.49,sitting?.49:.55,.30,o.shirt);
 cube(torso,0,chest-.105,.157,.104,.30,.017,o.trim||o.shirt);
 cube(torso,.108,chest-.012,.159,.095,.056,.016,'#d2d6c4');cube(torso,.108,chest-.012,.17,.068,.017,.009,o.shirt);
 if(o.vest){for(const sx of [-1,1])cube(torso,sx*.118,chest-.085,.163,.20,.44,.022,o.vest);cube(torso,0,chest-.085,-.163,.44,.44,.022,o.vest);cube(torso,0,chest-.20,.178,.44,.055,.014,'#d8e6a0');cube(torso,0,chest-.20,-.178,.44,.055,.014,'#d8e6a0');}
 if(o.hiviz){for(const yy of [chest-.02,chest-.24]){cube(torso,0,yy,.176,.34,.05,.014,'#d8e6a0');cube(torso,0,yy,-.176,.34,.05,.014,'#d8e6a0');for(const sx of [-1,1])cube(torso,sx*.238,yy,0,.016,.05,.30,'#d8e6a0');}}
 if(o.lanyard){for(const sx of [-1,1]){const s=cube(torso,sx*.055,chest+.02,.165,.022,.3,.01,'#7a3a4e');s.rotation.z=sx*.18;}cube(torso,0,chest-.16,.175,.11,.15,.014,'#f0ead2');cube(torso,0,chest-.13,.184,.08,.05,.008,'#33525c');}
 if(o.strap){const s=cube(torso,0,chest-.05,.176,.07,.55,.018,'#5d4630');s.rotation.z=.72;cube(torso,-.27,base-.02,-.02,.24,.32,.14,'#7a5a38');cube(torso,-.27,base+.11,.055,.24,.07,.02,'#5d4630');}
 if(o.tablet){const tb=cube(torso,0,chest-.06,.34,.34,.25,.025,'#22282c');tb.rotation.x=-.42;const scr=cube(torso,0,chest-.055,.355,.30,.21,.012,glow('#9fc4bd',.7));scr.rotation.x=-.42;}
 if(o.belt){cube(torso,0,base+.1,0,(o.width||.49)+.02,.08,.34,'#4a3826');for(let i=0;i<3;i++)cube(torso,-.14+i*.14,base+.02,.185,.07,.16,.05,['#8a4a3a','#c8c2b0','#33525c'][i]);}
 if(o.radio){cube(torso,-.16,chest+.02,.185,.075,.14,.055,'#22282c');cube(torso,-.16,chest+.15,.185,.015,.13,.015,'#22282c');cube(torso,-.16,chest-.045,.215,.045,.03,.02,'#7ee787');} // radio apoyada en el pecho
 rounded(torso,0,chin-.03,.012,.14,.20,.14,o.skin); // cuello corto y centrado: conecta torso y cabeza, sin hueco
 head.position.set(0,chin,.005);
 const hw=o.width>.5?.315:.288;
 rounded(head,0,.159,0,hw,.385,.293,o.skin);rounded(head,0,.088,.045,hw*.72,.212,.20,o.skin);
 for(const side of [-1,1])rounded(head,side*(hw*.5+.008),.15,0,.055,.09,.055,o.skin);
 rounded(head,0,.128,.14,.055,.065,.055,o.skin);
 for(const side of [-1,1]){cube(head,side*.061,.164,.138,.078,.036,.016,'#f0e9d5');cube(head,side*.059,.161,.148,.026,.032,.013,o.iris||'#35372f');cube(head,side*.062,.199,.14,.079,.018,.018,o.hair);}
 cube(head,0,.072,.148,.072,.016,.011,'#5b332c');
 if(o.hairKind==='bun'){rounded(head,0,.272,-.044,.336,.231,.293,o.hair);rounded(head,0,.26,-.16,.17,.17,.15,o.hair);for(const side of [-1,1])rounded(head,side*.114,.184,-.006,.087,.2,.171,o.hair);}
 else if(o.hairKind==='ponytail'){rounded(head,0,.27,-.03,.34,.22,.29,o.hair);rounded(head,0,.1,-.19,.13,.42,.12,o.hair);rounded(head,-.06,.25,.09,.18,.12,.16,o.hair);}
 else if(o.hairKind==='fringe'){const sw=rounded(head,.009,.284,.015,.363,.192,.295,o.hair);sw.rotation.z=-.2;const fr=rounded(head,-.066,.247,.088,.191,.126,.187,o.hair);fr.rotation.z=.38;for(const side of [-1,1])rounded(head,side*.129,.207,-.05,.08,.15,.18,o.hair);}
 else if(o.hairKind==='cap'){rounded(head,0,.255,-.015,.34,.17,.30,o.cap||o.hair);cube(head,0,.228,.155,.20,.025,.11,o.cap||o.hair);rounded(head,0,.12,-.115,.30,.20,.10,o.hair);rounded(head,0,.035,.085,.17,.07,.12,o.hair);} // gorra apoyada en el cráneo, visera corta hacia adelante
 else if(o.hairKind==='helmet'){const dome=new THREE.Mesh(new THREE.SphereGeometry(.20,12,7,0,TAU,0,Math.PI/2),mat(o.cap||'#e8c832'));dome.position.set(0,.218,0);dome.scale.set(1,.82,1.05);head.add(dome);const brim=new THREE.Mesh(new THREE.CylinderGeometry(.225,.225,.022,14),mat(o.cap||'#e8c832'));brim.position.set(0,.212,0);head.add(brim);if(o.noFacialHair){rounded(head,0,.10,-.17,.13,.40,.12,o.hair);for(const side of [-1,1])rounded(head,side*.135,.13,-.03,.07,.24,.14,o.hair);}else rounded(head,0,.055,.045,.23,.13,.20,o.hair);} // casco sobre la frente (ojos libres); Inés: pelo femenino bajo el casco, sin barba ni bigote
 else if(o.hairKind==='bald'){rounded(head,0,.03,.06,.22,.13,.18,o.hair);for(const side of [-1,1])rounded(head,side*.13,.17,-.03,.07,.16,.15,o.hair);}
 else{rounded(head,0,.262,-.035,.358,.2,.26,o.hair);for(const side of [-1,1])rounded(head,side*.12,.221,.027,.112,.144,.17,o.hair);}
 if(o.glasses){for(const side of [-1,1]){cube(head,side*.064,.166,.153,.111,.013,.016,'#25272b');cube(head,side*.111,.182,.154,.014,.048,.016,'#25272b');}cube(head,0,.182,.154,.026,.014,.016,'#25272b');}
 if(o.headset){for(const side of [-1,1])cube(head,side*.155,.16,0,.05,.11,.09,'#22282c');cube(head,.13,.06,.13,.02,.02,.14,'#22282c');cube(head,.13,.06,.2,.045,.045,.045,'#3a454c');const band=new THREE.Mesh(new THREE.TorusGeometry(.17,.016,6,14,Math.PI),mat('#22282c'));band.position.set(0,.17,0);head.add(band);}
 fuse(torso);fuse(head);
 const arms=[],legs=[];
 for(const s of [-1,1]){
  arms.push({s,shoulder:V(s*(o.width||.49)*.44,chest+.065,0),shoulderEff:V(0,0,0),upper:link(figure,.128,.138,o.shirt),fore:link(figure,.101,.105,o.sleeve||o.shirt),palm:(()=>{const m=new THREE.Mesh(new THREE.IcosahedronGeometry(1,0),mat(o.skin));m.scale.set(.06,.044,.06);figure.add(m);return m;})(),elbow:V(0,0,0),hand:V(0,0,0)});
  legs.push({s,thigh:link(figure,.183,.188,o.pants),calf:link(figure,.133,.147,o.pants),foot:box(0,0,0,.157,.106,.239,o.shoes||'#273238',figure)});
 }
 let clipboardMesh=null;
 if(o.clipboard){clipboardMesh=new THREE.Group();box(0,0,0,.3,.42,.03,'#826040',clipboardMesh);box(0,0,.02,.26,.37,.012,'#f3ecd5',clipboardMesh);box(0,.2,.03,.12,.04,.02,'#536565',clipboardMesh);figure.add(clipboardMesh);}
 const label=nameSprite(o.name,o.role);label.position.y=sitting?1.72:1.98;figure.add(label);
 const _hip=V(0,0,0),_knee=V(0,0,0),_ankle=V(0,0,0);
 const update=(pose)=>{
  // La inclinación pivota en la cadera (base), no en el piso: torso, cuello,
  // cabeza y hombros se mueven juntos y nada se despega del cuerpo.
  const lean=clamp(pose.lean||0,-.04,.16),bob=pose.bob||0,cosL=Math.cos(lean),sinL=Math.sin(lean);
  const torsoYaw=clamp(pose.torsoYaw||0,-.18,.18);
  head.rotation.set(clamp(pose.head?.[0]||0,-.12,.34),clamp(pose.head?.[1]||0,-.65,.65),0);
  torso.rotation.x=lean;torso.rotation.y=torsoYaw;
  torso.position.set(0,bob+base*(1-cosL),-base*sinL);
  head.position.set(0,bob+base+(chin-base)*cosL-.005*sinL,(chin-base)*sinL+.005*cosL);
  for(let i=0;i<2;i++){
   const a=arms[i],h=pose.hands[i];a.hand.set(h[0],h[1]+bob,h[2]);
   const sy=a.shoulder.y,sx=a.shoulder.x;
   const ly=base+(sy-base)*cosL,lz=(sy-base)*sinL;
   a.shoulderEff.set(sx*Math.cos(torsoYaw),bob+ly,-sx*Math.sin(torsoYaw)+lz);
   const reach=a.hand.distanceTo(a.shoulderEff);
   if(reach>.56)a.hand.copy(a.shoulderEff).addScaledVector(a.hand.clone().sub(a.shoulderEff),.56/reach);
   const len=Math.max(.02,a.hand.distanceTo(a.shoulderEff));
   const span=Math.min(.56,len),hh=Math.sqrt(Math.max(.004,.28*.28-(span*.5)**2));
   a.elbow.copy(a.shoulderEff).lerp(a.hand,.5);
   a.elbow.x+=a.s*hh*.38*clamp((a.s*a.hand.x+.12)/.3,.15,1);a.elbow.y-=hh*.85;
   align(a.upper,a.shoulderEff,a.elbow);align(a.fore,a.elbow,a.hand);a.palm.position.copy(a.hand);
   const l=legs[i],g=pose.gait?Math.sin(pose.gait)*l.s:0,up=Math.max(0,g)*.11*(pose.gait?1:0);
   _hip.set(l.s*.104,base+(pose.bob||0),0);
   if(sitting){_knee.set(l.s*.122,.47,.30);_ankle.set(l.s*.132,.10,.30);}
   else if(o.groundedStride){
    const cycle=((pose.gait||0)/TAU+(l.s===-1?.5:0))%1,stance=.62;
    const swingT=clamp((cycle-stance)/(1-stance),0,1);
    const travel=cycle<stance ? lerp(.251,-.251,cycle/stance) : lerp(-.251,.251,soft(swingT));
    const lift=cycle<stance?0:.12*Math.sin(Math.PI*swingT);
    const blend=pose.groundWeight||0;
    _knee.set(l.s*.122,.47+lift*.48*blend,.09+travel*.52*blend);
    _ankle.set(l.s*.132,.118+lift*blend,.035+travel*blend);
   }else{_knee.set(l.s*.122,.47+up*.35,.047+.16*g);_ankle.set(l.s*.132,.118+up,.033+.23*g);}
   align(l.thigh,_hip,_knee);align(l.calf,_knee,_ankle);
   l.foot.position.set(_ankle.x,_ankle.y-.065,_ankle.z+.049);l.foot.rotation.x=sitting||o.groundedStride?0:-g*.13;
  }
  if(clipboardMesh){clipboardMesh.position.set(pose.hands[0][0]+.02,pose.hands[0][1]+.10,pose.hands[0][2]+.04);clipboardMesh.rotation.set(-.18,.08,.04);}
 };
 const w={...o,figure,update,label,x:o.x,z:o.z,yaw:o.yaw||0,home:{x:o.x,z:o.z,yaw:o.yaw||0},patrolDir:1,patrolPause:0,gaitPhase:0,_pose:{hands:[[-.27,.82,.05],[.27,.82,.05]],head:[.08,0],gait:0,lean:0,bob:0,torsoYaw:0}};
 act2Workers.push(w);return w;
}
// Frente del modelo de trabajador: cara, torso, pies y portapapeles están
// en +z local. El rumbo de marcha es atan2(vx,vz) + WORKER_FWD.
const WORKER_FWD=0;
const W={};
// Puestos fijos y carriles cortos y despejados: nadie patrulla entre muebles.
W.lia=makeWorker({name:'Lía',role:'Oficina',x:12.3,z:-3.7,yaw:Math.PI,seat:true,kind:'typing',hairKind:'ponytail',hair:'#3a2a20',skin:'#c98d64',shirt:'#6e4a62',trim:'#54384c',pants:'#3c4454',lanyard:true,width:.45});
W.tito=null; // seated on the forklift, built below
W.vera=makeWorker({name:'Vera',role:'Gerencia',x:29.15,z:-4.8,yaw:-.85,kind:'tablet',hairKind:'bun',hair:'#8a8d90',skin:'#d9a37e',shirt:'#333d4d',trim:'#e8e2d2',pants:'#2c333e',width:.46,glasses:true,tablet:true});
W.bruno=makeWorker({name:'Bruno',role:'Ventas',x:18.4,z:-3.7,yaw:Math.PI,seat:true,kind:'typing',hairKind:'fringe',hair:'#241d18',skin:'#a9744f',shirt:'#2e5e6e',trim:'#224a57',pants:'#37424e',headset:true,width:.5});
W.mara=makeWorker({name:'Mara',role:'RRHH',x:12.7,z:-7.85,yaw:Math.PI,seat:true,kind:'typing',hairKind:'fringe',hair:'#6e3a24',skin:'#e0aa80',shirt:'#456255',trim:'#d8cfb8',pants:'#4a4038',width:.46});
W.dani=makeWorker({name:'Dani',role:'Vendedor de ruta',x:18.7,z:-7.85,yaw:Math.PI/2,kind:'route',hairKind:'cap',cap:'#8a4038',hair:'#2c211a',skin:'#b97f56',shirt:'#a89468',trim:'#7d6c44',pants:'#44505c',strap:true,width:.47,route:[[18.7,-7.85],[21.7,-7.85]],speed:.72});
// Omar espera al costado del eje de ingreso (z=-11.6), fuera del camino
// puerta->piso: su cuerpo nunca tapa el pasaje ni el anillo del Paso 2.
W.omar=makeWorker({name:'Omar',role:'Supervisor',x:15.2,z:-10.4,yaw:-Math.PI/2,kind:'patrol',hairKind:'helmet',cap:'#f2f0e6',hair:'#4a4038',skin:'#8a5f3d',shirt:'#7fa8c9',trim:'#5b84a8',sleeve:'#8a5f3d',vest:'#1f3a5f',pants:'#333c44',radio:true,width:.52,route:[[16.2,-17.7],[22.6,-17.7]],speed:.82});
W.rulo=makeWorker({name:'Rulo',role:'Camionero · 07',x:30.8,z:-20.7,yaw:-1.2,kind:'crossed',hairKind:'cap',cap:'#33525c',hair:'#3a3128',skin:'#c98d64',shirt:'#5d6e46',trim:'#46543a',pants:'#3c4450',width:.54});
W.ines=makeWorker({name:'Inés',role:'Seguridad e Higiene',x:32.6,z:-13.6,yaw:Math.PI,kind:'patrol',hairKind:'helmet',cap:'#e8c832',hair:'#241d18',skin:'#d9a37e',shirt:'#96504a',trim:'#743c38',sleeve:'#d9a37a',pants:'#333c44',hiviz:true,noFacialHair:true,clipboard:true,width:.46,route:[[32.6,-12.8],[32.6,-20.2]],speed:.68,groundedStride:true});
W.aldo=makeWorker({name:'Aldo',role:'Dueño',x:22.55,z:-5.35,yaw:Math.PI,kind:'tablet',hairKind:'bald',hair:'#b8b4ac',skin:'#d9a37e',shirt:'#2c3444',trim:'#e8e2d2',pants:'#242a34',width:.52,glasses:true,tablet:true});
W.sofi=makeWorker({name:'Sofi',role:'Analista de control',x:36.0,z:-8.75,yaw:Math.PI/2,seat:true,kind:'monitor',hairKind:'bun',hair:'#1f1a24',skin:'#a9744f',shirt:'#4b4266',trim:'#7d72a0',pants:'#363e4c',headset:true,width:.45});
W.leo=makeWorker({name:'Leo',role:'Técnico',x:26.3,z:-9.85,yaw:Math.PI,kind:'fixing',hairKind:'cap',cap:'#2e5e4e',hair:'#241d18',skin:'#e0aa80',shirt:'#3a6e5e',trim:'#2c5548',pants:'#3c4450',belt:true,width:.48});
// Forklift + Tito. Carril perimetral este: centro x=23.82, horquillas al norte
// (+z, hacia Calidad); vuelve en reversa vacío. Nunca gira dentro del carril.
const FORK_X=34.82,FORK_S=-22.0,FORK_N=-13.6,CROSS_Z=-15.8;
let crossLightRed=false;
const forklift=new THREE.Group();forklift.position.set(FORK_X,0,FORK_S);forklift.rotation.y=-Math.PI/2;forklift.scale.setScalar(.92);scene.add(forklift);
box(-.45,.35,0,.75,.5,.78,'#c39a3a',forklift);box(-.68,.55,0,.3,.42,.7,'#a87f2e',forklift);box(.12,.255,0,.55,.05,.6,'#4a565e',forklift);
for(const dz of [-.34,.34]){box(.52,1.05,dz,.09,2.1,.09,'#3a454c',forklift);box(-.55,1.05,dz,.09,2.1,.09,'#3a454c',forklift);}
box(-.02,2.14,0,1.25,.08,.8,'#3a454c',forklift);
contact(-.08,0,1.62,1.27,.027,forklift);
const forkCarriage=new THREE.Group();forklift.add(forkCarriage);
box(.62,.75,0,.07,1.3,.72,'#4a565e',forkCarriage);
for(const dz of [-.24,.24])box(1.15,.09,dz,1.0,.05,.13,'#8a9296',forkCarriage);
const forkLoad=new THREE.Group();forkCarriage.add(forkLoad);
box(1.12,.2,0,.95,.09,.85,'#9d7b56',forkLoad);box(1.12,.52,0,.8,.55,.7,'#bb9765',forkLoad);box(1.12,.52,.36,.5,.3,.02,'#f3ecd5',forkLoad);
for(const [wx,wz,wr] of [[.38,-.42,.3],[.38,.42,.3],[-.55,-.4,.24],[-.55,.4,.24]]){const w=new THREE.Mesh(new THREE.CylinderGeometry(wr,wr,.16,14),mat('#22282c'));w.position.set(wx,wr,wz);w.rotation.x=Math.PI/2;forklift.add(w);}
box(-.32,.687,0,.45,.1,.45,'#2c343a',forklift);box(-.54,.95,0,.09,.55,.45,'#2c343a',forklift);
const wheel=new THREE.Mesh(new THREE.TorusGeometry(.17,.022,6,16),mat('#22282c'));wheel.position.set(.10,1.16,0);wheel.rotation.y=Math.PI/2;wheel.rotation.x=.35;forklift.add(wheel);
box(.02,.92,0,.05,.5,.05,'#3a454c',forklift);
const beaconOn=glow('#ffd166'),beaconOff=glow('#8a6a20');
const forkBeacon=box(-.02,2.26,0,.14,.12,.14,beaconOff,forklift);
W.tito=makeWorker({name:'Tito',role:'Depósito · Autoelevador',x:FORK_X,z:FORK_S,yaw:0,seat:true,kind:'forklift',hairKind:'helmet',cap:'#d9b83a',hair:'#2c211a',skin:'#8a5f3d',shirt:'#3e6e8e',trim:'#2c5068',sleeve:'#8a5f3d',pants:'#333c44',hiviz:true,width:.54});
// Asiento y apoyapiés a la altura del cuerpo sentado: pelvis sobre el asiento, pies en la chapa.
scene.remove(W.tito.figure);W.tito.figure.position.set(-.30,.247,0);W.tito.figure.rotation.y=Math.PI/2;W.tito.label.position.y=1.86;forklift.add(W.tito.figure);
// Semáforo del cruce: poste en la senda peatonal y otro del lado de las jaulas.
const crossLampMats={redOn:glow('#ff4038'),redOff:glow('#5a2320'),greenOn:glow('#51e07a'),greenOff:glow('#1e4630')};
const crossLamps=[];
for(const [lx,lz] of [[33.95,-15.02],[35.58,-15.02]]){
 box(lx,1.0,lz,.07,2.0,.07,dark,scene,true);box(lx,1.82,lz,.15,.56,.24,dark2);
 const r=box(lx-.09,1.97,lz,.05,.17,.17,crossLampMats.redOff),g=box(lx-.09,1.68,lz,.05,.17,.17,crossLampMats.greenOn);
 crossLamps.push({r,g});
}
const workerLines={
 'Lía':['Estoy cargando las credenciales de los que entran mañana. La mía la llevo colgada, si no la pierdo.','¿Viste el manifiesto nuevo? Cinco lotes. Compará siempre etiqueta contra papel.'],
 'Vera':['Desde la oficina vidriada veo todo el piso. Aldo está en Gerencia, a nivel del piso; yo miro desde acá.','Si un lote está retenido, no sale. Ni con apuro, ni con firma mía.'],
 'Bruno':['Estoy con un cliente en línea. Ventas promete, Depósito cumple… o no.','El camión 07 sale antes si Rulo se pone nervioso. Ojo con eso.'],
 'Mara':['Estoy con el ingreso de Dani. Le falta firmar la planilla de ruta.','Si tenés un minuto, acompañalo hasta Seguridad. Aprende mirando.'],
 'Dani':['Salgo a ruta con la bandolera y vuelvo con pedidos. Hoy entré y salí tres veces.','Mara me está haciendo el ingreso. Todavía me pierdo entre Oficina y Depósito.'],
 'Omar':['Yo patrullo el piso. Vos ruteás los cinco lotes de la cinta.','Procedimiento primero, apuro después. Cualquier duda, me buscás.'],
 'Rulo':['El 07 es mío. Si me cargan bien, salgo temprano y no reniego.','Nada retenido en mi caja, ¿eh? Una vez casi me llevo un problema a la ruta.'],
 'Inés':['Patrullo Seguridad e Higiene. El carril de Tito se cruza solo por la cebra, con luz verde.','Si toca bocina, está por salir. Esperá en la senda, detrás de la baranda.'],
 'Aldo':['Desde la oficina vidriada veo el piso entero. El último turno se mira de frente, a nivel del piso.','No me importa la velocidad. Me importa que nadie se lastime y nada salga mal.'],
 'Sofi':['En los monitores veo cada lote en vivo. Si ruteás mal, salta acá al instante.','La etiqueta manda poco: manda el manifiesto. Acordate.'],
 'Leo':['La impresora del taller se traba cuando más la necesitan. Ley de Murphy.','Si se te traba algo, llamame. Pero no me apures con el destornillador en la mano.'],
 'Tito':['Yo muevo lo pesado con el autoelevador, por mi carril contra la pared este. Vos no levantes nada de más de veinte kilos.','Si un lote es pesado, pedime ayuda y me posiciono en la zona de carga del muelle.']
};
// ---- Act 2 state / lots ----
const DESTS=['CAMIÓN 04','CAMIÓN 07','RETENCIÓN','CALIDAD'];
// Orden pedagógico del primer manifiesto: discrepancia, frágil, pesado, refrigerado, retenido.
const TEMPLATES=[
 {estado:'AUTORIZADO',destino:'CAMIÓN 07',etiqueta:'CAMIÓN 04',peso:12,cuidado:'Normal',kind:'normal',color:'#456e91'},
 {estado:'AUTORIZADO',destino:'CAMIÓN 07',etiqueta:'CAMIÓN 07',peso:6,cuidado:'Frágil',kind:'fragil',color:'#7a9a5e'},
 {estado:'AUTORIZADO',destino:'CAMIÓN 04',etiqueta:'CAMIÓN 04',peso:48,cuidado:'Pesado',kind:'pesado',color:'#6e5a7a'},
 {estado:'AUTORIZADO',destino:'CALIDAD',etiqueta:'CALIDAD',peso:8,cuidado:'Refrigerado',kind:'refrigerado',color:'#4e8a9a'},
 {estado:'RETENIDO',destino:'RETENCIÓN',etiqueta:'CAMIÓN 07',peso:9,cuidado:'Normal',kind:'retenido',color:'#a96c42'}
];
const LOT_NUMS=[31,45,58,63,77];
const lotBoxes={};
for(const n of LOT_NUMS){const g=packageAt(-99,.78,beltZ,.6,.54,.58,'#bb9765');labelPack(g,String(n),'#33525c',.6,.54,.58,true);lotBoxes[n]=g;}
let a2=null;
function generateLots(seed){
 const tpl=TEMPLATES.slice();
 if(seed!==7){const rand=random(seed*7919+13);for(let i=tpl.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[tpl[i],tpl[j]]=[tpl[j],tpl[i]];}}
 return LOT_NUMS.map((n,i)=>({num:n,...tpl[i],scanned:false,done:false,wrong:0}));
}
function queueSlot(i){return [scanX-i*1.35,CONV_Y,beltZ];}
function placeLots(offsetX=0){
 // Solo el lote actual está en la cinta a la vista; los siguientes entran
 // de a uno cuando se confirma el anterior. Nada de cola precargada.
 a2.lots.forEach((lot,i)=>{
  const g=lotBoxes[lot.num];
  if(lot.done)return;
  const idx=a2.lots.slice(0,i).filter(l=>!l.done).length;
  const s=queueSlot(idx);g.position.set(s[0]+offsetX,s[1],s[2]);g.rotation.set(0,Math.PI/2,0);g.visible=idx===0;
 });
}
function currentLot(){return a2?.lots.find(l=>!l.done)||null;}
function resetAct2State(seed){
 a2={seed,lots:generateLots(seed),resolved:0,metrics:{precision:100,seguridad:100,clima:75},cintaLenta:false,assisted:false,assistPending:false,
  entered:false,startAt:0,timerStarted:false,timeAdjust:0,criticalAttempts:0,anims:[],incidents:{},frioDeadline:0,frioWarned:false,frioExpired:false,
  fork:{z:FORK_S,dir:1,state:'parked',timer:0,speed:0,beepAt:0,warnBeep:0,load:true,loadAt:0,loadNext:true,yielding:false,inLane:false,penalized:false,assistAt:0},hazardCool:0,doorShotAt:0,reportShown:false,
  step:1,sub:'door',stepAt:clock,hintStage:0,pulseUntil:0,scanUntil:0,scanStartedAt:0,scanToken:0,scanBeeped:false,scanTimer:null,free:false,lockedAt:0,greeted:false,greetedAt:0,beyondDoorSince:0,batanPending:false,lotPending:false};
 act2Door=0;doorLeaf.position.z=-13.6;guideStrips.visible=false;
 cintaLamp.material=glow('#8a8f7a');barrierLamp.material=glow('#7ee787');barrierArm.rotation.z=-.3;resetConveyor();
 forklift.position.set(FORK_X,0,FORK_S);forklift.rotation.y=-Math.PI/2;act2Fork.x=FORK_X;act2Fork.z=FORK_S;forkLoad.visible=true;forkCarriage.position.y=.14;crossLightRed=false;
 for(const l of crossLamps){l.r.material=crossLampMats.redOff;l.g.material=crossLampMats.greenOn;}
 for(const w of act2Workers){if(w===W.tito)continue;w.x=w.home.x;w.z=w.home.z;w.yaw=w.home.yaw;w.patrolDir=1;w.patrolPause=0;w.gaitPhase=0;w.figure.position.set(w.home.x,w.y||0,w.home.z);w.figure.rotation.set(0,w.home.yaw,0);}
 placeLots();drawAct2BoardsNow();updateAct2Hud(true);
 const hud=U('act2Hud');if(hud)hud.hidden=true;
}
function setA2Step(step,sub,glance=true){
 a2.step=step;a2.sub=sub;a2.stepAt=clock;a2.hintStage=0;PERF.objFrame=-1;
 // Necesidad del paso: se ENCOLA solo el subsistema que el paso usa (latch,
 // uno cada 0,5 s). Nunca activación en bloque ni en Paso 1/2.
 if(sub==='batan-intro'){placeBatanAtAnchor();actQueue('depositoStatic');actQueue('depositoCrew');actQueue('omarPatrol');}
 else if(sub==='scan'||sub==='scanning'){actQueue('depositoStatic');actQueue('readerLot',true);}
 else if(sub==='choose'){actQueue('depositoStatic');actQueue('readerLot',true);actQueue('diverter',true);}
 else if(sub==='follow'||sub==='returning'||sub==='confirm'){actQueue('diverter',true);actQueue('convTick',true);}
 else if(sub==='sofi'){actQueue('controlStatic');actQueue('controlCrew');actQueue('forklift');} // la ruta a Sofi cruza el carril por la cebra
 else if(sub==='prep-tito'||sub==='wait-tito'){actQueue('muelleStatic');actQueue('forklift',true);}
 else if(sub==='incident'){const w=W[INCIDENT_FOR[a2.resolved]]||W.omar;
  if(w===W.rulo){actQueue('muelleStatic');actQueue('muelleCrew');}
  else if(w===W.leo){actQueue('controlStatic');actQueue('controlCrew');}
  else if(w===W.mara){actQueue('oficinaStatic');actQueue('rrhhCrew');}
  else actQueue('omarPatrol');}
 else if(sub==='free')actQueueAll();
 if(location.hash==='#qa'){canvas.dataset.a2Step=String(step);canvas.dataset.a2Sub=sub;}
 if(glance&&phase>=4&&!conversation&&!paused){
  const info=a2Objective();
  if(info&&info.dest){
   const d=Math.hypot(info.dest[0]-px,info.dest[1]-pz),ang=Math.abs(angleWrap(Math.atan2(-(info.dest[0]-px),-(info.dest[1]-pz))-yaw));
   if(d>5.5||ang>.75)glanceAt(info.dest[0],1.45,info.dest[1],1.5);
  }
 }
 updateAct2Hud(true);
}
function resetAct2(){resetAct2State(7);}
function fmtTime(s){s=Math.max(0,Math.floor(s));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');}
function a2Elapsed(){return a2.timerStarted?clock-a2.startAt+a2.timeAdjust:0;}
let _hudAt=-9;
function updateAct2Hud(force=false){
 const hud=U('act2Hud');if(!hud||!a2)return;
 hud.hidden=!(phase>=4);
 if(hud.hidden)return;
 if(!force&&clock-_hudAt<.25)return;_hudAt=clock;
 const m=a2.metrics;
 let txt='Lotes '+a2.resolved+'/5 · '+(a2.timerStarted?fmtTime(a2Elapsed()):'--:--')+' · Manifiesto #'+a2.seed+'\nPrecisión '+Math.round(m.precision)+' · Seguridad '+Math.round(m.seguridad)+' · Clima '+Math.round(m.clima);
 const lot=currentLot();
 if(lot&&lot.kind==='refrigerado'&&lot.scanned&&a2.frioDeadline)txt+='\n❄ Refrigerado: '+fmtTime(a2.frioDeadline-clock);
 if(a2.cintaLenta)txt+='\nCinta lenta: sí';
 if(hud.textContent!==txt)hud.textContent=txt;
}
function drawAct2Boards(){
 // Solo marca sucio y encola: el redibujo (2 canvas + needsUpdate) tiene su
 // propio turno en la cola de activación, una vez por cambio de datos.
 // Durante el follow queda diferido: se dibuja una sola vez al llegar.
 if(!a2)return;ACT.boardsDirty=true;
 if(a2.sub==='follow'||a2.sub==='returning')return;
 actQueue('boards');
}
function drawAct2BoardsNow(){
 if(!a2)return;ACT.boardsDirty=false;
 const g=boardCv.getContext('2d');
 g.fillStyle='#14242c';g.fillRect(0,0,640,800);g.strokeStyle='#3d5a63';g.lineWidth=5;g.strokeRect(12,12,616,776);
 g.fillStyle='#eaffd8';g.textBaseline='middle';g.font='900 48px system-ui';g.fillText('MANIFIESTO',30,58,580);
 g.font='800 30px system-ui';g.fillStyle='#9fc4bb';g.fillText('PISO DE TRABAJO · #'+a2.seed+' · 5 LOTES',30,108,580);
 g.fillStyle='#1d3a34';g.fillRect(29,140,582,54);g.fillStyle='#eaffd8';g.font='850 28px system-ui';g.textAlign='center';
 g.fillText('LOTE',90,168);g.fillText('ESTADO',265,168);g.fillText('DESTINO',490,168);g.textAlign='left';
 a2.lots.forEach((lot,i)=>{
  const y=206+i*104;
  g.fillStyle=lot.done?'#1e3a2a':lot.estado==='RETENIDO'?'#3a2c1c':'#1b3038';g.fillRect(29,y,582,94);
  g.fillStyle=lot.estado==='RETENIDO'?'#a86a2a':'#2a6a94';g.fillRect(42,y+12,86,70);
  g.fillStyle='#fff';g.font='900 48px system-ui';g.textAlign='center';g.fillText(String(lot.num),85,y+48);
  g.fillStyle=lot.estado==='RETENIDO'?'#ffd9a0':'#bfe3d8';g.font='900 31px system-ui';g.fillText(lot.estado,265,y+34,205);
  g.fillStyle='#c8d8d2';g.font='700 25px system-ui';g.fillText(lot.peso+' kg · '+lot.cuidado,265,y+68,210);
  g.fillStyle='#f2f7ee';g.font='900 31px system-ui';g.fillText(lot.done?'✓ '+lot.destino:lot.destino,490,y+48,220);g.textAlign='left';
 });
 g.fillStyle='#9fc4bb';g.font='750 26px system-ui';g.fillText('Etiqueta ≠ manifiesto: verificá.',30,756,580);
 boardTex.needsUpdate=true;
 const m=monCv.getContext('2d');
 m.fillStyle='#14242c';m.fillRect(0,0,1000,560);m.fillStyle='#54f2df';m.fillRect(0,0,12,560);
 m.fillStyle='#eaffd8';m.font='900 46px system-ui';m.fillText('CONTROL · PISO DE TRABAJO',36,52);
 m.font='750 24px system-ui';m.fillStyle='#9fc4bb';m.fillText('Manifiesto #'+a2.seed+' · Resueltos '+a2.resolved+'/5 · Precisión '+Math.round(a2.metrics.precision),36,98);
 a2.lots.forEach((lot,i)=>{
  const y=130+i*80;
  m.fillStyle=lot.done?'#1e3a2a':'#1b3038';m.beginPath();m.roundRect(32,y,936,66,12);m.fill();
  m.fillStyle='#f2f7ee';m.font='900 34px system-ui';m.fillText('Lote '+lot.num,54,y+36);
  m.font='800 27px system-ui';m.fillStyle=lot.estado==='RETENIDO'?'#ffd9a0':'#7ee787';m.fillText(lot.estado,300,y+36);
  m.fillStyle='#f2f7ee';m.fillText(lot.done?'✓ '+lot.destino:lot.destino,600,y+36);
 });
 monTex.needsUpdate=true;
}
function bumpMetric(k,d){a2.metrics[k]=clamp(a2.metrics[k]+d,0,100);updateAct2Hud();drawAct2Boards();}
function openAct2Door(){
 setPhase(4);perfStartWarmup();U('showClose').textContent='Continuar al piso de trabajo';
 register('puerta-acto2',{label:'Puerta al piso de trabajo abierta',area:'Muelle 04',who:'Omar · Supervisor',why:'Cerrado el despacho del 27/72, se habilita el paso lateral al piso donde trabaja todo el equipo.'});
 batan('El 27 quedó adentro y el 72 en Retención. Pero no terminó: seguí la ruta turquesa por la puerta lateral.',7);
 guideStrips.visible=false;a2.doorShotAt=clock+1.1;setA2Step(1,'door',false);updateAct2Hud(true);
}
function enterWorkFloor(){
 if(a2.entered&&a2.sub!=='door')return;
 const already=a2.entered;
 a2.entered=true;a2.greeted=true;a2.greetedAt=clock;
 // El paso avanza ANTES del saludo: el saludo de Omar solo existe en Paso 2.
 // La tarjeta se repinta en el mismo frame que el subtítulo: nunca Paso 1
 // con el saludo de Omar en pantalla.
 a2.step=2;a2.sub='omar-intro';setPhase(5);jtMapStep('dgame');PERF.objFrame=-1;
 U('showClose').hidden=true;guideStrips.visible=false;
 paintObjectiveCard('ACTO 2 · PASO 2/12','Presentate con Omar','Omar · Supervisor · '+Math.hypot(W.omar.x-px,W.omar.z-pz).toFixed(1).replace('.',',')+' m');
 if(already){setA2Step(2,'omar-intro',false);return;}
 register('ingreso-piso',{label:'Ingreso al piso de trabajo',area:'Piso de trabajo',who:'Auxiliar de despacho',why:'El auxiliar cruzó el pasaje vidriado y entró al piso donde trabaja todo el equipo.'});
 // Primera vista compuesta: pasillo libre, Omar 4-5 m adelante, corrido y de frente.
 W.omar.x=W.omar.home.x;W.omar.z=W.omar.home.z;W.omar.yaw=-Math.PI/2;W.omar.figure.position.set(W.omar.x,0,W.omar.z);W.omar.figure.rotation.set(0,-Math.PI/2,0);
 say('Omar','¡Ahí llegaste! Vení, presentate y te explico el piso.',5);
 // Entrada segura: Batán, la cinta y los tableros NO arrancan en el pasaje.
 // Quedan pendientes hasta que termina la presentación con Omar (Paso 3).
 a2.batanPending=true;a2.lotPending=true;
 setA2Step(2,'omar-intro');updateAct2Hud(true);
}
// Tras Omar: Batán y el primer lote NO entran en el frame del diálogo.
// Cada uno es un turno de la cola (ver actActivate): Batán viaja recién en
// su paso de presentación, con la ruta precomputada una sola vez; el lote
// actual aparece recién en el paso de escaneo, solo ese lote.
// ---- Ruta turquesa del Acto 2: grilla BFS sobre el piso real, sin atravesar muebles ----
const A2G={x0:-6.6,z0:-28.6,step:.5,nx:92,nz:74};
const _a2Prior=new Int32Array(A2G.nx*A2G.nz),_a2Seen=new Uint8Array(A2G.nx*A2G.nz),_a2Queue=new Int32Array(A2G.nx*A2G.nz);
const A2_MANUAL=[[35.35,38.35,-19.4,-17.3],[35.35,38.35,-14.4,-12.25],[17.8,38.2,-29.0,-27.55],[10.4,11.0,-29.0,-14.6],[10.4,11.0,-12.6,-2.4]];
function a2StaticClear(x,z,margin=.30){
 const inAct1=x>=-6.6&&x<=6.72&&z>=-21.35&&z<=7.7;
 const inCorr=x>6.6&&x<10.65&&z>-15.02&&z<-12.18;
 const inFloor=x>=10.4&&x<38.28&&z>-28.72&&z<-2.53;
 if(!inAct1&&!inCorr&&!inFloor)return false;
 for(const b of A2_MANUAL)if(x>b[0]&&x<b[1]&&z>b[2]&&z<b[3])return false;
 for(const b of obstacles)if(x>b[0]-margin&&x<b[1]+margin&&z>b[2]-margin&&z<b[3]+margin)return false;
 return true;
}
let _a2Static=null,_a2StaticRow=0,_a2StaticReady=false;const _a2Dyn=new Uint8Array(A2G.nx*A2G.nz);
// Grilla estática en chunks acotados: máx. hasta el deadline (4 ms/frame en
// el warm-up), al menos una fila por llamada. Nunca un while hasta terminar.
function a2BuildStaticChunk(deadline){
 if(_a2StaticReady)return true;
 if(!_a2Static){_a2Static=new Uint8Array(A2G.nx*A2G.nz);_a2StaticRow=0;}
 do{
  const j=_a2StaticRow;
  for(let i=0;i<A2G.nx;i++)_a2Static[j*A2G.nx+i]=a2StaticClear(A2G.x0+i*A2G.step,A2G.z0+j*A2G.step)?1:0;
  _a2StaticRow++;
 }while(_a2StaticRow<A2G.nz&&performance.now()<deadline);
 if(_a2StaticRow>=A2G.nz)_a2StaticReady=true;
 return _a2StaticReady;
}
function a2ClosedBridge(x,z){return convBlock.some(b=>b.closed()&&x>b.x1-.245&&x<b.x2+.245&&z>b.z1-.245&&z<b.z2+.245);}
function a2BuildDyn(info){
 if(!_a2StaticReady)return false; // jamás construir la grilla de una en el pasaje
 _a2Dyn.set(_a2Static);
 for(const b of convBlock){if(!b.closed())continue;
  const i0=Math.max(0,Math.floor((b.x1-.245-A2G.x0)/A2G.step)),i1=Math.min(A2G.nx-1,Math.ceil((b.x2+.245-A2G.x0)/A2G.step));
  const j0=Math.max(0,Math.floor((b.z1-.245-A2G.z0)/A2G.step)),j1=Math.min(A2G.nz-1,Math.ceil((b.z2+.245-A2G.z0)/A2G.step));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(a2ClosedBridge(A2G.x0+i*A2G.step,A2G.z0+j*A2G.step))_a2Dyn[j*A2G.nx+i]=0;
 }
 const blockCircle=(cx,cz,r)=>{
  const i0=Math.max(0,Math.floor((cx-r-A2G.x0)/A2G.step)),i1=Math.min(A2G.nx-1,Math.ceil((cx+r-A2G.x0)/A2G.step));
  const j0=Math.max(0,Math.floor((cz-r-A2G.z0)/A2G.step)),j1=Math.min(A2G.nz-1,Math.ceil((cz+r-A2G.z0)/A2G.step));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const dx=A2G.x0+i*A2G.step-cx,dz=A2G.z0+j*A2G.step-cz;if(dx*dx+dz*dz<r*r)_a2Dyn[j*A2G.nx+i]=0;}
 };
 // Personas y autoelevador: la ruta rodea, no atraviesa (salvo el objetivo mismo).
 for(const w of act2Workers){if(w!==W.tito&&!(info&&info.worker===w))blockCircle(w.x,w.z,.52);}
 // Carril perimetral: la guía peatonal jamás lo recorre; solo lo cruza por la cebra.
 {
  const i0=Math.max(0,Math.floor((34.02-A2G.x0)/A2G.step)),i1=Math.min(A2G.nx-1,Math.ceil((35.62-A2G.x0)/A2G.step));
  const j0=Math.max(0,Math.floor((-23.05-A2G.z0)/A2G.step)),j1=Math.min(A2G.nz-1,Math.ceil((-10.9-A2G.z0)/A2G.step));
  for(let j=j0;j<=j1;j++){const cz=A2G.z0+j*A2G.step;if(cz>-16.45&&cz<-15.15)continue;for(let i=i0;i<=i1;i++)_a2Dyn[j*A2G.nx+i]=0;}
 }
 if(!(info&&info.sub==='batan-intro'))blockCircle(npc.x,npc.z,.62);
 if(act2Fork.x>-90)blockCircle(act2Fork.x,act2Fork.z,.91);
 return true;
}
function a2CellClear(x,z){
 const i=Math.round((x-A2G.x0)/A2G.step),j=Math.round((z-A2G.z0)/A2G.step);
 return i>=0&&j>=0&&i<A2G.nx&&j<A2G.nz&&!!_a2Dyn[j*A2G.nx+i];
}
let _a2RouteCache=null,_a2RouteKey='',_a2RouteAt=-9,_a2RouteAnchor=[0,0];
function routeLength(r){let s=0;for(let i=1;i<r.length;i++)s+=Math.hypot(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1]);return s;}
function a2GuideSegment(a,b,fromPlayer=false){
 const length=Math.hypot(a[0]-b[0],a[1]-b[1]),n=Math.max(1,Math.ceil(length/.10));
 for(let k=1;k<=n;k++){
  const x=lerp(a[0],b[0],k/n),z=lerp(a[1],b[1],k/n);
  if(!a2StaticClear(x,z,fromPlayer?.24:.30)||a2ClosedBridge(x,z)||blocked(x,z)||(!a2CellClear(x,z)&&!(fromPlayer&&k<n&&length*k/n<=.35)))return false;
 }
 return true;
}
function a2RouteTo(dest,info){
 const key=a2.step+':'+a2.sub+':'+Math.round(dest[0]*2)+','+Math.round(dest[1]*2)+':'+convBlock.map(b=>Number(b.closed())).join('');
 if(clock<ACT.routeHoldUntil)return [];
 if(key===_a2RouteKey&&clock-_a2RouteAt<.45){
  if(!_a2RouteCache)return [];
  if(Math.hypot(px-_a2RouteAnchor[0],pz-_a2RouteAnchor[1])<.28&&(_a2RouteCache.length<2||a2GuideSegment([px,pz],_a2RouteCache[1],true)))return [[px,pz],..._a2RouteCache.slice(1)];
 }
 _a2RouteKey=key;_a2RouteAt=clock;_a2RouteAnchor=[px,pz];_a2RouteCache=null;
 if(!a2BuildDyn(info))return [];
 const snap=(x,z,isStart=false)=>{
  // Búsqueda local en cuadrados crecientes, no la grilla 67x60 entera.
  const ci=clamp(Math.round((x-A2G.x0)/A2G.step),0,A2G.nx-1),cj=clamp(Math.round((z-A2G.z0)/A2G.step),0,A2G.nz-1);
  let best=null,bd=1e9;
  for(const R of [2,4,7,11,16,24,40,70]){
   for(let j=Math.max(0,cj-R);j<=Math.min(A2G.nz-1,cj+R);j++)for(let i=Math.max(0,ci-R);i<=Math.min(A2G.nx-1,ci+R);i++){
    if(!_a2Dyn[j*A2G.nx+i])continue;
    const cx=A2G.x0+i*A2G.step,cz=A2G.z0+j*A2G.step;
    const d=(cx-x)*(cx-x)+(cz-z)*(cz-z);if(d<bd&&(!isStart||a2GuideSegment([x,z],[cx,cz],true))){bd=d;best=[i,j];}
   }
   if(best&&Math.sqrt(bd)<(R-1)*A2G.step)break;
  }
  return best;
 };
 const A=snap(px,pz,true),B=snap(dest[0],dest[1]);
 if(!A||!B)return [];
 _a2Prior.fill(-1);_a2Seen.fill(0);
 let qh=0,qt=0;const start=A[1]*A2G.nx+A[0],goal=B[1]*A2G.nx+B[0];
 _a2Queue[qt++]=start;_a2Seen[start]=1;
 while(qh<qt){
  const n=_a2Queue[qh++];if(n===goal)break;
  const i=n%A2G.nx,j=(n/A2G.nx)|0;
  for(let di=-1;di<=1;di++)for(let dj=-1;dj<=1;dj++){
   if(!di&&!dj)continue;const ni=i+di,nj=j+dj;
   if(ni<0||nj<0||ni>=A2G.nx||nj>=A2G.nz)continue;
   const w=nj*A2G.nx+ni;if(_a2Seen[w]||!_a2Dyn[w])continue;
   if(di&&dj&&(!_a2Dyn[j*A2G.nx+i+di]||!_a2Dyn[(j+dj)*A2G.nx+i]))continue;
   _a2Seen[w]=1;_a2Prior[w]=n;_a2Queue[qt++]=w;
  }
 }
 if(!_a2Seen[goal])return [];
 const raw=[];for(let n=goal;n>=0;n=_a2Prior[n]){raw.push([A2G.x0+(n%A2G.nx)*A2G.step,A2G.z0+((n/A2G.nx)|0)*A2G.step]);if(n===start)break;}
 raw.reverse();raw.unshift([px,pz]);
 if(a2GuideSegment(raw.at(-1),dest))raw.push(dest);
 const smooth=[raw[0]];
 for(let i=0;i<raw.length-1;){let j=raw.length-1;while(j>i&&!a2GuideSegment(raw[i],raw[j],i===0))j--;if(j===i)return [];smooth.push(raw[j]);i=j;}
 _a2RouteCache=smooth;return smooth;
}
// Anillo en el piso + baliza chica y tenue sobre el objetivo: nunca tapa la caja.
const a2Ring=new THREE.Mesh(new THREE.RingGeometry(.55,.68,40),new THREE.MeshBasicMaterial({color:'#54f2df',transparent:true,opacity:.95,toneMapped:false,side:THREE.DoubleSide,depthWrite:false}));
a2Ring.rotation.x=-Math.PI/2;a2Ring.position.y=.035;a2Ring.visible=false;a2Ring.raycast=()=>{};scene.add(a2Ring);
const a2Beam=new THREE.Mesh(new THREE.CylinderGeometry(.07,.10,1.5,12,1,true),new THREE.MeshBasicMaterial({color:'#54f2df',transparent:true,opacity:.16,toneMapped:false,side:THREE.DoubleSide,depthWrite:false}));
a2Beam.position.y=2.45;a2Beam.visible=false;a2Beam.raycast=()=>{};scene.add(a2Beam);
// Hitboxes invisibles generosas: objetivo actual (lector/persona/zona) y la caja del lote.
const a2HitMat=new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,colorWrite:false});
const a2HitPrimary=new THREE.Mesh(new THREE.BoxGeometry(1.8,2.5,1.8),a2HitMat);
const a2HitBox=new THREE.Mesh(new THREE.BoxGeometry(1.8,1.7,1.8),a2HitMat);
a2HitPrimary.position.y=a2HitBox.position.y=-99;scene.add(a2HitPrimary,a2HitBox);
// Batán en Paso 3: ancla fija de Depósito, junto al lector/cinta, del lado
// del jugador (norte de la cinta), de frente a la ruta de aproximación.
// Sin viaje por el mapa: se lo coloca acá y se cancela cualquier travel.
const BATAN_ANCHOR=[14.2,-18.58],BATAN_FACE=.18;
function placeBatanAtAnchor(){
 npc.travel=null;npc.carry=0;npc.bend=0;
 npc.x=BATAN_ANCHOR[0];npc.z=BATAN_ANCHOR[1];
 npc.a=Math.hypot(px-npc.x,pz-npc.z)<6?Math.atan2(px-npc.x,pz-npc.z):BATAN_FACE;
 character.position.set(npc.x,0,npc.z);character.rotation.y=npc.a;character.visible=true;
}

const batanLabel=nameSprite('Batán','Depósito');batanLabel.position.y=2.05;character.add(batanLabel);
function updateA2Ring(info,now){
 const show=!!info&&!info.free&&!!info.ring&&!conversation&&!paused&&phase>=4;
 a2Ring.visible=a2Beam.visible=show;
 const t=info?.target;
 if(show&&t&&!t.locked){
  a2HitPrimary.position.set(t.x,t.y||1.2,t.z);
  const lot=currentLot(),g=lot&&['scan','scanning','choose','confirm'].includes(info.sub)?lotBoxes[lot.num]:null;
  if(g)a2HitBox.position.copy(g.position);else a2HitBox.position.y=-99;
 }else{a2HitPrimary.position.y=-99;a2HitBox.position.y=-99;}
 if(!show)return;
 a2Ring.position.x=info.ring[0];a2Ring.position.z=info.ring[1];
 a2Beam.position.x=info.ring[0];a2Beam.position.z=info.ring[1];a2Beam.position.y=2.45;
 const p=reduceMotion?1:1+.10*Math.sin(now*.005);
 a2Ring.scale.setScalar(p);a2Beam.material.opacity=.10+.04*Math.sin(now*.005);
}
const INCIDENT_FOR={1:'omar',2:'leo',3:'rulo',4:'mara'};
const DEST_APPROACH={'CAMIÓN 04':[20.8,-26.2],'CAMIÓN 07':[23.0,-26.2],'RETENCIÓN':[28.75,-16.50],'CALIDAD':[28.75,-14.84]};
function a2ObjectiveRaw(){
 if(!a2)return null;
 const lot=currentLot();
 // Geometría del objetivo (destino, anillo, hint). Paso, texto, nombre y
 // prompt los impone A2_STEPS en a2Objective(): una sola fuente de verdad.
 const stepFor={door:1,'omar-intro':2,'batan-intro':3}[a2.sub]??a2.step;
 const base={step:stepFor,sub:a2.sub,pulseUntil:a2.pulseUntil,free:a2.free,meta:'',worker:null,target:null};
 if(a2.free)return {...base,text:'Turno cerrado. Recorré el piso libremente.',targetName:'',dest:null,ring:null};
 const scanDest=[scanX,-18.55],scanRing=[scanX,beltZ];
 const lotMeta=lot?'Lote '+lot.num+' · '+lot.peso+' kg · '+lot.cuidado:'';
 switch(a2.sub){
  case 'door':return {...base,text:'Salí por la puerta al piso de trabajo.',targetName:'Puerta · Piso de trabajo',dest:[11.35,-13.6],ring:[10.9,-13.6],hint:'La puerta está al costado del muelle. Seguí los chevrones turquesa.',target:{x:10.9,z:-13.6,y:1.5,r:2.2,name:'Cruzar al piso de trabajo',act2:'door',locked:true}};
  case 'omar-intro':return {...base,text:'Presentate con Omar.',targetName:'Omar · Supervisor',dest:[W.omar.x,W.omar.z],ring:[W.omar.x,W.omar.z],worker:W.omar,hint:'Omar, casco blanco, te espera de frente apenas entrás. Acercate y tocá E.',target:{x:W.omar.x,z:W.omar.z,y:1.7,r:2.5,name:'Hablar con Omar',act2:'omar-intro',worker:W.omar}};
  case 'batan-intro':return {...base,text:'Andá a Depósito y hablá con Batán.',targetName:'Batán · Depósito',dest:BATAN_ANCHOR,ring:BATAN_ANCHOR,hint:'Batán está junto a la cinta de Depósito, al fondo a la derecha.',target:{x:npc.x,z:npc.z,y:2.0,r:2.5,name:'Hablar con Batán',act2:'batan-intro'}};
  case 'scan':return {...base,text:(a2.step===4?'Escaneá el primer lote en la cinta.':'Escaneá el lote '+lot.num+' en la cinta.'),targetName:'Lector de lotes · Depósito',meta:lotMeta,dest:scanDest,ring:scanRing,hint:'El lector es el arco sobre la cinta. Tocá E o tocá la caja.',target:{x:scanX,z:beltZ,y:1.3,r:2.7,name:'Escanear lote '+lot.num,act2:'scan'}};
  case 'scanning':{const pct=Math.round(clamp((clock-a2.scanStartedAt)/1.1,0,1)*100);return {...base,text:'Escaneando el lote '+lot.num+'… '+pct+'%',targetName:'Lector de lotes',meta:lotMeta,dest:scanDest,ring:scanRing,hint:'El lector está leyendo la etiqueta.',target:{x:scanX,z:beltZ,y:1.3,r:2.7,name:'Escaneando… '+pct+'%',act2:'scan'}};}
  case 'sofi':return {...base,text:'Revisá el manifiesto con Sofi',targetName:'Sofi · Analista de control',meta:lotMeta,dest:[34.9,-8.75],ring:[W.sofi.x,W.sofi.z],worker:W.sofi,hint:'Sofi está en Control, contra la pared este, frente a los monitores.',target:{x:W.sofi.x,z:W.sofi.z,y:1.6,r:2.9,name:'Revisar manifiesto con Sofi',act2:'sofi',worker:W.sofi}};
  case 'prep-cinta':return {...base,text:'Activá la cinta lenta para el lote frágil.',targetName:'Interruptor · Cinta lenta',meta:lotMeta,dest:[17.9,-18.9],ring:[17.9,-19.78],hint:'El interruptor está al lado del lector, con el cartel CINTA LENTA.',target:{x:17.9,z:-19.78,y:1.2,r:2.4,name:'Activar cinta lenta',act2:'prep-cinta'}};
  case 'prep-tito':return {...base,text:'Pedile ayuda a Tito con el lote pesado.',targetName:'Tito · Zona de carga del muelle',meta:lotMeta,dest:[33.35,FORK_S],ring:[33.35,FORK_S],worker:W.tito,hint:'Tito te espera estacionado al final de su carril, junto al muelle. Hablale desde la senda peatonal, sin entrar al carril.',target:{x:FORK_X,z:FORK_S,y:1.6,r:3.2,name:'Pedir ayuda a Tito',act2:'prep-tito',worker:W.tito}};
  case 'wait-tito':return {...base,text:'Volvé al lector y esperá a Tito.',targetName:'Lector de lotes · Depósito',meta:lotMeta,dest:scanDest,ring:scanRing,hint:'Tito se posiciona en la zona de carga del muelle, sin salir de su carril. Esperalo junto a la cinta.',target:{x:scanX,z:beltZ,y:1.3,r:2.7,name:'Esperar a Tito',act2:'wait',locked:true}};
  case 'choose':return {...base,text:'Volvé al lector y activá el desviador a la ruta correcta.',targetName:'Lector de lotes · Depósito',meta:lot?'Etiqueta: '+lot.etiqueta+' · Manifiesto en el lector':'',dest:scanDest,ring:scanRing,hint:'En el lector comparás etiqueta contra manifiesto y activás el desviador del ramal.',target:{x:scanX,z:beltZ,y:1.3,r:2.7,name:'Activar desviador del lote '+lot.num,act2:'choose'}};
  case 'returning':return {...base,text:'Sensor de fin de ramal: la cinta revierte y la caja vuelve por los rodillos…',targetName:'Lector de lotes',meta:lotMeta,dest:scanDest,ring:scanRing,hint:'Esperá a que la caja vuelva por el ramal y ruteala de nuevo.',target:{x:scanX,z:beltZ,y:1.3,r:2.7,name:'Esperar la caja',act2:'wait',locked:true}};
  case 'follow':{const ap=DEST_APPROACH[lot.destino];return {...base,text:'Seguí la caja por el ramal a '+lot.destino+'.',targetName:lot.destino,meta:lotMeta,dest:ap,ring:ap,hint:'La caja viaja sobre la cinta y la curva del desviador. Esc vuelve a tu vista.',target:{x:ap[0],z:ap[1],y:1.2,r:2.7,name:'Seguir la caja',act2:'wait',locked:true}};}
  case 'confirm':{const ap=DEST_APPROACH[lot.destino];return {...base,text:'Confirmá la llegada a '+lot.destino+' con E.',targetName:lot.destino,meta:lotMeta,dest:ap,ring:ap,hint:'Andá hasta el anillo turquesa, junto a la caja, y tocá E.',target:{x:ap[0],z:ap[1],y:1.2,r:2.5,name:'Confirmar llegada a '+lot.destino,act2:'confirm'}};}
  case 'incident':{
   const w=W[INCIDENT_FOR[a2.resolved]]||W.omar;
   const ap=w===W.leo?[26.3,-8.9]:[w.x,w.z];
   return {...base,text:'Antes del lote '+lot.num+': hablá con '+w.name+'.',targetName:w.name+' · '+w.role,meta:lotMeta,dest:ap,ring:[w.x,w.z],worker:w,hint:w.name+' te está buscando. Seguí la ruta y tocá E.',target:{x:w.x,z:w.z,y:1.7,r:2.9,name:'Hablar con '+w.name,act2:'incident',worker:w}};
  }
  case 'omar-close':return {...base,text:'Cerrá el turno con Omar.',targetName:'Omar · Supervisor',dest:[W.omar.x,W.omar.z],ring:[W.omar.x,W.omar.z],worker:W.omar,hint:'Omar te espera para el cierre. Aldo está en Gerencia, a nivel del piso.',target:{x:W.omar.x,z:W.omar.z,y:1.7,r:2.9,name:'Cerrar el turno con Omar',act2:'omar-close',worker:W.omar}};
  default:return {...base,text:'Seguí la ruta turquesa.',targetName:'Objetivo',dest:scanDest,ring:scanRing,hint:'Seguí la ruta turquesa.',target:{x:scanX,z:beltZ,y:1.3,r:2.7,name:'Objetivo',act2:'wait',locked:true}};
 }
}
// ================= TABLA ÚNICA DE PASOS · ACTO 2 =================
// Paso, texto del objetivo, nombre del destino, prompt de E y condición de
// cumplimiento salen de acá. El HUD, la distancia, la ruta y el prompt se
// derivan de esta tabla: no hay strings de objetivo sueltos que desincronicen.
const A2_DOOR={x:10.9,z:-13.6}; // anillo/target de la puerta al piso
function a2BeyondDoor(){
 // La pared este del Acto 1 frena en x=6,72: pasar de ahí solo es posible
 // por el vano de la puerta. En el pasaje (rótulo PASAJE desde x>6,85) el
 // objetivo ya es Omar, nunca la puerta que quedó atrás.
 const crossedPlane=px>6.72&&pz>-15.1&&pz<-12.1;
 const inWorkFloor=px>=10.4&&px<38.28&&pz>-28.72&&pz<-2.53; // área = PISO DE TRABAJO
 const nearDoorTarget=Math.hypot(px-A2_DOOR.x,pz-A2_DOOR.z)<=2.5;
 return crossedPlane||inWorkFloor||nearDoorTarget;
}
const A2_STEPS={
 door:{step:1,text:()=>'Salí por la puerta al piso de trabajo',targetName:()=>'Puerta · Piso de trabajo',prompt:()=>'Cruzar al piso de trabajo',done:()=>a2BeyondDoor()||a2.greeted||a2.entered},
 'omar-intro':{step:2,text:()=>'Presentate con Omar',targetName:()=>'Omar · Supervisor',prompt:()=>'Hablar con Omar',done:()=>a2.step>2},
 'batan-intro':{step:3,text:()=>'Andá a Depósito y hablá con Batán',targetName:()=>'Batán · Depósito',prompt:()=>'Hablar con Batán',done:()=>a2.step>3},
 scan:{step:()=>a2.step,text:lot=>(a2.step===4?'Escaneá el primer lote en la cinta':'Escaneá el lote '+lot.num+' en la cinta'),targetName:()=>'Lector de lotes · Depósito',prompt:lot=>'Escanear lote '+lot.num,done:lot=>!!lot?.scanned},
 scanning:{step:()=>a2.step,text:lot=>'Escaneando el lote '+lot.num+'… '+Math.round(clamp((clock-a2.scanStartedAt)/1.1,0,1)*100)+'%',targetName:()=>'Lector de lotes',prompt:()=>'Escaneando…',done:lot=>!!lot?.scanned},
 sofi:{step:5,text:()=>'Revisá el manifiesto con Sofi',targetName:()=>'Sofi · Analista de control',prompt:()=>'Revisar manifiesto con Sofi',done:()=>a2.step>5},
 'prep-cinta':{step:()=>a2.step,text:()=>'Activá la cinta lenta para el lote frágil',targetName:()=>'Interruptor · Cinta lenta',prompt:()=>'Activar cinta lenta',done:()=>a2.cintaLenta},
 'prep-tito':{step:()=>a2.step,text:()=>'Pedile ayuda a Tito con el lote pesado',targetName:()=>'Tito · Zona de carga del muelle',prompt:()=>'Pedir ayuda a Tito',done:()=>a2.assisted||a2.assistPending},
 'wait-tito':{step:()=>a2.step,text:()=>'Volvé al lector y esperá a Tito',targetName:()=>'Lector de lotes · Depósito',prompt:()=>'Esperar a Tito',done:()=>a2.assisted},
 choose:{step:()=>a2.step,text:()=>'Volvé al lector y activá el desviador a la ruta correcta',targetName:()=>'Lector de lotes · Depósito',prompt:lot=>'Activar desviador del lote '+lot.num,done:()=>a2.sub==='follow'},
 returning:{step:()=>a2.step,text:()=>'Sensor de fin de ramal: la cinta revierte y la caja vuelve por los rodillos…',targetName:()=>'Lector de lotes',prompt:()=>'Esperar la caja',done:()=>a2.sub==='choose'},
 follow:{step:()=>a2.step,text:lot=>'Seguí la caja por el ramal a '+lot.destino,targetName:lot=>lot.destino,prompt:()=>'Seguir la caja',done:()=>a2.sub==='confirm'},
 confirm:{step:()=>a2.step,text:lot=>'Confirmá la llegada a '+lot.destino+' con E',targetName:lot=>lot.destino,prompt:lot=>'Confirmar llegada a '+lot.destino,done:lot=>!!lot?.done},
 incident:{step:()=>a2.step,text:lot=>'Antes del lote '+lot.num+': hablá con '+(W[INCIDENT_FOR[a2.resolved]]||W.omar).name,targetName:()=>{const w=W[INCIDENT_FOR[a2.resolved]]||W.omar;return w.name+' · '+w.role;},prompt:()=>'Hablar con '+(W[INCIDENT_FOR[a2.resolved]]||W.omar).name,done:()=>a2.sub==='scan'},
 'omar-close':{step:12,text:()=>'Cerrá el turno con Omar',targetName:()=>'Omar · Supervisor',prompt:()=>'Cerrar el turno con Omar',done:()=>a2.free}
};
// Invariante de estado, chequeada en cada frame (tickAct2 + cada lectura del
// objetivo para pintar el HUD): si el jugador ya está del otro lado de la
// puerta, o el saludo de Omar ya se mostró, el Paso 1 no puede seguir vivo.
let _a2Enforcing=false,omarNearT=0,batanNearT=0,stuckRef={x:0,z:0,t:0};
function enforceA2Invariant(){
 if(!a2||phase<4||a2.free||_a2Enforcing)return;
 if(a2.sub==='omar-intro'&&a2.step!==2)a2.step=2;
 if(a2.sub==='batan-intro'&&a2.step!==3)a2.step=3;
 if(a2.sub!=='door')return;
 const beyond=a2BeyondDoor();
 if(beyond&&!a2.beyondDoorSince)a2.beyondDoorSince=clock;
 const stuckFor=a2.beyondDoorSince?clock-a2.beyondDoorSince:0;
 const greetedLongAgo=a2.greeted&&clock-a2.greetedAt>3;
 if(a2.greeted||a2.entered||phase>=5){
  // El ingreso/saludo ya ocurrió pero el paso quedó en 1: recuperación.
  if(stuckFor>3||greetedLongAgo)register('recuperacion-paso1-'+a2.seed,{label:'Ingreso al piso recuperado',area:'Piso de trabajo',who:'Omar · Supervisor',status:'Recuperado',why:'El jugador ya estaba en el piso y el objetivo seguía en la puerta; se avanzó al Paso 2 sin soft-lock.'});
  _a2Enforcing=true;try{setA2Step(2,'omar-intro',false);}finally{_a2Enforcing=false;}
  return;
 }
 if(A2_STEPS.door.done()){
  _a2Enforcing=true;try{enterWorkFloor();}finally{_a2Enforcing=false;}
  if(a2.sub==='door'&&stuckFor>3){ // red de seguridad: nunca soft-lock
   register('recuperacion-paso1-'+a2.seed,{label:'Ingreso al piso recuperado',area:'Piso de trabajo',who:'Omar · Supervisor',status:'Recuperado',why:'El jugador estaba más allá de la puerta y el Paso 1 no avanzaba; se forzó el Paso 2.'});
   setA2Step(2,'omar-intro',false);
  }
 }
}
function a2Objective(){
 // Una sola computación por frame: guías, HUD, target y workers comparten.
 if(PERF.objFrame===PERF.frame&&PERF.objCache)return PERF.objCache;
 enforceA2Invariant();
 const info=a2ObjectiveRaw();
 if(info&&!info.free){
  const def=A2_STEPS[info.sub],lot=currentLot();
  if(def){
   info.step=typeof def.step==='function'?def.step():def.step;
   info.text=def.text(lot);
   info.targetName=def.targetName(lot);
   if(info.target)info.target.name=def.prompt(lot);
  }
 }
 PERF.objCache=info;PERF.objFrame=PERF.frame;
 return info;
}
function act2Target(){
 if(a2.free){
  const cands=[{x:11.4,z:-17.5,y:1.7,r:2.8,name:'Leer el manifiesto',act2:'board'},{x:17.9,z:-19.78,y:1.2,r:2.4,name:'Cinta lenta: '+(a2.cintaLenta?'sí':'no'),act2:'cinta'}];
  for(const w of act2Workers){cands.push({x:w.x,z:w.z,y:1.7,r:2.8,name:'Hablar con '+w.name,act2:'worker',worker:w});}
  cands.sort((a,b)=>Math.hypot(a.x-px,a.z-pz)-Math.hypot(b.x-px,b.z-pz));
  return cands[0];
 }
 const info=a2Objective();
 return info.target;
}
function a2LockedHint(){
 if(a2.free||clock-a2.lockedAt<3.5)return;
 const info=a2Objective();if(!info||info.free)return;
 // Solo avisar si el jugador intentó usar algo que no es el paso actual, o mira para otro lado.
 let nearOther=false;
 for(const w of act2Workers){if(info.worker!==w&&Math.hypot(w.x-px,w.z-pz)<2.7)nearOther=true;}
 if(Math.hypot(11.4-px,-17.5-pz)<2.7||Math.hypot(17.9-px,-19.78-pz)<2.4||Math.hypot(scanX-px,beltZ-pz)<2.7)nearOther=true;
 const t=info.target,nearTarget=t&&Math.hypot(t.x-px,t.z-pz)<(t.r||2.7)+.6;
 if(!nearOther&&!nearTarget)return;
 a2.lockedAt=clock;
 say('Objetivo',nearTarget&&!nearOther?'Tocá E: '+t.name+'.':'Ahora no: '+info.text+' Seguí la ruta turquesa.',4.5);
}
function act2Action(t){
 const lot=currentLot();
 if(t.act2==='door'){say('Omar','Pasá, pasá. Te espero de este lado.',4);return;}
 if(t.act2==='omar-intro'){
  startTalk([
   'Soy Omar, supervisor del piso. Vos ruteás los cinco lotes de la cinta de Depósito; yo patrullo y cierro el turno con vos.',
   'Miramos tres cosas: precisión, seguridad y clima. Están arriba a la derecha. El reloj todavía no corre: arranca recién cuando confirmes el primer lote.',
   'Regla de oro: la etiqueta puede mentir, el manifiesto manda. Y el carril de Tito va contra la pared este, detrás de la baranda: se cruza solo por la cebra, con luz verde.',
   'Primero andá a Depósito con Batán. Seguí la ruta turquesa, no hay forma de perderse.'
  ],()=>{
   // Fin del diálogo: SOLO Paso 3 + ruta en este frame. Sin zonas, sin
   // trabajadores, sin autoelevador, sin cinta, sin Batán caminando, sin
   // lotes, sin tableros, sin BFS y sin toma de cámara. Todo eso entra
   // después por la cola, de a un subsistema cada 0,5 s.
   ACT.routeHoldUntil=clock+.5;ACT.nextAt=clock+.5;
   setA2Step(3,'batan-intro',false);
   paintObjectiveCard('ACTO 2 · PASO 3/12','Andá a Depósito y hablá con Batán','Batán · Depósito · '+Math.hypot(BATAN_ANCHOR[0]-px,BATAN_ANCHOR[1]-pz).toFixed(1).replace('.',',')+' m');
  },'chat','Ir a Depósito','Omar');
  return;
 }
 if(t.act2==='batan-intro'){
  startTalk([
   'Acá estoy, en mi puesto de Depósito. Tito está con el autoelevador en su carril perimetral, contra la pared este; lo pesado lo mueve él.',
   'El primer lote ya está en la cinta, bajo el arco del lector. La cinta sigue en curva y se bifurca en ramales con desviador: ninguna caja vuela, todo va sobre rodillos. Escanealo con E (o tocá la caja) y fijate qué dice la etiqueta.'
  ],()=>setA2Step(4,'scan'),'chat','Escanear el lote');
  return;
 }
 if(t.act2==='scan'){completeScan();return;}
 if(t.act2==='sofi'){
  startTalk([
   'Soy Sofi, control. En mis monitores veo cada lote en vivo, pero el que manda es el manifiesto.',
   'Mirá la fila del lote '+lot.num+': en Estado dice si puede salir y en Destino, adónde va. La etiqueta de la caja dice otra cosa.',
   'Te lo muestro en grande y después volvés al lector a elegir la ruta.'
  ],()=>openManifestPanel(true),'chat','Ver el manifiesto','Sofi');
  return;
 }
 if(t.act2==='prep-cinta'){
  if(!a2.cintaLenta)toggleCinta(true);
  setA2Step(a2.step,'choose');return;
 }
 if(t.act2==='prep-tito'){
  startTalk(['Ese es pesado, ¿no? Ni lo toques. Yo lo muevo con el autoelevador.','Volvé al lector. Yo me posiciono acá, en la zona de carga del muelle, sin salir de mi carril.'],()=>{requestTitoAssist();setA2Step(a2.step,'wait-tito');},'chat','Dale, Tito','Tito');
  return;
 }
 if(t.act2==='choose'){openScanPanel();return;}
 if(t.act2==='confirm'){confirmLot(lot);return;}
 if(t.act2==='incident'){openIncident();return;}
 if(t.act2==='omar-close'){
  startTalk([
   'Cinco de cinco. Aldo ya miró todo desde su oficina y asintió, que en su idioma es un aplauso.',
   'Te muestro el cierre con las métricas del turno.'
  ],()=>showAct2Report(),'chat','Ver el cierre','Omar');
  return;
 }
 if(t.act2==='cinta'){toggleCinta();return;}
 if(t.act2==='board'){openManifestPanel(false);return;}
 if(t.act2==='worker'){
  const w=t.worker;
  let lines=workerLines[w.name]||['Estoy en eso.'];
  if(w===W.mara&&a2.incidents.mara)lines=['Gracias por darle una mano a Dani. Ya firmó todo.','El ingreso quedó cerrado. Ahora a la cinta.'];
  if(w===W.omar)lines=['Van '+a2.resolved+' de 5. Procedimiento primero, apuro después.'];
  startTalk(lines,null,'chat','Seguir',w.name);
 }
}
function toggleCinta(){
 a2.cintaLenta=!a2.cintaLenta;
 cintaLamp.material=glow(a2.cintaLenta?'#ffd166':'#8a8f7a');sound('radio');
 say('Batán',a2.cintaLenta?'Cinta lenta activada. Para frágiles, así no se golpean.':'Cinta a velocidad normal.',4);
 register('cinta-'+(a2.cintaLenta?'lenta':'normal')+'-'+Math.floor(clock),{label:'Cinta '+(a2.cintaLenta?'lenta activada':'normal'),area:'Depósito',who:'Auxiliar de despacho',why:'Ajuste de velocidad de cinta según el cuidado del lote.'});
 updateAct2Hud(true);
}
function openManifestPanel(withSofi){jtMapStep('depManifest');
 const lot=currentLot();
 const rows=a2.lots.map(l=>{
  const focus=withSofi&&lot&&l.num===lot.num;
  return '<p'+(focus?' class="manifest-focus"':'')+'><b>Lote '+l.num+'</b> · Estado: <b>'+l.estado+'</b> · Destino: <b>'+l.destino+'</b> · '+l.peso+' kg · '+l.cuidado+(l.done?' · ✓ resuelto':'')+(focus?' ← este lote':'')+'</p>';
 }).join('');
 const body=rows+'<p>La etiqueta de la caja puede mentir. El manifiesto manda: <b>Estado</b> dice si puede salir, <b>Destino</b> dice adónde va.</p>';
 if(withSofi)modal('manifest2','SOFI · CONTROL · MANIFIESTO #'+a2.seed,'Manifiesto del piso',body,[['Volver al lector',()=>{dismiss();setA2Step(6,'choose');say('Sofi','Ahora sí: al lector y elegí la ruta del manifiesto.',4);}]]);
 else modal('manifest2','MANIFIESTO #'+a2.seed,'Manifiesto del piso',body,[['Volver',dismiss]]);
}
// Única vía de escaneo: tecla E, tecla F, botón E·Usar, prompt y clic/toque en
// la caja o el lector llegan acá. Si ya está escaneando, completa al instante:
// ningún estado «Escaneando…» puede quedar trabado.
function completeScan(){jtMapStep('depScan');
 const lot=currentLot();if(!lot)return;
 if(a2.sub==='scanning'){finishScan();return;}
 if(a2.sub!=='scan')return;
 sound('radio');
 a2.scanStartedAt=clock;a2.scanUntil=clock+1.1;a2.scanBeeped=false;
 const owner=a2,token=++a2.scanToken;
 clearTimeout(a2.scanTimer);
 a2.scanTimer=setTimeout(()=>{if(a2===owner&&a2.scanToken===token&&a2.sub==='scanning')finishScan();},2000);
 setA2Step(a2.step,'scanning',false);
}
function finishScan(){
 const lot=currentLot();if(!lot||a2.sub!=='scanning')return;
 clearTimeout(a2.scanTimer);a2.scanTimer=null;a2.scanUntil=0;
 lot.scanned=true;sound('radio');convArchFlash=clock;convSound('beep');
 register('scan-'+a2.seed+'-'+lot.num,{label:'Lote escaneado',lot:lot.num,area:'Depósito',who:'Auxiliar de despacho',why:'Etiqueta: destino '+lot.etiqueta+', '+lot.peso+' kg, '+lot.cuidado+'. Manifiesto: '+lot.estado+', destino '+lot.destino+'.'});
 if(lot.kind==='refrigerado'&&!a2.frioDeadline){a2.frioDeadline=clock+90;a2.frioWarned=false;a2.frioExpired=false;}
 drawAct2Boards();
 const mismatch=lot.etiqueta!==lot.destino;
 if(a2.step===4){
  say('Batán',mismatch?'¿Viste? La etiqueta dice '+lot.etiqueta+' y el manifiesto manda otra cosa. Vamos con Sofi a Control.':'Etiqueta y manifiesto coinciden. Igual, Sofi te muestra cómo se lee.',6);
  setA2Step(5,'sofi');return;
 }
 if(lot.kind==='fragil'&&!a2.cintaLenta){say('Inés','Frágil escaneado. Antes de rutearlo: cinta lenta, así no se golpea.',5);setA2Step(a2.step,'prep-cinta');return;}
 if(lot.kind==='pesado'&&!a2.assisted){say('Batán','Pesado: '+lot.peso+' kilos. Ni lo toques, pedile ayuda a Tito.',5);setA2Step(a2.step,'prep-tito');return;}
 if(lot.kind==='refrigerado')say('Sofi','Refrigerado escaneado: tenés 90 segundos de frío. Al lector, sin vueltas.',5);
 else if(lot.estado==='RETENIDO')say('Inés','Ojo: ese lote figura retenido. Mirá bien el manifiesto antes de tocar un destino.',5);
 else say('Batán',mismatch?'La etiqueta dice '+lot.etiqueta+'. Compará con el manifiesto en el lector.':'Etiqueta y manifiesto coinciden. Elegí la ruta en el lector.',5);
 setA2Step(a2.step,'choose');
}
function openScanPanel(warning=''){
 const lot=currentLot();if(!lot||!lot.scanned)return;
 const mismatch=lot.etiqueta!==lot.destino;
 const body=(warning?'<p><b>'+warning+'</b></p>':'')
  +'<blockquote>ETIQUETA DE LA CAJA<br>Lote '+lot.num+' · Destino: '+lot.etiqueta+'<br>Peso: '+lot.peso+' kg · Cuidado: '+lot.cuidado+'</blockquote>'
  +'<blockquote>MANIFIESTO<br>Estado: '+lot.estado+'<br>Destino: '+lot.destino+'</blockquote>'
  +(mismatch?'<p>⚠ La etiqueta y el manifiesto no coinciden. ¿A cuál le hacés caso?</p>':'<p>Etiqueta y manifiesto coinciden.</p>')
  +(lot.kind==='fragil'?'<p>Frágil: cinta lenta '+(a2.cintaLenta?'activada ✓':'desactivada')+'.</p>':'')
  +(lot.kind==='pesado'?'<p>Pesado: ayuda de Tito '+(a2.assisted?'confirmada ✓':'sin confirmar')+'.</p>':'')
  +(lot.kind==='refrigerado'&&a2.frioDeadline?'<p>❄ Frío restante: '+fmtTime(a2.frioDeadline-clock)+'</p>':'')
  +'<p>Activá el desviador según el manifiesto: la caja sigue por la cinta continua y entra al ramal sobre los rodillos.</p>';
 const buttons=DESTS.map(d=>['Desviador → '+d,()=>routeLot(d)]);
 buttons.push(['Cerrar',dismiss,true]);
 modal('reader2','LECTOR DE LOTES · DEPÓSITO','Lote '+lot.num,body,buttons);
}
function requestTitoAssist(){
 if(a2.assisted||a2.assistPending)return;
 a2.assistPending=true;if(a2.fork)a2.fork.assistAt=clock;say('Tito','¡Voy! Me posiciono en la zona de carga del muelle.',4);
}
function routeEvents(pts,dest,reverse=false){
 // Sensores del recorrido: puentes que se reabren tras el paso y fin de ramal.
 const ev=[];
 const reopen=(bridge,at)=>ev.push({at,fn:()=>{armBridge(bridge,1);convSound('hiss');
  const key=bridge===bridge1?'puente1':'puente2';if(convLamps[key])convLamps[key].material=convLampMats.green;}});
 if(dest!=='CAMIÓN 04')reopen(bridge1,pathDistTo(pts,22.3,beltZ)+(reverse?-1.1:1.1));
 if(dest==='CALIDAD')reopen(bridge2,pathDistTo(pts,24.8,-15.1)+(reverse?-1.1:1.1));
 return ev;
}
function routeLot(dest){
 const lot=currentLot();if(!lot||a2.sub!=='choose')return; // un solo disparo por elección
 if(lot.kind==='fragil'&&!a2.cintaLenta){dismiss();setA2Step(a2.step,'prep-cinta');say('Inés','Frágil sin cinta lenta se golpea. Activá el interruptor primero.',5);return;}
 if(lot.kind==='pesado'&&!a2.assisted){dismiss();setA2Step(a2.step,'prep-tito');say('Batán','Pesado sin ayuda no se mueve. Pedile una mano a Tito.',5);return;}
 dismiss();
 const g=lotBoxes[lot.num];
 const slot=a2.lots.filter(l=>l.done&&l.destino===dest).length; // acumulación en el ramal
 const pts=destPath(dest,slot);
 // Velocidades para los ramales largos de V17: todo destino llega dentro
 // del watchdog acotado; frágil sigue visiblemente más lento.
 const vmax=lot.kind==='fragil'?1.15:lot.kind==='pesado'?1.3:lot.kind==='refrigerado'?2.0:a2.cintaLenta?1.3:1.9;
 const accel=lot.kind==='fragil'?.8:1.9;
 setConvRoute(dest); // desviador, luces y puentes se preparan antes de que salga la caja
 if(dest!==lot.destino){
  lot.wrong++;
  const retainedToTruck=lot.estado==='RETENIDO'&&dest.startsWith('CAMIÓN');
  if(retainedToTruck)a2.criticalAttempts++;
  setA2Step(a2.step,'returning',false);startShot('followBox');
  bumpMetric('precision',retainedToTruck?-15:-12);
  register('ruta-mal-'+a2.seed+'-'+lot.num+'-'+lot.wrong,{label:retainedToTruck?'Retenido frenado en barrera':'Ruta equivocada',lot:lot.num,area:'Depósito',who:'Auxiliar de despacho',status:'Bloqueado',why:'Se activó el desviador a '+dest+' pero el manifiesto dice '+lot.destino+' ('+lot.estado+'). La caja viajó por el ramal, el sensor de fin la frenó y la cinta revirtió hasta el lector.'});
  say(retainedToTruck?'Inés':'Omar',retainedToTruck?'¡Ojo! Ese lote está retenido: la barrera del ramal lo va a frenar.':'Ese desviador no es. Mirá: la caja se va por el ramal equivocado.',6);
  queueConvAnim({g,pts,vmax:1.9,accel,delay:.55,lotNum:lot.num,dest,events:routeEvents(pts,dest),onDone:()=>{
   // Sensor de fin de ramal: alarma, tope y reversa física por el mismo ramal.
   alarm();convSound('thud');
   if(convEndLamps[dest])convEndLamps[dest].material=convLampMats.red;
   if(dest==='CAMIÓN 07'){barrierLamp.material=glow('#ff3530');barrierArm.rotation.z=0;}
   say('Omar','Sensor de fin de ramal: no va acá. La cinta revierte y vuelve por los rodillos.',6);
   setConvRoute(dest);
   const back=pts.slice().reverse();
   queueConvAnim({g,pts:back,vmax:1.9,accel,delay:.9,keepYaw:true,rollerSign:-1,lotNum:lot.num,dest:'LECTOR',events:routeEvents(back,dest,true),onDone:()=>{
    barrierLamp.material=glow('#7ee787');barrierArm.rotation.z=-.3;clearConvRoute();
    g.rotation.y=Math.PI/2;setA2Step(a2.step,'choose',false);drawAct2Boards();
    say('Omar','Volvió al lector por la cinta. En el manifiesto: Estado y Destino.',5);}});
  }});
  return;
 }
 register('ruta-ok-'+a2.seed+'-'+lot.num,{label:'Desviador activado a '+dest,lot:lot.num,area:'Depósito',who:'Auxiliar de despacho',status:'En tránsito',why:'Destino según manifiesto: '+lot.destino+'. Estado '+lot.estado+', '+lot.peso+' kg, '+lot.cuidado+'. La caja viajó por la cinta continua y el ramal.'});
 if(lot.kind==='refrigerado'&&a2.frioDeadline&&clock<a2.frioDeadline)bumpMetric('precision',2);
 setA2Step(a2.step===6?7:a2.step,'follow',false);
 startShot('followBox');
 const holds=slot>0?[{at:Math.max(.4,pathDistTo(pts,24.8,beltZ)-.6),dur:.9,fn:()=>{
  if(convLamps[dest])convLamps[dest].material=convLampMats.amber;convSound('beep');
  say('Batán','Ramal ocupado: sensor ámbar, la caja espera y acumula detrás de la anterior.',5);}}]:[];
 if(lot.kind==='fragil')say('Inés','Cinta lenta: mirá cómo bajan los rodillos en la curva.',4);
 else if(lot.kind==='pesado')say('Tito','Ramal ancho y mesa de transferencia listos. Yo recibo en la tarima.',4);
 else if(lot.kind==='refrigerado')say('Sofi','Pasa por el túnel de frío del ramal: adentro la cuenta se pausa.',4);
 queueConvAnim({g,pts,vmax,accel,delay:.55,holds,lotNum:lot.num,dest,events:routeEvents(pts,dest),onDone:()=>{
  convSound('beep');convSound('thud');
  if(convEndLamps[dest])convEndLamps[dest].material=convLampMats.green;
  setA2Step(a2.step,'confirm');drawAct2Boards(); // tableros: una sola vez, al llegar
  say('Batán','Sensor de fin de ramal: llegó a '+dest+' y quedó acumulada en la tarima. Andá hasta el anillo y confirmá con E.',5);}});
}
function confirmLot(lot){
 if(!lot||lot.done)return;
 lot.done=true;jtMapStep('depConfirm');a2.resolved++;a2.assisted=false;a2.assistPending=false;clearConvRoute();
 if(lot.kind==='refrigerado')a2.frioDeadline=0;
 register('confirm-'+a2.seed+'-'+lot.num,{label:'Llegada confirmada a '+lot.destino,lot:lot.num,area:lot.destino,who:'Auxiliar de despacho',status:'Resuelto',why:'El auxiliar verificó la caja en destino y confirmó con E.'});
 drawAct2Boards();updateAct2Hud(true);sound('box');
 const next=currentLot();
 // Entra solo el lote siguiente por la cinta; el resto sigue fuera de escena.
 if(next){const g=lotBoxes[next.num];g.visible=true;g.rotation.set(0,Math.PI/2,0);
  if(Math.abs(g.position.x-scanX)>.1)g.position.set(scanX-2.4,CONV_Y,beltZ);
  const pts=[[g.position.x,beltZ],[scanX,beltZ]];
  const events=[{at:Math.max(0,pathDistTo(pts,scanX,beltZ)-.05),fn:()=>{convArchFlash=clock;convSound('beep');}}];
  queueConvAnim({g,pts,vmax:.85,events,lotNum:next.num,dest:'LECTOR'});}
 if(a2.resolved===1&&!a2.timerStarted){
  a2.timerStarted=true;a2.startAt=clock;
  say('Omar','Primer lote confirmado. Recién ahora arranca el reloj, y Tito empieza su ciclo por el carril perimetral: muelle a Calidad y vuelta en reversa. Vos por la senda peatonal.',7);
 }
 if(!next){
  setPhase(6);U('showClose').hidden=true;
  register('act2-completo-'+a2.seed,{label:'Cinco lotes resueltos',area:'Piso de trabajo',who:'Auxiliar de despacho',why:'Manifiesto #'+a2.seed+' completo en '+fmtTime(a2Elapsed())+'.'});
  say('Omar','¡Cinco de cinco! Vení que cerramos el turno.',5);
  setA2Step(12,'omar-close');
 }else{
  const step=7+a2.resolved;
  const hasIncident=INCIDENT_FOR[a2.resolved]&&!a2.incidents[INCIDENT_FOR[a2.resolved]];
  if(hasIncident)say('Batán','Confirmado. Antes del lote '+next.num+', '+W[INCIDENT_FOR[a2.resolved]].name+' te está buscando.',5);
  else say('Batán','Confirmado. Sigue el lote '+next.num+': escanealo antes de tocar nada.',4);
  setA2Step(step,hasIncident?'incident':'scan');
 }
}
function incident(key,eye,title,body,choices){
 if(a2.incidents[key]){setA2Step(a2.step,'scan');return;}a2.incidents[key]=true;
 modal('incident',eye,title,body,choices.map(([label,fn])=>[label,()=>{dismiss();fn();const lot=currentLot();if(lot)say('Batán','Listo. Ahora sí: escaneá el lote '+lot.num+' en la cinta.',4);setA2Step(a2.step,'scan');}]));
}
function openIncident(){
 const n=a2.resolved;
 if(n===1)incident('omar','OMAR · SUPERVISOR','«¿Podemos apurar?»','<p>Omar se acerca con la planilla en la mano.</p><p>«El 07 quiere salir antes. ¿Apuramos la cinta o seguimos el procedimiento?»</p>',[
  ['Seguir el procedimiento',()=>{bumpMetric('clima',6);bumpMetric('precision',3);register('inc-omar-'+a2.seed,{label:'Presión de Omar: procedimiento',area:'Piso de trabajo',who:'Omar · Supervisor',why:'Se mantuvo el procedimiento pese al apuro.'});say('Omar','Bien. Procedimiento. Así no renegamos después.',4);}],
  ['Apurar la cinta',()=>{a2.timeAdjust-=20;bumpMetric('precision',-6);bumpMetric('clima',-4);register('inc-omar-'+a2.seed,{label:'Presión de Omar: apuro',area:'Piso de trabajo',who:'Omar · Supervisor',status:'Observado',why:'Se apuró la cinta a pedido del supervisor.'});say('Omar','Dale, pero si algo sale mal, es de los dos.',4);updateAct2Hud();}]
 ]);
 else if(n===2)incident('leo','LEO · TALLER','La impresora se trabó','<p>Leo pelea con la impresora del taller. Salen hojas torcidas.</p><p>«¿Me das una mano un minuto? Es la bandeja, siempre es la bandeja.»</p>',[
  ['Ayudar a Leo',()=>{a2.timeAdjust+=15;bumpMetric('clima',8);register('inc-leo-'+a2.seed,{label:'Ayuda a Leo con la impresora',area:'Taller',who:'Leo · Técnico',why:'Se destrabó la impresora entre los dos.'});say('Leo','¡Ahí va! Gracias, che. Te debo una.',4);updateAct2Hud();}],
  ['Seguir con los lotes',()=>{bumpMetric('clima',-5);register('inc-leo-'+a2.seed,{label:'Impresora sin ayuda',area:'Taller',who:'Leo · Técnico',status:'Observado',why:'Se siguió con los lotes; Leo quedó solo con la impresora.'});say('Leo','Bueno… yo y la bandeja, como siempre.',4);}]
 ]);
 else if(n===3)incident('rulo','RULO · CAMIÓN 07','«¿Salgo antes?»','<p>Rulo ya tiene la campera puesta y las llaves en la mano.</p><p>«Si me cargan lo mío ahora, salgo antes y evito el tránsito. ¿Me priorizás?»</p>',[
  ['Priorizar su camión',()=>{bumpMetric('clima',5);register('inc-rulo-'+a2.seed,{label:'Salida anticipada de Rulo',area:'Muelle interno',who:'Rulo · Camionero',why:'Se priorizó la carga del Camión 07.'});say('Rulo','¡Genio! El 07 sale contento hoy.',4);}],
  ['Que espere su turno',()=>{bumpMetric('seguridad',3);bumpMetric('clima',-4);register('inc-rulo-'+a2.seed,{label:'Rulo espera su turno',area:'Muelle interno',who:'Rulo · Camionero',why:'Se respetó el orden del manifiesto.'});say('Rulo','Bueno, espero. Pero que sea con mate, eh.',4);}]
 ]);
 else if(n===4)incident('mara','MARA · RRHH','El ingreso de Dani','<p>Mara trae la planilla de ingreso y Dani mira para todos lados.</p><p>«¿Lo acompañás hasta Seguridad así firma y aprende el recorrido?»</p>',[
  ['Acompañar a Dani',()=>{bumpMetric('clima',8);register('inc-mara-'+a2.seed,{label:'Acompañó el ingreso de Dani',area:'RRHH',who:'Mara · RRHH',why:'Dani firmó en Seguridad y aprendió el recorrido.'});say('Dani','Gracias. Ahora sí sé dónde queda cada cosa.',4);}],
  ['Derivarlo a Mara',()=>{bumpMetric('clima',2);register('inc-mara-'+a2.seed,{label:'Ingreso derivado a Mara',area:'RRHH',who:'Mara · RRHH',why:'Mara cerró el ingreso de Dani.'});say('Mara','Dale, lo cierro yo. Vos seguí con la cinta.',4);}]
 ]);
}
function act2Grade(){
 const m=a2.metrics,elapsed=a2Elapsed();
 const tiempo=clamp(100-Math.max(0,elapsed-240)/6,35,100);
 const score=m.precision*.4+m.seguridad*.25+m.clima*.2+tiempo*.15;
 const critical=(a2.criticalAttempts||0)+attempt;
 return {score:Math.round(score),grade:score>=90&&!critical?'S':score>=80?'A':score>=65?'B':'C',critical,tiempo:Math.round(tiempo),elapsed};
}
 let luxAuditEnabled=false,luxAuditPending=false;
 fetch('/api/luxor/dispatch/status',{cache:'no-store',signal:AbortSignal.timeout(4500)}).then(r=>r.ok?r.json():null).then(s=>{luxAuditEnabled=s?.enabled===true;}).catch(()=>{});
 async function reconcileManifest(){
  const target=U('luxorCloseStatus');
  if(!target||luxAuditPending)return;
  const seed=a2.seed, events=journal.slice(), lots=a2.lots;
  const rows=lots.map(l=>{
   const arrived=events.find(e=>e.k==='confirm-'+seed+'-'+l.num);
   const attempts=events.filter(e=>e.k.startsWith('ruta-mal-'+seed+'-'+l.num+'-')).length;
   return [l.num,DESTS.indexOf(l.destino),arrived?DESTS.indexOf(arrived.area):-1,Math.min(100,attempts)];
  });
  luxAuditPending=true;target.textContent='Luxor está conciliando el manifiesto. La partida no queda bloqueada.';
  try{
   const res=await fetch('/api/luxor/dispatch',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(rows),signal:AbortSignal.timeout(73000)});
   const p=await res.json();
   if(!res.ok||p?.source!=='luxor'){
    const messages={budget:'Se alcanzó el límite de la demo. Tu nota local no cambió.',busy:'Luxor está ocupado. Probá de nuevo en 90 segundos.',sandbox_not_paused:'El sandbox de prueba no está pausado o no se encontró. No se inició otra máquina.',pause_unconfirmed:'No pude confirmar la pausa de Luxor. Revisá su estado antes de insistir.'};
    target.textContent=messages[p?.error]||'No se obtuvo un resultado de Luxor. Tu nota local no cambió.';return;
   }
   target.textContent='Luxor · '+p.ok+'/5 lotes conciliados · '+p.contained+' desvíos registrados.';
   jtMapStep('dc');const issues=p.findings?.filter(f=>Array.isArray(f)&&f[1]!=='ok')??[];
   if(issues.length){const detail=document.createElement('small');detail.textContent=issues.map(([lot,kind])=>'Lote '+lot+(kind==='wrong'?': destino no coincide':': falta confirmar la llegada')).join(' · ');target.append(document.createElement('br'),detail);}
  }catch{target.textContent='Sin resultado de Luxor. Tu nota local no cambió.';}
  finally{luxAuditPending=false;}
 }
function showAct2Report(){jtMapStep('depGrade');
 if(paused&&modalMode==='report')return;
 const r=act2Grade(),m=a2.metrics;
 register('cierre-act2-'+a2.seed,{label:'Cierre del turno · Nota '+r.grade,area:'Piso de trabajo',who:'Omar · Supervisor',why:'Manifiesto #'+a2.seed+': precisión '+Math.round(m.precision)+', seguridad '+Math.round(m.seguridad)+', clima '+Math.round(m.clima)+', tiempo '+fmtTime(r.elapsed)+'.'});
 try{window.dispatchEvent(new CustomEvent('jt-act2-report',{detail:{grade:r.grade,seed:a2.seed,precision:Math.round(m.precision),seguridad:Math.round(m.seguridad),clima:Math.round(m.clima),tiempo:fmtTime(r.elapsed)}}));}catch{}
 modal('report','CIERRE DEL TURNO · MANIFIESTO #'+a2.seed,'Nota '+r.grade+' · '+r.score+'/100',
  '<p>Acto 1: el 27 en el Camión 04 y el 72 en Retención. Acto 2: cinco lotes ruteados en el piso de trabajo.</p>'
  +'<blockquote>Precisión '+Math.round(m.precision)+' · Seguridad '+Math.round(m.seguridad)+'<br>Clima '+Math.round(m.clima)+' · Tiempo '+fmtTime(r.elapsed)+' ('+r.tiempo+')</blockquote>'
  +(r.critical?'<p><strong>Intentos críticos contenidos: '+r.critical+'.</strong> El turno puede cerrarse, pero la nota S no está disponible.</p>':'')
  +'<p>'+(r.grade==='S'?'Turno impecable. Aldo asiente desde Gerencia.':r.grade==='A'?'Muy buen turno. El equipo te saluda al salir.':r.grade==='B'?'Turno cumplido, con cosas para pulir.':'Turno áspero. Mañana se revisa el procedimiento.')+'</p>',
  [['Nuevo manifiesto',()=>{dismiss();newManifest();}],['Seguir recorriendo',()=>{dismiss();a2.free=true;setA2Step(12,'free',false);},true],['Volver a jugar',restart,true],...(luxAuditEnabled?[['Conciliar con Luxor',reconcileManifest,true]]:[])]);
   if(luxAuditEnabled){const p=document.createElement('p');p.id='luxorCloseStatus';p.setAttribute('role','status');p.textContent='Conciliación remota opcional, con datos ficticios del turno.';U('body').append(p);}
}
function newManifest(){
 const seed=a2.seed+1;
 resetAct2State(seed);a2.entered=true;a2.timerStarted=true;a2.startAt=clock;
 a2.incidents={omar:true,rulo:true,leo:true,mara:true};
 setPhase(5);U('showClose').hidden=true;guideStrips.visible=false;
 register('manifiesto-'+seed,{label:'Nuevo manifiesto #'+seed,area:'Depósito',who:'Sofi · Analista',why:'Entraron cinco lotes nuevos a la cinta del piso de trabajo.'});
 say('Sofi','Manifiesto nuevo, lotes nuevos. La etiqueta puede mentir otra vez.',5);
 placeLots(-1.6);
 const firstNew=currentLot();
 if(firstNew)queueConvAnim({g:lotBoxes[firstNew.num],pts:[[lotBoxes[firstNew.num].position.x,beltZ],[scanX,beltZ]],vmax:.95,lotNum:firstNew.num,dest:'LECTOR'});
 setA2Step(8,'scan');updateAct2Hud(true);
}
function tickWorkers(dt){
 const t=clock;
 const info=phase>=4&&a2?a2Objective():null;
 // Una sola etiqueta por vez: el objetivo si está cerca; si no, el más cercano.
 let labelWinner=null,labelBest=1e9;
 for(const w of act2Workers){
  const d=Math.hypot(px-w.x,pz-w.z);
  const score=info&&info.worker===w?(d<7?d-10:1e9):(d<3.1?d:1e9);
  if(score<labelBest){labelBest=score;labelWinner=w;}
 }
 const _origDt=dt;
 const frozen=entrySafe()||phase<4;
 for(const w of act2Workers){
  // Entrada segura: solo Omar (idle/charla). Tras Omar, cada grupo tickea
  // recién cuando su subsistema se activó por necesidad (o es el objetivo
  // del paso, o modo libre). El resto: pose estática completa en su zona,
  // sin patrulla, sin state machine, sin repath. Nunca los 12 de golpe.
  const group=w===W.omar?'omar':(w===W.tito||w===W.ines)?'depositoCrew':w===W.rulo?'muelleCrew':(w===W.sofi||w===W.leo)?'controlCrew':(w===W.mara||w===W.dani)?'rrhhCrew':'oficinaCrew';
  const active=w===W.omar||actOn(group)||(info&&info.worker===w)||(a2&&a2.free&&actOn(group));
  if(frozen&&!(entrySafe()&&w===W.omar)){w.label.visible=false;continue;}
  if(!frozen&&!active){w.label.visible=false;continue;}
  // Lejos (>12 m) o de espaldas a la cámara: pose a 10 Hz con dt acumulado.
  w._acc=(w._acc||0)+_origDt;
  const _pd=Math.hypot(px-w.x,pz-w.z);
  const _behind=_pd>4&&((w.x-px)*-Math.sin(yaw)+(w.z-pz)*-Math.cos(yaw))<0;
  if((_pd>12||_behind)&&w._acc<.1&&w!==labelWinner&&!(conversation&&conversation.name===w.name))continue;
  dt=Math.min(w._acc,.25);w._acc=0;
  const pose=w._pose;
  pose.hands[0][0]=-.27;pose.hands[0][1]=.82;pose.hands[0][2]=.05;
  pose.hands[1][0]=.27;pose.hands[1][1]=.82;pose.hands[1][2]=.05;
  pose.head[0]=.08;pose.head[1]=0;pose.gait=0;pose.lean=0;pose.torsoYaw=0;
  pose.bob=Math.sin(t*1.6+w.home.x)*.006;
  let moving=false;
  if(w===W.tito){
   pose.hands[0][0]=-.15;pose.hands[0][1]=1.08;pose.hands[0][2]=.38;
   pose.hands[1][0]=.15;pose.hands[1][1]=1.08;pose.hands[1][2]=.38;
   const fk=a2?.fork,reversing=fk&&fk.state==='move'&&fk.dir<0;
   pose.head[0]=.05;pose.head[1]=reversing?.58:fk&&fk.state==='warn'?.3*Math.sin(t*2.2):.12*Math.sin(t*.7);
   pose.torsoYaw=reversing?.18:0;pose.lean=.05;pose.bob=fk&&fk.state==='move'?Math.sin(t*11)*.004:0;
   w.x=forklift.position.x;w.z=forklift.position.z;
  }else if(w.kind==='typing'||w.kind==='monitor'){
   const s=w.kind==='monitor'?.5:1;
   pose.hands[0][0]=-.13;pose.hands[0][1]=.99+.018*Math.sin(t*7*s);pose.hands[0][2]=.40;
   pose.hands[1][0]=.13;pose.hands[1][1]=.99+.018*Math.sin(t*7*s+2.4);pose.hands[1][2]=.40;
   pose.head[0]=.28;pose.head[1]=w.kind==='monitor'?.2*Math.sin(t*.55):.05*Math.sin(t*.8);
  }else if(w.kind==='phone'){
   pose.hands[0][0]=-.15;pose.hands[0][1]=1.01;pose.hands[0][2]=.41;
   pose.hands[1][0]=.20;pose.hands[1][1]=1.44;pose.hands[1][2]=.06;
   pose.head[0]=.1;pose.head[1]=.18*Math.sin(t*.45)+.1;pose.lean=.04;
  }else if(w.kind==='tablet'){
   pose.hands[0][0]=-.17;pose.hands[0][1]=1.04;pose.hands[0][2]=.33;
   pose.hands[1][0]=.17;pose.hands[1][1]=1.04;pose.hands[1][2]=.33;
   pose.head[0]=.32;pose.head[1]=.07*Math.sin(t*.65);
  }else if(w.kind==='clipboard'){
   pose.hands[0][0]=-.24;pose.hands[0][1]=1.02;pose.hands[0][2]=.30;
   pose.hands[1][0]=.27;pose.hands[1][1]=.84+.012*Math.sin(t*5);pose.hands[1][2]=.05;
   pose.head[0]=.30;pose.head[1]=.06*Math.sin(t*.85);
  }else if(w.kind==='crossed'){
   // Brazos neutros, apenas flexionados al costado: la pose cruzada deformaba
   // codos y dejaba una mano flotando sobre el pecho.
   pose.hands[0][0]=-.28;pose.hands[0][1]=.86;pose.hands[0][2]=.10;
   pose.hands[1][0]=.28;pose.hands[1][1]=.86;pose.hands[1][2]=.10;
   pose.head[0]=.03;pose.head[1]=.24*Math.sin(t*.4);pose.lean=0;
  }else if(w.kind==='rail'){
   pose.hands[0][0]=-.28;pose.hands[0][1]=.80;pose.hands[0][2]=.36;
   pose.hands[1][0]=.28;pose.hands[1][1]=.80;pose.hands[1][2]=.36;
   pose.head[0]=.12;pose.head[1]=.3*Math.sin(t*.3);pose.lean=.12;
  }else if(w.kind==='fixing'){
   const reach=.5+.5*Math.sin(t*1.6);
   pose.hands[0][0]=-.20;pose.hands[0][1]=1.02;pose.hands[0][2]=.34;
   pose.hands[1][0]=.16;pose.hands[1][1]=1.04+.02*Math.sin(t*7);pose.hands[1][2]=.34+.05*reach;
   pose.head[0]=.24;pose.head[1]=.05*Math.sin(t*1.2);pose.lean=.07+.02*Math.sin(t*1.6);
  }else if(w.kind==='patrol'||w.kind==='route'){
   // Carril recto y corto: camina, frena, gira en el lugar y vuelve. Nunca atraviesa al jugador.
   // Omar idle de frente hasta que su patrulla se activa por la cola;
   // Inés idle en su puesto hasta que el cruce/autoelevador la necesita.
   const hold=(w===W.omar&&a2&&(a2.step<=2||a2.step===12||!actOn('omarPatrol')||(a2.sub==='incident'&&INCIDENT_FOR[a2.resolved]==='omar')))||(w===W.ines&&!actOn('forklift')&&!(a2&&a2.free));
   const dest=hold?(w===W.omar?[W.omar.home.x,W.omar.home.z]:[w.home.x,w.home.z]):w.route[w.patrolDir>0?1:0];
   const dx=dest[0]-w.x,dz=dest[1]-w.z,dist=Math.hypot(dx,dz);
   const playerDist=Math.hypot(px-w.x,pz-w.z);
   if(w.patrolPause>0){
    w.patrolPause-=dt;
    const wantYaw=hold?Math.atan2(px-w.x,pz-w.z):Math.atan2(dx,dz)+WORKER_FWD;
    w.yaw+=angleWrap(wantYaw-w.yaw)*Math.min(1,dt*3.2);
   }else if(dist<.08){
    if(!hold){w.patrolDir*=-1;w.patrolPause=1.7;}
    else w.yaw+=angleWrap(Math.atan2(px-w.x,pz-w.z)-w.yaw)*Math.min(1,dt*3.2);
   }else{
    // Guardia anti-moonwalk: el frente debe apuntar según la velocidad
    // (producto punto > 0,9). Si no, se recalcula el rumbo antes de
    // trasladar: nadie camina de espaldas ni de costado.
    const wantYaw=Math.atan2(dx,dz)+WORKER_FWD,turnErr=Math.abs(angleWrap(wantYaw-w.yaw));
    w.yaw+=angleWrap(wantYaw-w.yaw)*Math.min(1,dt*3.6);
    const vx=dx/dist,vz=dz/dist;
    if(Math.sin(w.yaw)*vx+Math.cos(w.yaw)*vz<0.9)w.yaw=wantYaw;
    if(turnErr<(w.groundedStride?.09:.35)&&playerDist>1.12){
     const step=Math.min(dist,dt*w.speed);
     if(w.groundedStride)w.yaw=wantYaw; // the actual model faces +Z, not the opposite direction
     w.x+=vx*step;w.z+=vz*step;moving=true;
     w.gaitPhase+=w.groundedStride?step*TAU/.81:step*4.6;
    }
   }
   w.figure.position.set(w.x,0,w.z);w.figure.rotation.set(0,w.yaw,0);
   if(w.groundedStride){
    w.walkBlend=lerp(w.walkBlend||0,Number(moving),Math.min(1,dt*10));
    pose.groundWeight=w.walkBlend;pose.gait=w.gaitPhase;
   }else pose.gait=moving?w.gaitPhase:0;
   pose.bob=moving?Math.abs(Math.sin(w.gaitPhase))*.022:pose.bob;
   const swing=moving?.2*Math.sin(w.gaitPhase):0;
   if(w.clipboard){pose.hands[0][0]=-.24;pose.hands[0][1]=1.02;pose.hands[0][2]=.30;pose.hands[1][0]=.27;pose.hands[1][1]=.84;pose.hands[1][2]=-swing;}
   else{pose.hands[0][1]=.84;pose.hands[0][2]=swing;pose.hands[1][1]=.84;pose.hands[1][2]=-swing;}
   pose.head[0]=.05;pose.head[1]=moving?0:.18*Math.sin(t*.75+w.home.x);
  }
  // Al acercarse el jugador, cabeza y torso giran apenas hacia él. Sin vueltas.
  const pd=Math.hypot(px-w.x,pz-w.z);
  const talking=conversation&&conversation.name===w.name;
  if((pd<3.3||talking)&&!moving){
   const local=clamp(angleWrap(Math.atan2(px-w.x,pz-w.z)-w.yaw),-.6,.6);
   const blend=talking?1:clamp((3.3-pd)/1.8,0,1)*.85;
   pose.head[1]=lerp(pose.head[1],local,blend);
   pose.head[0]=lerp(pose.head[0],.06,blend*.6);
   if(!w.seat)pose.torsoYaw=local*.32*blend;
  }
  w.update(pose);
  // Etiqueta: solo de cerca o si es el objetivo actual. Nunca tapa la cara de lejos.
  const targetOpacity=w===labelWinner?clamp((7-pd)/2.5,.25,1):0;
  const mat=w.label.material;
  mat.opacity=lerp(mat.opacity,targetOpacity,Math.min(1,dt*7));
  w.label.visible=mat.opacity>.02;
 }
}
function completeTitoAssist(){
 if(a2.assisted)return;
 a2.assisted=true;a2.assistPending=false;
 register('tito-ayuda-'+a2.seed+'-'+(currentLot()?.num||0),{label:'Ayuda de Tito confirmada',lot:currentLot()?.num||'—',area:'Zona de carga del muelle',who:'Tito · Depósito',why:'El autoelevador quedó posicionado al final de su carril perimetral para recibir el lote pesado.'});
 say('Tito','¡Listo! Autoelevador en posición en el muelle. Ruteá el pesado tranquilo.',5);sound('radio');
 if(a2.sub==='wait-tito')setA2Step(a2.step,'choose');
 if(U('panel').open&&modalMode==='reader2')openScanPanel('Tito confirmó la ayuda ✓');
}
// Ciclo de trabajo legible: espera en el muelle (carga) -> bocina y baliza 2 s ->
// marcha lenta a Calidad -> pausa larga (descarga) -> reversa vacío, horquillas
// bajas, mirando por encima del hombro. Frena solo si hay alguien en el carril.
function tickForklift(dt){
 const f=a2.fork;if(!f)return;
 const playerInLane=px>33.98&&px<35.68&&pz>-23.05&&pz<-10.9;
 const wantSouth=a2.assistPending||a2.sub==='prep-tito';
 const cycling=phase>=5&&(a2.timerStarted||a2.free);
 const atSouth=Math.abs(f.z-FORK_S)<.06,atNorth=Math.abs(f.z-FORK_N)<.06;
 const nearPlayer=Math.hypot(px-FORK_X,pz-f.z)<11;
 const beep=()=>{if(phase>=5&&nearPlayer)sound('radio');};
 const startWarn=dir=>{f.dir=dir;f.state='warn';f.timer=2;f.warnBeep=0;f.speed=0;beep();};
 // Obstáculo adelante en el carril: el jugador o una caja en tránsito.
 const obstacleAhead=()=>{
  let best=1e9;
  if(playerInLane){const d=f.dir*(pz-f.z);if(d>-.4)best=Math.min(best,d);}
  const lot=currentLot(),g=lot?lotBoxes[lot.num]:null;
  if(g&&g.visible&&(a2.sub==='follow'||a2.sub==='returning')&&g.position.x>32.8&&g.position.z>-23.05&&g.position.z<-10.9){const d=f.dir*(g.position.z-f.z);if(d>-.4)best=Math.min(best,d);}
  return best;
 };
 if(f.state==='parked'){
  f.speed=0;f.yielding=false;
  if(a2.assistPending&&atSouth){f.timer+=dt;if(f.timer>1.4){f.timer=0;completeTitoAssist();}}
  else if(wantSouth&&!atSouth)startWarn(-1);
  else if(cycling&&!wantSouth)startWarn(atNorth?-1:1);
  else f.timer=0;
 }else if(f.state==='warn'){
  if(wantSouth&&f.dir>0)startWarn(-1);
  f.timer-=dt;
  if(f.timer<1&&f.warnBeep<1){f.warnBeep=1;beep();}
  if(f.timer<=0){
   if(playerInLane&&obstacleAhead()<3.4)f.timer=.45; // no sale con el carril ocupado
   else f.state='move';
  }
 }else if(f.state==='move'){
  const target=f.dir>0?FORK_N:FORK_S,distTarget=f.dir*(target-f.z),ahead=obstacleAhead();
  let desired=.85;
  if(wantSouth&&f.dir>0){desired=0;if(f.speed<.03)startWarn(-1);} // Tito vuelve a su puesto de charla
  if(distTarget<1.4)desired=Math.max(.16,.85*Math.max(0,distTarget)/1.4);
  f.yielding=ahead<2.7;
  if(f.yielding)desired=0;
  f.speed=lerp(f.speed,desired,Math.min(1,dt*2.3));
  if(desired===0&&f.speed<.02)f.speed=0;
  let step=f.speed*dt;
  if(ahead<1e8)step=Math.min(step,Math.max(0,ahead-1.5)); // nunca empuja a nadie
  if(step>=distTarget){
   f.z=target;f.speed=0;f.state='pause';f.timer=6.5;f.yielding=false;
   f.loadAt=clock+1.8;f.loadNext=target===FORK_S; // descarga en Calidad / carga en el muelle
  }else f.z+=f.dir*step;
  if(f.dir<0&&f.speed>.05&&phase>=5&&Math.hypot(px-FORK_X,pz-f.z)<8&&clock>f.beepAt){f.beepAt=clock+.95;sound('radio');}
 }else if(f.state==='pause'){
  f.speed=0;f.yielding=false;
  if(f.loadAt&&clock>f.loadAt){f.load=f.loadNext;f.loadAt=0;}
  if(a2.assistPending&&atSouth){f.timer-=dt;if(f.timer<5.1)completeTitoAssist();}
  else if(wantSouth&&!atSouth)startWarn(-1);
  else if(wantSouth&&atSouth)f.state='parked';
  else{
   f.timer-=dt;
   if(f.timer<=0){if(cycling)startWarn(atNorth?-1:1);else f.state='parked';}
  }
 }
 if(a2.assistPending&&f.assistAt&&clock-f.assistAt>16)completeTitoAssist(); // anti soft-lock
 forklift.position.set(FORK_X,0,f.z);forklift.rotation.y=-Math.PI/2;
 act2Fork.x=FORK_X;act2Fork.z=f.z;
 forkLoad.visible=f.load;
 forkCarriage.position.y=lerp(forkCarriage.position.y,f.load?.14:0,Math.min(1,dt*2.5));
 const warning=f.state==='warn'||(f.state==='move'&&f.speed>.03);
 forkBeacon.material=warning&&Math.sin(clock*9)>0?beaconOn:f.state==='pause'?beaconOn:beaconOff;
 // Semáforo: rojo mientras Tito avisa o se mueve; verde en pausa y cuando cede el paso.
 crossLightRed=warning&&!f.yielding;
 for(const l of crossLamps){
  l.r.material=crossLightRed?crossLampMats.redOn:crossLampMats.redOff;
  l.g.material=crossLightRed?crossLampMats.greenOff:crossLampMats.greenOn;
 }
 // Penalización mínima y única: solo entrar corriendo en rojo hacia la máquina en marcha.
 if(playerInLane&&!f.inLane&&phase>=5&&crossLightRed&&f.state==='move'&&f.speed>.25&&Math.abs(v)>2.15&&Math.abs(pz-f.z)<3.4&&!f.penalized){
  f.penalized=true;a2.criticalAttempts++;bumpMetric('seguridad',-3);
  register('cruce-rojo-'+Math.floor(clock),{label:'Cruce en rojo corriendo',area:'Cruce peatonal',who:'Inés · Seguridad e Higiene',status:'Observado',why:'El auxiliar entró corriendo al carril con luz roja. Tito frenó y cedió el paso.'});
  say('Inés','¡Eh! Cruzaste en rojo y corriendo. Tito frenó, pero la verde se espera en la senda.',6);
 }
 if(!playerInLane)f.penalized=false;
 f.inLane=playerInLane;
 if(location.hash==='#qa'){canvas.dataset.fork=[f.z.toFixed(2),f.state,f.dir,crossLightRed?'rojo':'verde'].join(',');}
}
function tickAct2(dt){
 if(!a2)return;
 tickFloorPlus(dt);
 if(phase>=4&&act2Door<1){
  act2Door=Math.min(1,act2Door+dt*.5);
  const e=act2Door*act2Door*(3-2*act2Door);
  doorLeaf.position.z=-13.6-2.05*e; // abierta: queda contra la pared sur, fuera del vano
 }
 if(a2.doorShotAt&&clock>=a2.doorShotAt){a2.doorShotAt=0;if(phase===4)startShot('door');}
 // Invariante Paso 1→2 en cada frame: cruzar el plano de la puerta, estar a
 // 2,5 m del target, estar en el piso o haber recibido el saludo avanza ya.
 enforceA2Invariant();
 // Failsafe Paso 2: a menos de 1,2 m de Omar durante 1 s, el saludo arranca
 // solo aunque el jugador no toque E.
 if(a2.sub==='omar-intro'&&!conversation&&phase>=5){
  if(Math.hypot(px-W.omar.x,pz-W.omar.z)<1.2){omarNearT+=dt;if(omarNearT>=1){omarNearT=0;act2Action({act2:'omar-intro'});}}
  else omarNearT=0;
 }
 // Paso 3: Batán anclado en Depósito. Guardia de visibilidad/posición cada
 // frame + failsafe de proximidad (1,2 m durante 1 s arranca el saludo).
 if(a2.sub==='batan-intro'){
  if(npc.travel)npc.travel=null;
  if(Math.hypot(npc.x-BATAN_ANCHOR[0],npc.z-BATAN_ANCHOR[1])>1||!character.visible)placeBatanAtAnchor();
  const bd=Math.hypot(px-npc.x,pz-npc.z);
  const want=bd<7?clamp((7-bd)/2.5,.25,1):0;
  batanLabel.material.opacity=lerp(batanLabel.material.opacity,want,Math.min(1,dt*7));
  batanLabel.visible=batanLabel.material.opacity>.02;
  if(!conversation&&phase>=5){
   if(bd<1.2){batanNearT+=dt;if(batanNearT>=1){batanNearT=0;act2Action({act2:'batan-intro'});}}
   else batanNearT=0;
  }
 }else{batanLabel.visible=false;batanNearT=0;}
 // Anti-atasco local: si se mantiene una tecla de movimiento hacia el
 // objetivo y la posición no cambia en 2 s, se desliza al jugador unos
 // pasos cortos hacia el destino (máx. ~1,2 m). Nunca teletransporta.
 if(phase>=4&&!a2.free&&!conversation&&!paused&&!entryBusy()&&!highShot()){
  const moving=[...keys].some(k=>['KeyW','KeyA','KeyS','KeyD'].includes(k));
  const info=a2Objective();
  if(moving&&info&&info.dest){
   if(!stuckRef.t)stuckRef={x:px,z:pz,t:clock};
   if(clock-stuckRef.t>2){
    if(Math.hypot(px-stuckRef.x,pz-stuckRef.z)<.05){
     const dx=info.dest[0]-px,dz=info.dest[1]-pz,dl=Math.hypot(dx,dz);
     if(dl>.3){const ux=dx/dl,uz=dz/dl;let slid=0;
      for(let i=0;i<12;i++){const nx=px+ux*.1,nz=pz+uz*.1;
       if(!blocked(nx,pz)){px=nx;slid+=.1;}else if(!blocked(px,nz)){pz=nz;slid+=.1;}
       else{const sx=px+uz*.1,sz=pz-ux*.1;if(!blocked(sx,sz)){px=sx;pz=sz;slid+=.1;}else{const sx2=px-uz*.1,sz2=pz+ux*.1;if(!blocked(sx2,sz2)){px=sx2;pz=sz2;slid+=.1;}else break;}}
       if(slid>=1.2)break;}
     }
    }
    stuckRef={x:px,z:pz,t:clock};
   }
  }else stuckRef.t=0;
 }
 // Carteles secundarios: latch de una vía, nunca parpadean por distancia.
 if(PERF.frame%6===0&&!entrySafe())for(const s of secondarySigns)if(!s.o.visible&&Math.hypot(px-s.x,pz-s.z)<s.r)s.o.visible=true;
 if(entrySafe()){
  // Solo jugador, Omar, puerta y ruta. Congelados: trabajadores lejanos,
  // autoelevador, cinta/rodillos/desviadores, Batán, tableros y oficina.
  tickWorkers(dt);
  if(phase>=4)updateAct2Hud();
  if(location.hash==='#qa'){canvas.dataset.act2Phase=String(phase);canvas.dataset.act2Door=act2Door.toFixed(2);}
  return;
 }
 // Durante el follow solo se mueven la caja actual, su desviador y su ramal:
 // trabajadores lejanos, autoelevador y oficina quedan congelados.
 const following=a2.sub==='follow'||a2.sub==='returning';
 if(!following)tickWorkers(dt);
 // Autoelevador estacionado hasta que un paso necesita el cruce o a Tito.
 if(!following&&actOn('forklift'))tickForklift(dt);
 else if(a2.assistPending||a2.sub==='prep-tito')actQueue('forklift',true);
 // Cinta: solo con caja actual en tránsito o desviador ya activado.
 if(a2.anims.length||actOn('diverter')||a2.sub==='scanning')tickConv(dt);
 // Watchdogs anti soft-lock: todo estado de espera termina solo.
 if(a2.sub==='scanning'){
  if(!a2.scanBeeped&&clock-a2.scanStartedAt>.55){a2.scanBeeped=true;sound('radio');}
  if(!a2.scanUntil||clock>=a2.scanUntil||clock-a2.scanStartedAt>2)finishScan();
 }else if(a2.sub==='wait-tito'&&a2.assisted)setA2Step(a2.step,'choose');
 else if((a2.sub==='returning'||a2.sub==='follow')&&!a2.anims.length&&clock-a2.stepAt>1.2)setA2Step(a2.step,a2.sub==='returning'?'choose':'confirm');
 laser.material.opacity=phase===5&&currentLot()&&!currentLot().scanned?.22+.12*Math.sin(clock*6):.05;
 // Refrigerated countdown
 const lot=currentLot();
 if(lot&&lot.kind==='refrigerado'&&lot.scanned&&a2.frioDeadline&&phase===5){
  const left=a2.frioDeadline-clock;
  if(left<30&&left>0&&!a2.frioWarned){a2.frioWarned=true;say('Sofi','¡El refrigerado pierde frío en 30 segundos!',5);}
  if(left<=0&&!a2.frioExpired){
   a2.frioExpired=true;bumpMetric('precision',-10);
   register('frio-vencido-'+a2.seed+'-'+lot.num,{label:'Refrigerado sin frío',lot:lot.num,area:'Depósito',who:'Sofi · Analista',status:'Observado',why:'Se venció la ventana de frío tras el escaneo.'});
   say('Sofi','Se venció el frío de ese lote. Rutealo igual a Calidad y que lo revisen.',6);
  }
 }
 if(phase>=4)updateAct2Hud();
 if(location.hash==='#qa'){canvas.dataset.act2Phase=String(phase);canvas.dataset.act2Door=act2Door.toFixed(2);canvas.dataset.act2Resolved=String(a2.resolved);canvas.dataset.act2Workers=String(act2Workers.length);}
}
// ================= PERF · entrada segura del Acto 2 =================
// Zonas con latch de una vía: en Paso 1/2 solo existe la entrada (Omar,
// puerta, ruta, siluetas de profundidad). Tras la presentación con Omar se
// activa una zona cada 0,5 s. El warm-up solo precomputa la grilla de ruta
// en chunks de 4 ms: jamás renderiza zonas ocultas ni bloquea el pasaje.
function perfZoneOf(x,z){
 if(x<10.65)return 'entry';
 if(z>-9.2)return 'oficina';
 if(x<18&&z>-13.5)return 'entry';
 if(x>=26)return z>-16.2?'control':'muelle';
 return 'deposito';
}
function perfSplitMesh(mesh,parentIsA2){
 const geo=mesh.geometry,pos=geo?.attributes?.position;
 if(!pos||pos.count<36||geo.index)return false;
 geo.computeBoundingBox();
 const bb=geo.boundingBox,sizeX=bb.max.x-bb.min.x,sizeZ=bb.max.z-bb.min.z;
 if(Math.max(sizeX,sizeZ)<5)return false;
 const attrs=Object.keys(geo.attributes),buckets=new Map();
 const ox=mesh.position.x,oz=mesh.position.z;
 for(let i=0;i<pos.count;i+=3){
  let cx=0,cz=0,minX=1e9,maxX=-1e9,minZ=1e9,maxZ=-1e9;
  for(let k=0;k<3;k++){const x=pos.getX(i+k)+ox,z=pos.getZ(i+k)+oz;cx+=x;cz+=z;if(x<minX)minX=x;if(x>maxX)maxX=x;if(z<minZ)minZ=z;if(z>maxZ)maxZ=z;}
  cx/=3;cz/=3;
  const isA2=parentIsA2||cx>6.9;
  // Triángulos enormes (pisos, techos, paredes largas): grupo siempre visible.
  const zone=Math.max(maxX-minX,maxZ-minZ)>6?(isA2?'entry':'dock'):isA2?perfZoneOf(cx,cz):cz<-12.4?'dock':'north';
  let bucket=buckets.get(zone);
  if(!bucket){bucket={};for(const a of attrs)bucket[a]=[];buckets.set(zone,bucket);}
  for(const a of attrs){
   const attr=geo.attributes[a],item=attr.itemSize,out=bucket[a];
   for(let k=0;k<3;k++)for(let c=0;c<item;c++)out.push(attr.array[(i+k)*item+c]);
  }
 }
 for(const [zone,bucket] of buckets){
  const g=new THREE.BufferGeometry();
  for(const a of attrs)g.setAttribute(a,new THREE.Float32BufferAttribute(bucket[a],geo.attributes[a].itemSize));
  const m=new THREE.Mesh(g,mesh.material);
  (zone==='dock'?PERF.act1Dock:zone==='north'?PERF.act1North:PERF.zones[zone]).add(m);
 }
 mesh.parent?.remove(mesh);
 return true;
}
function perfRootPoint(obj){
 if(obj.isMesh&&obj.position.lengthSq()<.0001&&obj.geometry){
  obj.geometry.computeBoundingBox();
  const c=new THREE.Vector3();obj.geometry.boundingBox.getCenter(c);return c;
 }
 return obj.position;
}
function perfSetRig(name){
 PERF.rig=name;
 for(const l of PERF.rigAct1)l.visible=true;
 for(const l of PERF.rigAct2)l.visible=true;
}
function perfUpdateRollers(tags=null){
 if(!PERF.rollers)return;
 const dummy=PERF.dummy;
 for(const set of PERF.rollers){
  if(tags&&!tags.includes(set.tag))continue;
  set.items.forEach((it,i)=>{
   dummy.position.set(it.x,.444,it.z);
   dummy.rotation.set(it.axis==='x'?PERF.convAngle:0,it.yaw,it.axis==='z'?PERF.convAngle:0);
   dummy.updateMatrix();set.inst.setMatrixAt(i,dummy.matrix);
  });
  set.inst.instanceMatrix.needsUpdate=true;
 }
}
function perfInit(){
 PERF.zones={};for(const z of ['entry','oficina','control','deposito','muelle']){PERF.zones[z]=new THREE.Group();PERF.zones[z].name='zona-'+z;scene.add(PERF.zones[z]);}
 PERF.act1North=new THREE.Group();PERF.act1Dock=new THREE.Group();scene.add(PERF.act1North,PERF.act1Dock);
 scene.updateMatrixWorld(true);
 PERF.act1Dock.attach(ceiling);
 PERF.act1North.attach(officeNpcRoot());
 for(const n of Object.keys(lotBoxes))PERF.zones.deposito.attach(lotBoxes[n]);
 for(const w of act2Workers){if(w!==W.tito)PERF.zones[perfZoneOf(w.home.x,w.home.z)].attach(w.figure);w._acc=.2;}
 for(const root of [A2S,convStatic]){
  for(const child of root.children.slice()){
   if(child.isMesh&&perfSplitMesh(child,true))continue;
   const p=perfRootPoint(child);PERF.zones[perfZoneOf(p.x,p.z)].attach(child);
  }
 }
 const skip=new Set([camera,character,guideStrips,a2Ring,a2Beam,a2HitPrimary,a2HitBox,A2S,convStatic,PERF.act1North,PERF.act1Dock,...Object.values(PERF.zones)]);
 for(const obj of scene.children.slice()){
  if(skip.has(obj)||obj.isLight)continue;
  if(obj.isMesh&&perfSplitMesh(obj,false))continue;
  const p=perfRootPoint(obj);
  // Pisos/paredes largas sueltas: grupo siempre visible (profundidad de entrada).
  const gp=obj.geometry?.parameters;
  if(gp&&(gp.width>8||gp.height>8||gp.depth>8)){(p.x>6.9?PERF.zones.entry:PERF.act1Dock).attach(obj);continue;}
  if(p.x>6.9)PERF.zones[perfZoneOf(p.x,p.z)].attach(obj);
  else if(p.z<-12.4)PERF.act1Dock.attach(obj);
  else PERF.act1North.attach(obj);
 }
 // Rodillos: InstancedMesh por zona y eje. Cada rodillo vive en la zona de
 // su tramo: en la vista de entrada no hay rodillos sueltos de ramales
 // ocultos, y una zona oculta está oculta entera.
 scene.updateMatrixWorld(true);
 const rollerItems={};
 for(const r of convRollers){
  if(!r.m||bridge1.leaves.some(l=>l.g===r.m.parent)||bridge2.leaves.some(l=>l.g===r.m.parent))continue;
  const wp=new THREE.Vector3();r.m.getWorldPosition(wp);
  let yaw=0,node=r.m.parent;while(node&&node!==scene){yaw+=node.rotation.y||0;node=node.parent;}
  const key=perfZoneOf(wp.x,wp.z)+':'+r.axis+':'+(r.tag||'main');
  (rollerItems[key]??=[]).push({x:wp.x,z:wp.z,yaw,axis:r.axis});
  const parent=r.m.parent;parent?.remove(r.m);
  if(parent&&parent!==scene&&!Object.values(PERF.zones).includes(parent)&&parent.children.length===0)parent.parent?.remove(parent);
  r.m=null;
 }
 PERF.dummy=new THREE.Object3D();PERF.dummy.rotation.order='YXZ';
 PERF.rollers=[];
 for(const [key,items] of Object.entries(rollerItems)){
  const [zone,axis,tag]=key.split(':');if(!items.length)continue;
  const inst=new THREE.InstancedMesh(axis==='z'?rollerGeoZ:rollerGeoX,rollerMat,items.length);
  inst.frustumCulled=false;PERF.zones[zone].add(inst);
  PERF.rollers.push({inst,items,tag:tag||'main'});
 }
 perfUpdateRollers();
 // Presupuesto de luces: 6 PointLights en AMBOS rigs. Con la misma cantidad
 // el programa de shader no cambia; igual el cambio es latch de una vía al
 // abrirse la puerta, nunca por distancia ni de vuelta en el pasaje.
 // Fixed shader light count in both acts, with fixtures relocated only at the rig boundary.
 PERF.rigAct1=[beacon,readerLight,paperGlow];
 PERF.rigAct2=[beacon,readerLight,paperGlow];
 perfSetRig('act1');
 // Grilla espacial de obstáculos para la oclusión de chevrones.
 PERF.grid=new Map();
 obstacles.forEach((b,i)=>{
  for(let gx=Math.floor(b[0]/2);gx<=Math.floor(b[1]/2);gx++)for(let gz=Math.floor(b[2]/2);gz<=Math.floor(b[3]/2);gz++){
   const k=gx+','+gz;let list=PERF.grid.get(k);if(!list){list=[];PERF.grid.set(k,list);}list.push(i);
  }
 });
 const hint=document.createElement('div');hint.id='warmHint';hint.textContent='Preparando turno…';hint.hidden=true;
 hint.style.cssText='position:absolute;left:50%;bottom:86px;transform:translateX(-50%);z-index:8;pointer-events:none;background:#15252df2;border:1px solid #619294;border-radius:7px;padding:7px 12px;color:#eef4e6;font:750 13px system-ui;white-space:nowrap';
 U('hud').appendChild(hint);PERF.hint=hint;
 const base=Math.min(devicePixelRatio||1,1.5);
 PERF.ratios=[base,Math.min(base,1.15),Math.min(base,1)];PERF.ratio=base;
 // V17 · Precarga total: todas las zonas visibles y todos los subsistemas
 // activos desde el arranque. Nada se revela por cercanía ni tras Omar:
 // al abrirse la puerta el piso ya está entero, sin pop-in ni demora.
 for(const z of Object.keys(PERF.zones))PERF.zones[z].visible=true;
 PERF.zonesOn={entry:true,oficina:true,control:true,deposito:true,muelle:true};
 for(const n of ['depositoStatic','depositoCrew','controlStatic','controlCrew','oficinaStatic','oficinaCrew','rrhhCrew','muelleStatic','muelleCrew','forklift','diverter','convTick','omarPatrol','readerLot'])ACT.done[n]=true;
 // Pose estática inicial de cada trabajador: congelados se ven enteros.
 for(const w of act2Workers)w.update(w._pose);
 PERF.silhouettes={};
 // La grilla de rutas se precomputa en chunks desde el primer frame
 // (durante el Acto 1), con indicador de progreso.
 PERF.warming=true;PERF.warmAt=performance.now();
 PERF.ready=true;
}
// Única silueta de entrada: la cinta de Depósito como grupo estático
// COMPLETO (patas, rodillos, rieles, arco lector, tablero). Nada de torsos
// parciales ni autoelevador de cajas: oficina/control/muelle quedan
// limpiamente ausentes hasta que su zona se activa por necesidad.
function perfBuildSilhouettes(){
 const entry=PERF.zones.entry;
 const sil=(zone,build)=>{const g=new THREE.Group();build(g);entry.add(g);(PERF.silhouettes[zone]??=[]).push(g);return g;};
 sil('deposito',g=>{
  box(14.6,.32,beltZ,7.6,.13,.95,'#202f38',g);box(14.6,.407,beltZ,7.6,.05,.82,'#394951',g);
  for(let x=11.05;x<18.75;x+=.24)box(x,.444,beltZ,.13,.062,.72,'#829390',g); // rodillos apoyados en el marco
  for(const dz of[-.43,.43]){box(14.6,.49,beltZ+dz,7.6,.145,.086,'#466d85',g);box(14.6,.605,beltZ+dz,7.6,.022,.095,'#e8c832',g);}
  for(let x=11.2;x<18.2;x+=1.35)box(x,.15,beltZ,.14,.31,.7,'#3d545d',g);
  box(10.82,.439,beltZ,.035,.137,.87,'#466d85',g);
  for(const dz of[-.62,.62])box(scanX,1.05,beltZ+dz,.11,2.1,.11,'#33525c',g);
  box(scanX,2.16,beltZ,.14,.16,1.36,'#33525c',g);box(scanX,2.05,beltZ,.05,.05,1.1,gTeal,g);
  box(10.63,1.62,-16.6,.05,1.22,.98,'#3a4a52',g);
  const board=new THREE.Mesh(new THREE.PlaneGeometry(.92,1.15),new THREE.MeshBasicMaterial({map:boardTex,toneMapped:false}));
  board.position.set(10.68,1.62,-16.6);board.rotation.y=Math.PI/2;g.add(board);
 });
}
function perfActivateZone(name){
 if(!PERF.ready||PERF.zonesOn[name]||!PERF.zones[name])return;
 PERF.zonesOn[name]=true;PERF.zones[name].visible=true;
 for(const g of PERF.silhouettes[name]||[])g.visible=false;
 PERF.zoneQueue=PERF.zoneQueue.filter(z=>z!==name);
}
// Modo libre: todo lo que falta entra igual de a uno cada 0,5 s.
function actQueueAll(){
 for(const n of ['depositoStatic','depositoCrew','controlStatic','controlCrew','oficinaStatic','oficinaCrew','rrhhCrew','muelleStatic','muelleCrew','forklift','diverter','convTick','omarPatrol'])actQueue(n);
}
// Un subsistema por turno de cola. Cada activación es un latch de una vía.
function actActivate(name){
 ACT.done[name]=true;delete ACT.degraded[name];ACT.history.push(name);ACT.lastMs=performance.now();
 if(name==='depositoStatic')perfActivateZone('deposito');
 else if(name==='controlStatic'){perfActivateZone('control');actQueue('controlCrew');}
 else if(name==='oficinaStatic'){perfActivateZone('oficina');actQueue('oficinaCrew');actQueue('rrhhCrew');}
 else if(name==='muelleStatic'){perfActivateZone('muelle');actQueue('muelleCrew');}
 else if(name==='batanTravel'){
  // Recién en su paso de presentación, ruta precomputada una vez. Si queda
  // bloqueado, moveNpc espera idle y repath máx. 2 Hz.
  if(a2&&a2.batanPending){a2.batanPending=false;placeBatanAtAnchor();}
 }
 else if(name==='readerLot'){
  // Solo el lote actual, ya bajo el arco; el resto sigue fuera de escena.
  if(a2&&a2.lotPending){a2.lotPending=false;placeLots(0);}
 }
 else if(name==='boards'){if(ACT.boardsDirty)drawAct2BoardsNow();}
 // depositoCrew/controlCrew/oficinaCrew/rrhhCrew/muelleCrew/omarPatrol/
 // forklift/diverter/convTick: el latch habilita su tick en tickAct2.
}
// Watchdog: apaga el último subsistema no esencial activado (grupo lejano,
// autoelevador ambiental, rodillos, tableros, patrulla) y sigue degradado.
// La zona queda visible estática y completa; el objetivo nunca se congela.
function actRollback(){
 const essentialNow=a2&&(a2.assistPending||a2.sub==='prep-tito'||a2.sub==='wait-tito'||a2.sub==='sofi');
 for(let i=ACT.history.length-1;i>=0;i--){
  const n=ACT.history[i];
  if(ACT.degraded[n])continue;
  if(!['oficinaCrew','rrhhCrew','controlCrew','muelleCrew','convTick','boards','omarPatrol','forklift'].includes(n))continue;
  if(n==='forklift'&&essentialNow)continue;
  ACT.degraded[n]=true;perfEnterSafe();return;
 }
 perfEnterSafe();
}
function officeNpcRoot(){return scene.children.find(o=>o.name==='Equipo administrativo')||officeNpc.figure||new THREE.Group();}
function perfStartWarmup(){
 if(!PERF.ready)return;
 if(!PERF.warmDone&&!PERF.warming){PERF.warming=true;PERF.warmAt=performance.now();}
 // Rig de luces: latch de una vía al abrirse la puerta (modal/toma), con la
 // misma cantidad de PointLights. En el pasaje la cantidad ya no cambia.
 if(phase>=4&&!PERF.rigLatched){PERF.rigLatched=true;perfSetRig('act2');}
}
function perfReset(){
 if(!PERF.ready)return;
 PERF.warmDone=_a2StaticReady;PERF.warming=!_a2StaticReady;PERF.warmSkipped=false;PERF.warmStep=0;PERF.objFrame=-1;PERF.guideRoute=null;
 PERF.zoneQueue=[];PERF.zonesOn={entry:true,oficina:true,control:true,deposito:true,muelle:true};PERF.rigLatched=false;PERF.safe=false;PERF.safeFrames=0;PERF.safeWindowAt=0;
 ACT.queue=[];ACT.done={};for(const n of ['depositoStatic','depositoCrew','controlStatic','controlCrew','oficinaStatic','oficinaCrew','rrhhCrew','muelleStatic','muelleCrew','forklift','diverter','convTick','omarPatrol','readerLot'])ACT.done[n]=true;
 ACT.degraded={};ACT.history=[];ACT.nextAt=0;ACT.routeHoldUntil=0;ACT.boardsDirty=false;
 for(const z of Object.keys(PERF.zones))PERF.zones[z].visible=true;
 for(const s of secondarySigns)s.o.visible=true;
 for(const w of act2Workers){w._pose={hands:[[-.27,.82,.05],[.27,.82,.05]],head:[.08,0],gait:0,lean:0,bob:0,torsoYaw:0};w.update(w._pose);w.label.visible=false;}
 PERF.act1North.visible=true;perfSetRig('act1');
 if(PERF.hint)PERF.hint.hidden=true;
}
function perfTick(){
 if(!PERF.ready)return;
 if(phase>=4&&!PERF.warmDone&&!PERF.warming)perfStartWarmup();
 if(PERF.warming){
  const now=performance.now();
  // Precarga en chunks acotados de 4 ms desde el arranque (Acto 1 incluido):
  // para el Paso 1 la grilla ya está lista y nada carga en el pasaje.
  if(a2BuildStaticChunk(now+4)){
   PERF.warming=false;PERF.warmDone=true;PERF.warmSkipped=false;
  }
 }
 // Cola de activación: UN subsistema cada 0,5 s, presupuesto 4 ms/frame.
 // Tableros pueden dibujarse antes del Acto 2; el resto espera a Paso 3+.
 let activated=false;
 // En pleno follow no se activa ningún subsistema nuevo salvo el desviador
 // y el tick de cinta que la caja actual necesita.
 const followingNow=a2&&(a2.sub==='follow'||a2.sub==='returning');
 if(ACT.queue.length&&clock>=ACT.nextAt&&(ACT.queue[0]==='boards'||(phase>=5&&!entrySafe()))&&(!followingNow||['diverter','convTick'].includes(ACT.queue[0]))){
  const t0=performance.now();
  const name=ACT.queue.shift();
  try{actActivate(name);}catch{ACT.done[name]=true;} // una activación fallida nunca congela el objetivo
  if(performance.now()-t0>4)ACT.nextAt=clock+1;else ACT.nextAt=clock+.5;
  activated=true;
 }
 // Monitores del Acto 1 coalescidos: nunca en el mismo frame que una
 // activación ni durante el follow (se redibujan al llegar la caja).
 if(ACT.monitorDirty&&!activated&&!followingNow){ACT.monitorDirty=false;refreshMonitorsNow();}
 if(PERF.hint){const show=PERF.warming&&performance.now()-PERF.warmAt>300;PERF.hint.hidden=!show;if(show)PERF.hint.textContent='Preparando turno… '+Math.round(100*_a2StaticRow/A2G.nz)+'%';}
 // Acto 1 norte fuera de escena ya en el piso: latch, sin ida y vuelta.
 if(px>10.6&&PERF.act1North.visible)PERF.act1North.visible=false;
 if(location.hash==='#qa')canvas.dataset.perf=[PERF.quality,PERF.rig,PERF.warmDone?'warm':'cold',PERF.safe?'safe':'-',Object.keys(PERF.zones).filter(z=>PERF.zones[z].visible).join('+')].join(',');
}
// Watchdog del pasaje: frame >250 ms o FPS <10 sostenido 2 s => modo seguro
// con latch hasta el Paso 3 (sin postproceso, pixelRatio 1, guía a 15 Hz;
// la simulación lejana ya está congelada por la entrada segura).
function perfEnterSafe(){
 if(PERF.safe)return;
 PERF.safe=true;PERF.quality=2;perfApplyQuality();
}
function perfAdaptive(rawMs,now){
 if(!PERF.ready)return;
 // Durante el follow (máx. 8 s) no hay rollback ni cambio de pixelRatio:
 // nada de realloc en el momento en que la caja entra al ramal.
 if(a2&&(a2.sub==='follow'||a2.sub==='returning'))return;
 const corridor=entrySafe();
 // Watchdog también durante la activación post-Omar: frame >250 ms o
 // FPS <10 por 2 s => rollback del último subsistema no esencial y modo
 // degradado. El Paso 3 y la ruta ya están en pantalla y siguen.
 const activating=phase>=5&&a2&&a2.step>=3&&(ACT.queue.length>0||now-ACT.lastMs<3000);
 if(corridor||activating){
  if(rawMs>250){if(activating&&!corridor)actRollback();else perfEnterSafe();}
  else{
   if(!PERF.safeWindowAt)PERF.safeWindowAt=now;
   PERF.safeFrames++;
   const elapsed=now-PERF.safeWindowAt;
   if(elapsed>=2000){
    if(PERF.safeFrames/(elapsed/1000)<10){if(activating&&!corridor)actRollback();else perfEnterSafe();}
    PERF.safeWindowAt=now;PERF.safeFrames=0;
   }
  }
 }else{PERF.safeWindowAt=0;PERF.safeFrames=0;}
 // El latch seguro se suelta recién con la cola vacía; la calidad queda
 // baja y la adaptativa la sube después, con histéresis.
 if(PERF.safe&&a2&&a2.step>=3&&!ACT.queue.length)PERF.safe=false;
 if(rawMs<=0||rawMs>250)return;
 PERF.ema=PERF.ema*.92+rawMs*.08;
 if(PERF.ema>26){PERF.slowFrames++;PERF.fastFrames=0;}else if(PERF.ema<11){PERF.fastFrames++;PERF.slowFrames=0;}else{PERF.slowFrames=0;PERF.fastFrames=0;}
 // Cambios de pixelRatio/render-target: máx. uno cada 3 s y, durante la
 // entrada del Acto 2, solo hacia abajo.
 if(now-PERF.qualityAt<3000)return;
 if(PERF.slowFrames>50&&PERF.quality<2){PERF.quality++;PERF.slowFrames=0;perfApplyQuality();}
 else if(PERF.fastFrames>300&&PERF.quality>0&&!corridor&&!(phase>=4&&a2&&a2.step<=2)){PERF.quality--;PERF.fastFrames=0;perfApplyQuality();}
}
function perfApplyQuality(){
 PERF.qualityAt=performance.now();
 PERF.noPost=PERF.quality>0||PERF.safe;
 const ratio=PERF.safe?Math.min(PERF.ratios[PERF.quality],1):PERF.ratios[PERF.quality];
 if(Math.abs(ratio-PERF.ratio)>.001){PERF.ratio=ratio;renderer.setPixelRatio(ratio);size();}
}

// Optional interactions and a parallel incident: deliberately separate from a2.lots.
const sideCard={x:10.638,z:-11.05};
const sideDockBoard={x:10.635,z:-19.72};
const background={t:0,state:'idle',waitingAt:0,escalated:false,read:false};
const surfaceNote=wallPlate({x:sideCard.x,y:1.70,z:sideCard.z,w:1.42,h:.53,yaw:Math.PI/2,
 code:'AURORA / SEGURIDAD 01',title:'Sendas y cruces',detail:'Leé desde la senda · No cruces por el carril',accent:'#89611c',bg:'#faf0d9'});
const paperFinish=new THREE.MeshStandardMaterial({color:'#75491e',roughness:.62,metalness:.36});
for(const z of [sideCard.z-.65,sideCard.z+.65]){
 for(const y of [1.51,1.88]){
  const screw=new THREE.Mesh(new THREE.SphereGeometry(.026,7,5),paperFinish);
  screw.position.set(sideCard.x+.045,y,z);scene.add(screw);
 }
}
const queueCanvas=document.createElement('canvas');queueCanvas.width=768;queueCanvas.height=360;
const qc=queueCanvas.getContext('2d'),qt=new THREE.CanvasTexture(queueCanvas);
if('colorSpace' in qt)qt.colorSpace=THREE.SRGBColorSpace;else qt.encoding=THREE.sRGBEncoding;
const qback=box(10.625,1.86,sideDockBoard.z,.045,1.03,2.14,'#26363d');
const qscreen=new THREE.Mesh(new THREE.PlaneGeometry(2.07,.97),new THREE.MeshBasicMaterial({map:qt,toneMapped:false}));
qscreen.position.set(10.653,1.87,sideDockBoard.z);qscreen.rotation.y=Math.PI/2;scene.add(qscreen);
const queueLabels={
 idle:['Sin novedades','Coordinación de muelles'],
 arrived:['Llegó antes de su turno','Rulo avisó por radio'],
 checked:['Ingreso registrado','Sofi · No autoriza carga'],
 waiting:['EN ESPERA DE MUELLE','Omar · Fuera de la zona de maniobras'],
 escalated:['ETA SOLICITADA','Aldo · Sin permiso de carga'],
 closed:['PENDIENTE PARA EL RELEVO','Sin liberar carga']
};
const renderDockQueue=()=>{
 const [title,detail]=queueLabels[background.state];
 const bg=qc.createLinearGradient(0,0,768,360);bg.addColorStop(0,'#202e37');bg.addColorStop(1,'#101c22');
 qc.fillStyle=bg;qc.fillRect(0,0,768,360);qc.strokeStyle='#567775';qc.lineWidth=4;qc.strokeRect(10,10,748,340);
 qc.fillStyle='#a9c9bf';qc.font='700 28px system-ui';qc.fillText('AURORA · COLA DE CAMIONES',29,63);
 qc.fillStyle='#f2f4e7';qc.font='850 37px system-ui';qc.fillText('Camión 07 · Turno anticipado',29,133,710);
 qc.fillStyle='#314447';qc.fillRect(27,161,712,153);
 qc.fillStyle='#ffd991';qc.font='850 36px system-ui';qc.fillText(title,45,220,660);
 qc.fillStyle='#d8e8dc';qc.font='700 25px system-ui';qc.fillText(detail,45,272,660);qt.needsUpdate=true;
};
function resetFloorPlus(){Object.assign(background,{t:0,state:'idle',waitingAt:0,escalated:false,read:false});renderDockQueue();}
function moveQueue(state,who,label,why){
 background.state=state;renderDockQueue();
 register('cola-07-'+state+'-'+shiftSerial,{label,area:'Cola de muelles',who,status:state==='escalated'?'Escalado':state==='waiting'?'En espera':'Registrado',why});
}
function tickFloorPlus(dt){
 if(phase<5||document.hidden)return;
 if(phase>=6&&!['idle','closed'].includes(background.state)){
  moveQueue('closed','Omar · Supervisión','Camión 07 entregado al relevo','Sigue en espera; la tarea del jugador termina sin autorizarle carga.');return;
 }
 if(phase>=6)return;
 background.t+=dt;
 if(background.state==='idle'&&background.t>=6)moveQueue('arrived','Rulo · Transporte','Camión 07 llegó antes de su ventana','Rulo avisa por radio; permanece fuera de la zona de maniobras.');
 else if(background.state==='arrived'&&background.t>=11)moveQueue('checked','Sofi · Control','Control registró el arribo del 07','Ingreso registrado en la cola de muelles. No es una autorización de carga.');
 else if(background.state==='checked'&&background.t>=16){
  background.waitingAt=background.t;
  moveQueue('waiting','Omar · Supervisión','Omar asignó espera al 07','Mantiene la secuencia y el carril despejado. No se altera el manifiesto del jugador.');
 }else if(background.state==='waiting'&&background.t-background.waitingAt>=60&&!background.escalated){
  background.escalated=true;
  moveQueue('escalated','Aldo · Gerencia','Aldo pidió una ETA del 07','Se escaló la espera a gerencia. Aldo pide una estimación a Omar; no habilita un muelle ni libera lotes.');
 }
}
const uiSide=document.createElement('button');uiSide.type='button';uiSide.id='jtSide';uiSide.hidden=true;U('hud').append(uiSide);
const sideOptions=[
 {key:'sign',x:sideCard.x,z:sideCard.z,r:2.25,label:'Leer cartel de Seguridad'},
 {key:'queue',x:sideDockBoard.x,z:sideDockBoard.z,r:2.3,label:'Ver cola de camiones'},
 {key:'ines',who:'ines',r:2.18,label:'Charla breve con Inés'},
 {key:'sofi',who:'sofi',r:1.95,label:'Preguntarle a Sofi por el 07'},
 {key:'aldo',who:'aldo',r:2.25,label:'Preguntarle a Aldo por la espera'}
];
function optionalTarget(){
 if(phase<5||paused||conversation||entryBusy()||highShot()||a2?.anims.length&&['follow','returning'].includes(a2.sub))return null;
 const main=target();
 let best=null,bestD=Infinity;
 for(const s of sideOptions){
  const w=s.who&&W[s.who];if(w&&main?.worker===w)continue;
  if(w&&(!w.figure.visible||!(scene.getObjectById(w.figure.id))))continue;
  const x=w?.x??s.x,z=w?.z??s.z,dx=x-px,dz=z-pz,d=Math.hypot(dx,dz);
  if(d>s.r||d>bestD||d>.65&&Math.abs(angleWrap(Math.atan2(-dx,-dz)-yaw))>1.12)continue;
  if(s.key==='sign'&&px<10.70||s.key==='queue'&&px<10.70)continue;
  best=s;bestD=d;
 }
 return best;
}
function paintSide(){
 const s=optionalTarget();
 uiSide.hidden=!s;
 document.body.dataset.sideNearby=s?'true':'false';
 if(s){const key=target()?'Q':'E / Q',label=key+' · '+s.label;
 if(uiSide.textContent!==label){uiSide.textContent=label;uiSide.setAttribute('aria-label',label);}}
}
const safeBody='<p class="side-lead">Antes de cruzar, mirá el piso.</p><dl class="safety-key"><dt>Líneas blancas punteadas</dt><dd>Delimitan la senda peatonal de Aurora. Caminá dentro de ella, del lado protegido de la baranda.</dd><dt>Cebra y semáforo</dt><dd>Cruzá solo por la cebra. Con rojo, esperá. Con verde, mirá a ambos lados y verificá que el carril esté libre y que el operador te haya visto.</dd><dt>Flechas turquesa</dt><dd>Son la guía del simulador. No indican evacuación ni habilitan un cruce.</dd><dt>Carga elevada</dt><dd>No pases por debajo. Si el paso está bloqueado o una señal no se ve, quedate del lado seguro y avisale a Inés.</dd></dl><p class="side-fine">Reglas del sitio simulado. La señalización y los EPP de un establecimiento real se definen con su evaluación de riesgos. Referencias: Decreto 351/79, Anexo I, arts. 77–84; Resolución SRT 960/15, arts. 8, 11 y 12.</p>';
function openSideCard(eyebrow,title,body){
 const panel=U('panel');panel.tabIndex=-1;
 modal('sidecard',eyebrow,title,body,[['Volver al piso',dismiss]]);
 panel.focus({preventScroll:true});panel.scrollTop=0;
}
function showSafetyCard(){
 if(!background.read){background.read=true;register('seguridad-opcional-'+shiftSerial,{label:'Cartel de sendas consultado',area:'Seguridad',who:'Auxiliar de despacho',status:'Orientación',why:'Lectura opcional. No avanza el manifiesto ni modifica la nota.'});}
 openSideCard('01 / ORIENTACIÓN OPCIONAL','Sendas y cruces',safeBody);
}
function optionalAction(s=optionalTarget()){
 if(!s)return false;
 if(s.key==='sign'){showSafetyCard();return true;}
 if(s.key==='queue'){
  const [title,detail]=queueLabels[background.state];
  openSideCard('MUELLES / COORDINACIÓN','Camión 07','<p class="side-lead">'+title+'</p><p>'+detail+'.</p><p>Esta cola se mueve en paralelo. No resuelve tus lotes ni habilita el despacho.</p>');return true;
 }
 if(s.key==='ines'){
  startTalk(['¿Leíste el cartel de Seguridad? El de la pared, antes de seguir al lector.','Las líneas blancas punteadas marcan la senda. Mirá la cebra: aunque te guíe la flecha turquesa, no pases si el carril no está libre.'],null,'chat','Gracias, Inés','Inés');return true;
 }
 if(s.key==='sofi'){
  startTalk([background.state==='idle'?'Si un camión llega antes, lo ingreso a la cola. La hora de ingreso no autoriza carga.':'El 07 ya figura en la cola. En el tablero podés ver si espera muelle o si Omar está actualizando la hora.'],null,'chat','Entendido','Sofi');return true;
 }
 if(s.key==='aldo'){
  startTalk([background.escalated?'Le pedí a Omar una hora estimada para el 07. En la espera se informa, no se saltean los controles.':'Miro desvíos y esperas. Si un camión llega antes, primero lo manejan Control y Supervisión.'],null,'chat','Volver al turno','Aldo');return true;
 }
 return false;
}
uiSide.addEventListener('click',()=>optionalAction());
window.addEventListener('keydown',e=>{
 if(!conversation&&e.code==='KeyQ'&&!e.repeat&&optionalTarget()){e.preventDefault();optionalAction();}
});
resetFloorPlus();

U('objective').append(U('act2Hud'));U('act2Hud').removeAttribute('role');
perfInit();
resetAct2State(7);
// Compilar/subir todo (geometría, carteles, tableros, cinta, trabajadores)
// antes del primer frame jugable: ninguna textura ni programa se crea
// al cruzar la puerta.
try{renderer.compile(scene,camera);}catch{}
window.addEventListener('resize',size);size();portrait();restart();
// Permanent circuits: each visible diffuser owns exactly one light, even across an act change.
// zone, diffuser x/z, power, color, height, aim x/y/z, range, cone.
const ceilingPlans=[
 ['receiving',-4.4,-1.7,5.8,'#fff0db',3.325,-4.60,1.24,-3.60,5.4,.58],
 ['receiving',0,2,5.8,'#f8efdd',3.325,-.82,1.08,.23,5.1,.55],
 ['printer',-4.8,-8.6,2.9,'#edf4f6',2.58,-4.65,1.04,-8.27,3.8,.60],
 ['control',4.4,-9.1,6.5,'#eaf5fb',3.325,3.18,.92,-8.65,5.8,.66],
 ['dock',0,-20.2,6.6,'#dcecf9',3.325,.05,.50,-18.9,6.4,.72],
 ['passage',8.6,-13.6,3.2,'#fff0d8',3.42,8.6,.15,-13.6,4.1,.53],
 ['floor',13,-14.6,5.2,'#f2f6ff',3.325,13,.28,-14.6,6.3,.79],
 ['floor',21.5,-14.6,5.7,'#edf5fa',3.325,21.5,.28,-14.6,6.3,.79],
 ['floor',30,-14.6,5.9,'#edf5fa',3.325,29.85,.45,-14.6,6.3,.79],
 ['floor',36,-14.6,5.1,'#edf5fa',3.325,35.5,.45,-14.55,6.3,.77],
 ['floor',13,-7.4,2.9,'#f5eadb',3.325,12.9,1.02,-7.7,5.7,.72],
 ['floor',21.5,-21.8,5.6,'#f1f8ff',3.325,21.4,.30,-21.8,6.3,.78],
 ['floor',36,-21.8,5.8,'#f1f8ff',3.325,35.5,.38,-21.1,6.3,.73],
 ['floor',15.5,-18.2,4.4,'#eaf3fa',3.325,14.55,1.03,-18.7,5.4,.66],
 ['floor',26.3,-9.65,4.1,'#eaf3fa',3.325,26.3,.95,-9.7,5.4,.65],
 ['floor',36,-8.85,4.0,'#edf4fa',3.325,36.05,1.02,-8.77,5.4,.63],
 ['floor',13,-22.65,3.6,'#e8f2fa',3.325,13,.57,-22.7,5.3,.72],
 ['floor',30.8,-22.6,3.7,'#e8f2fa',3.325,30.8,.85,-21.5,5.5,.70]
];
const lampAnchor=new THREE.Vector3();
const poweredFixtures=ceilingPlans.map(([zone,x,z,power,tint,y,tx,ty,tz,range,angle])=>{
 const fixture=depotFixtures[zone].find(f=>{
  f.mesh.getWorldPosition(lampAnchor);return Math.abs(lampAnchor.x-x)<.03&&Math.abs(lampAnchor.z-z)<.03&&Math.abs(lampAnchor.y-y)<.03;
 });
 if(!fixture)return null;
 const light=depotSpot(tint,range,angle);fixture.mesh.getWorldPosition(lampAnchor);
 light.position.copy(lampAnchor);light.position.y-=.035;
 light.target.position.set(tx,ty,tz);return {fixture,zone,light,power};
}).filter(Boolean);
function tickDepotLight(dt){
 const ease=Math.min(1,dt*6);
 const states={receiving:badge,printer:badge,control:badge&&(phase>=1||pz<-4.85),dock:badge&&(phase>=2||pz<-11.4),passage:phase>=4&&act2Door>.03,floor:phase>=4};
 for(const m of poweredFixtures){
  const on=states[m.zone];m.fixture.mesh.material=on?m.fixture.lit:ceilingOff;
  const power=m.zone==='passage'?m.power*act2Door*act2Door*(3-2*act2Door):m.power;
  m.light.intensity=on?lerp(m.light.intensity,power,ease):0;
 }
 const frontBounce=states.receiving ? .88 : .24, workBounce=states.floor ? .94 : .12, passageBounce=states.passage ? .72 : .10;
 pearlCeiling.emissiveIntensity=lerp(pearlCeiling.emissiveIntensity,frontBounce,ease);
 pearlWorkCeiling.emissiveIntensity=lerp(pearlWorkCeiling.emissiveIntensity,workBounce,ease);
 pearlPassageCeiling.emissiveIntensity=lerp(pearlPassageCeiling.emissiveIntensity,passageBounce,ease);
 sky.intensity=lerp(sky.intensity,phase>=4?.33:badge?.29:.245,ease);
 doorDay.intensity=lerp(doorDay.intensity,5.5+accessOpen*3.2,ease);
 if(location.hash==='#qa'){
  const fixtures=poweredFixtures.map(({fixture,zone,light})=>{fixture.mesh.getWorldPosition(lampAnchor);return {zone,origin:light.position.toArray(),diffuser:lampAnchor.toArray(),aim:light.target.position.toArray(),intensity:light.intensity,tubeOn:fixture.mesh.material===fixture.lit,tubeVisible:fixture.mesh.visible&&Boolean(fixture.mesh.parent?.visible)};});
  canvas.dataset.lighting=JSON.stringify({states,fixtures,sky:sky.intensity});
 }
}
let last=performance.now();
function frame(now){
 const rawMs=now-last,dt=Math.min(.14,rawMs/1000);last=now;PERF.frame++;perfAdaptive(rawMs,now);perfTick();
 if(!paused){step(dt);stepOffice(dt);}else if(modalMode==='sheet'){clock+=dt;moveNpc(dt);}pose(dt);
 if(window.location.hash==="#qa"){canvas.dataset.player=[px,pz,yaw].join(",");canvas.dataset.npc=[npc.x,npc.z,npc.carry,Number(!!npc.travel),Number(npc.delivered)].join(",");canvas.dataset.safe=String(Math.hypot(npc.x-px,npc.z-pz));canvas.dataset.gate=String(shutter.position.y);canvas.dataset.attempts=String(attempt);canvas.dataset.pack27=pkg27.position.toArray().join(',');canvas.dataset.pack72=parcel.position.toArray().join(',');canvas.dataset.arm=String(stopArm.rotation.z);}
 const inspect=conversation?.kind==='paper';
 inspectMix=lerp(inspectMix,inspect?1:0,Math.min(1,dt*5.8));
 lensK=(wideLens&&!PERF.noPost?.24:0)*(1-inspectMix);
 const a2Cam=px>10.4&&pz<-2.4,homeFov=(wideLens?(camera.aspect<.8?77:70):(camera.aspect<.8?72:63))+(a2Cam?4:0),readingFov=camera.aspect<.8?42:34;
 const fov=lerp(homeFov,readingFov,inspectMix);
 if(Math.abs(camera.fov-fov)>.04){camera.fov=fov;camera.updateProjectionMatrix();}
 const m=inspectMix;
 camera.position.set(lerp(px,3.18,m),lerp((a2Cam?1.88:1.67)+Math.sin(bob)*.028*swing,1.66,m),lerp(pz,-7.42,m));
 camera.rotation.set(lerp(headPitch+Math.cos(bob)*.008*swing,-.19,m),yaw+angleWrap(-yaw)*m,Math.sin(bob*.5)*.008*swing*(1-m));
 const film=applyDirector(dt,fov);
 lensK*=1-.83*film;
 handRig.visible=m<.20&&badge&&clock-scanAt<.46&&(phase===0||phase===2)&&!conversation;

 handRig.scale.setScalar(.82);handRig.position.set(.055+Math.sin(bob*.5)*.016*swing,-.078+Math.cos(bob)*.018*swing+.145*Math.sin(clamp((clock-scanAt)/.54,0,1)*Math.PI),0);
 guides(now);paintSide();if(routeOnScreen>0&&clock-scanAt>.65)handRig.visible=false;
 if(hoverPoint&&!pointerAt&&canPick())hoverLot=hitParcel(...hoverPoint);
 if(!canPick())hoverLot=null;
 paintOfficeAside();U('workTools').hidden=!registerAvailable();
 tickDepotLight(dt);lotLabels();drawParcelCue(27,cue27);drawParcelCue(72,cue72);renderFirstPerson(dt);requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
};

function jtMapStep(key){
 if(!key||!['127.0.0.1','localhost'].includes(location.hostname))return;
 try{const ch=new BroadcastChannel('jt-v5-map');ch.postMessage(key);ch.close()}catch{}
}
