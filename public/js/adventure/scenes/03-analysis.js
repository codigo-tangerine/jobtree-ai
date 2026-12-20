/* The observatory. Stations are instruments, not counts of agents.
 * Supplied area states drive their colour, activity and acknowledgement.
 * No personal text or external imagery is drawn. */
(function(J){
'use strict';
const {TAU,INK,LIME,ICE,VIOLET,WARM,WHITE,clamp,mix,segment,gate,poly,line,curve,box,oval,arc,grad,faded,at,glow,neon,spark,shadow,emblem,sheet,bindBackdrop}=J.labInk;
const stations=[
  {id:'experience',x:193,y:191,k:'#90f68d',size:.98},
  {id:'education',x:500,y:104,k:'#6aafff',size:.87},
  {id:'technical',x:807,y:191,k:'#c49aff',size:.98},
  {id:'responsibilities',x:129,y:400,k:'#ffab6e',size:1.08},
  {id:'transferable',x:871,y:400,k:'#6cebf5',size:1.08},
  {id:'supervisor',x:663,y:502,k:'#dbffad',size:1}
];
const isDone=s=>s==='completed'||s==='complete'||s==='approved'||s==='confirmed';
const isBusy=s=>s==='working'||s==='reviewing'||s==='analyzing'||s==='starting'||s==='retrying'||s==='processing'||s==='active'||s===true;
const stateOf=(a,id)=>{const s=a.areas&&a.areas[id];return s&&typeof s==='object'?s.state||s.status:s};
const point=(x,y,w,h,t)=>[x+w*Math.cos(t),y+h*Math.sin(t)];
function outlineRing(c,x,y,w,h,col,segments=12,lw=2,off=0){
  for(let i=0;i<segments;i++){const u=i*TAU/segments+off;arc(c,x,y,w,h,u,u+TAU/segments*.75,col,lw)}
}
function bevel(c,x,y,w,h,depth,top,side,edge,stroke=INK){
  const q=[[x-w,y-h*.28],[x-w*.65,y-h],[x+w*.65,y-h],[x+w,y-h*.28],[x+w,y+h*.35],[x+w*.62,y+h],[x-w*.62,y+h],[x-w,y+h*.35]];
  poly(c,[[x-w,y],[x+w,y],[x+w,y+depth],[x+w*.62,y+h+depth],[x-w*.62,y+h+depth],[x-w,y+depth]],side,stroke,2.6);
  poly(c,[[x-w*.62,y+h],[x+w*.62,y+h],[x+w*.62,y+h+depth-1],[x-w*.62,y+h+depth-1]],edge,stroke,1.5);
  poly(c,q,top,stroke,2.4);
}
function copper(c,pts,a=1){faded(c,a,()=>{line(c,pts,'#0a142a',6);line(c,pts,'#516289',2.5)})}
function architecture(c){
  box(c,0,0,1000,700,grad(c,0,0,0,700,'#13172f','#182841','#302c53','#151b32'));
  glow(c,500,206,508,349,'#5257b0',.48);glow(c,498,282,435,328,'#1b807f',.22);
  // Distant city, seen through a glass wall that wraps around the room.
  for(let i=0;i<26;i++){
    const x=i*41-12,w=25+(i*27)%22,y=239-(i*71)%146;
    poly(c,[[x,327],[x,y+12],[x+w*.38,y],[x+w,y+5],[x+w,327]],'#141e37');
    box(c,x+w*.7,y+8,w*.29,317-y,'#172745');
    for(let j=0;j<9;j++)if((j+i*3)%5!==0)box(c,x+5,y+15+j*11,w*.39,3,(i*7+j)%9===0?'#9572a4':'#294361');
  }
  for(const d of [-1,1])for(let i=0;i<5;i++){
    const x=500+d*(72+i*91);
    poly(c,[[x,0],[x+d*38,0],[x+d*14,290],[x-d*31,290]],'rgba(104,174,227,.045)');
    line(c,[[x+d*41,0],[x+d*20,303]],'#11172e',5.8);
    line(c,[[x+d*40,0],[x+d*19,303]],'#405075',1.6);
  }
  for(let i=0;i<5;i++){
    const y=268+i*12;curve(c,[0,y+48],[296,y-33],[704,y-33],[1000,y+48],i===0?'#65749d':i===1?'#171b33':'#343956',i===0?4:8);
  }
  // Ceiling girders, status-independent work lights and cooling pipes.
  poly(c,[[0,0],[1000,0],[1000,93],[839,39],[690,23],[314,23],[153,38],[0,93]],'#333957',INK,3);
  for(const d of [-1,1]){
    c.save();if(d<0){c.translate(1000,0);c.scale(-1,1)}
    poly(c,[[0,0],[260,0],[139,36],[0,94]],'#55547a',INK,2.4);
    poly(c,[[0,75],[138,23],[318,0],[350,0],[148,39],[0,102]],'#252746',INK,3);
    line(c,[[6,84],[145,32],[269,13]],'#7778a4',2.5);
    line(c,[[30,82],[110,53]],'#a9a2e3',3.5);
    poly(c,[[78,69],[108,59],[168,252],[35,262]],grad(c,0,68,0,246,'rgba(149,184,251,.14)','rgba(96,138,235,0)'));
    poly(c,[[0,81],[50,81],[65,140],[38,268],[63,320],[0,419]],'#333858',INK,3);
    poly(c,[[14,92],[39,94],[50,139],[28,253],[0,275],[0,240]],'#505479',INK,2.5);
    neon(c,[[21,110],[27,141],[9,231]],'#766ccc',2.7);
    for(let i=0;i<4;i++)line(c,[[10,286+i*10],[29,283+i*10]],'#1a2038',4);
    for(let i=0;i<3;i++)curve(c,[87+i*15,74-i*5],[145+i*8,141],[18+i*28,162],[78+i*16,268],i===1?'#5b6296':'#111931',i===1?3:6);
    // Suspended track for calibration tools.
    line(c,[[167,0],[167,29],[226,45],[350,35]],'#0d1327',5.5);
    line(c,[[176,28],[226,41],[340,31]],'#7779a7',1.7);
    poly(c,[[291,30],[350,24],[359,35],[347,47],[282,48]],'#555779',INK,2.2);
    box(c,301,39,42,4,'#9edbfa');glow(c,318,45,63,24,'#7aa8ff',.28);
    c.restore();
  }
  // A circular work floor and six permanent cable channels.
  poly(c,[[0,326],[252,301],[500,285],[748,301],[1000,326],[1000,700],[0,700]],grad(c,0,290,0,700,'#242742','#303552','#171c36'));
  for(let i=0;i<21;i++){
    const a=i*TAU/21;
    line(c,[point(500,397,162,67,a),point(500,397,1068,482,a)],'#181e37',1.6);
  }
  for(let i=0;i<5;i++){
    const w=162+i*105,h=67+i*47;
    oval(c,500,404,w,h,null,'#131831',2.5);oval(c,500,407,w,h,null,'#393f60',1);
  }
  for(const p of stations){
    const sx=p.x,sy=p.y+58*p.size;
    const H=sy<260?sy+49:sy-5;
    copper(c,[[sx,sy],[sx,H],[mix(sx,500,.48),mix(H,411,.71)],[500,419]],.9);
  }
  // Side panels, power bars and a small docking bay in the foreground.
  for(let i=0;i<2;i++){
    c.save();if(i){c.translate(1000,0);c.scale(-1,1)}
    poly(c,[[0,568],[28,532],[178,527],[208,548],[237,666],[66,687],[0,658]],'#303553',INK,2.5);
    poly(c,[[0,576],[44,548],[164,543],[195,563],[220,650],[64,670],[0,649]],'#1b233f','#59628e',2.3);
    line(c,[[10,639],[62,656],[203,643]],i?'#587792':'#826abe',2.6);
    for(let j=0;j<4;j++)poly(c,[[27+j*18,552],[36+j*18,541],[48+j*18,541],[37+j*18,552]],'#61638c');
    poly(c,[[0,667],[100,692],[187,685],[193,700],[0,700]],'#414565',INK,2);
    c.restore();
  }
  // Inset access route with illuminated ribs.
  poly(c,[[426,465],[571,465],[775,700],[222,700]],'rgba(68,67,105,.42)','#151931',2.3);
  for(let i=0;i<4;i++){
    const y=516+i*47;line(c,[[390-i*38,y],[610+i*38,y]],'#161d3a',2);
  }
  for(const s of [-1,1]){
    neon(c,[[500+s*106,531],[500+s*223,690]],'#675f9b',1.8);
    for(let i=0;i<4;i++){const x=500+s*(111+i*29);line(c,[[x,538+i*39],[x+s*11,552+i*39]],'#9690d0',2)}
  }
  // Heavy central reactor with a broad octagonal foot and bright apron.
  shadow(c,500,450,177,38);
  bevel(c,500,418,165,39,22,'#4c5476','#232845','#313853');
  bevel(c,500,409,145,32,9,'#222b47','#556189','#545a7f');
  oval(c,500,403,118,27,'#141d35','#637095',3);
  outlineRing(c,500,403,103,23,'#5a86a3',14,3.6,.12);
  oval(c,500,403,75,16,'#233c53','#3e6581',2);
  for(let i=0;i<7;i++)box(c,421+i*24,463,14,3,i%3===0?'#87c4c6':'#5c5e85');
  // Cut-away focus columns directly behind the levitating core.
  for(const d of [-1,1]){
    const x=500+d*145;
    poly(c,[[x-d*16,394],[x-d*9,356],[x+d*8,337],[x+d*19,337],[x+d*22,398],[x,416]],'#4b5876',INK,2.5);
    line(c,[[x+d*12,348],[x+d*16,393],[x+d*2,404]],'#7585b4',3.3);
  }
  const edge=c.createRadialGradient(500,316,293,500,330,606);edge.addColorStop(0,'rgba(9,14,30,0)');edge.addColorStop(1,'rgba(5,8,23,.42)');c.fillStyle=edge;c.fillRect(0,0,1000,700);
}
function instrument(c,s,state,t,still){
  const busy=isBusy(state),done=isDone(state),wake=busy||done||state==='waiting'||state==='error';
  const k=wake?(state==='error'?WARM:s.k):'#6d7999',now=busy&&!still?t:0;
  const dx=(now*.46+s.x*.031)%1;
  at(c,s.x,s.y,s.size,()=>{
    shadow(c,0,79,92,13);
    // Pedestal, emitter and stabilizer forks.
    bevel(c,0,54,85,15,19,'#535b7f','#252b4b','#3a4162');
    bevel(c,0,49,76,13,7,'#15243e','#292d4c','#50587c');
    oval(c,0,48,57,8,'#182f4e',k,1.5);
    for(const d of [-1,1]){
      poly(c,[[d*61,52],[d*77,42],[d*84,27],[d*73,23],[d*64,35],[d*58,39]],'#63698e',INK,2.2);
      line(c,[[d*79,30],[d*69,43]],k,2.6);
    }
    line(c,[[-26,77],[26,77]],k,3.2);
    if(wake)glow(c,0,53,92,22,k,.22);
    if(s.id==='supervisor')return;
    // Colour belongs to the instrument only when its corresponding event exists.
    if(wake)glow(c,0,-3,101,85,k,.22);
    poly(c,[[-53,44],[-69,-52],[65,-51],[53,44]],grad(c,0,-54,0,45,'rgba(28,47,74,0)',wake?'rgba(55,125,165,.22)':'rgba(27,45,76,.2)'));
    let z=busy?.92+Math.sin(now*2)*.035:.90;
    at(c,0,-5+(busy?Math.sin(now*2.6+s.x)*3:0),z,()=>{
      faded(c,wake?1:.68,()=>{
        const isExperience=s.id==='experience';
        if(isExperience){
          // A dated sequence without any invented dates or counts.
          line(c,[[-53,26],[53,26]],'#101a34',6);line(c,[[-53,26],[53,26]],k,2);
          const xs=[-40,-13,14,41],ys=[6,-12,-4,-31];
          for(let i=0;i<xs.length;i++){
            const x=xs[i],y=ys[i],h=(busy?4*Math.sin(now*2+i):0);
            line(c,[[x,26],[x,y+h]],k,3);box(c,x-7,17,14,9,'#233c54',k,1.5,1.5);
            if(i)line(c,[[xs[i-1],ys[i-1]+(busy?4*Math.sin(now*2+i-1):0)],[x,y+h]],k,2.7);
            oval(c,x,y+h,6.5,6.5,'#142b43',k,2.6);
            if(done||busy&&Math.floor(dx*4)===i)oval(c,x,y+h,3.3,3.3,WHITE);
          }
        } else if(s.id==='education'){
          // Books change shelves one at a time.
          for(let j=0;j<3;j++){
            const a=busy?-Math.max(0,Math.sin(now*2.3+j))*8:0,x=-40+j*4,y=20-j*16+a;
            poly(c,[[x,y],[x+63,y],[x+70,y-5],[x+8,y-6]],k,INK,2);
            box(c,x,y,64,12,'#b9cde9',INK,2,2);box(c,x+2,y+1,16,10,k);
            line(c,[[x+23,y+5],[x+56,y+5]],'#647ba0',2);
          }
          at(c,29,-13,.95,()=>{
            box(c,-18,-24,39,49,'#d5e5ff',INK,2.6,3);
            line(c,[[-11,-15],[13,-15]],'#526fa7',3);line(c,[[-11,-8],[4,-8]],'#526fa7',2);
            poly(c,[[-5,8],[-3,25],[5,17],[12,26],[10,7]],k,INK,1.7);oval(c,3,6,10,10,'#416db8',INK,2);oval(c,3,6,6,6,k);
          },.09+Math.sin(now*1.4)*.055)
        } else if(s.id==='technical'){
          at(c,-13,-3,1,()=>{
            const points=[];
            for(let j=0;j<32;j++){const a=j*TAU/32,r=(j%4===1||j%4===2)?31:24;points.push([Math.cos(a)*r,Math.sin(a)*r])}
            poly(c,points,'#453765',k,2.8);oval(c,0,0,12,12,'#1a1e3a',k,3);
          },now*.58);
          at(c,20,3,1,()=>{
            poly(c,[[-7,-14],[-16,-23],[-14,-32],[-6,-37],[-6,-22],[6,-22],[6,-37],[14,-32],[16,-23],[7,-14],[7,21],[0,28],[-7,21]],k,INK,2.4);
            oval(c,0,20,3,3,'#291b47');
          },.66+.1*Math.sin(now*2));
        } else if(s.id==='responsibilities'){
          const p=[[0,-26],[-37,20],[0,20],[37,20]];
          for(let j=1;j<4;j++){
            line(c,[[0,-15],[0,-2],[p[j][0],-2],[p[j][0],10]],k,2.5);
            if(busy)oval(c,p[j][0]*(.5+.5*Math.sin(now*2.5+j)),-2,3,3,WHITE);
          }
          for(let j=0;j<4;j++){
            const x=p[j][0],y=p[j][1];
            box(c,x-13,y-11,26,22,j===0?k:'#443653',j===0?INK:k,2.5,4);
            line(c,[[x-5,y],[x+5,y]],j===0?'#462e37':k,2.7);
          }
        } else {
          const pts=[[-37,-13],[19,-32],[41,10],[-9,24],[-5,-3]];
          for(const pair of [[0,1],[1,2],[2,3],[3,0],[0,4],[1,4],[2,4],[3,4]])line(c,[pts[pair[0]],pts[pair[1]]],k,2.2);
          for(let j=0;j<5;j++){
            const q=pts[j],r=j===4?13:8;
            if(busy&&j===Math.floor(dx*5))oval(c,q[0],q[1],r+5,r+5,null,WHITE,1.4);
            oval(c,q[0],q[1],r,r,'#182e49',k,2.8);oval(c,q[0],q[1],r*.46,r*.46,k);
          }
        }
      });
    });
    if(done){
      oval(c,65,-41,11,11,'#162b34',LIME,1.5);
      line(c,[[60,-41],[64,-37],[71,-45]],LIME,2.8)
    }
    if(state==='error')line(c,[[55,-32],[62,-41],[69,-32]],WARM,3);
    if(busy){const x=dx*100-50;line(c,[[x-6,48],[x+6,48]],WHITE,2.7)}
  });
}
function connector(c,s,state,t,reverse){
  if(!isBusy(state)&&!isDone(state))return;
  const x=s.x,y=s.y+63*s.size;
  const ax=mix(500,x,.22),ay=mix(337,y,.12),k=s.k;
  const p=[[x,y],[mix(x,500,.22),y+Math.sign(383-y)*27],[ax,ay+36],[ax,ay]];
  faded(c,.48,()=>neon(c,p,k,1.8));
  if(isDone(state))return;
  for(let i=0;i<3;i++){
    const phase=(t*.54+i/3+s.x*.013)%1,u=3*(reverse?1-phase:phase),j=Math.min(2,Math.floor(u));
    const x1=mix(p[j][0],p[j+1][0],u-j),y1=mix(p[j][1],p[j+1][1],u-j);
    oval(c,x1,y1,3.2,3.2,k);oval(c,x1,y1,1.6,1.6,WHITE);
  }
}
function seed(c,t,factor){
  // Two independent polished lobes close around a yellow-green microchip.
  at(c,0,0,factor,()=>{
    const shell=[[-34,6],[-29,-14],[-14,-30],[7,-48],[31,-22],[39,4],[33,25],[17,39],[-7,42],[-26,28]];
    poly(c,shell,grad(c,-20,-36,14,42,'#f0ffc1','#bbf73c','#45c47c'),'#173635',3.1);
    poly(c,[[7,-47],[32,-22],[38,4],[13,24],[2,-6]],'#8cdd53');
    poly(c,[[13,24],[38,4],[33,25],[16,38],[-7,41]],'#42ac79');
    poly(c,[[-34,6],[-29,-14],[-14,-30],[7,-47],[-7,-7]],'#e1ff88');
    line(c,[[-15,28],[-8,9],[0,4],[0,-17],[10,-26]],'#207955',3.5);
    line(c,[[0,5],[14,0],[19,-11]],'#207955',3.5);
    line(c,[[-7,10],[-16,0],[-16,-8]],'#207955',3.5);
    for(const q of [[10,-26],[19,-11],[-16,-8]])oval(c,q[0],q[1],4.8,4.8,'#e9ffb4','#236749',2.4);
    spark(c,-19,-20,6,WHITE);
  },-.25+Math.sin(t*.92)*.085)
}
function nucleus(c,t,read,done,phase){
  const x=500,y=303+Math.sin(t*1.76)*4,k=done?LIME:read?ICE:'#97f8c2';
  // The beam is transparent; surrounding consoles and conduits stay visible.
  glow(c,x,y,194,200,k,.17);
  poly(c,[[x-25,y+15],[x+25,y+15],[x+75,406],[x-75,406]],grad(c,0,y,0,407,'rgba(96,237,223,.01)','rgba(84,221,190,.24)'));
  glow(c,500,400,128,38,k,.32);
  outlineRing(c,500,403,90,19,k,12,2.1,-t*.23);
  const ang=Math.sin(t*.66)*.24;
  at(c,x,y,1,()=>{
    oval(c,0,0,105,104,grad(c,-36,-98,26,102,'rgba(93,192,220,.19)','rgba(19,53,76,.78)','rgba(92,91,176,.27)'),'#5997ad',2.4);
    arc(c,0,0,101,101,3.43,4.82,'#b5f9fd',3);
    arc(c,0,0,102,102,.28,1.44,'#8e7ade',3);
    arc(c,0,0,96,96,3.65,4.12,'#7eacd0',1.7);
    for(let i=0;i<3;i++){
      const rot=[ang-.1,ang+.99,ang-1.10][i];
      arc(c,0,0,126,46,Math.PI,TAU,i===1?'#937ecb':'#639ab7',1.7,rot);
      const phi=t*(.9+i*.32)+i*2.1;
      const px=126*Math.cos(phi),py=46*Math.sin(phi);
      const bx=px*Math.cos(rot)-py*Math.sin(rot),by=px*Math.sin(rot)+py*Math.cos(rot);
      oval(c,bx,by,4.5,4.5,i===1?VIOLET:k,INK,1.6);
    }
    if(read){
      // One symbolic sheet. The reader never approximates the number of pages.
      const sweep=phase,cut=mix(-48,47,sweep);
      faded(c,.25,()=>sheet(c,0,0,2.06,k));
      c.save();box(c,-47,cut,94,100,null);c.clip();sheet(c,0,0,2.06,'#5bd9bd');c.restore();
      glow(c,0,cut,83,18,LIME,.62);neon(c,[[-58,cut],[58,cut]],LIME,3);
      for(let i=0;i<21;i++){
        const u=(t*.66+i*.123)%1,xx=(i*49%61-30)*(1-u),yy=mix(cut,-70,u)+Math.sin(i+t*4)*2.7;
        box(c,xx,yy,2.2+i%3,2.2+i%3,i%3?LIME:ICE);
      }
    }else if(done){seed(c,t,1.24)}
    else{
      glow(c,0,0,83,79,LIME,.29);
      const a0=t*.69;
      for(let i=0;i<6;i++){
        const u=i*TAU/6+a0;
        const p=point(0,0,56,55,u),p1=point(0,0,76,76,u);
        line(c,[p,p1],i%2?ICE:VIOLET,2);oval(c,p1[0],p1[1],4,4,k);
      }
      // Moving faceted crystal, never used as a completion percentage.
      const p=[[-35,-22],[0,-44],[37,-19],[37,23],[0,45],[-35,23]];
      poly(c,p,'#275358','#a6ffe4',2.8);
      poly(c,[p[0],p[1],p[2],[0,0]],'#9adeb5');poly(c,[p[0],[0,0],p[4],p[5]],'#4b9d91');
      poly(c,[p[2],p[3],p[4],[0,0]],'#357e87');line(c,[[0,0],[0,44]],'#9de6c2',1.4);
      emblem(c,0,0,50,LIME);
    }
    for(let i=0;i<3;i++){
      const rot=[ang-.1,ang+.99,ang-1.10][i];
      arc(c,0,0,126,46,0,Math.PI,i===0?'#baf8fa':i===1?'#baa1fa':'#93dae5',2.15,rot)
    }
    if(done)for(let i=0;i<8;i++){const q=point(0,0,82,80,t*.45+i*TAU/8);spark(c,q[0],q[1],3+2.2*Math.sin(t*3+i),i%2?LIME:WHITE)}
  });
}
function courier(c,t,gag,g,active,retry){
  const moving=gag===1||gag===3;
  const arc=gate(g,.24,.8),trip=gag===1?Math.sin(Math.PI*clamp((g-.34)/.27)):0;
  let x=287+11*Math.sin(t*.75)+(moving?arc*46:0),y=335+8*Math.cos(t*.84)+trip*20;
  if(gag===3){x+=arc*154;y+=arc*75}
  if(retry){x=312;y=368+3*Math.sin(t*3)}
  J.robot(c,{x,y,size:67,role:'assistant',pose:retry?'wrench':moving?'file':'none',state:active?'working':'idle',color:gag===3?WARM:ICE,rotation:trip*.59,t,shadow:false});
  if(gag===1){
    const fly=gate(g,.3,.72);
    if(fly>.06)sheet(c,x+48+fly*24,y-6-29*fly,.59*fly,'#85c0f3',trip*.6);
  }
  if(gag===3&&g>.44&&g<.72){
    const r=segment(g,.44,.72);sheet(c,x+28-45*r,y-41*Math.sin(Math.PI*r),.64,WARM,-.24*r);
    J.robot(c,{x:x+70,y:y-38,size:48,role:'assistant',pose:'point',direction:-1,color:VIOLET,t,shadow:false});
  }
}
function draw(c,v){
  const a=v.analysis||{},t=v.still?0:v.t,age=v.still?0:v.age;
  const pulse=v.pulse||{},pulseAge=Number.isFinite(pulse.age)?pulse.age:99;
  const reading=['reading','scanning','extracting'].indexOf(a.status)>=0;
  const complete=isDone(a.status)||pulse.name==='seed'||pulse.name==='accept';
  const failed=a.status==='failed'||a.status==='error';
  const flagName=pulseAge<1.7?pulse.name:'';
  const returned=flagName==='inconsistency'||a.inconsistency===true;
  const accepted=complete||flagName==='confirmed'||flagName==='success';
  const retry=!complete&&(v.issue==='retry'||flagName==='retry'||a.status==='retrying');
  const slow=!complete&&(v.issue==='delayed'||a.status==='delayed');
  const gtime=age/4.45,slot=Math.floor(gtime)%8,g=gtime%1;
  const manual=v.gesture&&v.gesture.manual;
  const gag=(v.still||failed||complete||retry||slow||manual)?-1:slot;
  const active=stations.some(p=>isBusy(stateOf(a,p.id)));
  c.save();c.lineJoin='round';c.lineCap='round';
  bindBackdrop(c,v,'lab-v4',architecture);
  const arrived=v.still||manual?1:segment(age,0,.7);
  const mem=v.memory||{};
  if(!complete)mem.seedAt=undefined;
  else if(!Number.isFinite(mem.seedAt)||mem.seedAt>t)mem.seedAt=t;
  for(const p of stations)connector(c,p,stateOf(a,p.id),t,returned);
  for(const p of stations)if(p.id!=='supervisor')instrument(c,p,stateOf(a,p.id),t,v.still);
  if(complete){
    // The seed projects a faint fan of possible roads. It never chooses one.
    const bloom=v.still?1:.47+.53*segment(t-mem.seedAt,0,.36);
    for(let i=-2;i<=2;i++){
      const q=500+i*133*bloom,y=627-38*Math.abs(i);
      faded(c,.52,()=>neon(c,[[500,414],[500+i*53*bloom,517],[q,y]],i===0?LIME:ICE,2.3));
      spark(c,q,y,5,LIME);
    }
  }
  const sweep=v.still?.46:(t*.58)%1;
  nucleus(c,t,reading,complete,sweep);
  // A confirmed file can arrive in this scene even when the local reader
  // finished during the crossfade. Do not restart reading, carry the input
  // to the core. Pasted text and sample profiles skip this handoff.
  if(!v.still&&!complete&&(reading||pulse.name==='file')){
    const tt=pulse.name==='file'?pulseAge:age;
    const offer=segment(tt,0,.26),beam=segment(tt,.26,.77);
    const x=mix(mix(493,660,offer),500,beam),y=mix(mix(451,418,offer),290,beam)-39*Math.sin(Math.PI*beam);
    if(beam<1)sheet(c,x,y,1.17*(1-beam),LIME,.26*(offer-beam));
  }
  const sup=stations[5],supState=stateOf(a,'supervisor'),supBusy=isBusy(supState);
  instrument(c,sup,supState,t,v.still);
  const supPose=slow?'clock':retry?'wrench':returned?'compare':accepted?'wave':supBusy&&(gag===2||gag===6)?'lens':supBusy?(gag===0||gag===4?'compare':'file'):'none';
  J.robot(c,{x:sup.x,y:sup.y-14-10*(1-arrived),size:120,role:'supervisor',state:accepted?'completed':supBusy?'reviewing':'idle',pose:supPose,gaze:-.7,direction:-1,t,shadow:false});
  if(supBusy||returned||accepted){
    const travel=returned?1-clamp(pulseAge/.92):accepted?clamp(pulseAge/.87):(t*.4)%1;
    const x=mix(553,619,travel),y=mix(383,473,travel)-24*Math.sin(Math.PI*travel);
    if(travel>0&&travel<1)sheet(c,x,y,.68,returned?WARM:ICE,.1);
    if(accepted)faded(c,.75,()=>spark(c,sup.x+58,sup.y-57,8,LIME));
  }
  if(gag===2&&g>.39&&g<.69){
    const q=gate((g-.39)/.3,.41,.64);
    glow(c,807,189,92,80,VIOLET,q*.16);spark(c,855,166,7*q,VIOLET);
  }
  // A parked V3 vehicle stays in view behind the observer.
  const vehicleSize=v.mask===6?.31:v.mask===2||v.mask===3?.36:.39;
  shadow(c,110,640,90,14);v.cast.draw(c,v,{mode:'vehicle',x:108,y:627,scale:vehicleSize,speed:0,dog:false,gesture:'01'});
  // Small elevator console: the dog can accidentally nudge its light.
  const btn=gag===5?gate(g,.38,.69):0;
  bevel(c,808,611,42,11,11,'#485176','#22273f','#4c5077');
  oval(c,808,603+btn*6,21,7,btn>.55?LIME:'#8e83c0',INK,2);
  if(btn>.55)glow(c,808,604,49,27,LIME,.38);
  const dogMotion=gag===5||gag===0||gag===4;
  const chase=dogMotion?gate(g,.34,.68):0;
  const dogX=mix(mix(548,manual&&v.gesture.id==='28'?381:445,arrived),gag===5?786:gag===0?567:380,chase);
  const dogY=mix(619,643,arrived)-17*chase-19*Math.max(0,Math.sin(g*TAU*2))*chase;
  if(gag===0&&chase>.08){
    const px=dogX+35,py=dogY-83+14*Math.cos(g*16);
    glow(c,px,py,26,24,LIME,.33);spark(c,px,py,7,LIME);
  }
  const hero={x:mix(421,298,arrived),y:mix(597,636,arrived),mode:'standing',scale:mix(.87,.745,arrived),face:'right',angle:21,gaze:.1,dog:false};
  let id=null;
  if(manual)id=null;
  else if(accepted&&flagName&&flagName!=='seed')id='08';
  else if(v.issue==='insufficient')id='12';
  else if(slow)id='02';
  else id=['20','13','02','03','20','09','02','03'][gag]||'01';
  if(id){hero.gesture=id;hero.u=id==='08'?clamp(pulseAge/1.72):v.still?.5:g;hero.weight=1}
  if(id==='03'&&!v.still){
    faded(c,gate(g,.25,.7),()=>{
      // Abstract geometry on a small holo slate, no fabricated numerical data.
      poly(c,[[352,447],[446,440],[443,485],[351,492]],'rgba(35,53,81,.9)',ICE,1.5);
      line(c,[[363,475],[369,463],[375,474],[385,455]],ICE,2.3);
      line(c,[[396,463],[410,463]],VIOLET,2);line(c,[[396,469],[410,469]],VIOLET,2);
      oval(c,427,465,8,8,null,LIME,2.3);
    });
  }
  shadow(c,hero.x,hero.y,46,9);v.cast.draw(c,v,hero);
  shadow(c,dogX,mix(620,644,arrived)-10*chase,39,7);
  const dogRight=chase>.22&&((gag===4)===(g>.68));
  v.cast.draw(c,v,{mode:'dog',x:dogX,y:dogY,scale:1.02,face:dogRight?'right':'left',angle:dogRight?19:-29,gaze:0,
    dogAction:accepted?'jump':gag===5?'paw':arrived<1||chase>.22?'run':manual&&v.gesture.id==='28'?'paw':'look'});
  courier(c,t,gag,g,active,retry);
  c.restore();
}
J.scenes.analysis={draw};
})(window.JT);
