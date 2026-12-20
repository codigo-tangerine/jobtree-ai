from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as w:
 b=w.chromium.launch(channel='msedge')
 p=b.new_page(viewport={'width':1370,'height':900})
 p.goto('http://127.0.0.1:4293/')
 p.wait_for_timeout(850)
 p.set_default_timeout(2200)
 p.on('pageerror',lambda e:print(str(e)[:150]))
 for role,task,core in [
  ("Logistics Coordinator","Managed logistics, warehouse operations and inventory control","Logistics Coordinator. Inventory control and warehouse operations."),
  ("Software Engineer","Developed software as a Software Engineer using Python","Software Engineer. Python."),
  ("Analista de datos","Analicé datos con SQL y Excel","Analista de datos. SQL y Excel.")]:
  result=p.evaluate("""([role,task,core])=>{
   const profile={role:[role,'','',expressSkills(core)],mentioned:[],keys:expressSkills(core)};
   attachEvidence(profile,[[{text:task,section:'work',terms:[],pasted:true}]]);
   const base={title:role,company:'Demo',source:'Fixture',excerpt:core,core};
   const run={profile,history:{months:12},rows:new Map([5,2,1].map(n=>[n,{...base,core:core+' '+n+' years of experience.',url:'https://example.org/'+n}]))};
   rankExpress(run);
   return [role,profile.keys,run.rankErrors,run.jobs.map(x=>assessPath(profile,x,run.history).level),run.related.length];
  }""",[role,task,core])
  print(result)
  assert result[2:]==[0,['near','next','future'],0]
