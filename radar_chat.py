"""Bilingual web research. No PDF, account information or persistent transcripts."""
import datetime as dt
import json,re
from urllib.parse import urlsplit,parse_qsl,urlencode
from urllib.request import Request

def clean_link(url):
    if len(url)>2048 or re.search(r'[\s\\\x00-\x1f]',url):return
    try:
        p=urlsplit(url)
        host=(p.hostname or '').lower()
        if p.scheme!='https' or p.username is not None or p.port not in (None,443):return
        if not re.fullmatch(r'(?:[a-z0-9-]+\.)+[a-z]{2,63}',host):return
        if host.endswith(('.localhost','.local','.internal','.invalid','.example','.test')):return
        args=[(k,v) for k,v in parse_qsl(p.query,keep_blank_values=True) if not k.lower().startswith(('utm_','gclid','fbclid'))]
        return p._replace(netloc=host,query=urlencode(args),fragment='').geturl()
    except ValueError:return

def parse_response(data):
    searched=False
    lines=[]
    links={}
    def add(url):
        link=clean_link(url)
        if link and link.rstrip('/') not in links and len(links)<8:
            links[link.rstrip('/')]=link
    for part in data.get('output',[]):
        if part.get('type')=='web_search_call' and part.get('status')=='completed':
            searched=True
            for source in (part.get('action') or {}).get('sources') or []:
                if isinstance(source,dict) and source.get('url'):add(source['url'])
        if part.get('type')!='message':continue
        for block in part.get('content',[]):
            if block.get('type')!='output_text':continue
            lines.append(block['text'])
            for note in block.get('annotations',[]):
                if note.get('type')=='url_citation' and note.get('url'):add(note['url'])
    answer='\n'.join(lines).strip()
    if not answer:raise ValueError('empty')
    if answer:
        for url in re.findall(r"""https://[^\s<>"'\]\)]+""",answer):
            add(url.rstrip('.,;:'))

    return dict(answer=answer[:6000],searched=searched,links=list(links.values()),
                checked=dt.datetime.now(dt.timezone.utc).isoformat(),tokens=data.get('usage',{}).get('total_tokens'))

def validate(obj):
    mode=obj['mode']
    lang=obj['lang']
    history=obj['history']
    if mode not in ('jobs','study','chat') or lang not in ('es','en') or not isinstance(history,list) or len(history)>3:raise ValueError()
    for turn in history:
        if not isinstance(turn,list) or len(turn)!=2 or any(not isinstance(s,str) or len(s)>1200 for s in turn):raise ValueError()
    q=obj['task'].strip()
    if not 1<=len(q)<=600:raise ValueError()
    if any(re.search(r'@|https?://|\d{7,}',s,re.I) for s in [q]+[t[0] for t in history]):raise ValueError()

def investigate(obj,key,opener):
    es=obj['lang']=='es'
    lang='Spanish' if es else 'English'
    category={'jobs':'current job openings on employer career pages','study':'courses or study programs on official provider pages','chat':'career advice'}[obj['mode']]
    region={'':'worldwide','US':'United States','none':'worldwide','Otra LATAM':'Latin America outside Argentina','Exterior':'outside Latin America'}.get(obj['region'],obj['region'])
    context='\n'.join(f'User: {q}\nAssistant: {a[:450]}' for q,a in obj['history'])
    task=obj['task']
    prompt=f"Search the web for the latest {category} matching {task} ({region}). Give full official HTTPS links. If search fails suggest specific relevant public catalog URLs for independent verification. Reply in {lang}."
    if obj['mode']=='chat':
        prompt=f"Give career guidance in {lang}. Search the web for current facts and include direct HTTPS sources. Question: {task}"
    if context:prompt+='\nEarlier context for follow-up questions only:\n'+context
    body=dict(model='asi1-mini',input=prompt,max_output_tokens=650,
              tools=[dict(type='web_search',search_context_size='medium')],store=False)
    req=Request('https://api.asi1.ai/v1/responses',data=json.dumps(body).encode(),
                headers={'Content-Type':'application/json','Authorization':'Bearer '+key})
    result=dict(searched=False,links=[],answer='')
    try:
        with opener.open(req,timeout=32) as response:
            result=parse_response(json.load(response))
    except Exception:
        if obj['mode']=='chat':raise
    result['checked']=dt.datetime.now(dt.timezone.utc).isoformat()
    direct,count=[],0
    if obj['mode']!='chat':
        direct=discover(obj,result['links'])
        if direct:
            result['answer']=('Páginas consultadas por JobTree. Revisá vigencia, requisitos y costos en la fuente.' if es else 'Pages visited by JobTree. Check availability, requirements and fees at the source.')
            result['links']=[]
        elif not (result['searched'] and result['links']):
            result['links']=[]
            result['answer']=('No encontré páginas que pudiera comprobar. Probá otra denominación o región.' if es else 'No pages could be confirmed. Try another title or region.')
        else:
            result['answer']=('Enlaces de la búsqueda sin verificación directa.' if es else 'Search links without direct verification.')
    elif not result['searched']:
        result['links']=[]
        if 'web-search(' in result['answer']:result['answer']='Sin búsqueda confirmada.' if es else 'No confirmed search.'
    if obj['mode']!='chat' and not direct:
        alternatives,count=lookup(obj)
        result['alternatives']=alternatives
    result.update(direct=direct,feeds=count,checked=dt.datetime.now(dt.timezone.utc).isoformat())
    return result

from concurrent.futures import ThreadPoolExecutor
from urllib.request import urlopen
import unicodedata,time

cache={}
def read_feed(url):
    old=cache.get(url)
    if old and time.monotonic()-old[0]<600:return old[1]
    with urlopen(url,timeout=6) as resp:
        data=json.loads(resp.read(5500000))
    if len(cache)>=32:cache.pop(next(iter(cache)))
    cache[url]=(time.monotonic(),data)
    return data

def words(text):
    text=unicodedata.normalize('NFKD',text.lower()).encode('ascii','ignore').decode()
    mapping={'logistica':'logistics','analista':'analyst','datos':'data','cientifico':'scientist','ingeniero':'engineer','ingeniera':'engineer','proyectos':'project','operaciones':'operations','gerente':'manager','ventas':'sales','automatizacion':'automation','desarrollador':'developer','finanzas':'finance','compras':'procurement'}
    stop=set('de la las los en el un una con como quiero para trabajar trabajo busca buscar puestos vacantes ofertas cursos gratuitos gratis curso formacion empleos empleo actuales que del por hay solo sobre dame mas usa unidos estados argentina espanol ingles remoto online learn microsoft training free find job jobs listings current vacancies courses course search web the for with and from please in of an to me now us'.split())
    return list(dict.fromkeys(mapping.get(w,w) for w in re.findall('[a-z0-9]+',text) if len(w)>1 and w not in stop and not w.isdigit()))

def lookup(obj):
    if obj['mode']=='chat':return [],0
    terms=words(obj['task'])
    if len(terms)<2:
        for q,_ in reversed(obj['history']):terms+=words(q)
    terms=list(dict.fromkeys(terms))[:14]
    if not terms:return [],0
    study=obj['mode']=='study'
    if study:
        params={'search':' '.join(terms[:7]),'locale':'es-es' if obj['lang']=='es' else 'en-us','scope':'Learn','$top':12,'$filter':"category eq 'Training'"}
        sources={'Microsoft Learn':'https://learn.microsoft.com/api/search?'+urlencode(params)}
    else:
        sources={k:'https://boards-api.greenhouse.io/v1/boards/'+k+'/jobs' for k in ('flexport','stripe','andurilindustries','canonical','scaleai')}
    def get(pair):
        name,url=pair
        try:
            data=read_feed(url)
            return name,data['results' if study else 'jobs']
        except Exception:return name,None
    ranked={}
    count=0
    with ThreadPoolExecutor(5) as pool:
        for name,rows in pool.map(get,sources.items()):
            if rows is None:continue
            count+=1
            for row in rows:
                link=clean_link(row.get('url' if study else 'absolute_url',''))
                if not link:continue
                loc='' if study else row.get('location',{}).get('name','')
                title=row['title']
                hit=set(terms)&set(words(title))
                if not hit:continue
                if study and '/training/' not in link:continue
                if not study:
                    us=bool(re.search(r'United States|\bUSA?\b|, [A-Z]{2}\b|New York|San Francisco|Seattle|Chicago|Los Angeles|Austin|Atlanta|Boston',loc))
                    ar='Argentina' in loc or 'Buenos Aires' in loc
                    latam=ar or bool(re.search('LATAM|Mexico|Brazil|Colombia|Chile|Latin America',loc,re.I))
                    if obj['region'] and not {'US':us,'Argentina':ar,'LATAM':latam,'Otra LATAM':latam and not ar,'Exterior':not latam,'none':not loc}.get(obj['region']):continue
                score=sum(1/(1+terms.index(w)*.12) for w in hit)
                label=' · '.join(filter(None,[title,name,loc]))
                ranked[link]=(score,label)
    return [[label,url] for url,(_,label) in sorted(ranked.items(),key=lambda x:-x[1][0])[:5]],count

def discover(obj,urls):
    """Filter web search hits, then open public pages with Radar's reader."""
    from radar_reader import Reader
    import xml.etree.ElementTree as ET
    terms=set(words(obj['task']))
    if len(terms)<2 and obj['history']:terms.update(words(obj['history'][-1][0]))
    if not terms:return []
    candidates=dict.fromkeys(urls[:4])
    query=obj['task']+(' jobs careers' if obj['mode']=='jobs' else ' courses training')
    if obj['region'] not in ('','none'):query+=' '+obj['region']
    if len(words(obj['task']))<2 and obj['history']:query+=' '+obj['history'][-1][0][:160]
    try:
        req=Request('https://www.bing.com/search?'+urlencode({'format':'rss','q':query}),headers={'User-Agent':'JobTreeAI/1.0'})
        with urlopen(req,timeout=4) as response:raw=response.read(350000)
        if b'<!DOCTYPE' not in raw.upper():
            for item in ET.fromstring(raw).findall('./channel/item'):
                link=clean_link(item.findtext('link') or '')
                if link and len(terms & set(words(link+' '+(item.findtext('title') or ''))))>=min(2,len(terms)):
                    candidates[link]=None
    except Exception:pass
    def verify(group):
        reader=Reader()
        hits=[]
        for link in group[:2]:
            try:
                page=reader.read(link)
                label=page['title']
                sample=label+' '+page['text'][:6000]
                matches=terms & set(words(sample))
                if len(matches)<min(2,len(terms)):continue
                if not re.search(r'career|job|vacan|empleo|puesto|trabaj|apply|hiring' if obj['mode']=='jobs' else r'cours|learn|training|estudi|curso|formaci|certifi|program',sample,re.I):continue
                url=clean_link(page['url'])
                if url:
                    chunks=re.split(r'(?<=[.!?]) +',page['text'][:8000])
                    excerpt=max(chunks,key=lambda t:len(terms & set(words(t))))[:230]
                    hits.append((len(matches),label[:140]+' · '+urlsplit(url).hostname,url,excerpt))
            except Exception:continue
        return hits
    groups={}
    for link in candidates:
        groups.setdefault(urlsplit(link).hostname,[]).append(link)
    found={}
    with ThreadPoolExecutor(4) as pool:
        for hits in pool.map(verify,list(groups.values())[:4]):
            for score,label,url,excerpt in hits:found[url]=(score,label,excerpt)
    return [[label,url,excerpt] for url,(_,label,excerpt) in sorted(found.items(),key=lambda x:-x[1][0])[:5]]
