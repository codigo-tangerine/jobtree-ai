(function(J){
'use strict';
const loops={
 travel:['02','26','03','15','29','04','05','09','28'],
 upload:['22','11','28','01','02','24','03','12'],
 analysis:['20','13','02','03','11','29','12','28'],
 crossroads:['21','03','09','27','28','02'],
 expedition:['27','21','02','03','12','11'],
 evaluation:['11','12','03','24','02'],
 results:['20','28','06','01','02','09']
};
J.Choreography=class{
 constructor(){this.last='';this.seq=0;this.play('01',false)}
 play(id,manual=true){
  id=String(id).padStart(2,'0');const item=J.gestures.find(g=>g.id===id);
  if(!item)return false;
  this.clip=item;this.elapsed=0;this.last=id;this.manual=manual;return true
 }
 sample(scene,dt,still){
  this.elapsed+=dt;
  if(this.elapsed>this.clip.duration){
   const bag=loops[scene]||loops.travel;
   let id=bag[(this.seq++*3+Math.floor(this.seq/bag.length))%bag.length];
   if(id===this.last)id=bag[(bag.indexOf(id)+1)%bag.length];
   this.play(id,false)
  }
  const u=still?.52:Math.min(1,this.elapsed/this.clip.duration);
  return {id:still&&!this.manual?'01':this.clip.id,u,weight:1,manual:this.manual}
 }
};
J.clamp=x=>Math.max(0,Math.min(1,x));
J.ease=x=>{x=J.clamp(x);return x*x*(3-2*x)};
J.transition=function(ctx,oldScene,age,reverse,angle){
 if(!oldScene||age>=.52)return;
 const a=J.ease(age/.52),sign=reverse?-1:1;
 ctx.save();ctx.globalAlpha=1-a;
 ctx.translate(-sign*a*(28+angle*130),a*42);ctx.scale(1+.05*a,1+.05*a);
 ctx.drawImage(oldScene,0,0,1000,700);ctx.restore()
};
})(window.JT);
