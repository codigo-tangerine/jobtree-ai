import os
from pathlib import Path
os.chdir(Path(__file__).resolve().parent/'public')
import http.server as h,threading,json
from playwright.sync_api import sync_playwright
class H(h.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def end_headers(self):
  self.send_header('Content-Security-Policy',next(x['value'] for group in json.loads(Path('../vercel.json').read_text())['headers'] for x in group['headers'] if x['key']=='Content-Security-Policy'))
  super().end_headers()
s=h.ThreadingHTTPServer(('127.0.0.1',0),H)
s.handle_error=lambda *args:None
threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as w:
 b=w.chromium.launch(channel='msedge')
 p=b.new_page()
 p.on('pageerror',lambda e:print(str(e)[:100]))
 p.on('response',lambda r:print('RPC',r.status) if 'jobtree_learn' in r.url else None)
 p.on('requestfailed',lambda r:print(r.failure) if 'jobtree_learn' in r.url else None)
 p.on('console',lambda m:print(m.text[:230]) if 'supabase' in m.text else None)
 p.goto('http://127.0.0.1:%d/'%s.server_port,wait_until='domcontentloaded')
 p.wait_for_load_state("load")
 for lang in ['es','en']:
  print(p.evaluate("""async lang=>{
   language=lang;
   const rows=await learning36.catalog();
   const run={done:true,profile:{role:['','','',['query','dashboard']]},jobs:[{title:'Analyst',company:'Example',url:'https://example.org',requirement:'SQL and Power BI required',signals:['query','dashboard']}]};
   const fruits=treeLearning(run).filter(x=>x.kind==='fruit');
   const results=fruits.map(x=>[x.key,learning36.match(rows,x).map(y=>y[1])]);
   if(!results.some(([k,x])=>k==='query'&&x.length)||!results.some(([k,x])=>k==='dashboard'&&x.length))throw Error('missing courses');
   showTreeLearning(fruits[0]);return [rows.length,results];
  }""",lang))
  assert p.locator('#xpLearningDetail[open] section a').count()==3
  assert p.evaluate("""async()=>{const r=await learning36.catalog(),x=learning36.match(r,{key:'query'})[0];return !!x&&!learning36.match([[x[0],x[1],x[2],1,60]],{key:'query'}).length&&!learning36.match(r,{name:'PMP'}).length}""")
  p.evaluate("document.querySelector('#xpLearningDetail').close()")
 p.route('**/rpc/jobtree_learn',lambda route:route.abort())
 p.goto('http://127.0.0.1:%d/?test=offline'%s.server_port,wait_until='load')
 p.wait_for_load_state("load")
 assert p.evaluate("""async()=>{const rows=await learning36.catalog();showTreeLearning({title:'SQL',skill:'SQL',key:'query',kind:'fruit',state:'unknown',companies:new Set(),sources:new Map(),resource:{issuer:'Microsoft',name:'SQL',url:'https://learn.microsoft.com/'}});return !rows.length}""")
 assert p.locator('#xpLearningDetail[open] a').count()>=1
 print('Fallback OK')
 b.close()
