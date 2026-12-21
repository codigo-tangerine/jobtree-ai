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
 p.set_default_timeout(3000)
 p.goto('http://127.0.0.1:%d/'%s.server_port)
 for lang,width in [('es',390),('en',1280)]:
  p.set_viewport_size(dict(width=width,height=844))
  for step in [0,1,3]:
   p.evaluate("""([lang,step])=>{language=lang;sampleStep=step;sampleTopics=new Set(['dashboard']);paintSample()}""",[lang,step])
   btn=p.locator('.demoRole .xpWhy')
   assert btn.count()==3
   btn.nth(1).click()
   msg=p.locator('.xpWhyDialog').inner_text()
   assert ('0 → 1 / 2' if step==3 else '0 → 2 / 2') in msg,msg
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
   p.keyboard.press('Escape')
   p.locator('.xpWhyDialog').wait_for(state='detached')
  p.evaluate("""()=>{document.querySelector('main').innerHTML=expressWhy({proof:{excel:{text:'Excel'}}},{title:'Analyst',signals:['excel','query'],same:['excel'],requirement:'3 years of experience with SQL'}, {months:12})}""")
  p.locator('main .xpWhy').click()
  msg=p.locator('.xpWhyDialog').inner_text()
  print(msg)
  assert all(x in msg for x in ['Excel','SQL','24','1/2','2/2'])
  p.locator('.xpWhyDialog button').click()
 b.close()
