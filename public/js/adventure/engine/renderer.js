(function(J){
'use strict';
/* One scheduler per journey. Work and UI events are entirely independent from rendering. */
J.Renderer=class{
 constructor(owner,canvas){
  this.owner=owner;this.canvas=canvas;this.scale=Math.min(1.55,Math.max(.8,(window.devicePixelRatio||1)));
  this.stopped=false;this.frame=0;this.last=0;this.prevDraw=0;this.slow=0;this.samples=[];this.stats={frames:0,skips:0,paintMs:0};
  this.loop=now=>{this.frame=0;if(owner.dead||document.hidden)return;const delta=this.last?now-this.last:0;
   if(delta&&delta<(this.low?31:14)){this.request();return}
   this.last=now;
   if(!owner.still()&&!owner.paused&&delta>0&&delta<220){
    const scene=owner.scene;
    if(this.scene!==scene){this.scene=scene;this.block=[]}
    this.block.push(delta);
    if(this.block.length===16){
     const mean=this.block.reduce((a,b)=>a+b,0)/16;this.block.length=0;
     // Include raster/compositor time: paint() alone misses the cost on software renderers.
     if(mean>34&&!this.economy){this.economy=true;this.resize()}
    }
   }
   this.paint(owner.paused||owner.still()?0:Math.min(delta*.001,.12)*owner.speed);
   if(!owner.paused&&!owner.still()&&!owner.noCanvas)this.request()
  };
  try{this.ctx=canvas.getContext('2d',{alpha:false})}catch(_){this.ctx=null}
  if(!this.ctx)owner.noCanvas=true;
  this.visible=()=>{this.cancel();if(!document.hidden){this.last=0;this.request()}};
  document.addEventListener('visibilitychange',this.visible);
  const resize=()=>{const w=canvas.clientWidth||1000;this.ideal=Math.min(1.6,Math.max(.62,w*(window.devicePixelRatio||1)/1000));this.scale=this.ideal*(this.low?.65:this.economy?.74:1);this.request()};
  this.resize=resize;
  if(window.ResizeObserver){this.ro=new ResizeObserver(resize);this.ro.observe(canvas)}else window.addEventListener('resize',resize);
  resize()
 }
 request(){if(!this.frame&&!this.owner.dead&&!document.hidden)this.frame=requestAnimationFrame(this.loop)}
 cancel(){if(this.frame)cancelAnimationFrame(this.frame);this.frame=0}
 capture(){
  if(!this.ctx||this.owner.still()||this.owner.paused||!this.stats.frames)return;
  const c=document.createElement('canvas');c.width=this.canvas.width;c.height=this.canvas.height;
  const a=c.getContext('2d');if(a){a.drawImage(this.canvas,0,0);this.old=c}
 }
 paint(dt){
  const j=this.owner;if(j.dead)return;
  const start=performance.now(),v=j.view(dt),c=this.ctx;
  if(!c||j.noCanvas)return;
  const w=Math.round(1000*this.scale/10)*10;
  if(this.canvas.width!==w){this.canvas.width=w;this.canvas.height=w*.7}
  c.setTransform(w/1000,0,0,w/1000,0,0);c.save();
  try{
   c.fillStyle='#101326';c.fillRect(0,0,1000,700);
   J.scenes[v.scene].draw(c,v);
   if(v.issue&&J.drawIssue)J.drawIssue(c,v);
   if(this.afterPaint)this.afterPaint(v);
   if(this.old&&!v.still&&v.age<.52)J.transition(c,this.old,v.age,j.reverse,v.angle);else this.old=null;
  }catch(e){console.error('JobTree canvas',e);j.renderError=String(e);j.noCanvas=true;j.fallback()}
  finally{c.restore()}
  const ms=performance.now()-start;this.stats.frames++;this.stats.paintMs+=ms;
  if(this.prevDraw&&start-this.prevDraw<300&&dt>0){
   this.samples.push(start-this.prevDraw);if(this.samples.length>120)this.samples.shift()
  }
  this.prevDraw=start;
  this.slow=Math.max(0,Math.min(30,this.slow+(ms>21?2:-1)));
  if(this.slow>=20&&!this.low){this.low=true;this.resize()}
 }
 measure(){return {...this.stats,fps:this.samples.length?1000*this.samples.length/this.samples.reduce((a,b)=>a+b,0):null,scale:this.scale,limited:!!(this.low||this.economy)}}
 destroy(){this.cancel();document.removeEventListener('visibilitychange',this.visible);if(this.ro)this.ro.disconnect();else window.removeEventListener('resize',this.resize);this.old=null;this.canvas.width=1;this.canvas.height=1;this.ctx=null}
};
})(window.JT);
