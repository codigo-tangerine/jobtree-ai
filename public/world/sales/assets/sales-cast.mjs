/* JobTree / Sales cast: geometry only. The existing dialogue and motion rig own all state. */
const identities={
 spv:{jaw:1.05,brow:-.12,eye:'#4e3028',accent:'#c19169'},
 tomas:{jaw:.88,brow:.05,eye:'#51402b',accent:'#876088'},
 lucia:{jaw:.86,brow:-.13,eye:'#42332e',accent:'#a65a68',skin:'#c89170',hair:'#3c2620'},
 eva:{jaw:.95,brow:-.10,eye:'#49392a',accent:'#2c8776'},
 ines:{jaw:1.03,brow:.04,eye:'#453232',accent:'#4a72aa'},
 martin:{jaw:1.11,brow:-.035,eye:'#413327',accent:'#5c7d99',stubble:true},
 rocio:{jaw:.84,brow:-.03,eye:'#483327',accent:'#aa713a'},
 bruno:{jaw:1.12,brow:-.10,eye:'#534335',accent:'#3688a2',stubble:true}
};
const lerp=(a,b,f)=>a+(b-a)*f;
export function salesCast(T){
 const gSet={block:new T.BoxGeometry(1,1,1),poly:new T.IcosahedronGeometry(1,0),soft:new T.SphereGeometry(1,10,6)};
 const cache=new Map();
 const raw=c=>{const val=new T.Color(c);if(T.ColorManagement?.legacyMode)val.convertSRGBToLinear();return val;};
 const tone=(c,v)=>raw(c).multiplyScalar(v);
 const material=(c,f=1,roughness=.81)=>{const key=c+':'+f+':'+roughness;if(!cache.has(key))cache.set(key,new T.MeshStandardMaterial({color:tone(c,f),roughness,flatShading:true}));return cache.get(key);};
 function solid(parent,kind,c,x,y,z,w,h,d,f=1){
  const mesh=new T.Mesh(gSet[kind],material(c,f));mesh.position.set(x,y,z);mesh.scale.set(w,h,d);parent.add(mesh);return mesh;
 }
 const poly=(parent,c,x,y,z,a,b,d,f)=>solid(parent,'poly',c,x,y,z,a,b,d,f);
 const box=(parent,c,x,y,z,a,b,d,f)=>solid(parent,'block',c,x,y,z,a,b,d,f);
 // Profile rings form cheeks, brow ridge and chin. The triangles share no normals.
 function ringHead(parent,skin,jaw){
  const rings=[
   [-.068,.033,.041,.014],[-.043,.069*jaw,.070,.013],[-.008,.092*jaw,.089,.013],
   [.044,.106*jaw,.100,.002],[.096,.110,.101,.002],[.146,.107,.103,-.002],
   [.197,.096,.095,-.010],[.228,.065,.073,-.013],[.235,.004,.006,-.012]
  ];
  const A=12;
  const pts=rings.map(([y,x,z,off],ri)=>Array.from({length:A},(_,i)=>{
   const a=(i+.5)/A*2*Math.PI;
   return [Math.sin(a)*x,y+Math.cos(a)*(.010*(ri===2?1:0)),off+Math.cos(a)*z];
  }));
  const verts=[],colors=[];
  const shades=[.89,.99,.96,1.04,.94,1.035];
  const emit=(tri,color)=>{for(const p of tri){verts.push(...p);colors.push(color.r,color.g,color.b);}};
  for(let j=0;j<pts.length-1;j++)for(let i=0;i<A;i++){
   const k=(i+1)%A,p=pts[j],q=pts[j+1];
   emit([p[i],p[k],q[i]],tone(skin,shades[(j*7+i*11)%6]));
   emit([p[k],q[k],q[i]],tone(skin,shades[(j*7+i*11+2)%6]));
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
  const m=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.86,flatShading:true,side:T.DoubleSide}));parent.add(m);
 }
 function portrait(parent,id,o){
  const d=identities[id]??identities.spv,skin=d.skin??o.skin,hair=d.hair??o.hair;
  parent.name='Rostro esculpido / '+id;ringHead(parent,skin,d.jaw);
  for(const s of [-1,1]){
   poly(parent,skin,s*.100,.058,.006,.026,.035,.022,.92);
   poly(parent,skin,s*.109,.058,.019,.011,.019,.012,.83);
   const eye=box(parent,'#f3e5d4',s*.039,.095,.098,.043,.016,.012);
   eye.rotation.z=s*.072;
   poly(parent,d.eye,s*.039,.095,.109,.009,.009,.006,.82);
   poly(parent,'#17141a',s*.038,.095,.112,.0048,.0062,.004,1);
   box(parent,'#eee5ce',s*.038-.002,.098,.115,.003,.003,.002);
   const lid=box(parent,hair,s*.039,.105,.102,.042,.004,.009,.73);lid.rotation.z=s*.074;
   const brow=box(parent,hair,s*.043,.126,.103,.048,.0095,.012,.86);brow.rotation.z=s*d.brow;
  }
  poly(parent,skin,0,.068,.102,.016,.032,.024,1.03);
  poly(parent,skin,0,.049,.126,.015,.014,.016,.90);
  for(const s of [-1,1])poly(parent,skin,s*.015,.047,.114,.011,.011,.012,.84);
  if(d.stubble)poly(parent,hair,0,-.026,.083,.056,.026,.020,.84);
  const mouth=new T.Group();mouth.position.set(0,.014,.103);parent.add(mouth);
  box(mouth,'#6c3c34',0,0,0,.037,.006,.010);
  const lip=poly(mouth,skin,0,-.004,.006,.019,.0065,.006,.88);lip.rotation.z=.08;
  const hairStart=parent.children.length;
  const crown=poly(parent,hair,0,.177,-.017,.124,.091,.122,1.08);crown.rotation.y=.34;
  poly(parent,hair,0,.117,-.063,.112,.091,.078,.96);
  for(const s of [-1,1]){const lock=poly(parent,hair,s*.091,.139,-.013,.042,.065,.086,s===1?.92:1.11);lock.rotation.z=s*.21;}
  if(o.hairKind==='bun'){
   poly(parent,hair,0,.189,-.111,.059,.061,.051,1.03);
   const f=poly(parent,hair,id==='lucia'?-.042:.040,.167,.073,.079,.040,.055,1.24);f.rotation.z=id==='lucia'?-.34:.27;
   if(id==='rocio'){poly(parent,'#b37d4e',-.078,.057,-.012,.010,.013,.010);poly(parent,'#b37d4e',.103,.057,.019,.010,.013,.010);}
  }else if(o.hairKind==='fringe'){
   const f=poly(parent,hair,id==='eva'?-.028:.027,.166,.072,.089,.045,.058,1.20);f.rotation.z=id==='eva'?-.36:.31;
   poly(parent,hair,.077,.148,.065,.042,.038,.055,1.11);
  }else{
   const f=poly(parent,hair,-.017,.179,.068,.091,.052,.052,1.12);f.rotation.z=d.jaw<1?-.22:.10;
  }
  if(o.cap){
   poly(parent,'#1c5149',0,.195,-.027,.124,.079,.119);
   const brim=solid(parent,'soft','#26685b',0,.145,.098,.105,.012,.092);brim.rotation.x=.07;
   box(parent,'#a4b19a',0,.181,.077,.032,.017,.009);
  }
  for(const o of parent.children.slice(hairStart))o.userData.helmetHair=true;
  if(o.hairKind==='glasses'){
   const ringGeo=new T.TorusGeometry(.030,.0033,5,id==='tomas'?10:8);
   for(const s of [-1,1]){
    const ring=new T.Mesh(ringGeo,material(id==='tomas'?'#302236':'#292e31'));ring.position.set(s*.040,.095,.116);ring.scale.set(1.12,.72,1);parent.add(ring);
    const temple=box(parent,'#342b32',s*.084,.101,.057,.006,.006,.113);temple.rotation.y=s*.23;
   }
   box(parent,'#332a33',0,.100,.117,.022,.004,.008);
  }
  return mouth;
 }
 function styleClothes(torso,limbs,id,o,baseMeshes){
  const d=identities[id]??identities.spv,accent=d.accent;
  torso.name='Uniforme / '+id;
  torso.traverse(n=>{
   if(!n.isMesh||n.geometry.type!=='LatheGeometry')return;
   const p=n.geometry.parameters;
   n.geometry=new T.LatheGeometry(p.points,11,p.phiStart,p.phiLength);
   n.material=n.material.clone();n.material.flatShading=true;
   if(p.phiLength<6.2)n.material.color.copy(tone(p.points.length<=2?'#b9b2a1':o.kit==='vest'?'#314f46':'#303343',.91));
  });
  for(const s of [-1,1]){
   const collar=box(torso,o.kit==='formal'?'#e7dfca':accent,s*.036,.549,.081,.045,.078,.018,.96);collar.rotation.z=s*.31;
   if(o.kit==='vest'){
    for(const y of [.24,.43]){const flap=box(torso,'#527063',s*.087,y,.106,.088,.027,.012,.9);flap.rotation.z=s*.06;}
    box(torso,'#849999',s*.069,.339,.105,.012,.29,.010,.94);
   }else{
    box(torso,accent,s*.083,.375,.096,.067,.016,.015,.92);
    box(torso,'#bfb399',s*.079,.390,.104,.016,.024,.003);
   }
  }
  for(const k of ['L','R']){
   for(const [name,r,c] of [['upper',.059,o.shirt],['fore',.041,o.skin],['thigh',.081,o.pants],['calf',.062,o.pants]]){
    const m=limbs[name+k];const radius=name==='fore'?[r*1.03,r*.74]:name==='calf'?[r*1.14,r*.69]:[r*1.13,r*.89];
    m.geometry=new T.LatheGeometry([new T.Vector2(0,-.565),new T.Vector2(radius[0]*.75,-.545),new T.Vector2(radius[0],-.46),new T.Vector2(radius[0]*1.03,-.30),new T.Vector2(lerp(radius[0],radius[1],.62),.11),new T.Vector2(radius[1],.43),new T.Vector2(radius[1]*.79,.538),new T.Vector2(0,.553)],8,0,Math.PI*2);
    m.userData.baseH=1;m.material=material(c,.93);
   }
   const hand=limbs['hand'+k];hand.geometry=gSet.poly;hand.material=material(o.skin,.97);hand.scale.set(.043,.064,.046);
   const shoe=limbs['shoe'+k];shoe.clear();
   box(shoe,'#303139',0,-.028,.015,.093,.021,.219);
   const upper=solid(shoe,'soft','#292931',0,.002,.018,.047,.038,.104);upper.rotation.x=.04;
   box(shoe,'#5b5453',0,.022,.036,.046,.010,.034);
  }
  for(const m of baseMeshes){m.material=m.material.clone();m.material.flatShading=true;}
 }
 function bag(parent,id,color){
  parent.name='Mochila de ruta / '+id;
  const rounded=new T.Shape();
  rounded.moveTo(-.132,-.192);rounded.lineTo(.132,-.192);rounded.quadraticCurveTo(.158,-.182,.158,-.15);rounded.lineTo(.147,.117);
  rounded.quadraticCurveTo(.143,.188,.085,.207);rounded.lineTo(-.085,.207);rounded.quadraticCurveTo(-.143,.188,-.147,.117);rounded.lineTo(-.158,-.15);rounded.quadraticCurveTo(-.158,-.182,-.132,-.192);
  const geom=new T.ExtrudeGeometry(rounded,{depth:.105,bevelEnabled:true,bevelSize:.015,bevelThickness:.012,bevelSegments:1,steps:1,curveSegments:3});
  const body=new T.Mesh(geom,material(color,.73));body.position.z=-.052;parent.add(body);
  box(parent,color,0,-.074,-.066,.226,.173,.025,.53);
  box(parent,'#34323b',0,.061,-.070,.244,.017,.028);
  box(parent,'#b3a28d',-.082,.055,-.088,.018,.024,.011,.85);
  box(parent,'#d4bc93',.052,-.034,-.082,.053,.028,.009,.73);
  box(parent,'#34323b',0,.213,.001,.093,.022,.025);
  for(const s of [-1,1]){
   box(parent,'#34323b',s*.041,.194,.001,.017,.052,.024);
   box(parent,'#32313a',s*.151,-.109,-.004,.023,.118,.100);
  }
 }
 return {portrait,styleClothes,bag};
}

