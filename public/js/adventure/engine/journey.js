(function(J){
'use strict';
const blankTree=()=>({branches:[],leaves:[],flowers:[],fruits:[],sprouts:[],status:'searching',hired:false});
const pick=(value,keys)=>{const x={};for(const k of keys)if(value&&Object.prototype.hasOwnProperty.call(value,k))x[k]=value[k];return x};
const analysisKeys='status pagesProcessed pagesTotal pagesWithText experiences skills education elapsed retries local ai areas inconsistency message'.split(' ');
const searchKeys='runId status completed total matches pending errors sources companies activeAgents expanded sector environment message'.split(' ');
const pathKeys='id title sector description evidence'.split(' ');
const unique=(arr)=>{const m=new Map();for(const item of J.array(arr))if(item&&item.id!=null)m.set(String(item.id),{...item,id:String(item.id)});return Array.from(m.values())};
function appendById(old,items){
 const list=old.slice(),ids=new Map(old.map((e,i)=>[String(e.id),i]));
 for(const item of unique(items)){
  const i=ids.get(item.id);
  if(i===undefined)list.push(item);
  else list[i]={...list[i],...item}
 }
 return list
}
class JobTreeJourney extends J.Events{
 constructor(options={}){
  super();const c=typeof options.container==='string'?document.querySelector(options.container):options.container;
  if(!c)throw new Error('Missing JobTree container');this.container=c;
  this.lang=options.language==='es'?'es':'en';this.reduced=options.reducedMotion??(window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)').matches:false);
  this.staticMode=!!options.staticMode;this.noCanvas=false;this.paused=false;this.speed=1;this.time=0;this.age=0;this.scene='';this.pulse=null;this.lastFocus=null;this.focus=null;this.issue=null;this.skipped=false;this.isDemo=!!options.demo;
  this.filters={modalities:[],destination:null};this.draft=[];this.previousCountry='BASE';this.editing=false;this.routes=[];this.page=0;this.route=null;this.angle=0;this.analysis={};this.search={};this.evaluation={items:[]};this.agents={};this.tree=blankTree();this.treeAt=0;
  this.memories={};this.retired=new Set();this.runId=null;this.cast=new J.Cast();this.choreo=new J.Choreography();
  this.ui=new J.Controls(this,options);this.renderer=new J.Renderer(this,this.ui.canvas);
  this.travel=new J.Travel({host:this,panel:this.ui.travel,emit:(name,payload)=>this.receiveTravel(name,payload)});
  this.treeUI=new J.TreeUI({overlay:this.ui.treeLayer,panel:this.ui.treePanel,emit:(n,d)=>this.emit(n,d),invalidate:()=>this.invalidate()});
  if(options.filters)this.setDestination(options.filters);
  this.setScene(options.scene||'travel');if(this.noCanvas)this.fallback()
 }
 still(){return this.reduced||this.staticMode||this.skipped}
 invalidate(){if(this.renderer&&!this.dead)this.renderer.request()}
 refresh(){if(!this.dead){this.ui.refresh();this.invalidate()}}
 view(dt=0){
  this.time+=dt;this.age+=dt;const s=this.scene,t=this.time;
  if(s==='travel'&&this.travel){if(this.still()){this.travel.ride?.stop();this.travel.skip()}this.travelState=this.travel.tick(dt)||this.travel.s}
  const pulse=this.pulse?{...this.pulse,age:t-this.pulse.at}:{name:'',age:999};
  const selected=this.filters.destination;
  const routes=this.routes.slice(this.page*6,this.page*6+6);
  if(s==='upload'||s==='expedition'){
    const memory=this.memories[s]??={};
    this.travel.ride?.update(memory.drive??={},dt);
  }
  const gesture=this.choreo.sample(s,dt,this.still());
  const tree=this.tree.hired?{...this.tree,hiredAge:t-this.treeAt}:this.tree;
  const v={scene:s,t,age:this.age,lang:this.lang,still:this.still(),noCanvas:this.noCanvas,
   filters:this.filters,mask:J.mask(this.filters.modalities)||1,country:selected?selected.code:'BASE',previousCountry:this.previousCountry,gesture,focus:this.focus,
   analysis:this.analysis,search:this.search,agents:this.agents,routes,route:this.route,evaluation:this.evaluation,tree,issue:this.issue,pulse,
   memory:this.memories[s]||(this.memories[s]={}),cast:this.cast,travel:this.travelState,treeUI:this.treeUI,angle:this.angle};
  return v
 }
 signal(name,fields={}){this.pulse={...fields,name,at:this.time};this.invalidate();return this}
 setFocus(id){if(this.focus===id)return;this.focus=id;this.invalidate()}
 setScene(scene){
  if(this.dead||!J.order.includes(scene))return false;
  const old=this.scene;this.reverse=J.order.indexOf(scene)<J.order.indexOf(old);
  if(old!==scene&&old)this.renderer.capture();
  if(old!==scene){
   const sameTree=scene==='results'&&this.memories.results&&this.treeUI.session!=null&&this.treeUI.session===this.search.runId;
   this.age=sameTree?6:0;this.skipped=false;this.focus=null;this.scene=scene;this.travel?.ride?.stop();
   if(!sameTree)this.memories[scene]={};this.choreo.play('01',false);this.issue=null;this.pulse=null;
   // Each scene owns its buffers. Only the results retain a reading position across visits.
   if(old&&old!=='results')delete this.memories[old]
  }
  if(scene==='travel'){this.travel.enter(this.filters,this.lang,this.editing);this.travelState=this.travel.s}
  if(scene==='crossroads')this.locked=false;
  this.ui.enter(old);this.invalidate();
  if(old!==scene)this.emit('scene-changed',{scene,previous:old||null});
  return this
 }
 receiveTravel(name,p={}){
  if(this.dead||this.scene!=='travel')return;
  if(name==='mode-selected'){this.skipped=false;this.ui.transport();this.draft=J.array(p.modalities).slice();this.emit(name,{modalities:this.draft.slice()});this.invalidate();return}
  if(name==='country-selected'){
   this.setDestination(p);this.editing=false;this.draft=[];this.setScene('upload');this.signal('country');this.emit(name,J.copyFilters(this.filters));return
  }
  if(name==='back-requested'&&p.reason==='cancel-edit'){this.editing=false;this.draft=[];this.setScene(this.beforeEdit||'upload')}
  this.emit(name,p);this.invalidate()
 }
 editDestination(){if(this.scene==='travel')return;this.beforeEdit=this.scene;this.editing=true;this.setScene('travel')}
 setDestination(value){
  const f=J.validFilters(value);this.previousCountry=this.filters.destination?this.filters.destination.code:'BASE';
  const changed=JSON.stringify(this.filters)!==JSON.stringify(f);
  this.filters=f;if(changed){this.clearSearch();this.route=null;this.page=0;this.emit('filters-changed',J.copyFilters(f))}
  if(this.scene==='travel'&&this.travel&&this.travel.step==='modes'&&!this.editing)this.travel.enter(f,this.lang,false);
  if(this.scene==='upload')this.ui.buildSummary();
  if(this.scene&&this.scene!=='travel')this.refresh();
  return this
 }
 updateAnalysis(data){
  if(this.dead)return false;
  let a=pick(data,analysisKeys);if(a.areas)a.areas={...this.analysis.areas,...a.areas};
  this.analysis={...this.analysis,...a};if(this.scene==='analysis')this.refresh();return true
 }
 resetAnalysis(){this.analysis={};this.issue=null;this.routes=[];this.page=0;this.route=null;this.clearSearch();return this}
 setRoutes(routes,options={}){
  this.routes=unique(routes).map(r=>pick(r,pathKeys));this.page=0;this.locked=false;
  if(this.scene==='crossroads'){this.ui.routes();this.invalidate()}
  if(options.automatic===true&&this.routes.length===1)this.chooseRoute(this.routes[0].id,true);
  return this
 }
 chooseRoute(id,automatic=false){
  if(this.dead||this.locked||(!automatic&&this.scene!=='crossroads'))return false;
  const i=this.routes.findIndex(v=>v.id===String(id));if(i<0)return false;
  this.locked=true;this.route=this.routes[i];this.page=Math.floor(i/6);
  const n=Math.min(6,this.routes.length-this.page*6);this.angle=n===1?0:2*(i%6)/(n-1)-1;
  this.clearSearch();this.setScene('expedition');this.signal('route',{id:this.route.id});
  this.emit('route-selected',{id:this.route.id,automatic,...J.copyFilters(this.filters)});return true
 }
 turnPage(direction){const next=Math.max(0,Math.min(this.page+direction,Math.ceil(this.routes.length/6)-1));if(this.page!==next){this.page=next;this.focus=null;this.ui.routes();this.invalidate()}}
 retire(){
  if(this.runId!=null)this.retired.add(this.runId);this.runId=null;
 }
 clearSearch(){this.retire();this.search={};delete this.memories.results;this.tree=blankTree();this.evaluation={items:[]};this.agents={};this.issue=null;this.treeAt=0;return this}
 beginSearch(runId,data={}){
  if(runId==null||!String(runId)||this.dead||this.retired.has(String(runId)))return false;
  if(this.runId!==String(runId)){this.clearSearch();this.runId=String(runId)}
  this.search={...this.search,...pick(data,searchKeys),runId:this.runId};this.refresh();return true
 }
 accepts(id){return !this.dead&&(id==null||(!this.retired.has(String(id))&&String(id)===this.runId))}
 updateSearch(data={}){
  const id=data.runId;if(this.dead||id!=null&&this.retired.has(String(id)))return false;
  if(id!=null&&this.runId==null)return this.beginSearch(id,data);
  if(!this.accepts(id))return false;
  const before=this.search.matches;this.search={...this.search,...pick(data,searchKeys)};
  if(data.matches>(before||0))this.signal('found',{count:data.matches-(before||0)});
  if(data.expanded)this.signal('expanded');this.refresh();return true
 }
 setAgentState(role,state,runId){
  if(!J.roles.includes(role)||!J.states.includes(state)||!this.accepts(runId))return false;
  this.agents={...this.agents,[role]:state};if(state==='found')this.signal('found',{role});
  if(this.scene==='expedition')this.refresh();return true
 }
 setEvaluation(data={}){
  if(!this.accepts(data.runId))return false;
  const e=pick(data,['items','title','status','jobId','mandatory','desirable','equivalences','evidence']);
  this.evaluation={...this.evaluation,...e};if(this.scene==='evaluation')this.refresh();return true
 }
 setTree(data={},opts={}){
  if(!this.accepts(opts.runId??data.runId))return false;
  const base=opts.replace?blankTree():this.tree,tree={...base,...pick(data,['status','missing','profile','roots'])};
  for(const k of ['branches','leaves','flowers','fruits','sprouts']){
   if(Array.isArray(data[k]))tree[k]=appendById(base[k]||[],data[k])
  }
  if(data.status==null&&tree.leaves.length)tree.status='ready';
  this.tree=tree;if(this.scene==='results'||this.scene==='expedition'||this.scene==='evaluation')this.refresh();
  return true
 }
 confirmEmployment(confirmed){if(confirmed!==true||this.scene!=='results'||!this.tree.leaves.length||this.tree.hired)return false;
  this.treeUI.skip();this.skipped=false;this.ui.transport();
  this.tree={...this.tree,hired:true};this.treeAt=this.time;this.signal('success');this.refresh();this.emit('employment-confirmed',{confirmed:true,runId:this.runId});return true
 }
 setIssue(code,details={}){
  if(!this.accepts(details.runId)||code&&!J.issues[code])return false;
  this.issue=code||null;if(code)this.signal(code);this.refresh();return true
 }
 back(){
  const from=this.scene;if(from==='travel'){this.travel.back();return}
  if(from==='upload'){this.editDestination();this.emit('back-requested',{from,reason:'edit'});return}
  if(from==='analysis')return this.cancel();
  if(from==='expedition')return this.cancel();
  const target=({crossroads:'upload',evaluation:'expedition',results:this.search.status==='running'?'expedition':'crossroads'})[from];
  if(target)this.setScene(target);this.emit('back-requested',{from,to:target,reason:'back'})
 }
 cancel(){
  const from=this.scene,runId=this.runId,isAnalysis=from==='analysis';
  if(!isAnalysis){this.retire();this.search={...this.search,status:'cancelled'};this.agents={}}
  this.setScene(isAnalysis?'upload':'crossroads');this.setIssue('cancelled');
  this.emit('cancel-requested',{from,runId,task:isAnalysis?'analysis':'search'});return true
 }
 action(name,props={}){this.emit(name,{...J.copyFilters(this.filters),routeId:this.route&&this.route.id,runId:this.runId,scene:this.scene,issue:this.issue,...props})}
 setLanguage(lang){if(!['en','es'].includes(lang)||this.dead)return false;this.lang=lang;if(this.scene==='travel')this.travel.setLanguage(lang);this.ui.translate();this.invalidate();this.emit('language-changed',{language:lang});return this}
 playGesture(id){const ok=this.choreo.play(id,true);if(ok){this.skipped=false;this.ui.transport();this.invalidate()}return ok}
 setSpeed(x){this.speed=Math.min(5,Math.max(.25,Number(x)||1));this.ui.transport();return this}
 setReducedMotion(flag){this.reduced=!!flag;this.skipped=false;this.ui.transport();this.invalidate();return this}
 setStatic(flag){this.staticMode=!!flag;this.skipped=false;this.ui.transport();this.invalidate();return this}
 pause(){this.travel?.ride?.stop(true);this.paused=true;this.renderer.cancel();this.ui.transport();return this}
 resume(){this.paused=false;this.skipped=false;this.renderer.last=0;this.ui.transport();this.invalidate();return this}
 skip(){this.skipped=true;this.renderer.old=null;if(this.scene==='travel')this.travel.skip();if(this.scene==='results')this.treeUI.skip();this.ui.transport();this.invalidate();return this}
 fallback(){this.noCanvas=true;this.ui.fallback();this.refresh()}
 getState(){return {scene:this.scene,language:this.lang,paused:this.paused,reducedMotion:this.reduced,staticMode:this.staticMode,skipped:this.skipped,...J.copyFilters(this.filters),routeId:this.route&&this.route.id,runId:this.runId,issue:this.issue,leafCount:this.tree.leaves.length,renderError:this.renderError||null}}
 destroy(){if(this.dead)return;this.emit('destroyed',{});this.dispose();this.renderer.destroy();this.travel.destroy();this.treeUI.destroy();this.ui.destroy();this.memories={};this.cast=null}
}
J.Journey=window.JobTreeJourney=JobTreeJourney;
window.JobTreeAdapters={toLocal:J.localFilters,toV3:J.legacyFilters,fromV3:J.fromV3,connectV3:J.connectV3,dispatchV3OnRoute:J.legacySearch};
})(window.JT);
