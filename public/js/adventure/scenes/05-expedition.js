/* JobTree Express · 05. The itinerary is a continuous visual loop, independent
   of progress. Queries, employers and vacancies never originate in this file. */
(function(J){
  'use strict';
  const {PI,TAU,ink,lime,ice,orchid,clamp,ease,mix,fract,rand,alpha,path,line,rect,oval,dot,gradient,glow,poly,shard,band,drawCached,sky,skyline,platform,building}=J.ExpArt;
  const roles=['explorer','researcher','verifier','geo','training','supervisor'];
  const tones=[lime,orchid,'#65e5ba',ice,'#ffc575','#dcff9a'];
  const slots=[[181,308],[94,438],[189,560],[819,308],[906,438],[811,560]];
  const sectors=['technology','logistics','science','industry','retail','creative','health','education'];
  function sectorIndex(value){
    if(typeof value!=='string') return -1;
    const key=value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    const matches=[/tech|tecno|soft|data|datos|digital|engineering|engineer|informat|^it$|sistemas/,/logis|distrib|warehouse|supply|transport|cadena|operac/,/scien|cien|investig|research|laborator|pharma|farmac/,/industr|fabr|manufact|construc|energy|energia/,/retail|shop|comer|venta|sales|market/,/creati|desig|diseno|studio|media|arts|audiovisual/,/hospital|health|salud|medic|clinic|nursing/,/educ|formac|teach|docen|academ|univers/];
    return matches.findIndex(rx=>rx.test(key));
  }
  function arc(c,x,y,rx,ry,a,b,col,w=1.6,rot=0){
    c.beginPath();c.ellipse(x,y,rx,ry,rot,a,b);c.strokeStyle=col;c.lineWidth=w;c.stroke();
  }
  function treeLogo(c,x,y,scale,col){
    c.save();c.translate(x,y);c.scale(scale,scale);
    line(c,[[0,18],[0,-12]],col,3.5);line(c,[[-13,-3],[0,6],[13,-3]],col,3.5);
    for(const p of [[-13,-5],[13,-5],[0,-14]])oval(c,p[0],p[1],4,4,'#191e34',col,2.8);
    c.restore();
  }
  function metropolis(c){
    sky(c,271,'avenue');skyline(c,276,0,.87);
    rect(c,0,273,1000,427,gradient(c,0,273,0,700,['#3d315a','#1a2038','#101527']));
    for(let s of [-1,1]){
      c.save(); c.translate(500,0);c.scale(s,1);
      for(let i=0;i<7;i++){
        let k=7-i,x=48+k*53,y=263+14*k,h=65+Math.abs(Math.sin(i*3.54+s))*(75+k*17);
        building(c,x,y,36+4*k,h,i%3===0?'#9d84ec':'#6c9bd2',i+5*s,i);
        if(i%3===1){line(c,[[x+11,y-h-5],[x+11,y-h-26]],'#b1b4dd',2);dot(c,x+11,y-h-26,2.6,'#ffb87f');}
      }
      // Elevated secondary lanes and their piers.
      for(let i=0;i<4;i++){
        let x=150+i*107,y=272+(x-100)*.22;
        path(c,[[x,y],[x+15,y],[x+18,y+124],[x+8,y+124]],'#202038','#111328',2);
      }
      path(c,[[80,267],[500,342],[500,387],[80,274]],'#27253d',ink,3);
      line(c,[[81,268],[500,344]],'#76619f',6);line(c,[[81,270],[500,355]],'#80ccf5',2);
      line(c,[[108,283],[500,381]],'#554b78',5);
      path(c,[[0,290],[520,429],[520,700],[0,700]],'#11192d');
      for(let i=0;i<5;i++)line(c,[[115+i*23,321],[385+i*102,700]],'#393653',2);
      c.restore();
    }
    glow(c,500,244,225,'#d99ef7',.56,.37);
    glow(c,500,263,115,'#fff3cd',.4,.17);
  }
  function arrow(c,x,y,k,col,flip=false){
    c.save();c.translate(x,y);c.scale(k,flip?-k:k);path(c,[[-15,2],[0,-7],[15,2],[15,8],[0,-1],[-15,8]],col);c.restore();
  }
  function highway(c){
    for(let s of [-1,1]){
      c.save();c.translate(500,0);c.scale(s,1);
      // Suspension pylons and light cables frame the vanishing point.
      for(let j=0;j<2;j++){
        const x=126+j*205,h=127+j*79,y=286+j*77,w=11+j*11;
        path(c,[[x,y],[x-w,y],[x-w*.61,y-h-42],[x+3,y-h-54],[x+w*.66,y-h-44],[x+w,y]],'#363158',ink,3);
        path(c,[[x,y],[x+1,y-h-49],[x+w*.66,y-h-44],[x+w,y]],'#4b4271',ink,1.4);
        line(c,[[x-w*.47,y-11],[x-w*.37,y-h-40]],orchid,2.2+j);
        for(let i=0;i<4;i++){
          const xx=55+j*100+i*(15+j*41);line(c,[[x-w*.61,y-h-37+i*13],[xx,269+(xx-55)*.35]],'#a898c686',j?2:1);
        }
        dot(c,x+2,y-h-54,j?3.6:2.5,'#e7ff74');glow(c,x+2,y-h-54,20,lime,.44);
      }
      c.restore();
    }
    // Holographic gantry, no fictional route or employer names.
    line(c,[[330,280],[330,193],[352,172],[648,172],[670,193],[670,280]],ink,13);
    line(c,[[330,280],[330,193],[352,172],[648,172],[670,193],[670,280]],'#78729f',6);
    line(c,[[328,240],[328,193],[353,170],[647,170],[672,193],[672,240]],'#ac93e1',2);
    for(let j=0;j<3;j++){
      const x=420+80*j;band(c,x-32,167,64,48,6,'#18203b',j===1?lime:ice,2);
      if(j===1)treeLogo(c,x,192,.81,lime);
      else{arrow(c,x,183,.76,ice);arrow(c,x,195,.76,'#6699c4');}
    }
  }
  function sectorMark(c,id,x,y,k,col){
    c.save();c.translate(x,y);c.scale(k,k);const white='#e9f4ff';
    switch(id){
      case 0:
        line(c,[[-7,-8],[-16,0],[-7,8]],col,3);line(c,[[7,-8],[16,0],[7,8]],col,3);line(c,[[-3,12],[3,-12]],white,2.5);break;
      case 1:
        path(c,[[-15,-8],[0,-15],[15,-8],[15,8],[0,15],[-15,8]],'#323461',col,2);
        line(c,[[-15,-8],[0,-1],[15,-8]],col,2);line(c,[[0,-1],[0,15]],white,2);break;
      case 2:
        path(c,[[-5,-14],[-5,-4],[-15,11],[15,11],[5,-4],[5,-14]],'#202845',white,2);line(c,[[-8,-14],[8,-14]],col,3);
        path(c,[[-7,2],[7,1],[11,8],[-11,8]],col);dot(c,3,-5,1.4,col);break;
      case 3:
        for(let i=0;i<8;i++){c.rotate(PI/4);rect(c,-3,-16,6,7,col);}
        oval(c,0,0,10,10,null,col,4);dot(c,0,0,3,white);break;
      case 4:
        line(c,[[-16,-11],[-10,-11],[-5,6],[11,6],[15,-6],[-8,-6]],col,3);dot(c,-2,11,2.5,white);dot(c,10,11,2.5,white);break;
      case 5:
        path(c,[[-10,-13],[-10,13],[13,0]],col,white,1.7);break;
      case 6:
        rect(c,-5,-15,10,30,white);rect(c,-15,-5,30,10,white);break;
      default:
        path(c,[[-17,-5],[0,-14],[17,-5],[0,3]],col,white,1.4);
        line(c,[[-11,1],[-11,7],[0,12],[11,7],[11,1]],white,2.5);line(c,[[17,-5],[17,7]],col,2.2);break;
    }
    c.restore();
  }
  function localeBuilding(c,x,y,k,id,side){
    const col=['#7cdeff','#ffc072','#87f5d9','#f5a77e','#ff90c5','#b299ff','#6eeed8','#a9c7ff'][id];
    c.save();c.translate(x,y);c.scale(k,k);
    path(c,[[-91,3],[-56,-12],[82,-11],[98,4],[70,15],[-75,16]],'#3a3659',ink,2.2);
    line(c,[[-73,11],[65,11],[86,2]],alpha(col,.67),2);
    if(id===0||id===6){
      building(c,-63,0,95,106,col,3);building(c,-29,1,44,169,col,8,1);
      if(id===0){line(c,[[-12,-177],[-12,-201]],'#697499',3);dot(c,-12,-201,3,col);glow(c,-12,-201,17,col,.8);}
      else{rect(c,-57,-113,26,6,'#728591');rect(c,-51,-116,14,3,col);}
      band(c,-29,-157,44,39,4,'#1a2b40',col,2);sectorMark(c,id,-7,-138,1,col);
      rect(c,-21,-25,29,24,'#15223f');rect(c,-17,-21,21,21,'#59678c');rect(c,-8,-22,2,22,'#232441');
    }else if(id===1||id===3){
      for(let j=0;j<3;j++){
        let xx=-67+j*43,hh=73+j*13;
        if(id===3){rect(c,xx+25,-hh-43,12,50,'#474360');rect(c,xx+23,-hh-46,16,6,col);}
        path(c,[[xx,0],[xx,-hh],[xx+40,-hh-21],[xx+40,0]],'#49486a',ink,2.5);
        line(c,[[xx-1,-hh],[xx+40,-hh-21]],col,3);
        rect(c,xx+5,-37,29,36,'#1c2039');
        for(let j=0;j<4;j++)rect(c,xx+8,-33+j*7,23,3,'#61587e');
      }
      band(c,-52,-83,35,36,5,'#2d2e43',col,2);sectorMark(c,id,-35,-65,.85,col);
      if(id===1){
        band(c,16,-21,42,18,2,'#ae87c8',ink,2);band(c,57,-17,15,14,3,'#95dbec',ink,2);
        dot(c,27,-3,4,ink);dot(c,61,-3,4,ink);
      }
    }else if(id===2){
      building(c,-65,1,106,62,col,1,1);
      path(c,[[-55,-65],[-51,-90],[-34,-116],[-11,-125],[16,-120],[38,-101],[44,-66]],'#355069',ink,3);
      line(c,[[-53,-67],[-47,-91],[-32,-113],[-11,-121],[14,-117],[35,-99],[43,-67]],col,2.3);
      line(c,[[-12,-122],[-6,-65]],'#1a304f',4);line(c,[[-46,-91],[36,-97]],'#91bbcd',2);
      line(c,[[13,-97],[45,-131]],ink,13);line(c,[[13,-97],[45,-131]],'#738eb4',7);dot(c,45,-131,6,col);
      band(c,-53,-58,37,37,5,'#1d263d',col,2);sectorMark(c,id,-35,-40,.85,col);
    }else if(id===4||id===5){
      building(c,-58,2,98,95,col,2);
      band(c,-54,-88,90,51,5,'#191e39',col,2);
      sectorMark(c,id,-10,-63,1.2,col);
      for(let j=0;j<7;j++) path(c,[[-61+j*15,-33],[-46+j*15,-33],[-41+j*15,-18],[-56+j*15,-18]],j%2?col:'#cdc5e5',ink,1);
      rect(c,-47,-15,76,14,'#20233f');
    }else{
      for(let i=0;i<5;i++){let x=-60+i*27;rect(c,x,-78,12,67,'#9d9ece');rect(c,x+7,-78,5,67,'#66628e');rect(c,x-2,-79,16,6,col);}
      path(c,[[-75,-79],[-6,-122],[63,-79]],'#4d4973',ink,3);line(c,[[-75,-79],[-6,-122],[63,-79]],col,3.5);
      sectorMark(c,id,-6,-95,.83,col);
      for(let j=0;j<3;j++)rect(c,-67-j*5,-13+j*5,130+j*10,4,'#75749e');
    }
    // Potted trees and small walkway lights distinguish scale.
    for(let p=0;p<2;p++) {
      let px=side*(66+p*10);rect(c,px-1,-22,3,26,'#33273a');
      path(c,[[px,-37+p*6],[px+10,-14],[px+6,-6],[px-10,-8],[px-9,-23]],p?'#367376':'#47938a',ink,1.6);
      path(c,[[px,-36+p*6],[px+9,-14],[px+5,-7],[px,-14]],'#28545d');
    }
    c.restore();
  }
  function district(c,chosen){
    for(let s of [-1,1]){
      for(let j=0;j<3;j++){
        let x=500+s*(137+j*143),y=244+j*37,k=.65+j*.26;
        const id=chosen>=0&&j===2&&s===1?chosen:((j+(s===1?3:0)+(chosen>=0?chosen+2:0))%8);
        localeBuilding(c,x,y,k,id,s);
      }
    }
  }
  function satellite(c,x,y,k,rot,t){
    c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);
    line(c,[[-52,0],[52,0]],'#9cabcb',4);
    for(const s of [-1,1]){
      band(c,s*36-18,-13,36,26,3,'#354c86',ice,1.5);
      for(let j=1;j<4;j++)rect(c,s*36-18+j*9,-11,1,22,'#7099ce');
      rect(c,s*36-17,-1,34,1,'#b6c4e7');
    }
    band(c,-12,-16,24,32,5,'#b3b9d7',ink,2);band(c,-8,-13,16,14,2,'#354165',ink,1.5);
    line(c,[[0,16],[0,26]],'#d2b9f2',2);arc(c,0,26,9,6,0,PI,orchid,3);
    if(Math.sin(t*3)>.15)dot(c,0,-21,3,lime);
    c.restore();
  }
  function globe(c,t){
    // Abstract map contours on a rotating sphere. These are decorative nodes,
    // never attributed to employers or to the selected destination.
    const x=500,y=147,r=122;
    glow(c,x,y,224,'#53b8ff',.32);oval(c,x,y,r+11,r+11,'#1b315b7c','#81cbe146',1.2);
    oval(c,x,y,r,r,gradient(c,x-r,y-r,x+r,y+r,['#193c67','#212d58','#152142']),ice,2.2);
    c.save();c.beginPath();c.arc(x,y,r-.8,0,TAU);c.clip();
    for(let j=-3;j<=3;j++){
      const p=j/4;oval(c,x,y+p*r,r*Math.sqrt(1-p*p),11*(1-Math.abs(p)),null,'#6489bb69',1.1);
    }
    for(let j=0;j<6;j++){
      const q=(t*.085+j*PI/6);oval(c,x,y,Math.max(1,Math.abs(Math.cos(q))*r),r,null,'#69d8e269',1.1);
    }
    const links=[];
    for(let j=0;j<33;j++){
      const longitude=rand(j*21+3)*TAU+t*.097,latitude=(rand(j*19+7)*2-1)*1.15,visible=Math.cos(longitude);
      if(visible<=.02)continue;
      const px=x+Math.sin(longitude)*Math.cos(latitude)*r,py=y+Math.sin(latitude)*r;
      const tilt=visible*.35+rand(j)*.16;
      poly(c,px,py,9+tilt*13,5+tilt*14,6,alpha('#54e8d2',.10+tilt*.39),alpha(ice,.12+tilt*.5),1,j*.65);
      if(visible>.33)links.push([px,py]);
    }
    let prev=null;
    for(let i=0;i<links.length;i++){
      let p=links[i];
      if(prev&&i%5!==0){c.beginPath();c.moveTo(prev[0],prev[1]);c.quadraticCurveTo((prev[0]+p[0])*.5,Math.min(prev[1],p[1])-16,p[0],p[1]);c.lineWidth=1.3;c.strokeStyle='#a8e9f685';c.stroke();}
      dot(c,p[0],p[1],3.2,i%4===0?lime:ice);prev=p;
    }
    c.restore();
    oval(c,x,y,r*1.42,r*.31,null,'#8fe0f771',1.8,-.33);
    arc(c,x,y,r*1.42,r*.31,.19,2.93,'#a8faff',2.4,-.33);
    for(let s of [-1,1]){
      const phase=t*.21+s*2.17,px=x+s*(195+Math.cos(phase)*38),py=y+Math.sin(phase)*87;
      satellite(c,px,py,.72,-.29+s*.45+Math.sin(phase)*.28,t);
      c.save();c.setLineDash([4,7]);line(c,[[px,py+10],[x+s*63,y+34]],'#80ece776',1.4);c.restore();
    }
    glow(c,500,265,180,'#68edff',.35,.18);
  }
  function car(c,x,y,k,col){
    c.save();c.translate(x,y);c.scale(k,k);oval(c,0,4,44,7,'#0608189c');
    rect(c,-29,-10,11,15,'#18152c');rect(c,18,-10,11,15,'#18152c');
    path(c,[[-36,-16],[-21,-23],[-13,-34],[17,-34],[25,-21],[34,-15],[31,-2],[-31,-2]],'#545779',ink,2.6);
    path(c,[[-20,-21],[-11,-31],[14,-31],[22,-21]],'#212942',ink,1.6);
    band(c,-33,-16,66,9,2,col,ink,1.4);rect(c,-12,-14,24,4,'#15172d');
    line(c,[[-22,-4],[22,-4]],'#97a2c8',1.5);glow(c,0,-12,39,col,.32,.24);c.restore();
  }
  function vehicleRoad(c,clock,turn,activity,skyMode,arrows){
    // Warp all edges, guard rails and moving cars with the same perspective.
    function pt(q,offset=0){
      const p=q*q, width=45+440*p;
      return [500+turn*152*(1-p)+Math.sin(clock*.37)*25*(1-p)*Math.sin(q*PI)+offset*width,268+444*p];
    }
    const strip=(lo,hi,color,edge,w)=>{
      const ps=[];for(let i=0;i<=13;i++)ps.push(pt(i/13,lo));for(let i=13;i>=0;i--)ps.push(pt(i/13,hi));path(c,ps,color,edge,w);
    };
    strip(-1.085,1.085,'#181b36',ink,3.8);
    strip(-1,1,gradient(c,0,268,0,705,['#4c436b','#292945','#191e38']),'#837ab7',1.7);
    for(let s of [-1,1]){
      strip(s*1.002,s*1.025,skyMode>.55?ice:lime);
      strip(s*.927,s*.941,'#8775c5');
      for(let i=0;i<12;i++){
        const q=(i+fract(clock*2.15))/12,q1=q+.041;
        let col=skyMode>.45?'#b4ecff':'#c7c0ed';
        line(c,[pt(q,s*.352),pt(q1,s*.352)],col,1.4+q*q*5);
        line(c,[pt(q,s*.872),pt(q+.021,s*.872)],'#afa4d1',1+q*q*2.5);
      }
      // Bulwarks and illuminated perspective guide posts.
      for(let j=0;j<8;j++){
        const q=(j+fract(clock*1.7))/8,k=q*q,a=pt(q,1.075*s),b=pt(Math.min(1.08,q+.064),1.075*s);
        const h=6+17*k,w=2+7*k;
        line(c,[a,[a[0],a[1]-h]],'#18152e',w+3);
        line(c,[[a[0],a[1]-h],[b[0],b[1]-h]],'#8585b2',w);
        line(c,[[a[0],a[1]-h-1],[b[0],b[1]-h-2]],j%2?ice:orchid,w*.47);
      }
      const phase=fract(clock*.134+(s<0?.07:.68));
      const carQ=.10+phase*.96,p=pt(carQ,s*.624);
      car(c,p[0],p[1],.20+.96*carQ*carQ,s<0?'#ff9c82':ice);
    }
    if(activity>.1)for(let j=0;j<18;j++){
      let s=j%2===0?-1:1,u=fract(j*.348+clock*.42),a=pt(.25+u*.74,s*(1.18+rand(j+4)*.55)),b=pt(.33+u*.74,s*(1.18+rand(j+4)*.55));
      line(c,[a,b],alpha(j%3?orchid:ice,.05+u*.30),1+u*2.5);
    }
    if(arrows)for(let j=0;j<3;j++){const q=.27+j*.10,mark=pt(q);arrow(c,mark[0],mark[1],.36+q,alpha(ice,.22+.27*fract(j*.24+clock)),true);}
  }
  function alternateMap(c,x,y,t,unfold,alternative){
    // A folded paper map is a suggestion to widen the search. Its branches are
    // intentionally unlabelled, not a second set of results or live sources.
    c.save();c.translate(x,y);c.rotate(-.082);c.scale(.03+.97*unfold,.62+.38*unfold);
    c.globalAlpha*=unfold;glow(c,0,0,124,ice,.36,.73);
    for(let k=-1;k<2;k++){
      const xx=k*54-27,dy=k===0?8:-8;
      path(c,[[xx,-56-dy],[xx+54,-56+dy],[xx+54,46+dy],[xx,46-dy]],k===0?'#29375f':'#142840',ice,2.3);
      line(c,[[xx+6,13-dy],[xx+24,5],[xx+45,13+dy]],'#628298',2);
      path(c,[[xx+5,34-dy],[xx+19,17],[xx+49,30+dy],[xx+49,39+dy]],'#354963');
    }
    line(c,[[-60,18],[-23,0],[14,-18],[51,-13]],'#0e1834',9);
    c.save();c.setLineDash([6,7]);c.lineDashOffset=-t*16;
    line(c,[[-60,18],[-23,0],[14,-18],[51,-13]],ice,3.1);
    if(alternative)line(c,[[-23,0],[17,14],[58,4]],lime,3.8);
    c.restore();
    for(const [a,b] of [[-60,18],[51,-13]])oval(c,a,b,5,5,ink,ice,3);
    if(alternative)line(c,[[45,-4],[60,4],[51,16]],lime,4.5);
    else{
      oval(c,29,-12,22,22,'#70eaff2d',lime,4.2);
      line(c,[[45,3],[62,20]],lime,7.8);
    }
    c.restore();
  }
  function droneAction(c,v,role,index,x,y,size,state,t){
    const col=tones[index],working=['working','reviewing','found','retrying'].includes(state);
    const side=index<3?1:-1, q=fract(t*.46+index*.41),map=role==='explorer'&&['few','empty'].includes(v.issue);
    let action;
    if(map)action='point';
    else if(state==='retrying')action='wrench';
    else if(state==='working'||state==='reviewing'){
      if(role==='explorer')action=q<.62?'binoculars':'point';
      if(role==='researcher')action=q<.57?'lens':'file';
      if(role==='supervisor')action=q<.51?'compare':'lens';
      if(role==='training')action=q<.72?'book':'file';
    }
    const h=size*.48;
    glow(c,x,y+18,size*1.3,col,.21);
    if(working&&!map){
      const endx=x+side*(58+35*Math.sin(q*PI)),endy=y-64-27*Math.sin(q*TAU);
      if(role==='explorer'||role==='geo'){
        path(c,[[x+side*10,y-3],[endx-23,endy-4],[endx+28,endy+6]],alpha(col,.12));
        arc(c,endx,endy,16,9,0,TAU,alpha(col,.65),1.3);
        line(c,[[endx-21,endy],[endx+21,endy]],alpha(col,.58),1.1);
      }else if(role==='researcher'||role==='verifier'||role==='training'){
        const a=x-side*51,b=y-15;
        band(c,a-15,b-17,30,36,3,'#192443',alpha(col,.8),1.5);
        for(let j=0;j<3;j++)rect(c,a-9,b-10+j*7,15+(j%2)*5,2,alpha(col,.86));
        line(c,[[a-11,b-14+28*q],[a+11,b-14+28*q]],'#f4ffff',2);
      }
    }
    oval(c,x,y+h+6,size*.55,size*.11,'#101327a3',alpha(col,.5),1.4);
    J.robot(c,{x,y,size,role,state,t:t+index*.53,gaze:side*.65,direction:side,color:col,bob:false,shadow:false,pose:action});
    if(state==='error'||(v.issue==='portal'&&role==='explorer')){
      // A closed service gate belongs to a single assistant, leaving others active.
      c.save();c.translate(x+side*51,y-16);
      band(c,-12,-17,25,36,2,'#2e253f','#ffbc73',2);rect(c,-1,-16,2,34,'#ffbc73');
      line(c,[[-16,-8],[16,4]],'#ffc28a',4);c.restore();
    }
  }
  function agents(c,v,t){
    const data=v.agents||{},items=roles.filter(k=>typeof data[k]==='string'||(data[k]&&data[k].state));
    const p=v.pulse||{},positions={};let sender=null;
    for(let k=0;k<items.length;k++){
      let role=items[k],i=roles.indexOf(role),state=typeof data[role]==='string'?data[role]:data[role].state;
      const q=t*1.64+i*2.03,slot=slots[i],x=slot[0]+Math.sin(q*.62)*18,y=slot[1]+Math.cos(q)*8;
      const pos=[x,y];positions[role]=pos;
      if(role!=='supervisor'&&(state==='found'||!sender))sender=pos;
      droneAction(c,v,role,i,x,y,i===5?89:76,state,t);
    }
    if(v.issue==='few'||v.issue==='empty'){
      const origin=positions.explorer||[198,328];
      alternateMap(c,origin[0]+132,origin[1]-33,t,v.still?1:ease((p.age||0)/.41),v.issue==='empty');
    }
    // A burst of real updates is coalesced into at most one envelope in flight
    // and one waiting. Later pulses never rewind a document mid-trajectory.
    const mem=v.memory||{};
    if(v.still||mem.deliveryRun!==(v.search||{}).runId||v.issue==='cancelled'){
      mem.deliveryRun=(v.search||{}).runId;mem.pending=null;mem.packet=null;mem.packetToken=null;mem.deployed=null;
    }
    if(!v.still&&v.issue!=='cancelled'&&p.name==='found'&&p.age<1.8){
      const at=t-p.age,token=Math.round(at*1000);
      if(token!==mem.packetToken){
        mem.packetToken=token;
        mem.pending={role:p.role,at};
      }
    }
    if(mem.packet&&t-mem.packet.at>=1.8)mem.packet=null;
    if(!mem.packet&&mem.pending){
      const role=mem.pending.role;
      const source=role&&role!=='supervisor'&&positions[role]||sender||[385,276];
      mem.packet={from:source,at:mem.pending.queued?t:mem.pending.at};mem.pending=null;
    }
    if(mem.pending)mem.pending.queued=true;
    if(mem.packet){
      const u=clamp((t-mem.packet.at)/1.8),start=mem.packet.from,end=positions.supervisor||[500,360];
      const q=ease(u),x=mix(start[0],end[0],q),y=mix(start[1],end[1],q)-Math.sin(q*PI)*148;
      c.save();c.globalAlpha*=ease(u/.12)*(1-ease((u-.87)/.13));
      for(let j=1;j<=7;j++){let a=Math.max(0,q-j*.028);dot(c,mix(start[0],end[0],a),mix(start[1],end[1],a)-Math.sin(a*PI)*148,4-j*.35,alpha(lime,1-j*.11));}
      glow(c,x,y,65,lime,.53);
      if(J.labInk)J.labInk.sheet(c,x,y,.88,lime,.18*Math.sin(q*TAU));
      else{band(c,x-15,y-18,30,36,4,'#eef5ff',lime,2.5);rect(c,x-9,y-9,18,3,'#214249');rect(c,x-9,y-2,12,3,'#214249');}
      c.restore();
    }
    if(p.name==='expanded'&&p.age<3&&!v.still)mem.deployed=t-p.age;
    if(!v.still&&mem.deployed!=null&&t-mem.deployed<3&&v.issue!=='cancelled'){
      const u=ease((t-mem.deployed)/3);
      for(let s of [-1,1]){
        const x=500+s*(155+u*138),y=512-u*354;
        c.save();c.globalAlpha*=ease(u/.18)*(1-ease((u-.74)/.26));glow(c,x,y,51,ice,.23);
        J.robot(c,{x,y,size:65-u*37,role:'explorer',state:'starting',t,pose:'binoculars',direction:s});
        c.restore();
      }
    }
  }
  function draw(c,v){
    c.save();c.lineJoin='round';c.lineCap='round';
    const s=v.search||{},p=v.pulse||{},m=v.memory||{};
    const forced=['highway','district','global'].indexOf(s.environment);
    const stopped=['completed','cancelled','error','failed'].includes(s.status)||['cancelled','offline','empty'].includes(v.issue);
    const age=v.still?0:v.age,now=v.still?0:v.t;
    if(m.run!==s.runId||m.time>now||!Number.isFinite(m.clock)){m.run=s.runId;m.clock=0;m.time=now;}
    const delta=clamp(now-m.time,0,.12);m.time=now;
    const braking=p.name==='cancelled'?1-ease(p.age/.68):0;
    const speed=v.still?0:stopped?braking:.64+.36*ease(age/.72);
    const drive=stopped||v.still?{}:m.drive||{};
    const turbo=drive.boost||0;
    m.clock+=delta*speed*(1+1.8*turbo);
    const clock=v.still?0:m.clock,t=now,initial=clamp(Number(v.angle)||0,-1,1),turn=v.still?0:initial*(1-ease(age/1.8));
    // Environmental changes share a single vanishing point and moving lanes.
    // They don't estimate search completion or assign countries to requests.
    const cue=forced>=0?forced:v.still?0:fract(clock/10.2)*3,from=Math.floor(cue),to=(from+1)%3,q=ease((fract(cue)-.72)/.28);
    const intensity=idx=>(from===idx?1-q:0)+(to===idx?q:0);
    const sector=sectorIndex(s.sector||(v.route&&v.route.sector));
    const profile=sector<0?(Math.floor(clock/10.2)*3+5)%sectors.length:sector;
    // Bias the camera toward the selected exit. Keep the vanishing point
    // under the gantry during the bank and cover all four canvas corners.
    c.save();
    const zoom=1+Math.abs(turn)*.321;
    c.translate(500+turn*152,268);c.scale(zoom,1+(zoom-1)*.28);c.translate(-500,-268);
    const globalWeight=intensity(2);
    const location=id=>{
      if(id===0)drawCached(c,v,'exp-gantry',g=>{metropolis(g);highway(g);});
      if(id===1){
        if(m.sector!==profile){delete m['art_exp-district'];m.sector=profile;}
        drawCached(c,v,'exp-district',g=>{metropolis(g);district(g,profile);});
      }
      if(id===2)drawCached(c,v,'exp-globe',g=>{
        metropolis(g);
        rect(g,0,0,1000,700,gradient(g,0,0,0,700,['#0d132cdf','#10234299','#14253845']));
      });
    };
    // Opaque locations need only one blit in the steady state.
    location(from);
    if(q>0){c.save();c.globalAlpha*=q;location(to);c.restore();}
    if(globalWeight>.005){c.save();c.globalAlpha*=globalWeight;globe(c,clock);c.restore();}
    c.restore();
    vehicleRoad(c,clock,turn,speed,globalWeight,!!s.expanded);
    const coast=v.still?0:Math.sin(t*1.32)*7,stop=stopped&&!v.still?1-braking:0;
    const x=500+turn*108+185*(drive.lane||0)+coast-34*stop,y=650+(v.still?0:Math.sin(t*3.44)*2)-9*stop;
    const f=v.mask===6?.63:.71;
    if(turbo>.01){
      glow(c,x,y-30,140,ice,turbo*.64,.55);
      for(let i=0;i<22;i++){
        const k=(i*.618+clock*.68)%1;
        const dx=(i%2?1:-1)*(300+i*16),dy=130+i*14;
        path(c,[[500+dx*k,268+dy*k],[500+dx*(k+.18),268+dy*(k+.18)],[501+dx*k,270+dy*k]],alpha(ice,turbo*.85));
      }
    }
    oval(c,x,y-6,128,24,'#080e209d');
    glow(c,x,y-13,164,globalWeight>.5?ice:orchid,.29,.25);
    if(speed>.04)for(let k of [-1,1]){
      path(c,[[x+k*15,y-67],[x+k*31,y-41],[x+k*52,y+55],[x+k*37,y+55]],gradient(c,0,y-67,0,y+48,[alpha(lime,.43*speed),alpha(lime,0)]));
    }
    v.cast.draw(c,v,{x,y,scale:f,mode:'riding',face:'back',gaze:turn||Math.sin(clock*.75)*.18,angle:turn*26-stop*20,tilt:(drive.tilt||0)+turn*6+Math.cos(clock*.93)*1.7*speed,speed,dog:true,dogAction:speed>.5?'brace':'idle'});
    agents(c,v,t);
    c.restore();
  }
  J.scenes.expedition={draw};
})(window.JT);
