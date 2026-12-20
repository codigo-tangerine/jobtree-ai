/* Interior architecture for Sala de Operaciones Comerciales. Coordinates in meters. */
export const kitchen={wall:-7.05,door:34.41,lo:33.67,hi:39.35,left:-12.6,
  lucia:{x:-10.92,z:35.07,yaw:-Math.PI/2},
  eva:{x:-10.92,z:36.38,yaw:-Math.PI/2}};
const limit=(n,a,b)=>Math.max(a,Math.min(b,n));
export function limitSalesWalk(x,z,previous){
  if(x< -6.82 && x> -7.35 && Math.abs(z-kitchen.door)>.50)x=previous.x< -7.1?-7.35:-6.82;
  if(x<=-7.35){x=Math.max(-12.32,x);z=limit(z,33.91,39.10);}
  else {x=Math.min(x,6.45);if(x> -6.82||Math.abs(z-kitchen.door)>.50)x=Math.max(x,-6.82);}
  return {x,z};
}
export function kitchenPath(from,to,start=[]){
 const inner=from.x<-7.18,end=to.x<-7.18;
 if(!inner&&!end)return null;
 const point=(x,z)=>({x,z}),entry=kitchen.door;
 if(inner&&end)return [point(-9.55,from.z),point(-9.55,to.z),point(to.x,to.z)];
 const approach=inner?[point(-9.25,from.z),point(-8.32,entry),point(-6.12,entry)]:
  [...start,point(-5.85,33.34),point(-5.85,entry),point(-8.30,entry)];
 const tail=end?[point(-9.3,to.z),point(to.x,to.z)]:
  [point(-5.88,33.34),point(-1.68,33.34),point(-1.68,to.z),point(to.x,to.z)];
 return [...approach,...tail].filter((k,i,a)=>!i||Math.hypot(k.x-a[i-1].x,k.z-a[i-1].z)>.16);
}
export function furnishSales(T,scene,{box,cylinder,glow,label,colliders,existingFloor,existingCeiling}){
 const g=new T.Group();g.name="Ventas · interior JobTree";scene.add(g);
 const k=new T.Group();k.name="Cocina · office de Ventas";scene.add(k);
 const cream='#d3bd9d',bone='#bdb5a6',dark='#292c33',black='#202329',frame='#373b44',lime='#bcfb63',violet='#bb9aff',wood='#745840',green='#728d7b',bronze='#a68054';
 const b=(x,y,z,w,h,d,c,o=g)=>box(x,y,z,w,h,d,c,o), cy=(x,y,z,t,v,h,c,o=g,n=14)=>cylinder(x,y,z,t,v,h,c,o,n);
 function sign(a,c,w,h,x,y,z,yaw,o=g,accent=lime){const mesh=label(a,c,w,h,'#24282e','#f3eee2',accent);mesh.position.set(x,y,z);mesh.rotation.y=yaw;o.add(mesh);}
 function tile(w,h,x,y,z,c){const q=b(x,y,z,w,.014,h,c);q.rotation.y=0;return q;}
 function repeatBox(items,mat,o){
  const node=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color:mat,roughness:.87}),items.length);
  const dummy=new T.Object3D();items.forEach(([x,y,z,w,h,d],i)=>{dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.updateMatrix();node.setMatrixAt(i,dummy.matrix);});
  o.add(node);
 }
 function finish(draw,rx=1,ry=1){
  const pane=document.createElement("canvas");pane.width=512;pane.height=512;const c=pane.getContext("2d");draw(c);
  const map=new T.CanvasTexture(pane);map.encoding=T.sRGBEncoding;map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(rx,ry);map.anisotropy=8;
  return new T.MeshStandardMaterial({map,roughness:.88});
 }
 const grain=(n)=>{const q=Math.sin(n*71.873+19.02)*43251.649;return q-Math.floor(q);};
 function walnut(c){
  const board=['#5f4636','#684c37','#6d523b','#755943','#604837','#775941','#5a4334','#654b39'];
  c.fillStyle=board[0];c.fillRect(0,0,512,512);
  for(let j=0;j<8;j++){
   const v=j*64,seam=Math.round((.18+grain(j+120)*.65)*512);c.fillStyle=board[j];c.fillRect(0,v,512,64);c.fillStyle=board[(j+3)%8];c.fillRect(0,v,seam,64);
   for(let i=0;i<34;i++){
    const y=v+2+grain(i+j*39)*61, q=grain(i+j*67+45);
    c.strokeStyle=i%2?'#3f241917':'#ebc19523';c.lineWidth=i%4===0?1.15:.57;c.beginPath();c.moveTo(-4,y);c.bezierCurveTo(155,y+q*5,235,y-q*4,519,y);c.stroke();
   }
   c.fillStyle='#392b20';c.fillRect(0,v+62,512,2);c.fillRect(seam,v,1.8,62);
   c.fillStyle='#dfa97332';c.fillRect(0,v,512,1);c.fillRect(seam+2,v,1,62);
  }
 }
 const floor=finish(walnut,2.7,6.0);
 if(existingFloor){existingFloor.material.dispose();existingFloor.material=floor;}
 if(existingCeiling){existingCeiling.material.dispose();existingCeiling.material=new T.MeshStandardMaterial({color:'#1c2028',roughness:.9});}
 const ceiling=[];for(let x=-6.85;x<7;x+=.215)ceiling.push([x,3.30,37.05,.104,.12,13.60]);repeatBox(ceiling,'#33261e',g);
 for(const x of [-5.1,-1.72,1.72,5.10])for(const z of [33.83,37.08,40.37]){
  b(x,3.24,z,.115,.105,2.53,black);b(x,3.18,z,.063,.013,2.40,glow('#ffefd0',1.10));
 }
 b(6.89,.105,37.08,.075,.18,13.60,'#4a4440');
 for(const [from,to] of [[30.28,31.74],[33.57,33.67],[35.20,43.81]]){
  b(-6.91,.105,(from+to)*.5,.065,.18,to-from,'#4a4440');
 }
 // Acoustic panels and wood accents sit outside screen/door swing areas.
 const battens=[];for(const z of [40.15,42.15])for(let i=0;i<11;i++){battens.push([6.89,1.82,z-.62+i*.12,.092,2.58,.053]);}repeatBox(battens,'#7d6047',g);
 for(const [x,z,d] of [[-6.91,39.68,.88],[-6.91,42.89,1.0],[6.90,34.25,1.15],[6.90,38.85,.96]]){
  b(x,1.69,z,.10,2.35,d,'#454951');
  for(let i=0;i<8;i++)b(x+(x<0?.064:-.064),.66+i*.28,z,.009,.012,d*.92,'#595862');
 }
 for(const [x,w] of [[-4.94,3.10],[4.50,4.32]]){b(x,1.81,43.81,w,2.83,.10,dark);b(x,.46,43.73,w,.045,.018,bronze);}
 // JobTree mural: identity without brand marks taken from the photographs.
 const canvas=document.createElement("canvas");canvas.width=768;canvas.height=420;const c=canvas.getContext('2d');
 c.fillStyle='#292b33';c.fillRect(0,0,768,420);
 c.lineWidth=22;c.lineCap='round';for(const [i,color] of ['#bcfb63','#8fc68d','#bb9aff','#66869b'].entries()){
  c.strokeStyle=color;c.beginPath();c.moveTo(375+i*46,440);c.bezierCurveTo(440+i*35,245,604+i*23,292,755+i*16,95-i*44);c.stroke();
 }
 c.fillStyle='#f2ede3';c.font='700 88px system-ui';c.fillText('JobTree',39,141);c.fillStyle='#bcfb63';c.font='700 31px system-ui';c.fillText('OPERACIONES COMERCIALES',43,192);c.fillStyle='#aab0bc';c.font='500 23px system-ui';c.fillText('Matinal · Indicadores · Ruta',44,235);
 const tex=new T.CanvasTexture(canvas);tex.encoding=T.sRGBEncoding;
 const mural=new T.Mesh(new T.PlaneGeometry(3.00,1.64),new T.MeshBasicMaterial({map:tex}));mural.position.set(4.58,2.12,43.745);mural.rotation.y=Math.PI;g.add(mural);
 for(const x of [-3.90,3.90]){
  tile(2.89,4.48,x,.010,36.64,x<0?'#303544':'#384844');
  // Recessed fronts preserve seat positions, tabletop height and all prop anchors.
  for(const z of [35.78,37.42]){
   b(x,.720,z,1.58,.083,1.62,cream);b(x,.655,z,1.42,.108,1.48,'#44372e');b(x,.699,z,1.568,.022,1.615,'#544237');
   for(const zz of [-.67,.67]){b(x,.34,z+zz,.070,.62,.065,frame);b(x,.065,z+zz,1.23,.046,.095,frame);}
  }
  b(x,.769,36.6,1.48,.008,.032,'#765740');
 }
 for(const [x,z,a] of [[6.46,33.24,lime],[6.46,42.49,violet]]){
  sign('MESA CENTRO',z<40?'COBERTURA Y EJECUCIÓN':'SALIDA A RUTA',.95,.24,x,1.47,z,-Math.PI/2,g,a);
 }
 function planter(x,z,o=g){
  cy(x,.22,z,.25,.175,.42,'#57545a',o,10);cy(x,.42,z,.215,.215,.036,'#423a34',o,10);
  for(let i=0;i<7;i++){
   const theta=i*2.39, h=.52+(i%3)*.18, dx=Math.cos(theta)*.20,dz=Math.sin(theta)*.20;
   const stem=cy(x+dx*.35,h-.095,z+dz*.35,.012,.017,.42,'#617158',o,7);stem.rotation.z=-dx*1.9;stem.rotation.x=dz*1.9;
   const leaf=new T.Mesh(new T.SphereGeometry(1,7,4),new T.MeshStandardMaterial({color:i%2?'#638166':'#506f59',roughness:.85}));leaf.scale.set(.17,.043,.09);leaf.position.set(x+dx,h+.11,z+dz);leaf.rotation.set(.24,theta,dx);o.add(leaf);
  }
 }
 planter(6.48,39.34);planter(-6.40,42.90);
 // Separate kitchen, visible through its own doorway from the stair landing.
 const edge=kitchen.door;
 b(-9.81,-.035,36.50,5.50,.07,5.70,'#483d33',k);
 const surface=new T.Mesh(new T.PlaneGeometry(5.50,5.66),finish(walnut,1.25,2.6));surface.position.set(-9.81,.004,36.50);surface.rotation.x=-Math.PI/2;k.add(surface);
 b(-9.83,1.66,33.68,5.55,3.32,.16,dark,k);b(-9.83,1.66,39.29,5.55,3.32,.16,dark,k);
 b(-12.56,1.66,36.48,.16,3.32,5.73,'#41424a',k);
 b(-9.83,3.31,36.48,5.55,.13,5.72,black,k);
 const taskLight=new T.PointLight('#ffe1b4',.36,6.0,1.55);taskLight.position.set(-10.50,2.95,36.5);k.add(taskLight);
 const smallSlats=[];for(let j=0;j<25;j++)smallSlats.push([-12.45+j*.215,3.21,36.48,.092,.08,5.56]);repeatBox(smallSlats,'#3b2c24',k);
 for(const x of [-11.35,-9.22,-7.98]){b(x,3.135,36.45,.10,.092,3.9,black,k);b(x,3.08,36.45,.055,.02,3.74,glow('#ffe4af',1.18),k);}
 for(const z of [edge-.755,edge+.755]){b(-7.04,1.22,z,.33,2.44,.105,black,k);b(-6.856,1.20,z,.023,2.36,.036,bronze,k);}
 b(-7.04,2.43,edge,.33,.125,1.58,black,k);
 b(-7.04,.012,edge,.31,.024,1.42,bronze,k);
 sign("COCINA","CAFÉ Y MATE",1.15,.28,-6.83,2.65,edge-.035,Math.PI/2,k,lime);
 for(let i=0;i<8;i++)b(-7.25,.012,edge-.50+i*.145,.25,.022,.024,'#62554a',k);
 // Quartz worktop, sink with faucet, coffee and hot water stations, fridge and wall cabinetry.
 const fridge='#939ba1';
 b(-11.99,1.13,34.28,.86,2.24,.91,frame,k);b(-11.54,1.13,34.28,.046,2.20,.84,fridge,k);
 b(-11.505,1.60,34.02,.032,.28,.06,black,k);b(-11.505,.83,34.02,.032,.33,.06,black,k);b(-11.504,1.33,34.28,.026,.033,.84,black,k);
 b(-12.03,.454,36.78,.91,.89,3.88,wood,k);b(-11.98,.94,36.78,1.04,.075,3.94,cream,k);
 b(-12.02,2.15,36.79,.56,.61,3.92,wood,k);b(-11.74,1.82,36.79,.025,.03,3.85,glow('#ffe8b0',.85),k);
 for(let i=0;i<5;i++){
  const z=35.22+i*.74;b(-11.55,.50,z,.047,.72,.692,i%2?'#705541':'#795d46',k);
  b(-11.505,.72,z,.055,.024,.19,bronze,k);b(-11.73,2.15,z,.015,.55,.692,bone,k);
 }
 const splash=[];for(let a=0;a<4;a++)for(let i=0;i<13;i++)splash.push([-12.475,1.055+a*.18,34.944+i*.30,.021,.171,.292]);b(-12.52,1.35,36.80,.037,.78,3.98,'#413d37',k);repeatBox(splash,'#365650',k);
 b(-12.45,1.67,36.80,.045,.02,3.98,'#806648',k);
 for(const z of [35.07,36.38])b(-11.61,.981,z,.38,.022,.49,'#404a4a',k);
 b(-7.22,1.34,37.81,.085,2.10,2.49,'#354c48',k);
 for(let i=0;i<10;i++)b(-7.29,1.33,36.78+i*.22,.052,2.06,.078,'#5d4d3d',k);
 sign('PAUSA','VOLVEMOS A LA MATINAL',1.64,.39,-7.32,2.48,37.78,-Math.PI/2,k,violet);
 for(const z of [35.07,36.38]){
  b(-11.905,1.19,z,.43,.445,.52,'#262a31',k);b(-11.68,1.33,z,.05,.155,.47,'#6b717a',k);
  b(-11.65,1.342,z,.031,.045,.21,glow(z<36?'#e9b68f':'#a3d29e',1),k);
  b(-11.51,.986,z,.275,.021,.43,'#4b4e56',k);
  b(-11.66,1.172,z,.245,.037,.055,'#30353c',k);
  cy(-11.677,1.10,z,.021,.021,.12,'#9aa0a3',k,9);
 }
 sign('CAFÉ','MATINAL 07:30',.94,.235,-11.70,2.54,35.07,Math.PI/2,k,lime);
 sign('AGUA Y MATE','PAUSA CORTA',.94,.235,-11.70,2.54,36.38,Math.PI/2,k,violet);
 b(-12.06,.985,38.12,.57,.033,.66,'#879499',k);b(-12.06,1.005,38.12,.47,.012,.55,'#343a42',k);
 cy(-12.28,1.19,38.08,.019,.019,.32,'#a8b0b4',k,10);b(-12.15,1.332,38.08,.29,.028,.031,'#a8b0b4',k);
 for(const z of [35.52,35.64,36.81,36.95])cy(-12.02,1.06,z,.037,.030,.083,'#dfded5',k,12);
 // Small breakout corner, distinct from the meeting tables.
 b(-9.20,.36,38.94,2.28,.44,.58,'#51446f',k);
 b(-9.20,.76,39.10,2.28,.54,.19,'#675584',k);
 for(const [x,C] of [[-9.79,'#637f76'],[-9.02,'#8b78ab'],[-8.69,'#87975e']]){const q=b(x,.69,38.97,.36,.30,.13,C,k);q.rotation.z=.18;}
 b(-8.99,.51,37.97,1.08,.072,.53,cream,k);cy(-8.99,.23,37.97,.068,.24,.46,'#30343c',k);
 planter(-7.74,38.89,k);
 for(const area of [[-12.6,-11.40,33.77,39.05],[-10.40,-8.04,38.52,39.32],[-9.57,-8.42,37.67,38.27]])colliders.push(area);
}
