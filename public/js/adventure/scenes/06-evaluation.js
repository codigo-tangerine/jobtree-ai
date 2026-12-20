/* JobTree Express · 06. The comparison desk only lights up states supplied
   by the application. Its glyphs group evidence by type, never by a score. */
(function (J) {
  'use strict';
  const {PI,TAU,ink,lime,ice,orchid,clamp,ease,mix,fract,alpha,path,line,rect,oval,dot,gradient,glow,poly,shard,band,drawCached,sky,skyline,platform}=J.ExpArt;
  const palette={compatible:lime,transferable:ice,confirm:'#ffda57',training:'#bf96ff',develop:'#ffa14a',unknown:'#b1bccf'};
  const paper='#eff6ff';

  function observatory(c){
    sky(c,287,'indoor');skyline(c,303,0,.82);
    glow(c,500,198,367,orchid,.27,.76);
    // Panoramic windows, soffit lighting and two consoles in perspective.
    for(let s of [-1,1]){
      c.save();c.translate(500,0);c.scale(s,1);
      path(c,[[0,0],[500,0],[500,95],[443,71],[400,27],[0,27]],'#191a34',ink,3);
      line(c,[[0,25],[390,25],[427,53]],'#6f659b',4);
      line(c,[[63,14],[319,14]],'#443f69',4);line(c,[[64,14],[184,14]],ice,2.4);
      path(c,[[0,26],[159,26],[213,269],[135,282]],'#a4d6ff08');
      line(c,[[151,26],[199,274]],'#8889b328',3);
      for(let i=0;i<3;i++){
        let x=108+136*i;
        path(c,[[x,26],[x+16,26],[x+16+19*i,315],[x+19*i,315]],'#292540',ink,2);
        line(c,[[x+13,28],[x+13+19*i,315]],'#6c5889',1.8);
      }
      path(c,[[465,-7],[481,162],[461,213],[461,296],[391,326],[386,365],[512,446],[512,-4]],'#2f2d4f',ink,3);
      path(c,[[424,-7],[452,22],[470,162],[447,208],[447,300],[463,292],[463,210],[483,165],[476,-7]],'#504470',ink,2);
      line(c,[[443,15],[460,156],[440,197]],'#9988cc',3);
      for(let i=0;i<4;i++)line(c,[[459,69+i*16],[474,65+i*16]],'#241e36',5);
      path(c,[[0,265],[366,265],[453,292],[500,300],[500,410],[0,410]],'#1a1c35',ink,2);
      line(c,[[0,264],[366,264],[453,291],[500,298]],'#65568b',4);
      path(c,[[412,295],[479,313],[479,366],[406,338]],'#0d172d','#6a5885',2);
      for(let j=0;j<4;j++)line(c,[[425,310+j*6],[447+j*5,317+j*7]],j===1?ice:'#5e6186',2);
      c.restore();
    }
    rect(c,0,361,1000,340,gradient(c,0,361,0,700,['#242644','#171c35','#16172d']));
    for(let j=-7;j<=7;j++)line(c,[[500+j*63,362],[500+j*172,700]],'#44456c',1.2);
    for(let y of [411,467,544,642])line(c,[[0,y],[1000,y]],'#333353',1.7);
    for(let s of [-1,1]){
      c.save();c.translate(500,0);c.scale(s,1);
      path(c,[[500,412],[406,456],[378,523],[473,701],[500,701]],'#343451',ink,3);
      line(c,[[510,429],[423,467],[395,523],[488,701]],'#7f699e',3.1);
      line(c,[[423,467],[395,523],[435,598]],orchid,2.2);
      for(let i=0;i<4;i++)line(c,[[432+i*12,539+i*23],[463+i*11,534+i*23]],'#1d2037',7);
      c.restore();
    }
    // Console base, docking recess and angled glass top.
    oval(c,500,511,366,56,'#090d2077');
    glow(c,500,500,389,ice,.24,.2);
    const rim=[[64,348],[153,290],[847,290],[936,348],[878,431],[688,460],[312,460],[122,431]];
    path(c,[[135,378],[865,378],[800,488],[706,523],[294,523],[200,488]],'#30304d',ink,4);
    path(c,[[274,419],[726,419],[697,526],[303,526]],'#15162e',ink,3);
    line(c,[[290,494],[310,520],[690,520],[710,494]],'#9068c1',4);
    for(let s of [-1,1])for(let k=0;k<5;k++){
      const x=500+s*(213+k*13);line(c,[[x,492-k*3],[x+s*12,465-k*3]],'#14192e',6);
    }
    path(c,rim.map(p=>[p[0],p[1]+39]),'#292747',ink,4);
    for(let s of [-1,1]){
      c.save();c.translate(500,0);c.scale(s,1);
      path(c,[[188,460],[378,431],[378,470],[188,499]],'#3a365c',ink,3);
      path(c,[[378,431],[436,348],[436,387],[378,470]],'#2d2950',ink,3);
      line(c,[[203,480],[355,457]],'#101329',9);
      line(c,[[207,479],[262,471]],s===1?orchid:ice,3);
      for(let j=0;j<3;j++)line(c,[[395+j*11,425-j*16],[395+j*11,433-j*16]],'#a5acdc',2.4);
      c.restore();
    }
    path(c,rim,gradient(c,0,290,0,460,['#4f5378','#323450','#4c4871']),ink,4);
    path(c,rim.map(([x,y])=>[500+(x-500)*.954,380+(y-380)*.84]),gradient(c,0,290,0,460,['#24223f','#212843','#283e54']),'#9989da',2.4);
    for(let j=-4;j<=4;j++)line(c,[[500+j*76,315],[500+j*86,417]],'#656c9955',1.4);
    for(let j=0;j<5;j++)line(c,[[156,328+j*21],[844,328+j*21]],'#656c9955',1.4);
    for(let s of [-1,1]){
      line(c,[[500+s*194,433],[500+s*327,412],[500+s*361,377]],'#706c94',3);
      for(let j=0;j<4;j++)line(c,[[500+s*(212+j*18),429-j*2.8],[500+s*(219+j*18),428-j*2.8]],s===-1?ice:orchid,3);
      platform(c,500+s*257,351,102,28,s<0?ice:orchid,12);
    }
    platform(c,500,293,97,26,lime,11);
    band(c,328,470,344,20,6,'#15192e',ink,2);
    for(let j=0;j<21;j++)band(c,339+15.5*j,476,11,7,2,j%7===0?'#ae98f1':'#403f68');
  }
  function glyph(c,id,x,y,r,col){
    c.save();c.translate(x,y);c.scale(r/20,r/20);
    switch(id){
      case 'compatible':
        line(c,[[-12,0],[-3,9],[13,-10]],col,5.5);break;
      case 'transferable':
        c.rotate(-.74);
        for(let s of [-1,1])band(c,s*10-8,-6,16,12,5,null,col,3);
        line(c,[[-6,0],[6,0]],col,3);break;
      case 'confirm':
        line(c,[[-8,-7],[-8,-9],[-4,-13],[5,-13],[9,-9],[9,-5],[1,2],[1,5]],col,4.7);dot(c,1,12,2.8,col);break;
      case 'training':
        for(let s of [-1,1])path(c,[[0,-8],[s*6,-11],[s*15,-11],[s*15,9],[s*6,9],[0,12]],alpha(col,.28),col,3);
        break;
      case 'develop':
        line(c,[[-14,11],[-5,11],[-5,1],[4,1],[4,-9],[14,-9]],col,4);break;
      case 'unknown':
        c.setLineDash([4,5]);oval(c,0,0,12,12,null,col,3);break;
      case 'case':
        band(c,-15,-7,30,19,2,'#17253b',col,2.5);
        line(c,[[-6,-7],[-6,-12],[6,-12],[6,-7]],col,2.5);
        line(c,[[-15,-1],[0,2],[15,-1]],col,2);rect(c,-2,0,4,5,col);break;
      case 'badge':
        path(c,[[-8,4],[-11,16],[-4,13],[0,17],[4,13],[11,16],[8,4]],'#17253b',col,2.4);
        poly(c,0,-4,11,11,8,'#17253b',col,2.4);shard(c,0,-4,7,col);break;
      case 'profile':
        oval(c,0,-6,7,7,null,col,2.8);line(c,[[-13,12],[-12,6],[-6,3],[6,3],[12,6],[13,12],[-13,12]],col,2.8);break;
      case 'target':
        oval(c,0,0,14,14,null,col,2.8);oval(c,0,0,7,7,null,col,2.1);
        line(c,[[0,0],[14,-14],[9,-14]],col,2.8);line(c,[[14,-14],[14,-9]],col,2.8);break;
    }
    c.restore();
  }
  function card(c,s,t,appear,active){
    const x=500+257*s,y=185+Math.sin(t*1.8+s)*4,col=s<0?ice:orchid;
    const w=174,h=228;
    c.save();c.globalAlpha*=appear;
    path(c,[[x-34,351],[x+34,351],[x+84,y+73],[x-84,y+73]],gradient(c,0,351,0,y+73,[alpha(col,.47),alpha(col,0)]));
    oval(c,x,351,62,12,null,col,1.7);glow(c,x,349,101,col,.58,.24);
    for(let j=0;j<9;j++){
      let u=fract(j*.71+t*.52);
      dot(c,x+Math.sin(j*6.9)*(29+u*28),349-u*64,1.9,alpha(col,1-u));
    }
    c.translate(x,y+28*(1-appear));c.scale(.65+.35*appear,.65+.35*appear);
    c.transform(1,-s*.09,0,1,0,0);
    glow(c,0,0,162,col,.29);
    band(c,-w/2+9*s,-h/2+6,w,h,17,'#263057',alpha(col,.44),1.8);
    band(c,-w/2,-h/2,w,h,14,gradient(c,0,-h/2,0,h/2,[s===-1?'#1c435a':'#3c305d','#162540','#182139']),col,2.8);
    line(c,[[-65,-106],[-11,-106]],paper,2.6);
    for(let j=0;j<3;j++)line(c,[[49+j*8,-105],[46+j*8,-100]],alpha(col,.75),2);
    band(c,-68,-85,58,58,8,'#121c32',col,2.3);glyph(c,s<0?'profile':'target',-39,-56,29,col);
    rect(c,7,-75,60,8,paper);rect(c,7,-58,50,5,col);rect(c,7,-45,32,4,alpha(col,.48));
    line(c,[[-68,-12],[68,-12]],alpha(col,.51),1.6);
    for(let j=0;j<3;j++){
      let y=10+35*j;
      if(s===-1){
        const pulse=active?Math.pow(Math.max(0,Math.cos(t*2.1-j*TAU/3)),4):0;
        glow(c,-50,y,24,col,pulse*.52);
        glyph(c,['case','badge','training'][j],-50,y,16+3*pulse,pulse>.6?paper:col);
      }
      else band(c,-62,y-9,17,17,2,null,col,2.5);
      rect(c,-24,y-6,86-(j*7),5.2,'#bdd6f0');rect(c,-24,y+5,42+j*6,3.5,alpha(col,.65));
    }
    if(active){
      let p=fract(t*.33+.2*s);
      const scan=-9+p*111;
      rect(c,-71,scan,142,2,alpha(col,.78));glow(c,0,scan,81,col,.38,.08);
    }
    c.restore();
  }
  function comparison(c,t,age,statuses,active,arrivals){
    const joined=statuses.includes('compatible')||statuses.includes('transferable');
    const a=ease((age-.38)/.66);
    for(let s of [-1,1]){
      const col=s<0?ice:orchid;
      const r=[[500+s*158,169],[500+s*120,169],[500+s*92,197],[500+s*74,197]];
      c.save();c.globalAlpha*=a;
      line(c,r,alpha(col,.18),9);line(c,r,alpha(col,.77),1.9);
      [0,3].forEach(i=>dot(c,r[i][0],r[i][1],3.8,col));
      if(active){
        const u=fract(t*.42+s*.17), x=500+s*mix(155,70,u),y=169+28*ease((u-.3)/.5)-14*Math.sin(PI*u);
        c.save();c.globalAlpha*=ease(u/.22)*(1-ease((u-.74)/.26));
        c.translate(x,y);c.rotate(.21*s);
        band(c,-12,-15,24,30,3,'#1e2c4b',col,2);
        for(let j=0;j<3;j++)rect(c,-8,j*6-8,j===2?10:16,2,paper);
        c.restore();
      }
      c.restore();
    }
    const n=statuses.length;
    if(!n)return;
    const fit=ease((age-(arrivals.joined||0)-.53)/.65),width=63*n+24;
    // Two matching puzzle tabs travel from the document emitters.
    if(joined)for(let s of [-1,1]){
      let col=s<0?ice:orchid;
      let side=500+s*mix(160,0,fit);
      const tab=[[0,-14],[-43,-14],[-50,-7],[-50,8],[-43,14],[0,14],[0,5],[7,5],[10,-1],[7,-6],[0,-6]];
      c.save();c.globalAlpha*=a;
      c.translate(side,325);
      if(s===1)tab.forEach((p,i)=>{if(i>0&&i<5)p[0]*=-1});
      path(c,tab,fit===1?'#2e4655':'#232642',fit===1?lime:col,2.2);
      line(c,[[s*35,-6],[s*26,0],[s*35,6]],fit===1?lime:col,2.6);
      c.restore();
    }
    band(c,500-width/2,355,width,66,15,'#121b30','#6c739d',2.1);
    for(let i=0;i<n;i++){
      let id=statuses[i],col=palette[id],x=500+(i-(n-1)*.5)*63,y=388;
      let u=ease((age-arrivals[id]-.68-i*.11)/.44);
      c.save();c.globalAlpha*=u;
      glow(c,x,y,51,col,.26);
      c.translate(x,y+16*(1-u));c.scale(.58+.42*u,.58+.42*u);
      if(id==='unknown')c.setLineDash([4,5]);
      band(c,-24,-24,48,48,8,'#1a2841',col,2.4);c.setLineDash([]);
      glyph(c,id,0,0,21,col);
      c.restore();
    }
  }
  function draw(c,v){
    c.save();c.lineJoin='round';c.lineCap='round';
    const age=v.still?12:v.age,t=v.still?0:v.t;
    const source=v.evaluation&&Array.isArray(v.evaluation.items)?v.evaluation.items:[];
    const statuses=Object.keys(palette).filter(id=>source.some(item=>item&&item.status===id));
    drawCached(c,v,'evaluation',observatory);
    const status=v.evaluation&&v.evaluation.status;
    const active=status?['reviewing','evaluating','running','working','analyzing'].includes(status):statuses.length>0;
    const mem=v.memory||{},arrivals=mem.arrivals||(mem.arrivals={});
    // If an assessment is updated in place, only animate newly supplied
    // evidence. Keep known categories visible while a batch arrives.
    for(let id of Object.keys(palette).concat('joined')){
      const present=id==='joined'?statuses.includes('compatible')||statuses.includes('transferable'):statuses.includes(id);
      if(!present)delete arrivals[id];
      else if(v.still||arrivals[id]===undefined||arrivals[id]>age)arrivals[id]=v.still||!mem.painted?0:age;
    }
    mem.painted=true;
    for(let s of [-1,1])card(c,s,t,ease((age-.12-s*.09)/.55),active);
    for(let j=0;j<3;j++){
      let f=fract(t*.37+j/3);oval(c,500,293-f*19,36+39*f,8+11*f,null,alpha(lime,.79*(1-f)),2);
    }
    glow(c,500,214,143,lime,.17);
    const bob=Math.sin(t*2.48)*5;
    const phase=fract(t/6.3);
    J.robot(c,{x:500,y:173+bob+17*(1-ease(age/.54)),role:'supervisor',size:157,t,
      state:active?'reviewing':'waiting',gaze:active?Math.sin(t*1.64)*.89:0,
      pose:active?(phase>.71?'lens':'compare'):'none',color:lime,bob:false,shadow:false});
    comparison(c,t,age,statuses,active,arrivals);
    // Keep the pilot and companion together while they approach the desk.
    const arrive=1-ease(age/1.21),step=Math.abs(Math.sin(age*9))*arrive;
    const x=365+arrive*103,y=653+arrive*76;
    glow(c,735,614,155,orchid,.17,.37);
    oval(c,735,626,113,23,'#070f2199');
    v.cast.draw(c,v,{mode:'vehicle',x:735,y:627,scale:v.mask===6?.43:.50,angle:-36,face:'back',speed:0});
    oval(c,x,y+5,70,15,'#080e23cc');
    v.cast.draw(c,v,{x,y:y-7*step,mode:'standing',face:'back',dog:true,dogAction:arrive>.03?'run':'look',gaze:.52+.36*Math.sin(t*1.21),angle:19,scale:.68,tilt:-step*3});
    c.restore();
  }
  J.scenes.evaluation={draw};
})(window.JT);
