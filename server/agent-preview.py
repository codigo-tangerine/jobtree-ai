"""Private worker for the local JobTree V5 preview only."""
import hmac
import os
import sys
from pathlib import Path
from http.server import ThreadingHTTPServer

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from api.agent import handler

token = os.environ.pop('JT_LOCAL_WORKER_TOKEN')

# Report phase names only. No queries, CV data, URLs or credentials.
import itertools, functools, threading, urllib.request, importlib
counter = itertools.count()
lock = threading.Lock()
def emit(key, ident, state):
    try:
        with lock:
            print(f"JT {key} {ident} {state}", flush=True)
    except OSError:
        pass

def observe(module, attr, key):
    original = getattr(module, attr)
    @functools.wraps(original)
    def call(*args, **kwargs):
        label = key
        if key == 'http':
            url = getattr(args[1], 'full_url', '') if len(args)>1 else ''
            caller = sys._getframe(1).f_code.co_name
            label = None
            if url.startswith('https://api.asi1.ai/'):
                label = {'express_advice':'advice','review_candidates':'ja','investigate':'chatweb'}.get(caller)
            elif '.supabase.co/rest/v1/rpc/' in url:
                label = {'jobtree_gate':'chatgate','jobtree_express_index':'jd'}.get(url.split('/')[-1])
            if not label:
                return original(*args, **kwargs)
        ident = next(counter)
        emit(label, ident, 'start')
        try:
            result = original(*args, **kwargs)
        except Exception:
            emit(label, ident, 'error')
            raise
        emit(label, ident, 'done')
        return result
    setattr(module, attr, call)
observe(urllib.request.OpenerDirector, 'open', 'http')
for mod, attr, key in [('radar_global','search','radar'),('radar_global','job_chat','chatradar'),
                       ('radar_feeds','expand','feeds'),('radar_feeds','priority_groups','geo'),
                       ('express_batches','search_batch','batch'),('keyword_search','search','kwmatch'),
                       ('radar_chat','discover','verify')]:
    observe(importlib.import_module(mod), attr, key)

# Only the authenticated desktop preview uses these adapters. The deployed
# handler continues to validate the Supabase gate for every Express AI call.
import time, json, collections
local_express=not os.environ.get('JT_GATE','').strip()
local_calls=collections.deque()
local_limit=threading.Lock()

def deployed_index(value,region,mode,variants,progress):
    # The deployed version owns its secret. Send only public search filters,
    # never profile evidence, credentials, user identifiers or saved history.
    from radar_feeds import NoRedirect
    from radar_chat import clean_link
    import express_index
    origin='https://jobtree-ai.vercel.app'
    req=urllib.request.Request(origin+'/api/agent?op=express',
        json.dumps(dict(value=value,region=region,mode=mode,page=0)).encode(),
        {'Content-Type':'application/json','Origin':origin,'Sec-Fetch-Site':'same-origin'})
    try:
        with urllib.request.build_opener(NoRedirect).open(req,timeout=32) as response:
            payload=json.loads(response.read(16000000))
        source=next(s for s in payload['sources'] if s['name']==express_index.NAME)
        if source.get('error'):return [],[express_index.NAME,0,0,source['error']]
        rows=[r for r in payload['rows'] if r.get('indexed') and clean_link(r.get('url',''))]
        if hasattr(progress,'collect'):progress.collect(rows)
        return rows,[express_index.NAME,source.get('read',0),len(rows),'']
    except (OSError,ValueError,KeyError,TypeError,AttributeError,StopIteration) as exc:
        return [],[express_index.NAME,0,0,'HTTP '+str(exc.code) if hasattr(exc,'code') else type(exc).__name__]

if local_express:
    import express_index
    express_index.search=deployed_index
    observe(express_index,'search','jd')

class Worker(handler):
    def allow_express_ai(self,headers):
        if not local_express:return super().allow_express_ai(headers)
        if not os.environ.get('ASI_JOBTREE'):return False
        with local_limit:
            now=time.monotonic()
            while local_calls and local_calls[0]<now-60:local_calls.popleft()
            if len(local_calls)>=12:return False
            local_calls.append(now)
            return True

    def do_POST(self):
        proof = self.headers.get('X-JT-Local-Worker', '')
        if not proof.isascii() or not hmac.compare_digest(proof, token):
            return self.reply(403, {})
        return super().do_POST()

with ThreadingHTTPServer(('127.0.0.1', 0), Worker) as server:
    print(server.server_port, flush=True)
    # Keep lifetime tied to the launcher, including a forcibly closed terminal.
    import _thread
    def watch():
        sys.stdin.buffer.read()
        server.shutdown()
    _thread.start_new_thread(watch, ())
    server.serve_forever()
