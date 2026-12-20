export function buildInterviewOffice({T,builtOffice,box,sign,glow,shift,officeX,seatX,seatZ,batanX,batanZ,deskZ,wood,wall,edge}){
 const put=(x,y,z,w,h,d,c,p=builtOffice)=>box(x,y,z,w,h,d,c,p);
 const midZ=-8.781,endZ=-11.86,w=5.18,cx=officeX;
 put(cx,.018,midZ,w,.028,6.13,'#7f7c6a');
 for(let z=-11.78;z<-5.74;z+=.36)put(cx,.036,z,w-.065,.006,.011,'#656858');

 const mat=(c,r=.8)=>new T.MeshStandardMaterial({color:c,roughness:r});
 // Tejido acustico local: un solo mapa de 64px, sin descargas ni brillos.
 const swatch=document.createElement('canvas');swatch.width=swatch.height=64;const g=swatch.getContext('2d');
 g.fillStyle='#c5b09a';g.fillRect(0,0,64,64);
 for(let i=0;i<64;i++){g.fillStyle=i%4===0?'#86706433':i%4===2?'#f7e9d244':'#372a2116';g.fillRect(i,0,1,64);g.fillStyle=i%2?'#e6c7a92b':'#4d40351d';g.fillRect(0,i,64,1);}
 const textileMap=new T.CanvasTexture(swatch);textileMap.wrapS=textileMap.wrapT=T.RepeatWrapping;textileMap.repeat.set(5,7);if('colorSpace' in textileMap)textileMap.colorSpace=T.SRGBColorSpace;else textileMap.encoding=T.sRGBEncoding;
 const textile=new T.MeshStandardMaterial({map:textileMap,color:'#ddd0be',roughness:.94,emissive:'#9b8271',emissiveIntensity:.12});
 const walnut=mat('#594537'),brass=mat('#a18562',.58),trim=mat('#2c343a');
 for(const x of [-6.069,-.890]){
  const k=x<cx?1:-1;
  put(x,1.81,midZ,.14,3.62,6.16,trim);
  put(x+k*.082,.55,midZ,.026,.98,6.10,walnut);
  put(x+k*.088,1.073,midZ,.028,.032,6.09,brass);
  put(x+k*.084,3.30,midZ,.027,.072,6.10,trim);
  for(const z of [-6.46,-7.98,-9.50,-11.0]){
   put(x+k*.087,2.18,z,.027,2.15,1.49,walnut);
   put(x+k*.105,2.18,z,.017,2.08,1.44,textile);
  }
 }

 // The office is wider than the gallery. Close both shoulders and the head
 // above its portal; keep the gallery jamb and animated leaf unobstructed.
 const frontZ=-5.72;
 for(const side of [-1,1]){
  const inner=1.265,outer=2.655,span=outer-inner;
  const x=cx+side*(inner+outer)*.5;
  put(x,1.81,frontZ,span,3.62,.18,trim).name='interview-front-wing';
  put(x,.55,frontZ-.103,span-.018,.98,.03,walnut);
  put(x,1.075,frontZ-.123,span-.02,.032,.026,brass);
  put(x,2.18,frontZ-.109,span-.055,2.12,.022,textile);
 }
 put(cx,3.31,frontZ,2.58,.65,.18,trim).name='interview-front-head';
 put(cx,3.30,frontZ-.105,2.56,.055,.032,brass);

 put(cx,1.81,endZ,w+.13,3.62,.16,walnut);
 for(let x=-5.95;x<-.99;x+=.135)put(x,1.71,endZ+.104,.044,3.38,.041,'#765d46');
 put(cx,2.39,endZ+.14,3.63,1.32,.105,trim);
 for(const x of [cx-1.82,cx+1.82])put(x,2.39,endZ+.205,.023,1.32,.021,brass);
 builtOffice.add(sign(cx,2.46,endZ+.205,3.27,.68,'OFFICE 02','JOBTREE / SELECCION','#90704d',0,'Interviews with Batán'));
 put(cx,.048,-8.539,1.80,.018,5.14,'#38595d');
 for(const x of [cx-.875,cx+.875])put(x,.060,-8.539,.027,.008,5.14,'#b6905e');
 put(cx,.822,deskZ,2.76,.135,1.08,wood);
 put(cx,.899,deskZ,2.806,.028,1.104,'#bc956f');
 put(cx,.422,deskZ+.50,2.54,.70,.080,'#243d42');
 put(cx,.236,deskZ+.548,2.35,.038,.012,'#ab8e67');
 for(const x of [cx-1.17,cx+1.17])put(x,.385,deskZ,.22,.77,.98,edge);
 put(cx-.74,.929,deskZ+.129,.51,.024,.36,'#405652');
 put(cx-.74,.944,deskZ+.129,.441,.009,.31,'#e4e6d9');
 for(let i=0;i<6;i++)put(cx-.74,.952,deskZ+.047+i*.037,.33,.006,.010,'#8b9a98');
 put(cx+1.0,.931,deskZ-.27,.30,.022,.29,'#293d44');
 put(cx+1.0,1.071,deskZ-.30,.40,.27,.048,'#253b43');
 put(cx+1.0,1.075,deskZ-.329,.34,.20,.015,glow('#83a7a1',.69));
 function chair(x,z,rot){
  const g=new T.Group();g.position.set(x,0,z+shift);g.rotation.y=rot;builtOffice.add(g);
  put(0,.47,0,.56,.12,.51,'#425d66',g);
  put(0,.72,-.235,.57,.55,.10,'#4e6872',g);
  for(const a of [-.21,.21])for(const b of [-.20,.20])put(a,.235,b,.051,.47,.053,edge,g);
  for(const a of [-.268,.268])put(a,.594,0,.064,.055,.47,'#9aa59a',g);
 }
 chair(seatX,seatZ,Math.PI);chair(batanX,batanZ,0);
 for(const [x,z] of [[-5.59,-9.63],[-1.26,-11.18]]){
  const pot=new T.Mesh(new T.CylinderGeometry(.20,.15,.38,10),new T.MeshStandardMaterial({color:'#69766a',roughness:.91}));pot.position.set(x,.205,z);builtOffice.add(pot);
  for(let i=0;i<5;i++){const m=new T.Mesh(new T.IcosahedronGeometry(.21,1),new T.MeshStandardMaterial({color:['#6a8653','#54735a','#7c9362'][i%3]}));m.position.set(x+Math.sin(i*2)*.15,.59+i*.08,z+Math.cos(i*2)*.11);m.scale.set(.64,1.23,.53);builtOffice.add(m);}
 }

 for(const x of [-5.96,-1.00]){
  const inward=x<cx?1:-1;
  for(const z of [-7.70,-10.30]){
   put(x,2.40,z,.054,.55,.12,trim);
   put(x+inward*.034,2.48,z,.015,.30,.086,glow('#fff0d7',.78));
  }
 }
 put(cx,3.644,midZ,5.17,.105,6.15,'#e8ded0');
 for(const x of [cx-1.46,cx+1.46]){
  put(x,3.552,midZ,.32,.074,5.72,trim);
  put(x,3.508,midZ,.24,.023,5.50,glow('#fff1d9',.93));
 }
 for(const [x,z,k] of [[cx,-7.05,3.15],[cx,-9.82,4.1]]){
  const l=new T.PointLight('#fbedd8',k,6,2);l.position.set(x,3.15,z);builtOffice.add(l);
 }
}
