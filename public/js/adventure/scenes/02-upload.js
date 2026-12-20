/* Identity station. The host decides when a file has actually been accepted.
 * The card carries only abstract marks. It never receives any CV contents. */
(function(J){
'use strict';
const {TAU,INK,LIME,ICE,VIOLET,WARM,clamp,mix,ease,segment,gate,path,poly,line,curve,box,oval,arc,grad,faded,at,glow,neon,spark,shadow,emblem,sheet,bindBackdrop}=J.labInk;
const EDGE='#16152f',AQUA='#50d8e5';
function planter(c,x,y,z,mirror=1){
  at(c,x,y,z,()=>{
    c.scale(mirror,1);shadow(c,0,0,42,8);
    const leaf=(x1,y1,x2,y2,step,fill,light)=>{
      poly(c,[[x1,y1],[(x1+x2)/2-step*.8,(y1+y2)/2+1],[x2,y2],[(x1+x2)/2+step*.8,(y1+y2)/2-6]],fill,INK,2);
      poly(c,[[x1,y1],[x2,y2],[(x1+x2)/2+step*.8,(y1+y2)/2-6]],light);
    };
    leaf(0,-25,-46,-88,-13,'#18615c','#43ad6a');leaf(-2,-28,7,-116,16,'#268369','#6abe73');
    leaf(0,-18,53,-82,13,'#28897e','#75c681');leaf(-5,-28,-62,-57,-11,'#225568','#44a488');
    leaf(3,-31,24,-84,17,'#459c5d','#a3d66a');leaf(3,-18,-17,-74,14,'#2a745a','#56ae77');
    poly(c,[[-31,-35],[32,-35],[23,-1],[-19,1]],'#5b6190',INK,2.4);
    poly(c,[[17,-33],[32,-35],[23,-1],[10,0]],'#3e4167');
    poly(c,[[-35,-38],[32,-39],[37,-33],[-32,-31]],'#ada4d1',INK,2);
    line(c,[[-25,-24],[21,-24]],'#6de4b8',2);
  });
}
function sky(c){
  box(c,0,0,1000,700,grad(c,0,0,0,455,'#131d3d','#514178','#927289','#48386b'));
  glow(c,133,117,210,174,'#ca97ef',.45);
  oval(c,126,96,46,46,'#f2cdaf');oval(c,143,82,47,47,'#534578');
  for(let i=0;i<39;i++){
    const x=(i*491+42)%1000,y=(i*103+7)%216;
    if(i%11===0)spark(c,x,y,3,'#d5d1ff');else oval(c,x,y,1.1,1.1,'#c2abda');
  }
  for(let row=0;row<2;row++){
    for(let i=0;i<14;i++){
      const x=i*81-36+row*16,w=31+((i*19+34)%44),h=60+((i*43+row*28+15)%144);
      const y=308-h*.73+row*44;
      poly(c,[[x,386],[x,y+8],[x+w*.23,y],[x+w,y],[x+w,387]],row?'#292c51':'#493d69');
      box(c,x+w*.74,y,w*.26,384-y,row?'#222744':'#39385d');
      if(i%3===1){line(c,[[x+w*.42,y],[x+w*.42,y-29]],'#434168',3);oval(c,x+w*.42,y-30,2.2,2.2,'#ffc8a1')}
      for(let j=0;j<5;j++)for(let k=0;k<3;k++)if((j*7+i*3+k*2)%5!==0)
        box(c,x+6+k*w*.18,y+9+j*11,w*.103,4,(j+i+k*3)%7===0?'#c79aab':row?'#49517d':'#685c87');
    }
  }
  // Long atmospheric vapour cuts through the skyline.
  line(c,[[0,135],[119,135],[179,129]],'#806988',2.8);line(c,[[56,146],[184,145]],'#67547d',1.8);
}
function architecture(c){
  sky(c);
  // Turbine hall with a roofline, deep back wall, skylights and an open left bay.
  poly(c,[[187,169],[245,88],[881,75],[1008,158],[1007,455],[197,454]],'#222345',EDGE,4);
  poly(c,[[246,124],[297,87],[828,76],[905,129]],'#494467',INK,3);
  for(const x of [322,405,696,760])poly(c,[[x,103],[x+14,58],[x+58,61],[x+62,101]],'#343653',INK,2.5);
  for(const x of [324,409,700,765])line(c,[[x+11,64],[x+53,67]],'#665980',3);
  for(const x of [817,841]){
    line(c,[[x,89],[x,x===817?17:42]],'#171831',5);
    line(c,[[x+1,89],[x+1,x===817?17:42]],'#7f77a5',1.8);
    oval(c,x,x===817?17:42,3,3,'#f3ba92');glow(c,x,x===817?17:42,13,13,'#fbba90',.55);
  }
  // Wall recesses and vertical edge lights.
  box(c,238,185,760,262,grad(c,0,185,0,445,'#1b1f3d','#333654','#4c4f71'));
  for(let x=240;x<998;x+=63)line(c,[[x,198],[x,425]],'#1b1e3c',2);
  poly(c,[[0,366],[215,358],[322,388],[310,449],[0,459]],'#212442',INK,3);
  poly(c,[[0,367],[216,356],[215,377],[0,388]],'#817399',INK,2);
  neon(c,[[0,389],[200,377]],'#a284e7',2.3);
  // Service bay. Power leads arc down from the roof to a docking tower.
  for(let j=0;j<3;j++){
    curve(c,[279+j*13,184],[254+j*10,310],[203+j*4,341],[237+j*16,393],INK,8);
    curve(c,[279+j*13,184],[254+j*10,310],[203+j*4,341],[237+j*16,393],j===0?'#765faf':j===1?'#5fcbd4':'#46496e',3);
  }
  poly(c,[[193,177],[251,174],[226,381],[245,421],[168,426],[155,400]],'#47466b',EDGE,3);
  poly(c,[[193,177],[222,177],[194,379],[204,419],[168,426],[156,400]],'#66628b',EDGE,2);
  line(c,[[196,203],[177,363]],'#9696be',3);
  neon(c,[[225,215],[206,366]],AQUA,3);
  // Window band sharing a single perspective.
  poly(c,[[574,200],[916,198],[936,357],[573,363]],grad(c,595,200,623,357,'#142746','#244262','#162743'),INK,3.5);
  for(let i=0;i<7;i++){
    const x=595+i*48;
    poly(c,[[x,203],[x+24,203],[x-7,353],[x-28,357]],'rgba(119,199,241,.07)');
    if(i%2===0)line(c,[[x+17,202],[x+22,359]],'#181f38',5.5);
  }
  for(const k of [0,1,2]){
    let x=616+89*k;
    line(c,[[x,224],[x+38,223]],'#4c7393',2.8);line(c,[[x,231],[x+23,230]],'#3b5775',2.2);
  }
  // Automatic doors and the receiving lobby.
  poly(c,[[289,437],[293,255],[325,215],[518,213],[558,248],[566,436]],'#666083',EDGE,3.2);
  poly(c,[[308,434],[311,263],[336,231],[514,230],[544,255],[550,434]],'#22223e',EDGE,3.2);
  poly(c,[[322,433],[322,270],[344,242],[507,242],[534,266],[536,433]],grad(c,0,243,0,432,'#263558','#415576','#766d93'));
  for(let i=0;i<4;i++){
    const d=i*9;line(c,[[327+d,424],[329+d,271+d/2],[348+d,248+d],[502-d,248+d],[528-d,270+d/2],[530-d,424]],i%2===0?'#293654':'#668a9e',2.5);
  }
  box(c,392,299,69,72,'#273854','#8d84b0',2);neon(c,[[399,304],[454,304]],'#71c8d8',2);
  poly(c,[[396,372],[458,372],[534,433],[323,433]],'#5c6681');
  line(c,[[425,376],[425,434]],'#8ba7bb',2.5);
  neon(c,[[304,409],[304,263],[331,226],[417,224]],'#8f89d8',2.5);
  neon(c,[[545,405],[541,256],[515,226],[441,224]],'#8f89d8',2.5);
  box(c,395,213,58,14,'#151d37',INK,2,4);box(c,414,217,20,5,LIME);
  // Upper fascia and underslung station lights.
  poly(c,[[107,162],[250,89],[877,79],[1026,156],[1013,189],[106,198]],'#4e476e',INK,3.5);
  poly(c,[[107,162],[250,89],[877,79],[968,125],[260,135],[107,190]],'#6d608e',INK,2.6);
  poly(c,[[108,162],[259,120],[937,111],[1018,147],[1014,176],[107,194]],grad(c,100,138,982,152,'#44416a','#364065','#4d4d76'),INK,2.7);
  poly(c,[[107,194],[1004,174],[987,194],[162,213]],'#171c36',INK,2.8);
  for(let i=0;i<5;i++){
    const x=211+163*i,y=193-i*3.4;
    const p=[[x-14,y+4],[x+53,y+3],[x+39,y+11],[x-25,y+12]];
    poly(c,p,'#a2eefb','#282543',2);
    poly(c,[[x-20,y+13],[x+41,y+12],[x+89,356],[x-76,357]],grad(c,0,y+10,0,355,'rgba(139,224,251,.12)','rgba(65,145,209,0)'));
  }
  neon(c,[[113,169],[262,127],[927,119],[999,148]],VIOLET,3.3);
  line(c,[[120,180],[263,143],[332,142]],'#9b91c4',2.8);
  for(const x of [659,711,763,815,867])poly(c,[[x,136],[x+22,135],[x+10,154],[x-13,154]],'#1e2544',INK,1.5);
  neon(c,[[621,169],[909,163],[953,166]],AQUA,2.5);
  // Large physical sign with the glowing, original tree mark.
  poly(c,[[343,100],[373,67],[475,66],[509,98],[504,160],[475,187],[375,188],[343,162]],'#8275a6',EDGE,4);
  poly(c,[[353,101],[378,76],[473,75],[498,102],[495,157],[469,178],[379,179],[352,155]],'#242b48',EDGE,3);
  line(c,[[362,111],[383,86],[465,85],[490,109]],'#5f628b',2.8);
  glow(c,425,126,88,70,LIME,.26);emblem(c,425,126,73,LIME);
  // Door apron and parking pad in the foreground.
  box(c,0,431,1000,269,grad(c,0,431,0,700,'#3c3b5e','#272844','#171932'));
  poly(c,[[0,428],[254,417],[283,431],[1000,424],[1000,445],[0,452]],'#514d72',INK,2);
  for(let i=-6;i<7;i++){
    const x=480+i*91;
    line(c,[[x,443],[480+(x-480)*2.32,713]],'#161b37',2.1);
  }
  for(const y of [475,526,595,679]){line(c,[[0,y],[1000,y-6]],'#151a31',2.3);line(c,[[0,y+3],[1000,y-3]],'#3c3d5a',1)}
  poly(c,[[325,428],[540,425],[630,471],[259,473]],'#676984',INK,2);
  poly(c,[[259,473],[630,471],[631,482],[256,484]],'#353756',INK,1.8);
  line(c,[[296,478],[590,476]],'#91a2c6',2.8);
  poly(c,[[61,487],[273,485],[349,562],[284,614],[11,616],[-36,569]],'#323450',EDGE,3);
  poly(c,[[67,494],[267,491],[335,560],[272,603],[15,604],[-21,563]],'#23263f','#73799e',2.2);
  line(c,[[69,501],[253,500],[308,553]],'#505475',2);
  neon(c,[[14,603],[271,602],[330,562]],'#987edd',2.8);
  for(let i=0;i<4;i++){let x=39+i*21;poly(c,[[x,591],[x+13,577],[x+25,577],[x+12,591]],'#706589')}
  // Scanner cable trunk and light traces embedded in the forecourt floor.
  const cable=[[899,440],[942,506],[896,594],[789,629],[799,695]];
  line(c,cable,INK,14);line(c,cable,'#545476',8);neon(c,cable,'#9174d8',2.2);
  line(c,[[702,570],[685,617],[638,650],[416,652],[361,699]],'#10182c',9);
  line(c,[[702,570],[685,617],[638,650],[416,652],[361,699]],'#42979b',2.5);
  for(let i=0;i<4;i++){
    const x=186+i*165,y=641+i*3;
    line(c,[[x,y],[x+40,y]],'#515576',2);
  }
  for(const x of [629,674,726])poly(c,[[x,665],[x+19,665],[x+9,684],[x-11,684]],'#383c61');
  planter(c,57,458,1.02);planter(c,271,441,.61,-1);planter(c,922,461,1.3,-1);planter(c,941,478,.85,1);
  // Small charging terminal aligned with the parked vehicle.
  poly(c,[[72,350],[102,347],[121,362],[118,466],[79,471],[66,460]],'#575877',INK,2.4);
  poly(c,[[101,349],[121,360],[118,466],[100,470]],'#3f4163',INK,2);
  box(c,74,362,26,37,'#141832',INK,1.5,3);
  poly(c,[[88,367],[79,383],[86,382],[83,394],[96,376],[89,376],[94,367]],LIME);
  curve(c,[108,392],[156,391],[127,463],[180,464],INK,8);curve(c,[108,392],[156,391],[127,463],[180,464],AQUA,2);
  // Foreground corner vignette.
  const shade=c.createRadialGradient(478,350,239,478,350,636);shade.addColorStop(0,'rgba(11,13,38,0)');shade.addColorStop(1,'rgba(6,8,24,.38)');c.fillStyle=shade;c.fillRect(0,0,1000,700);
}
function doors(c,p){
  const d=p*78;
  c.save();path(c,[[322,433],[322,270],[344,242],[507,242],[534,266],[536,433]]);c.clip();
  for(const k of [-1,1]){
    const x=427+k*d;
    poly(c,[[x,240],[x+109*k,240],[x+109*k,435],[x,435]],grad(c,0,243,0,436,'#39446b','#2b3c5d','#3e4468'),INK,3);
    poly(c,[[x+k*9,262],[x+k*66,262],[x+k*88,281],[x+k*88,370],[x+k*10,370]],'#1e344e','#656a9a',2.3);
    poly(c,[[x+k*12,266],[x+k*55,266],[x+k*33,367],[x+k*12,367]],'rgba(116,224,242,.14)');
    line(c,[[x+k*17,314],[x+k*74,315]],'#5a7394',2.2);
    neon(c,[[x+k*3,260],[x+k*3,410]],'#7adcee',1.8);
    line(c,[[x+k*16,386],[x+k*64,386]],'#727ca3',3);
  }
  c.restore();
}
function scanner(c,t,active,platform=1){
  shadow(c,713,559,181,25);
  // Right upright, oblique side and conduit.
  poly(c,[[728,275],[758,253],[853,263],[884,295],[873,510],[841,550],[728,545]],'#505375',INK,3.2);
  poly(c,[[842,267],[884,295],[873,509],[839,536]],'#303350',INK,3.2);
  poly(c,[[755,258],[845,267],[837,531],[728,524],[727,279]],'#757799',INK,2.4);
  poly(c,[[747,286],[812,293],[810,421],[745,422]],'#232944',INK,2.6);
  for(let i=0;i<5;i++)line(c,[[857,327+12*i],[873,319+12*i]],'#151a33',4);
  const k=active?LIME:ICE;
  for(let i=0;i<3;i++)box(c,843,459+i*13,12,4,i===0?k:'#7280a0');
  neon(c,[[830,296],[822,488]],'#8a7bd7',2.8);
  // Scan head.
  poly(c,[[557,284],[625,245],[803,258],[826,284],[797,316],[571,317]],'#9c99bb',INK,3.2);
  poly(c,[[559,284],[786,291],[807,312],[580,329],[556,313]],'#54577a',INK,3.2);
  poly(c,[[575,295],[770,300],[788,309],[588,316]],'#182844',INK,2.5);
  neon(c,[[588,304],[762,306]],k,4);
  for(let j=0;j<4;j++)line(c,[[666+j*25,263],[674+j*25,276]],'#626486',3.5);
  poly(c,[[571,318],[765,312],[813,455],[529,442]],grad(c,0,315,0,452,active?'rgba(183,255,100,.19)':'rgba(85,221,238,.11)','rgba(89,173,219,0)'));
  poly(c,[[574,458],[838,439],[859,458],[843,537],[805,565],[586,563],[561,538]],'#393c60',INK,3);
  poly(c,[[574,457],[833,458],[815,554],[586,553]],'#636688',INK,2.8);
  poly(c,[[590,479],[793,480],[785,532],[599,531]],'#282d4c',INK,2.7);
  box(c,608,493,126,20,'#141b33',INK,1.8,3);neon(c,[[618,500],[718,500]],'#6878a2',1.6);
  oval(c,759,505,12,12,'#162943','#928fb3',2);oval(c,759,505,6,6,k);
  for(let i=0;i<7;i++)line(c,[[607+i*16,540],[617+i*16,540]],'#313657',2.5);
  const extend=44*platform;
  poly(c,[[554-extend,441],[614,405],[827,414],[860,452],[817,473],[561-extend,464]],'#a2a0c5',INK,3.2);
  poly(c,[[567-extend,438],[621,413],[806,423],[831,448],[806,458],[571-extend,453]],'#192942','#504b78',2.5);
  neon(c,[[576-extend,446],[792,450],[821,444]],k,2.3);
  poly(c,[[553-extend,441],[561-extend,464],[592,477],[817,478],[817,468],[580-extend,456]],'#5a5d82',INK,2);
  if(active){glow(c,651,362,179,124,k,.12);arc(c,674,433,100,13,.08,Math.PI-.05,LIME,1.6)}
}
function hologram(c,t,focus,issue,cover=false){
  let y=374+Math.sin(t*1.9)*3;
  const k=focus==='upload'?LIME:focus==='paste'?VIOLET:ICE;
  if(cover)return;
  glow(c,667,y,99,77,k,.19);
  at(c,666,y,1,()=>{
    const close=[[ -45,-36],[21,-36],[40,-18],[40,34],[-45,34]];
    poly(c,close,'rgba(26,47,78,.74)',k,2);
    line(c,[[21,-35],[21,-18],[39,-18]],k,1.6);
    if(issue!=='protected')for(let j=0;j<3;j++)line(c,[[-27,6+7*j],[16-j%2*9,6+7*j]],k,2.2);
    if(issue==='protected'){
      glow(c,-5,2,54,41,WARM,.28);
      arc(c,-5,-4,14,20,Math.PI,TAU,WARM,4.4);
      box(c,-28,-6,46,32,'#202949',WARM,3.8,5);
      oval(c,-5,6,4.6,4.6,WARM);line(c,[[-5,6],[-5,15]],WARM,4);
    }else if(focus==='paste'){
      for(let j=0;j<5;j++)line(c,[[-27,-23+5*j],[-22+Math.floor((t*22+j*8)%40),-23+5*j]],k,2);
    }else if(focus==='sample')emblem(c,-8,-12,26,LIME);
    else{oval(c,-14,-17,7.5,7.5,null,k,2);arc(c,-14,-4,14,6,Math.PI,TAU,k,2.1)}
  },-.03);
  for(const q of [-1,1])line(c,[[665+q*56,415],[665+q*45,y+35]],'rgba(135,231,252,.35)',1.5);
}
function activity(v,t,a){
  const mem=v.memory||{},pulse=v.pulse||{};
  const pulseAge=Number.isFinite(pulse.age)?pulse.age:99;
  const cancelling=(pulse.name==='cancel-file'||pulse.name==='cancelled')&&pulseAge<1.2;
  const submitting=pulse.name==='file'&&pulseAge<1.05;
  // Browsers can leave the file button focused when its native dialog closes.
  // Wait for a fresh focus/hover before pulling the same document out again.
  if(cancelling&&v.focus==='upload')mem.returnedFolder=true;
  if(v.focus!=='upload'||submitting)mem.returnedFolder=false;
  const focused=cancelling?'cancel':submitting?'submit':mem.returnedFolder?null:v.focus;
  if(mem.stnFocus!==focused||!Number.isFinite(mem.stnSince)){mem.stnFocus=focused;mem.stnSince=t}
  // The scanner lights immediately. Hand choreography waits only for his feet
  // to reach the platform. Nothing in here delays a native upload or submit.
  const hoverAge=v.still?3:Math.max(0,Math.min(t-mem.stnSince,a-2.39));
  const u=(Math.max(0,a-2.5)%22.5)/4.5,index=Math.floor(u),g=u-index;
  const idle=!focused&&!v.issue&&a>2.5&&!v.still&&!(v.gesture&&v.gesture.manual);
  const gag=idle?index:-1;
  let gesture=idle?'01':null,phase=idle?g:null,weight=1;
  if(focused==='upload'){gesture=hoverAge<.57?'22':'23';phase=hoverAge<.57?mix(.08,.60,ease(hoverAge/.57)):mix(.29,.54,ease((hoverAge-.57)/.48));weight=segment(hoverAge,0,.22)}
  if(focused==='paste'){gesture='10';phase=.5+.20*Math.sin(hoverAge*5);weight=segment(hoverAge,0,.26)}
  if(focused==='sample'){gesture='24';phase=.51;weight=segment(hoverAge,0,.23)}
  if(focused==='cancel'){gesture='22';phase=mix(.55,.95,segment(pulseAge,0,1));weight=v.still?0:1-segment(pulseAge,.25,.88)}
  if(focused==='submit'){gesture='23';phase=.54;weight=1-segment(pulseAge,.08,.38)}
  if(gag===1&&g>.34){gesture='28';phase=segment(g,.34,.98);weight=gate(phase,.15,.8)}
  if(gag===2){gesture='09';phase=g;weight=gate(g)}
  if(gag===3){gesture='22';phase=g;weight=gate(g,.2,.72)}
  if(gag===4){gesture='04';phase=g;weight=gate(g,.4,.73)}
  if(v.issue==='insufficient'){gesture='12';phase=.5;weight=1}
  return {gesture,phase,weight,gag,g,focused,pulseAge,hoverAge};
}
function draw(c,v){
  c.save();c.lineJoin='round';c.lineCap='round';
  const returning=v.issue==='cancelled'||(v.pulse&&v.pulse.name==='cancelled');
  const mem=v.memory||{};
  // A skipped arrival should not restart after an error is dismissed or a
  // manual gesture finishes. The next scene visit gets a fresh memory object.
  if(mem.arrivalOffset==null&&(v.still||(v.issue&&!returning)||(v.gesture&&v.gesture.manual))){
    mem.arrivalOffset=Math.max(0,3.8-v.age);
  }
  const t=v.still?0:v.t,a=v.age+(mem.arrivalOffset||0);
  const vehicle=v.mask===6?.48:v.mask===2||v.mask===3?.53:.59;
  const state=activity(v,t,a),{gag,g,focused,hoverAge,pulseAge}=state;
  const approach=1-Math.pow(1-clamp(a/.98),3),parked=segment(a,.83,1.5);
  const costumed=v.pulse&&v.pulse.name==='country'&&v.pulse.age<1.46&&!v.still;
  const change=costumed?clamp(v.pulse.age/1.46):1;
  const hovering=v.mask===2||v.mask===3||v.mask===4||v.mask===5||v.mask===6;
  const roverX=mix(returning?590:334,164,approach),roverY=mix(returning?662:819,562,approach)-(hovering?35*Math.sin(approach*Math.PI)+Math.sin(t*2.3)*2.2:0);
  bindBackdrop(c,v,'station-v4',architecture);
  const doorsOpen=segment(a,.02,.93)*(1-segment(a,2.2,3.5))+(gag===4?.65*gate(g,.2,.7):0);
  doors(c,doorsOpen);
  const arrivalGlow=1-approach;
  for(let i=0;i<3;i++){
    let p=(t*.33+i/3)%1;
    oval(c,312+p*264,445+p*25,1.7,1.3,'#a6eaf6');
  }
  // Holographic edge beacons, deliberately separate from progress reporting.
  for(let i=0;i<7;i++){
    const y=294+Math.sin(t*1.8+i)*4,x=476+i*72;
    if(x>552&&x<900)continue;
    faded(c,.35+.18*Math.sin(t*2+i),()=>spark(c,x,y,2.8,'#a2e6ff'));
  }
  const vehicleShadow=v.mask===6?130:v.mask===2||v.mask===3||v.mask===4||v.mask===5?103:59;
  shadow(c,roverX,roverY+5,vehicleShadow,16);
  if(hovering)glow(c,roverX,roverY,vehicleShadow,26,'#9d80fa',.43);
  if(returning&&approach<1)faded(c,Math.sin(approach*Math.PI),()=>{
    for(let i=0;i<3;i++){
      const x=roverX+66+i*28,y=roverY-24+i*14;
      line(c,[[x,y],[x+28+30*(1-approach),y+6]],i===1?LIME:ICE,2.2);
    }
  });
  const arrivalPose={
    x:roverX,y:roverY,scale:vehicle*(1+.38*arrivalGlow),speed:1-approach,
    mode:parked<1?'riding':'vehicle',stand:parked,dismountSide:1,dog:parked<1,
    face:'back',look:Math.sin(change*Math.PI),country:costumed?v.previousCountry:v.country,
    nextCountry:v.country,dress:change,tilt:(returning?-8:-2.6)*Math.sin(approach*Math.PI),
    dogAction:returning?'brace':'look',angle:returning?-48*(1-approach):0,gesture:'01'
  };
  if(parked>=1&&!v.still){
    const u=(t*.8)%1,b=1-u;
    const x=108*b*b*b+468*b*b*u+381*b*u*u+180*u*u*u;
    const y=392*b*b*b+1173*b*b*u+1389*b*u*u+464*u*u*u;
    glow(c,x,y,13,13,AQUA,.9);
    glow(c,roverX,roverY,vehicleShadow,12,LIME,.12+.24*u);
  }
  v.cast.draw(c,v,arrivalPose);
  // Parked or approaching, the desk is always an active HTML target.
  const lit=focused==='upload'||focused==='submit'||v.issue==='protected';
  scanner(c,t,lit,focused?1:segment(a,.22,.9));
  hologram(c,t,focused,v.issue,focused==='submit'||v.issue==='unreadable');
  const f=!v.still&&a>=2.5&&mem.drive?.play?.street;
  const walk=segment(a,1.5,2.44),hx=f?f.x:mix(164+vehicle*120,423,walk),hy=f?f.y:mix(562,597,walk);
  if(parked>=1){
    const moving=walk<1,autoPose=moving?'16':state.gesture;
    const turning=focused==='upload'?segment(hoverAge,.29,.78):focused==='submit'?1:0;
    let opts={mode:'standing',hideProp:focused==='submit'||gag===1,face:'right',x:hx,y:hy,
      angle:mix(-116,19+turning*37,segment(a,1.5,1.82)),
      country:costumed?v.previousCountry:v.country,nextCountry:v.country,dress:change,
      scale:mix(vehicle,.87,walk),gaze:gag===2?.55:.08,dog:false,speed:moving?1:0};
    if(autoPose)Object.assign(opts,{gesture:autoPose,u:moving?(a*1.65)%1:state.phase,weight:moving?1:state.weight});
    if(!moving&&v.focus==='upload'&&hoverAge<1.25){
      // Hinged flap of the courier pack. It stays behind the near shoulder.
      at(c,hx-35,hy-111,.87,()=>{
        box(c,-20,-30,36,57,'#564077',INK,3,5);box(c,-14,-1,25,19,'#866db3',INK,2,3);
        c.save();c.translate(-19,-30);c.rotate(-segment(hoverAge,0,.46)*1.8);box(c,-1,0,36,15,'#9474bd',INK,2,4);c.restore();
      });
    }
    if(f){
      opts.angle=f.angle-127;opts.scale=.87+(f.y-597)*.0017;
      if(f.moving)Object.assign(opts,{gesture:'16',u:f.stride%1,weight:1});
      else if(f.wave)Object.assign(opts,{gesture:'15',u:1-f.wave,weight:1});
    }
    shadow(c,hx,hy+1,54,9);v.cast.draw(c,v,opts);
  }
  if(focused==='submit')sheet(c,mix(493,661,ease(pulseAge/.73)),mix(451,415,ease(pulseAge/.73)),1.1*(1-segment(pulseAge,.56,.93)),LIME,-.14);
  if(v.issue==='unreadable'){
    const bounce=v.still?0:Math.sin(segment(pulseAge,0,.7)*Math.PI);
    at(c,569,421-bounce*29,.91,()=>{
      poly(c,[[-25,-10],[-11,-22],[3,-16],[13,-24],[25,-7],[17,9],[24,16],[6,18],[-5,14],[-19,22],[-22,5]],'#d6e3ef',INK,2.5);
      line(c,[[-19,3],[-7,-5],[-3,11],[16,-4],[6,-16]],'#7f8ca4',2.2);
    },-.2);
  }
  if(gag===1){
    const fall=segment(g,.07,.48),retrieve=segment(g,.55,.89);
    sheet(c,mix(538,493,fall)-retrieve*29+Math.sin(g*18)*9,438+fall*142-retrieve*101,.77*gate(g,.05,.89),VIOLET,g*3-1);
  }
  if(gag===2&&g<.29)sheet(c,570,565,.68,VIOLET,-.42);
  // The dog can run ahead, investigate, or borrow a stray sheet.
  const dogStep=segment(a,1.5,2.49);
  const stolen=gag===2?30*gate(g)-113*segment(g,.26,.65)*(1-segment(g,.72,1)):0;
  const dx=mix(roverX+vehicle*222,548,dogStep)+(gag===0?gate(g,.15,.76)*41:gag===2?stolen:gag===4?61*gate(g,.21,.67):0);
  const dy=mix(565,619,dogStep)-32*Math.sin(dogStep*Math.PI)+(gag===0?-11*gate(g):gag===2?Math.sin(19*g)*6:0);
  if(parked>=1){
    shadow(c,dx,dy+1,39,6.7);
    const stealing=gag===2&&g<.73;
    v.cast.draw(c,v,{mode:'dog',x:dx,y:dy,scale:mix(vehicle*1.13,1.04,dogStep),face:stealing?'left':'right',
      angle:stealing?-25:dogStep<1?8:gag===0?18:32,
      dogAction:dogStep<1?'run':stealing&&g>.24?'paper':gag===0?'sniff':gag===4?'paw':'look',gaze:stealing?0:.1});
  }
  const greet=segment(a,.26,1.42);
  const assistX=mix(595,753,greet),assistY=mix(228,185,greet);
  J.robot(c,{role:'assistant',x:assistX,y:assistY,size:93,pose:v.issue==='wrong-file'?'lens':v.issue==='retry'?'wrench':a<2.5?'wave':focused==='sample'?'file':'none',
    state:v.issue==='wrong-file'?'reviewing':'idle',rotation:v.issue==='wrong-file'?.2:0,direction:-1,gaze:-1,t,shadow:false});
  if(v.issue==='wrong-file')sheet(c,698,198+5*Math.sin(t*2),.9,WARM,-.3+.08*Math.sin(t*2.2));
  const scanning=gag===4?gate(g,.23,.72):0;
  const helperX=mix(848,688,scanning)+Math.sin(t*.88)*14,helperY=mix(424,482,scanning)+Math.sin(t*1.3)*6;
  J.robot(c,{role:'assistant',x:helperX,y:helperY,size:72,pose:scanning?'scan':focused==='upload'?'point':'none',direction:-1,color:VIOLET,t,shadow:false});
  if(scanning>.12)faded(c,scanning*.6,()=>{
    poly(c,[[helperX-26,helperY+8],[dx-35,dy-16],[dx+34,dy-16]],'rgba(123,223,251,.30)');
    neon(c,[[dx-27,dy-19],[dx+26,dy-19]],ICE,1.9);
  });
  c.restore();
}
J.scenes.upload={draw};
})(window.JT);
