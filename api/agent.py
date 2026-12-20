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

import threading,career_agent,express_history,radar_global,radar_feeds
from urllib.error import HTTPError,URLError
from skills_service import SKILL_NAMES
ROLES=['data', 'science', 'ml', 'analytics', 'auto', 'ai', 'arch', 'impl', 'process', 'product', 'change', 'success']
express_slots=threading.BoundedSemaphore(2)
class SearchProgress:
    def __init__(self,send):
        self.send=send
        self.lock=threading.Lock()
        self.active={}
        self.finished=0
        self.last=0
        self.closed=False

    def stream_rows(self,classify):
        self.classify=classify
        self.pending={}
        self.stop_stream=threading.Event()
        def publish():
            while not self.stop_stream.wait(5):
                with self.lock:
                    if self.closed:return
                    rows=list(self.pending.values())
                    self.pending.clear()
                    self.send(dict(partial=rows))
        threading.Thread(target=publish,daemon=True).start()

    def collect(self,rows):
        if not hasattr(self,'pending'):return
        with self.lock:
            if self.closed:return
            for row in rows:
                if row.get('url'):
                    self.pending[row['url']]=dict(row,branch=self.classify(row['title']))

    def phase(self,level):
        with self.lock:
            self.level=level
            self.emit()

    def plan(self,total):
        self.total=total
        self.emit()

    def emit(self):
        names=list(dict.fromkeys(self.active.values()))
        self.send(dict(progress=dict(level=getattr(self,"level",None),total=self.total,finished=self.finished,active=len(self.active),sources=names)))
        self.last=time.monotonic()

    def track(self,key,fn,*args):
        token=object()
        with self.lock:
            if not self.closed:
                kind=key.split(':')[0]
                self.active[token]=radar_feeds.NAMES.get(kind,kind)
                if self.finished==0 and len(self.active)<=3 or time.monotonic()-self.last>.12:self.emit()
        try:return fn(*args)
        finally:
            with self.lock:
                if not self.closed:
                    self.active.pop(token,None)
                    self.finished+=1
                    if self.finished==self.total or time.monotonic()-self.last>.12:self.emit()

    def close(self):
        with self.lock:
            self.closed=True
            if hasattr(self,'stop_stream'):self.stop_stream.set()

class handler(BaseHTTPRequestHandler):
    def allow_express_ai(self,headers):
        return gate(headers,'tree')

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
    def express(self):
        if self.headers.get_content_type()!='application/json':
            return self.reply(403,{})
        try:
            n=int(self.headers.get('Content-Length','0'))
            if not 0<n<=1024:raise ValueError()
            payload=json.loads(self.rfile.read(n))
            value=payload['value']
            if not isinstance(value,str):raise ValueError()
        except (KeyError,TypeError,ValueError):return self.reply(400,{})
        if not express_slots.acquire(False):return self.reply(429,{})
        try:
            if not re.fullmatch('[A-Za-z -]{3,60}',value):return self.reply(400,{})
            region=payload.get('region','')
            mode=payload.get('mode','')
            if region not in ('','Argentina') and region not in radar_global.countries and region not in radar_global.AREAS:return self.reply(400,{})
            if mode not in ('','remote','hybrid','onsite','onsite+hybrid','onsite+remote','hybrid+remote'):return self.reply(400,{})
            paths=payload.get('paths',{})
            if not isinstance(paths,dict) or set(paths)-{'parallel','step','functions'}:return self.reply(400,{})
            for kind,terms in paths.items():
                if kind=='functions':
                    if not isinstance(terms,list) or len(terms)>4 or any(not isinstance(t,str) or not re.fullmatch('[A-Za-zÁÉÍÓÚÜÑáéíóúüñ -]{5,70}',t) for t in terms):return self.reply(400,{})
                    continue
                if not isinstance(terms,list) or len(terms)>2 or any(not isinstance(t,str) or not re.fullmatch('[A-Za-z][A-Za-z -]{2,54}',t) for t in terms):return self.reply(400,{})
            extra=payload.get('extra',[])
            if not isinstance(extra,list) or len(extra)>3 or any(not isinstance(t,str) or not re.fullmatch('[A-Za-zÁÉÍÓÚÜÑáéíóúüñ -]{3,60}',t) for t in extra):return self.reply(400,{})
            page=payload.get('page',0)
            if type(page)!=int or not 0<=page<=500:return self.reply(400,{})
            streaming=self.headers.get('Accept')=='application/x-ndjson'
            progress=None
            if streaming:
                self.send_response(200)
                self.send_header('Content-Type','application/x-ndjson')
                self.send_header('Cache-Control','no-store')
                self.send_header('Connection','close')
                self.end_headers()
                self.close_connection=True
                def send(data):
                    try:
                        self.wfile.write(json.dumps(data).encode()+b'\n')
                        self.wfile.flush()
                    except OSError:pass
                progress=SearchProgress(send)
            try:
                from express_batches import search_batch
                result=search_batch(value,region,mode,page,progress,payload.get('aiTraining') is True,extra,payload.get('semantic') is True,paths)
            except Exception:
                if streaming:
                    progress.close()
                    return send(dict(failed=True))
                raise
            finally:
                if progress:progress.close()
            if streaming:return send(result)
            return self.reply(200,result)
        except Exception:return self.reply(503,{})
        finally:express_slots.release()

    def do_POST(self):
        h=self.headers
        if h.get('Origin')!='https://'+h.get('Host','') or h.get('Sec-Fetch-Site')!='same-origin':
            return self.reply(403,{})
        try:
            n=int(h.get('Content-Length','0'))

            op=parse_qs(urlsplit(self.path).query)['op'][0]
            if op not in ('visit','chat','recommend','skills','review-jobs','career-order','coach','express','express-ai','discover'):raise ValueError()
            if h.get_content_type()!='application/json':raise ValueError()
            if op=='express':return self.express()
            self.path='/api/'+op
            coaching,reviewing,ranking,skills,chat,express_ai=[op==k for k in ('coach','review-jobs','career-order','skills','chat','express-ai')]
            if op=='visit':
                if not 1<=n<=256:raise ValueError()
                obj=json.loads(self.rfile.read(n))
                if obj.get('external') is not True or not re.fullmatch('[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}',obj['id']):raise ValueError()
                return self.reply(200,dict(ok=gate(h,'visited',obj['id'])))
            if not 1<=n<=(225000 if reviewing else 20000 if coaching else 32768 if chat else 160000 if express_ai else 12000 if skills else 2048):raise ValueError()
            obj=json.loads(self.rfile.read(n))
            if express_ai:
                signals=obj['signals']
                if not isinstance(signals,list) or not 1<=len(signals)<=len(career_agent.EXPRESS_TERMS):raise ValueError()
                if any(not isinstance(item,dict) or set(item)!={'label','dated'} or item['label'] not in career_agent.EXPRESS_TERMS or type(item['dated'])!=bool for item in signals):raise ValueError()
                context=express_history.validate_context(obj.get('context',[]),len(signals))
                review=obj.get('review')
                if review is not None:career_agent.validate_review(review)
                obj=dict(task='express',region='')
            if coaching:
                profile=career_agent.guidance_input(obj)
                obj=dict(task='coach',region='')
            if reviewing:
                if not isinstance(obj,dict):raise ValueError()
                payload=career_agent.review_input(obj,{**SKILL_NAMES,**career_agent.TAGS})
                obj=dict(task='review',region='')
            if ranking:
                career_agent.validate(obj,{**SKILL_NAMES,**career_agent.TAGS})
                obj=dict(roles=obj['roles'],tags=obj['tags'],task='rank',region='')
            q=obj['task'].strip()
            selected=obj.get('boards',[])
            page=obj.get('batch',0)
            if type(page)!=int or not 0<=page<=150 or not isinstance(selected,list) or len(selected)>6 or any(k not in radar_feeds.ALL or not radar_feeds.ALL[k][2] for k in selected):raise ValueError()
            r=obj['region']
            p=obj.get('persona','')
            if chat:radar_chat.validate(obj)
            hints=obj.get('hints',[])
            if not isinstance(hints,list) or len(hints)>6 or any(k not in ROLES for k in hints):raise ValueError()
            if not chat and not (1 if self.path=='/api/discover' else 3)<=len(q)<=(1800 if skills else 200) or r not in radar_global.regions or obj.get('workMode','') not in radar_global.modes or p not in ('','starter','switcher','expert'):raise ValueError()
        except Exception:return self.reply(400,{})
        if re.search(r'@|https?://|\d{7,}',q):return self.reply(422,{})
        if self.path=='/api/discover':
            import keyword_search
            if not keyword_search.tokens(q):return self.reply(400,{})
            if not express_slots.acquire(False):return self.reply(429,{})
            try:
                result=keyword_search.search(q,r,obj.get('workMode',''),selected,page)
                return self.reply(200,dict(tree=result,items=[]))
            except Exception:return self.reply(503,{})
            finally:express_slots.release()

        try:
            if op=='recommend' and obj.get('tree') is not True:return self.reply(400,{})
            activity=op if op in ('skills','chat') else 'tree'
            for _ in range(5 if coaching else 1):
                if not (self.allow_express_ai(h) if express_ai else gate(h,activity)):return self.reply(429,{})
            if express_ai:
                try:
                    if review is not None:
                        result=career_agent.review_candidates(signals,context,review,credential(),build_opener(NoRedirect))
                    else:result=career_agent.express_advice(signals,credential(),build_opener(NoRedirect),context)
                except HTTPError as exc:
                    return self.reply(503 if exc.code>=500 else 424,dict(error='provider_'+str(exc.code)))
                except TimeoutError:return self.reply(504,dict(error='timeout'))
                except URLError:return self.reply(503,dict(error='network'))
                except (TypeError,KeyError,IndexError,ValueError):return self.reply(502,dict(error='format'))
                return self.reply(200,result)
            if coaching:
                api_key=credential()
                self.send_response(200)
                self.send_header('Content-Type','application/x-ndjson')
                self.send_header('Cache-Control','no-store')
                self.send_header('Connection','close')
                self.end_headers()
                self.close_connection=True
                def send_stage(data):
                    self.wfile.write((json.dumps(data)+'\n').encode())
                    self.wfile.flush()
                def progress(data):
                    send_stage(data)
                try:
                    result=career_agent.guide(profile,api_key,lambda:build_opener(NoRedirect),progress)
                    send_stage(result)
                except (BrokenPipeError,ConnectionError):pass
                except Exception:send_stage(dict(failed=True))
                return
            if reviewing:
                return self.reply(200,career_agent.review(payload,credential(),build_opener(NoRedirect)))
            if ranking:
                return self.reply(200,dict(order=career_agent.rerank(obj,SKILL_NAMES,credential(),build_opener(NoRedirect))))
            if skills:
                return self.reply(200,dict(skills=interpret_skills(q)))
            mode=obj.get('workMode','')
            filtered=bool(q in career_agent.ROLES or mode or r or selected or page or radar_global.video.search(arbol.norm(q)) or arbol.norm(q) in radar_global.by_title or arbol.norm(q)+'s' in radar_global.by_title or 'logistic' in arbol.norm(q))
            if chat and obj['mode']=='jobs' and filtered:
                return self.reply(200,radar_global.job_chat(obj))
            if not skills and not chat and obj.get('tree') is True and filtered:
                return self.reply(200,dict(items=[],tree=radar_global.search(q,r,mode,selected,page)))
            if chat:
                return self.reply(200,radar_chat.investigate(obj,credential(),build_opener(NoRedirect)))
            if obj.get('tree') is True:
                base=arbol.generate(q,r,credential(),build_opener(NoRedirect))
                tree=radar_global.search(q,r,mode,selected,page,base)
                return self.reply(200,dict(items=[],tree=tree))
            return self.reply(400,{})
        except Exception:return self.reply(503,{})