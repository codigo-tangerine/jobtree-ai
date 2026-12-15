import os, sys, json, re, time, hmac
from pathlib import Path
from http.server import BaseHTTPRequestHandler
from urllib.parse import parse_qs,urlsplit
from urllib.request import Request,build_opener
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import arbol, radar_chat
from skills_service import credential,interpret_skills,NoRedirect

def gate(headers,activity,visitor=''):
    key=os.environ['JT_GATE'].strip()
    def tag(value):
        return hmac.digest(key.encode(),value.encode(),'sha256').hex()
    ip=headers.get('x-vercel-forwarded-for') or headers.get('x-forwarded-for','unknown')
    data=dict(proof=key,ip_tag=tag(str(int(time.time()//3600))+'|'+ip.split(',')[0].strip()),activity=activity,visitor=tag('visit|'+visitor) if visitor else '')
    req=Request('https://dtcczgogkgpvqiukgoff.supabase.co/rest/v1/rpc/jobtree_gate',json.dumps(data).encode(),{'apikey':os.environ['JT_PUBLISHABLE'].strip(),'Content-Type':'application/json'})
    with build_opener(NoRedirect).open(req,timeout=6) as res:
        return json.load(res) is True

class handler(BaseHTTPRequestHandler):
    def log_message(self,*args):pass
    def reply(self,status,data):
        payload=json.dumps(data,ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header('Cache-Control','private, no-store')
        self.send_header('Content-Type','application/json; charset=utf-8')
        self.send_header('Content-Length',str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)
    def do_GET(self):self.reply(405,{})
    def do_POST(self):
        h=self.headers
        if h.get('Origin')!='https://'+h.get('Host','') or h.get('Sec-Fetch-Site')!='same-origin':
            return self.reply(403,{})
        try:
            n=int(h.get('Content-Length','0'))
            if not 1<=n<=32768 or h.get_content_type()!='application/json':raise ValueError()
            obj=json.loads(self.rfile.read(n).decode())
            op=parse_qs(urlsplit(self.path).query)['op'][0]
            if not isinstance(obj,dict):raise ValueError()
            if op=='visit':
                if obj.get('external') is not True or not re.fullmatch('[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}',obj['id']):raise ValueError()
            else:
                q=obj['task'].strip()
                region=obj['region']
                if region not in ('','US','Argentina','LATAM','Otra LATAM','Exterior','none'):raise ValueError()
                if op=='chat':
                    obj={k:obj[k] for k in ('task','region','lang','mode','history')}
                    radar_chat.validate(obj)
                elif not 3<=len(q)<={'skills':1800,'recommend':200}[op] or re.search(r'@|https?://|\d{7,}',q,re.I):raise ValueError()
        except Exception:return self.reply(400,{})
        try:
            if op=='visit':return self.reply(200,dict(ok=gate(h,'visited',obj['id'])))
            if not gate(h,'tree' if op=='recommend' else op):return self.reply(429,{})
            opener=build_opener(NoRedirect)
            if op=='recommend':data=dict(items=[],tree=arbol.generate(q,region,credential(),opener))
            elif op=='skills':data=dict(skills=interpret_skills(q))
            else:data=radar_chat.investigate(obj,credential(),opener)
        except Exception:return self.reply(503,{})
        return self.reply(200,data)
