/* JobTree Journey · framework-free, offline runtime. Public event callbacks are synchronous. */
(function(root){
'use strict';
const J=root.JT=root.JT||{};
J.scenes=Object.create(null);
J.order=['travel','upload','analysis','crossroads','expedition','evaluation','results'];
J.roles=['explorer','researcher','verifier','geo','training','supervisor'];
J.states=['idle','starting','working','waiting','found','reviewing','completed','retrying','error'];
J.modes=['onsite','hybrid','remote'];
J.array=v=>Array.isArray(v)?v:[];
J.text=(value,lang='en')=>value==null?'':typeof value==='object'?String(value[lang]??value.en??value.es??''):String(value);
J.el=function(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=String(txt);return n};
J.button=function(title,cls,handler,action){
 const b=J.el('button',cls,title);b.type='button';if(action)b.dataset.action=action;
 if(handler)b.addEventListener('click',handler);return b;
};
J.describe=function(el,title){el.setAttribute('aria-label',title);el.title=title;return el};
J.replace=function(node,...children){while(node.firstChild)node.removeChild(node.firstChild);node.append(...children);return node};
J.mask=modes=>J.modes.reduce((n,name,i)=>n+(J.array(modes).includes(name)?(1<<i):0),0);
J.validFilters=function(input){
 const destination=input&&input.destination;
 const item=destination&&J.destinations.find(d=>d.code===destination.code&&d.type===destination.type);
 const modalities=J.modes.filter(k=>J.array(input&&input.modalities).includes(k));
 if(!item||!modalities.length)throw new RangeError('Invalid modalities or destination');
 return {modalities,destination:{type:item.type,code:item.code}};
};
J.copyFilters=f=>({modalities:f.modalities.slice(),destination:f.destination?{...f.destination}:null});
J.localFilters=f=>{
 const {modalities,destination:d}=J.validFilters(f);
 return {modality:modalities.length===3?'':modalities.join('+'),country:d.type==='world'?'':d.type==='region'?d.code:J.destinationLabel(d,'en')};
};
J.legacyFilters=f=>{
 const {modalities,destination:d}=J.validFilters(f);
 return {modalities,modality:modalities.length===3?'all':modalities.join('-'),country:d.type==='world'?null:d.code,international:d.type==='world',destination:d};
};
J.fromV3=function(payload){
 const ids=payload.modalities||(payload.modality==='all'?J.modes:String(payload.modality||'').split('-'));
 const code=payload.international?'WORLD':payload.country;
 return J.validFilters({modalities:ids,destination:payload.destination||{type:code==='WORLD'?'world':String(code).length===2?'country':'region',code}});
};
J.connectV3=function(journey,target=window){
 const bridge=e=>journey.setDestination(J.fromV3(e.detail));
 target.addEventListener('jobtree:express-search',bridge);
 const off=()=>{target.removeEventListener('jobtree:express-search',bridge);journey.disposers.delete(off)};
 journey.disposers.add(off);return off;
};
J.legacySearch=function(journey,target=window){
 // Explicit bridge for old clients. Never dispatch a job query on destination confirmation.
 return journey.on('route-selected',p=>target.dispatchEvent(new CustomEvent('jobtree:express-search',{detail:{...J.legacyFilters(p),routeId:p.id}})));
};
J.Events=class {
 constructor(){this.listeners=new Map();this.disposers=new Set();this.dead=false}
 on(name,fn){
  if(this.dead||typeof fn!=='function')throw new TypeError('Invalid listener');
  if(!this.listeners.has(name))this.listeners.set(name,new Set());
  const list=this.listeners.get(name);list.add(fn);return ()=>list.delete(fn)
 }
 emit(name,data={}){if(this.dead)return;for(const fn of Array.from(this.listeners.get(name)||[]))fn(data)}
 dispose(){this.dead=true;for(const f of this.disposers)f();this.disposers.clear();this.listeners.clear()}
};
if(!Array.prototype.at)Object.defineProperty(Array.prototype,'at',{value:function(i){return this[i<0?this.length+i:i]},configurable:true,writable:true});
if(!Element.prototype.replaceChildren)Element.prototype.replaceChildren=function(...children){J.replace(this,...children)};
if(root.CanvasRenderingContext2D&&!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r=0){
 r=Math.max(0,Math.min(Math.abs(w)/2,Math.abs(h)/2,Array.isArray(r)?r[0]:r));
 this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath();return this
};
})(window);
