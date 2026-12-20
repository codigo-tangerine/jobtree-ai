"""Bounded, read-only local search across public feeds. No user text or keys in requests."""
import radar_geo
import datetime as dt, time, json, re, ssl, threading, hashlib, html, os
from concurrent.futures import ThreadPoolExecutor,as_completed
from pathlib import Path
from urllib.request import build_opener, Request, HTTPSHandler,HTTPRedirectHandler
from urllib.error import HTTPError
from urllib.parse import urlsplit,urlencode
import xml.etree.ElementTree as ET
from radar_chat import clean_link
from radar_global import countries,norm,work_mode,relevant
from requirements_tree import requirements
from arbol import BOARDS,region_ok

DATA=json.loads((Path(__file__).parent/'radar_data/sources.json').read_text(encoding='utf8'))
ALL=DATA['companies']
iso3=json.loads((Path(__file__).parent/'radar_data/iso3.json').read_text())
DIRECT={}
for iso,country in countries.items():
    if iso in iso3:
        DIRECT['amazon'+iso]=('Amazon','https://www.amazon.jobs/en/search.json?'+urlencode({'normalized_country_code[]':iso3[iso],'result_limit':100}))
    DIRECT['pepsi'+iso]=('PepsiCo','https://www.pepsicojobs.com/api/jobs?'+urlencode({'location':country}))
DIRECT['amazonAll']=('Amazon','https://www.amazon.jobs/en/search.json?result_limit=100')
DIRECT['pepsiAll']=('PepsiCo','https://www.pepsicojobs.com/api/jobs')
ALL.setdefault('greenhouse:anthropic',['Anthropic','https://www.anthropic.com/careers/jobs',True,True])
FEATURED={}
for vendor,names,base in [
    ('greenhouse','Discord Reddit Pinterest Dropbox GitLab Coinbase Twilio Cloudflare Roblox MongoDB Okta Affirm Elastic Lyft Datadog RiotGames RockstarGames','https://job-boards.greenhouse.io/'),
    ('smartrecruiters','HmGroup WesternDigital Continental ServiceNow Experian Deloitte6 McDonaldsCorporation Veolia','https://jobs.smartrecruiters.com/')
]:
    for name in names.split():
        slug=name.lower() if vendor=='greenhouse' else name
        key=vendor+':'+slug
        label={'HmGroup':'H&M Group','WesternDigital':'Western Digital','Deloitte6':'Deloitte','McDonaldsCorporation':"McDonald's Corporation",'RiotGames':'Riot Games','RockstarGames':'Rockstar Games'}.get(name,name)
        FEATURED[key]=[label,base+slug,True,True]
ALL.update(FEATURED)
REGIONAL={'workable:pavago':'Pavago','workable:remote-talent-latam':'Remote Talent LATAM',
          'workable:zipdev':'Zipdev','workable:supportyourapp':'SupportYourApp',
          'greenhouse:cloudbeds':'Cloudbeds','greenhouse:encora10':'Encora',
          'ashby:truelogic':'Truelogic'}
LATAM=set('AR BO BR CL CO CR CU DO EC GT HN MX NI PA PE PR PY SV UY VE'.split())
from radar_global import regional_scope,AREAS

DEFAULT={'greenhouse:'+k for k in BOARDS}
PILOT=[k for k,v in ALL.items() if v[2] and v[3] and k not in DEFAULT]
NAMES={'workable':'Workable','greenhouse':'Greenhouse','ashby':'Ashby','lever':'Lever','smartrecruiters':'SmartRecruiters','personio':'Personio','recruitee':'Recruitee',
'wwr':'We Work Remotely','remoteok':'Remote OK','jobicy':'Jobicy','remotive':'Remotive','nomads':'Working Nomads','ny':'NYC Jobs','us':'USAJOBS','se':'JobSearch Sweden'}
REMOTE={'wwr':'https://weworkremotely.com/remote-jobs.rss','remoteok':'https://remoteok.com/api','jobicy':'https://jobicy.com/api/jobs?count=100','remotive':'https://remotive.com/api/remote-jobs','nomads':'https://www.workingnomads.com/api/exposed_jobs/'}
NAMES.update({k:v[0] for k,v in DIRECT.items()})
CTX=ssl.create_default_context()
try:
    import certifi
    CTX.load_verify_locations(certifi.where())
except ImportError:pass
class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self,*args):return None
client=build_opener(NoRedirect(),HTTPSHandler(context=CTX))
def get(url):
    with client.open(Request(url,headers={'User-Agent':'JobTreeAI/1.0 local career research'}),timeout=3 if url.startswith('https://www.pepsicojobs.com/') else 6) as response:
        raw=response.read(25165825)
        if len(raw)>25165824:raise ValueError('large')
        if raw.lstrip().startswith(b'<'):
            if b'<!DOCTYPE' in raw.upper() or b'<!ENTITY' in raw.upper():raise ValueError('xml')
            return ET.fromstring(raw)
        return json.loads(raw)

def endpoint(key):
    kind,_,slug=key.partition(':')
    if key in DIRECT:return DIRECT[key][1]
    if kind in REMOTE:return REMOTE[kind]
    if kind=='us':
        today=dt.date.today()
        return 'https://data.usajobs.gov/api/HistoricJoa?'+urlencode(dict(StartPositionOpenDate=today-dt.timedelta(days=7),EndPositionOpenDate=today))
    if kind=='ny':return 'https://data.cityofnewyork.us/resource/kpav-sd4t.json?'+urlencode({'$limit':400,'$where':"posting_type='External'",'$order':'posting_date DESC'})
    if kind=='se':return 'https://jobsearch.api.jobtechdev.se/search?limit=100'
    if key in REGIONAL:
        if kind=='workable':return f'https://apply.workable.com/api/v1/widget/accounts/{slug}?details=true'
        if kind=='greenhouse':return f'https://boards-api.greenhouse.io/v1/boards/{slug}/jobs?content=true'
        if kind=='ashby':return f'https://api.ashbyhq.com/posting-api/job-board/{slug}'
    if key not in ALL or not ALL[key][2]:raise ValueError('unknown')
    return {'ashby':f'https://api.ashbyhq.com/posting-api/job-board/{slug}',
            'lever':f'https://api.lever.co/v0/postings/{slug}?mode=json&limit=100',
            'greenhouse':f'https://boards-api.greenhouse.io/v1/boards/{slug}/jobs',
            'recruitee':f'https://{slug}.recruitee.com/api/offers/',
            'personio':f'https://{slug}.jobs.personio.de/xml',
            'smartrecruiters':f'https://api.smartrecruiters.com/v1/companies/{slug}/postings?limit=100'}[kind]

def place(*parts):return ', '.join(dict.fromkeys(str(x) for x in parts if x))
def iso(c):return countries.get(str(c).upper(),c)
def current(end):
    if not end:return True
    try:return dt.date.fromisoformat(end[:10])>=dt.date.today()
    except ValueError:
        try:return dt.datetime.strptime(end,'%d-%b-%Y').date()>=dt.date.today()
        except ValueError:return False
def parse(key,d):
    k,_,slug=key.partition(':')
    org=REGIONAL.get(key) or (ALL[key][0] if slug else '')
    if k in DIRECT and k.startswith('amazon'):
        for j in d['jobs']:
            if (k!='amazonAll' and not j['location'].startswith(k[-2:]+',')) or not j['job_path'].startswith('/en/jobs/'):continue
            yield j['title'],'Amazon',place(j['location'],countries.get(j['location'][:2],'')),'https://www.amazon.jobs'+j['job_path'],j.get('description'),''
        return
    if k in DIRECT and k.startswith('pepsi'):
        for item in d['jobs']:
            j=item['data']
            if (k!='pepsiAll' and iso(j.get('country_code') or j.get('country'))!=countries[k[-2:]]) or not re.fullmatch(r'[A-Za-z0-9-]{1,80}',str(j.get('slug') or '')):continue
            yield j['title'],'PepsiCo',place(j.get('city'),iso(j.get('country_code') or j.get('country'))),'https://www.pepsicojobs.com/main/jobs/'+str(j['slug']),j.get('description'),''
        return
    if k=='workable':
        for j in d['jobs']:
            location=place(j.get('city'),j.get('state'),iso(j.get('country')))
            if not location and regional_scope(j['title'],'Argentina'):location='LATAM'
            yield j['title'],org,location,j.get('url') or j.get('shortlink'),j.get('description'),'remote' if j.get('telecommuting') is True else ''
        return
    if k=='wwr':
        for x in d.findall('./channel/item'):
            co,_,t=x.findtext('title','').partition(': ')
            yield t,co,place(x.findtext('region'),x.findtext('country')),x.findtext('link'),x.findtext('description'),'remote'
    elif k=='personio':
        if d.tag!='workzag-jobs':raise ValueError()
        for x in d.findall('position'):
            yield x.findtext('name'),x.findtext('subcompany') or org,x.findtext('office'),f"https://{slug}.jobs.personio.de/job/{x.findtext('id')}",' '.join(x.findtext('value','') for x in x.findall('./jobDescriptions/jobDescription')),''
    elif k=='us':
        for j in d['data']:
            if j.get('positionOpeningStatus')!='Accepting applications' or not current(j.get('positionCloseDate')):continue
            loc='; '.join(place(x.get('positionLocationCity'),x.get('positionLocationState'),x.get('positionLocationCountry')) for x in j.get('positionlocations',[]))
            yield j['positionTitle'],j['hiringAgencyName'],loc,'https://www.usajobs.gov/job/'+str(j['usajobsControlNumber']),'',''
    elif k=='ny':
        for j in d:
            if j.get('posting_type')=='External' and current(j.get('post_until')):
                yield j['business_title'],j['agency'],'New York, US','https://data.cityofnewyork.us/resource/kpav-sd4t.json?job_id='+str(j['job_id']),place(j.get('minimum_qual_requirements'),j.get('preferred_skills')),''
    elif k=='se':
        for j in d['hits']:
            if j.get('removed') or not current(j.get('application_deadline')):continue
            loc=j.get('workplace_address') or {}
            yield j['headline'],(j.get('employer') or {}).get('name'),place(loc.get('city'),'Sweden' if loc.get('country')=='Sverige' else loc.get('country')),j.get('webpage_url'),(j.get('description') or {}).get('text'),''
    elif k=='smartrecruiters':
        for j in d['content']:
            l=j.get('location') or {}
            yield j['name'],j['company']['name'],place(l.get('city'),iso(l.get('country'))),f"https://jobs.smartrecruiters.com/{slug}/{j['id']}",'','hybrid' if l.get('hybrid') else 'remote' if l.get('remote') else ''
    elif k=='lever':
        for j in d:
            yield j['text'],org,place(j['categories'].get('location'),iso(j.get('country'))),j['hostedUrl'],j.get('descriptionPlain'),work_mode(j.get('workplaceType') or '')
    elif k=='ashby':
        for j in d['jobs']:
            if j.get('isListed') is False:continue
            loc=((j.get('address') or {}).get('postalAddress') or {}).get('addressCountry')
            yield j['title'],org,place(j.get('location'),iso(loc)),j['jobUrl'],j.get('descriptionPlain'),work_mode(j.get('workplaceType') or '') or ('remote' if j.get('isRemote') else '')
    elif k=='greenhouse':
        for j in d['jobs']:
            yield j['title'],org,(j.get('location') or {}).get('name'),j['absolute_url'],j.get('content'),''
    elif k=='recruitee':
        for j in d['offers']:
            if not current(j.get('close_at')):continue
            yield j['title'],j.get('company_name') or org,place(j.get('city'),j.get('country')),j.get('careers_url'),j.get('requirements'),'hybrid' if j.get('hybrid') else 'remote' if j.get('remote') else ''
    elif k in REMOTE:
        for j in (d['jobs'] if isinstance(d,dict) else d):
            if 'legal' in j:continue
            yield j.get('jobTitle') or j.get('position') or j.get('title'),j.get('companyName') or j.get('company_name') or j.get('company'),j.get('candidate_required_location') or j.get('jobGeo') or j.get('location'),j.get('url'),j.get('jobExcerpt') or j.get('description'),'remote'

def collect(key):
    out=[]
    for t,c,l,u,desc,m in parse(key,get(endpoint(key))):
        url=clean_link(u or '')
        if not url or not t or not c:continue
        title=html.unescape(str(t))[:180].strip();loc=str(l or '')[:500]
        detected=work_mode(title+' '+loc)
        if not detected and not m:
            detected=work_mode(str(desc or '')[:450])
        if detected=='hybrid' or detected=='onsite':m=detected
        description=html.unescape(str(desc or ''))
        description=re.sub(r'<[^>]+>',' ',description)
        description=re.sub(r'[ \t]+',' ',description).strip()
        out.append((title,str(c)[:110],loc,url,description[:16000],m or detected))
    return out

cache={}
lock=threading.Lock()
pool=ThreadPoolExecutor(9)
# One slow provider must not occupy the global executor or every country slot.
_pepsi_pool=ThreadPoolExecutor(2)
_pepsi_retry=0
def _provider_read(read,key):
    global _pepsi_retry
    with lock:
        if _pepsi_retry>time.monotonic():
            entry=cache.get(key)
            if entry and not entry[2] and entry[0]>time.monotonic():return entry[1:]
            return [],'provider_paused'
    rows,error=read(key)
    if error in ('URLError','TimeoutError','429','403') or (error.isdigit() and error.startswith('5')):
        with lock:_pepsi_retry=time.monotonic()+(900 if error=='429' else 300)
    return rows,error

def fetch(key):
    with lock:
        entry=cache.get(key)
        if entry and entry[0]>time.monotonic():return entry[1:]
    try:
        rows=collect(key)
        ttl=43200 if key=='remotive' else 3900 if key in REMOTE else 1200
        err=''
    except Exception as e:
        rows=[];ttl=900 if isinstance(e,HTTPError) and e.code==429 else 300
        err=str(e.code) if isinstance(e,HTTPError) else type(e).__name__
        if isinstance(getattr(e,'reason',None),TimeoutError):err='TimeoutError'
    with lock:
        if len(cache)>=85 and key not in cache:
            old=next((k for k in cache if k not in REMOTE),None)
            if old:cache.pop(old)
        cache[key]=(time.monotonic()+ttl,rows,err)
    return rows,err

def organizations(title,region):
    # Prefer tested boards, then related organizations. Each expansion is user-initiated.
    tokens={t for t in norm(title).split() if len(t)>3}
    if 'video' in tokens:tokens.update(['media','studio','creative','film'])
    if 'logistics' in tokens:tokens.update(['logistik','cargo','freight'])
    def rank(k):
        name=norm(ALL[k][0])
        return (-sum(t in name for t in tokens),-int(region=='DE' and ('gmbh' in name or k.startswith('personio:'))),k)
    local=radar_geo.country_feeds(region,DIRECT)[20:]
    other=sorted([k for k,v in ALL.items() if v[2] and k not in DEFAULT and k not in PILOT],key=rank)
    # Keep a stable page order even during outages. Mix country and employer feeds.
    if not local:return other
    amazon=[k for k in local if k.startswith('amazon')]
    pepsi=[k for k in local if k.startswith('pepsi')]
    ordered=[]
    while amazon or pepsi:
        ordered+=amazon[:8]+pepsi[:2]+other[:10]
        amazon,pepsi,other=amazon[8:],pepsi[2:],other[10:]
    return ordered+other

# Routing hints for connected boards. Actual eligibility still comes from each posting.
MARKET_BOARDS={
    'AR':['lever:despegar','lever:menta'],
    'BR':['ashby:nubank','greenhouse:quintoandar','greenhouse:stone','greenhouse:gympass'],
    'ES':['greenhouse:cabify'],
    'DE':['personio:eckert-schulen','personio:medermis-clinics-gmbh','personio:meindentist',
          'personio:mtr-rechtsanwaltsgesellschaft-mbh','recruitee:nwsgmbh'],
    'NL':['recruitee:oralcare'],'FR':['recruitee:assifep'],
}

def priority_groups(region,mode,keys):
    country,sub,continent=radar_geo.scopes(region)
    remaining=dict.fromkeys(keys)
    groups=[]
    def take(level,preferred):
        batch=[]
        for key in preferred:
            if key in remaining:
                del remaining[key]
                batch.append(key)
        if batch:groups.append((level,batch))
    if country:
        local=['amazon'+country,'pepsi'+country]+MARKET_BOARDS.get(country,[])
        if country=='US':local+=['us','ny','smartrecruiters:CityOfNewYork']
        if country=='SE':local+=['se']
        take('country',local)
    elif sub or continent:
        take('region' if sub else 'continent',radar_geo.country_feeds(region,DIRECT))
    if sub:
        nearby=[k for c in radar_geo.SUBREGIONS.get(sub,'').split() for k in MARKET_BOARDS.get(c,[])]
        if sub in ('south-america','central-america','caribbean','LAT') or country=='MX':
            nearby+=['workable:remote-talent-latam','workable:zipdev','ashby:truelogic','lever:bluelightconsulting']
        take('region',nearby)
    if continent:
        broad=[k for group in radar_geo.CONTINENTS[continent].split()
               for c in radar_geo.SUBREGIONS[group].split() for k in MARKET_BOARDS.get(c,[])]
        if continent=='americas':
            broad+=['workable:pavago','greenhouse:encora10','greenhouse:cloudbeds']
        take('continent',broad)
    take('general',list(remaining))
    return groups

def select(title,region,mode,selected,page):
    others=organizations(title,region)
    if page:
        return list(dict.fromkeys(others[6+(page-1)*20:6+page*20]+list(selected))),len(others)>6+page*20
    keys=[]
    if not mode or 'remote' in mode.split('+'):keys.extend(REMOTE)
    if region in ('','US','Exterior','north-america') and mode!='remote':keys+=['us','ny']
    if region in ('','SE','Exterior','europe'):keys.append('se')
    geographic=radar_geo.country_feeds(region,DIRECT)[:20]
    iso='AR' if region=='Argentina' else 'All' if region in AREAS else region or 'All'
    keys.extend(k for k in ('amazon'+iso,'pepsi'+iso) if k in DIRECT)
    if region in LATAM or region in ('Argentina','LATAM','','north-america','central-america','south-america'):keys+=list(REGIONAL)
    else:keys.extend(k for k in REGIONAL if 'latam' not in k)
    keys=geographic+keys+list(selected)+PILOT+others[:6]
    return [key for _,batch in priority_groups(region,mode,keys) for key in batch],len(others)>6

def geographic_directory(region):
    data=radar_geo.directory(region)
    country,sub,continent=data['scope']
    if not country:return data
    # Preserve the country's existing public boards even if the atlas has no entry.
    seen={r['url'].rstrip('/') for r in data['sources']}
    local=[]
    for name,kind,url,method,status,codes in DATA['portals']:
        if country not in codes or not url or not url.startswith('https://') or url.rstrip('/') in seen:continue
        if status!='indexed_only' or kind not in ('public','board','portal'):continue
        seen.add(url.rstrip('/'))
        local.append(dict(iso=country,name=name,url=url,mode='explorar',kind=kind,
                          status=status,ref='Radar',ats='',pending=[],observed='',query=''))
    if local:
        data['sources']=local+data['sources'] if data['level']!='selected' else data['sources']+local
        if country not in data['countries']:data['countries'].insert(0,country)
    return data

def geographic_pass(title,code,region,mode,selected,keys,progress=None,**options):
    jobs=[];report=[];rest=[]
    for level,batch in priority_groups(region,mode,keys):
        if level=='general':
            rest=batch
            continue
        if hasattr(progress,'phase'):progress.phase(level)
        rows,log,_=expand(title,code,region,mode,selected,0,progress,batch=batch,**options)
        jobs.extend(rows)
        report.extend(log)
    if hasattr(progress,'phase'):progress.phase('general')
    return jobs,report,rest

EXPRESS_PER_SOURCE=30

class ReviewPool(list):
    """Bounded shortlist across all eligible feeds, independent of arrival order."""
    def __init__(self,functions,variants):
        super().__init__()
        self.inventory={}
        self.groups=[set(w for w in norm(s).split() if len(w)>3) for s in functions]
        self.terms={w for s in variants for w in norm(s).split() if len(w)>4}
    def consider(self,row):
        import heapq
        words=set(norm(row['excerpt']).split())
        title=set(norm(row['title']).split())
        score=len(title & self.terms)*3+len(words & self.terms)
        for group in self.groups:
            overlap=len(group & (words|title))
            if overlap>=2:score+=round(12*overlap/len(group))
        row['taskScore']=score
        self.inventory[row['url']]={k:row.get(k,'') for k in ('url','title','company','source','loc','mode','taskScore')}
        self.append(row)
        if len(self)>240:self[:]=heapq.nlargest(120,self,key=lambda r:(r['taskScore'],r['url']))
    def finish(self):
        self.sort(key=lambda r:(r['taskScore'],r['url']),reverse=True)
        del self[120:]

def evidence_excerpt(text,terms):
    if len(text)<=900:return text
    parts=re.split(r'(?<=[.!?;])\s+|\n+',text)
    def relevance(line):
        return len(set(norm(line).split()) & terms)*3+bool(re.search(r'required|mandatory|excluyente|certific|obligatori',line,re.I))
    ranked=sorted(parts,key=relevance,reverse=True)
    if len(parts)==1:return text[:440]+'\n'+text[-450:]
    return '\n'.join(x[:440] for x in ranked[:5])[:900]

def expand(title,code,region,mode,selected,page,progress=None,*,batch=None,variants=(),audit=None,pool_rows=None,keyword=None):
    keys,more=(batch,False) if batch is not None else select(title,region,mode,selected,page)
    if batch is not None:keys=batch
    jobs=[];report=[]
    def read_source(k):
        return progress.track(k,fetch,k) if progress else fetch(k)
    futures={}
    for k in keys:
        if k.startswith('pepsi'):
            future=_pepsi_pool.submit(_provider_read,read_source,k)
        else:future=pool.submit(read_source,k)
        futures[future]=k
    try:
        for fut in as_completed(futures,timeout=18):
            k=futures.pop(fut);rows,error=fut.result()
            source=NAMES[k.split(':')[0]]
            count=0
            eligible=0
            for t,c,l,u,desc,m in rows:
                uncertain=bool(mode and not m and isinstance(pool_rows,ReviewPool))
                if mode and m not in mode.split('+') and not uncertain:continue
                scope=''
                if not region_ok(l,region) and not (region=='Argentina' and region_ok(l,'AR')):
                    if uncertain:continue
                    scope=regional_scope(l,region,m=='remote') if m=='remote' or audit is not None else ''
                    if m=='remote' and re.search(r'\b(?:remote worldwide|worldwide remote|work from anywhere in the world|open to candidates worldwide)\b',str(desc),re.I):
                        scope='Worldwide'
                    if not scope or m in ('onsite','hybrid'):continue
                if uncertain:
                    if any(relevant(t,v,None) for v in variants) or relevant(t,title,code):
                        pool_rows.inventory[u]=dict(url=u,title=t,company=c,loc=l,mode='',source=source,reason='mode')
                    continue
                eligible+=1
                alias=next((v for v in variants if relevant(t,v,None)),None)
                relevance=keyword(t,desc) if keyword else None
                if (not relevance if keyword else not alias and not relevant(t,title,code)):
                    if isinstance(pool_rows,ReviewPool):
                        pool_rows.consider(dict(scope=scope,title=t,company=c,loc=l,mode=m,url=u,source=source,excerpt=evidence_excerpt(desc,pool_rows.terms)))
                    elif pool_rows is not None and len(pool_rows)<120:
                        pool_rows.append(dict(scope=scope,title=t,company=c,loc=l,mode=m,url=u,source=source,excerpt=desc[:900]))
                    continue
                count+=1
                if not keyword and audit is None and count>10:continue
                report_data=requirements(desc)
                jobs.append(dict(scope=scope,title=t,variant=alias,company=c,loc=l,mode=m,url=u,source=source,
                    id=int(hashlib.sha256(u.encode()).hexdigest()[:12],16),
                    group=1 if re.search(r'\b(manager|lead|director)\b',norm(t)) else 3,
                    score=relevance or (88 if k in selected else 77),**report_data))
            if count and hasattr(progress,'collect'):
                progress.collect(jobs[-min(count,EXPRESS_PER_SOURCE if audit is not None else 10):])
            if audit is not None and not error:
                audit[k]=[len(rows),eligible,count]
            report.append([k,len(rows),count,error])
    except TimeoutError:pass
    for f,k in futures.items():
        f.cancel();report.append([k,0,0,'timeout'])
    if isinstance(pool_rows,ReviewPool):pool_rows.finish()
    return jobs,sorted(report),more
