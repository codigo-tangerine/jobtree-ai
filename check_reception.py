from pathlib import Path
import os
os.chdir(Path(__file__).resolve().parent/'public')
import http.server as h,threading
from playwright.sync_api import sync_playwright
class H(h.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=h.ThreadingHTTPServer(('127.0.0.1',0),H)
s.handle_error=lambda *args:None
threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as w:
 b=w.chromium.launch(channel='msedge',args=['--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=640,height=320))
 p.on('pageerror',lambda e:print('ERROR',e))
 for lang in ['','en/']:
  folder='world/'+lang+'predio/calle/'
  src=Path(folder+'scene.js').read_text(encoding='utf8')
  src=src.replace('doorPortrait.decode()',"""window.qa={r:interviewRoom,scene,camera,go(x,z,a){px=x;pz=z;yaw=a;},streetFence};doorPortrait.decode()""")
  p.route('**/calle/scene.js*',lambda route:route.fulfill(body=src,content_type='application/javascript'))
  p.goto('http://127.0.0.1:%d/'%s.server_port+folder+'index.html#qa',wait_until='domcontentloaded')
  p.wait_for_timeout(1100)
  print(lang,p.evaluate("""()=>{const {r,go}=qa;
  jobTreeInterviewUI.register=cb=>cb();jobTreeInterviewUI.talk=cb=>cb(true);
  r.near(-3.85,-2).run();r.registerWithLucia();r.near(-3.48,-8.4).run();r.tick(.2);
  go(-3.48,-10,Math.PI);return r.doors}"""))
  p.wait_for_timeout(1600)
  assert p.evaluate("""()=>{const desk=qa.scene.getObjectByName('Lucia desk');return desk.children.length>0&&desk.children.every(o=>qa.camera.layers.test(o.layers))}""")
  print(p.evaluate("""()=>{let n=0,bad=0;qa.scene.traverse(o=>{if(o.isMesh&&o.userData.reception){n++;if(!qa.camera.layers.test(o.layers))bad++}});const r=qa.r;r.near(r.officeX,r.officeZ+.6).run();r.tick(.2);return [n,bad,r.prepared,r.officeOpen]}"""))
  p.wait_for_timeout(800)
  print(p.evaluate("""()=>{const {r,go,streetFence}=qa;r.tick(.2);r.near(r.seatX,r.seatZ).run();
  for(let z=r.seatZ;z<-5.1;z+=.04){go(r.officeX,z,Math.PI);if(streetFence(r.officeX,z+.04))throw Error('stuck '+z)}
  go(r.officeX,r.passZ+.26,0);if(!streetFence(r.officeX,r.passZ+.23))throw Error('entry');
  const action=r.near(-4.1,-5);action.run();return [action.key,r.registered,streetFence(r.officeX,r.passZ+.23)]}"""))
  assert p.evaluate("qa.r.registered")
  p.unroute('**/calle/scene.js*')
 b.close()
