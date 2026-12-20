"""Local Radar Global adapter. Only a job title and ISO country reach remote search."""
import json, re, time, hashlib, unicodedata
from pathlib import Path
from urllib.parse import urlencode,urlsplit
from datetime import datetime,timezone
from concurrent.futures import ThreadPoolExecutor
from radar_chat import read_feed,clean_link
from requirements_tree import requirements

catalog=json.loads(Path(__file__).with_name('radar_data').joinpath('catalog.json').read_text(encoding='utf8'))
countries=catalog['countries']
modes={'','remote','hybrid','onsite'}
regions=set(countries)|{'','Argentina','LATAM','Otra LATAM','Exterior','none'}
def norm(s):
    return ' '.join(re.findall('[a-z0-9]+',unicodedata.normalize('NFKD',s.lower()).encode('ascii','ignore').decode()))
by_title={norm(t):k for k,t in catalog['occupations'].items()}
video=re.compile(r'\b(video (?:edit\w*|cutter)|film editor\w*|edicion (?:de )?video\w*|editar videos?|editor[a]? (?:de )?videos?|videoschnitt\w*|videoeditor\w*|videocutter\w*)\b')
def target(q):
    if video.search(norm(q)):return 'Video Editor','27-4032.00'
    code=by_title.get(norm(q)) or by_title.get(norm(q)+'s')
    if code:return catalog['occupations'][code],code
    from arbol import local
    return local(q)[0][:90],None

def work_mode(loc):
    text=norm(loc)
    if re.search(r'\b(hybrid\w*|hibrid[ao]|partially remote|remote or onsite)\b',text):return 'hybrid'
    if re.search(r'\b(on ?site|presencial|vor ort|in office|not remote|no remote)\b',text):return 'onsite'
    if re.search(r'\b(remote|remot[oa]|homeoffice|home office|fully distributed)\b',text):return 'remote'
    return ''

AREAS={
 'north-america':'US CA MX BM GL PM',
 'central-america':'BZ CR GT HN NI PA SV',
 'south-america':'AR BO BR CL CO EC FK GF GY PE PY SR UY VE',
 'europe':'AD AL AT AX BA BE BG BY CH CY CZ DE DK EE ES FI FO FR GB GG GI GR HR HU IE IM IS IT JE LI LT LU LV MC MD ME MK MT NL NO PL PT RO RS RU SE SI SJ SK SM UA VA',
 'asia':'AE AF AM AZ BD BH BN BT CN GE HK ID IL IN IQ IR JO JP KG KH KP KR KW KZ LA LB LK MM MN MO MV MY NP OM PH PK PS QA SA SG SY TH TJ TL TM TR TW UZ VN YE',
 'africa':'AO BF BI BJ BW CD CF CG CI CM CV DJ DZ EG EH ER ET GA GH GM GN GQ GW KE KM LR LS LY MA MG ML MR MU MW MZ NA NE NG RE RW SC SD SH SL SN SO SS ST SZ TD TG TN TZ UG YT ZA ZM ZW',
 'oceania':'AS AU CK FJ FM GU KI MH MP NC NF NR NU NZ PF PG PN PW SB TK TO TV VU WF WS',
 'caribbean':'AG AI AW BB BL BQ BS CU CW DM DO GD GP HT JM KN KY LC MF MQ MS PR SX TC TT VC VG VI'}
AREAS={k:v.split() for k,v in AREAS.items()}
def regional_scope(loc,region,remote=False):
    if region in AREAS:
        if norm(region)==norm(loc).replace('remote','').strip():return norm(region).title()
        return next((s for c in AREAS[region] if (s:=regional_scope(loc,c,remote))), '')

    iso='AR' if region=='Argentina' else region
    text=norm(loc)
    if remote and re.fullmatch(r'(?:fully |100 )?(?:remote|remoto|remota|work from home|distributed)?',text):return 'Remote ?'
    if remote and re.search(r'\b(worldwide|world wide|anywhere|globally|mundial|todo el mundo|weltweit|monde entier)\b',text) and not re.search(r'\b(except|excluding|within|only|anywhere in|anywhere across|excepto)\b',text):return 'Worldwide'
    lat='AR BO BR CL CO CR CU DO EC GT HN MX NI PA PE PR PY SV UY VE'.split()
    eu='AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE'.split()
    europe=eu+'GB NO CH IS UA RS BA AL MK ME MD LI AD MC SM VA BY XK'.split()
    for pattern,label,group in [
        ('latam|latin america|latinoamerica|america latina','LATAM',lat),
        ('north america','North America',['US','CA','MX']),
        ('americas','Americas',lat+['US','CA']),
        ('eu|european union','EU',eu),
        ('europe|europa','Europe',europe if 'european union' not in text else eu),
        ('emea','EMEA',europe+'AE IL TR SA ZA EG MA NG KE GH TN QA JO KW BH LB UG TZ ET SN RW DZ'.split()),
        ('apac|asia pacific','APAC','IN AU NZ JP CN HK TW SG MY ID PH VN TH KR PK BD LK NP KH MN PG FJ'.split())]:
        if iso in group and re.search(r'\b('+pattern+r')\b',text):return label
    return ''

def in_country(loc,iso):
    words=[countries[iso]]
    if iso=='AR':words+=['Buenos Aires','CABA','Ciudad Autónoma de Buenos Aires']
    if iso=='DE':words+=['Deutschland','Berlin','Munich','München','Hamburg','Frankfurt','Köln','Cologne','Düsseldorf','Stuttgart','Leipzig','Dresden','Dortmund']
    if iso=='GB':words+=['UK','London','England','Scotland']
    if iso=='CA':words+=['Toronto','Vancouver','Montreal']
    if iso=='DE' and re.search(r',\s*(?:CT|NJ|NH|MD|WI|OH|PA|US|USA)\b|United States',loc):return False
    return any(' '+norm(x)+' ' in ' '+norm(loc)+' ' for x in words)

def listing(j,source,loc,mode,score):
    url=clean_link(j.get('applicationLink') or j.get('url') or '')
    if not url or urlsplit(url).hostname not in ('himalayas.app','www.arbeitnow.com','arbeitnow.com'):return
    title=j['title']
    report=requirements(j.get('description') or j.get('excerpt') or '')
    return dict(id=int(hashlib.sha256(url.encode()).hexdigest()[:12],16),company=j.get('companyName') or j.get('company_name') or source,
        loc=loc,mode=mode,title=title,url=url,source=source,score=score,
        group=1 if re.search(r'\b(lead|director|manager|head)\b',norm(title)) else 3,**report)

def relevant(t,title,code):
    if norm(title) in ('graphic designer','graphic designers'):
        from arbol import local
        return any(' '+term+' ' in ' '+norm(t)+' ' for term in local(title)[1])
    if code=='27-4032.00':return bool(video.search(norm(t)))
    tokens={w.rstrip('s') for w in norm(title).split() if w not in ('and','or','of','the','jobs','find','work','busco','empleo')}
    return bool(tokens) and tokens<={w.rstrip('s') for w in norm(t).split()}

def remote(title,code,iso,global_only=False):
    params={'q':title}
    if iso in countries and not global_only:params['country']=iso
    data=read_feed('https://himalayas.app/jobs/api/search?'+urlencode(params))
    matches=[]
    for j in data['jobs']:
        if not relevant(j['title'],title,code):continue
        if j.get('expiryDate') and int(j['expiryDate'])<=time.time():continue
        allowed=j.get('locationRestrictions') or []
        exact=next((c for c in AREAS.get(iso,[iso]) if c in countries and any(norm(x) in (norm(countries[c]),c.lower()) for x in allowed)),None)
        scope=''
        if iso and not exact:
            scope=regional_scope(', '.join(allowed),iso,True)
            if not scope:continue
        loc=countries[exact] if exact else ', '.join(allowed[:3])+(' +'+str(len(allowed)-3) if len(allowed)>3 else '')
        row=listing(j,'Himalayas',loc,'remote',95 if iso and len(allowed)==1 else 75)
        if row:
            if scope:row.update(scope=scope,loc=loc or 'Remote')
            matches.append(row)
    return matches

def german(title,code,mode):
    matches=[]
    for j in read_feed('https://www.arbeitnow.com/api/job-board-api')['data']:
        if not relevant(j['title'],title,code) or not in_country(j['location'],'DE'):continue
        m=work_mode(j['title']+' '+j['location']) or ('remote' if j.get('remote') is True else '')
        if mode and m not in mode.split('+'):continue
        row=listing(j,'Arbeitnow',j['location'],m,90)
        if row:matches.append(row)
    return matches

def search(q,region,mode,selected=(),page=0,base=None,progress=None,*,variants=(),audit=None,pool_rows=None,index_query=False):
    import arbol
    iso='AR' if region=='Argentina' else region
    title,code=target(q)
    import radar_feeds
    if base:title=base['target']
    selected=list(selected)
    sources={}
    if (not mode or 'remote' in mode.split('+')) and (not iso or iso in countries or iso in AREAS) and len(title.split())<=7 and ':' not in q and len(q)<100:
        sources['Himalayas']=(remote,title,code,iso)
        if iso in countries:sources['Himalayas (global)']=(remote,title,code,iso,True)
    if 'Himalayas' in sources:
        for term in variants:
            if norm(term)!=norm(title):
                sources['Himalayas · '+term]=(remote,term,None,iso)
    if iso in ('DE','','europe'):sources['Arbeitnow']=(german,title,code,mode)
    keys,more=radar_feeds.select(title,region,mode,selected,page)
    if progress:
        progress.plan(int(index_query)+len(keys)+len(sources)+(0 if base else len(arbol.BOARDS)))
    options=dict(variants=variants,audit=audit,pool_rows=pool_rows)
    early,early_log=[],[]
    if not page:
        early,early_log,keys=radar_feeds.geographic_pass(title,code,region,mode,selected,keys,progress,**options)
    with ThreadPoolExecutor(3) as pool:
        external=pool.submit(radar_feeds.expand,title,code,region,mode,selected,page,progress,batch=keys,**options)
        extra={}
        def query(label,*args):
            found=progress.track(label,*args)
            if hasattr(progress,'collect'):
                progress.collect([dict(row,variant=args[1]) for row in found] if label.startswith('Himalayas · ') else found)
            return found
        for label,args in sources.items():
            task=pool.submit(query,label,*args) if progress else pool.submit(*args)
            extra[task]=label
        tree=base or arbol.generate(title,region,None,None,mode,progress,**(
            dict(inventory=pool_rows.inventory,variants=variants) if isinstance(pool_rows,radar_feeds.ReviewPool) else {}))
        rows=early+tree['rows']
        report=early_log+tree['report']
        for future,label in extra.items():
            try:
                found=future.result()
                if label.startswith('Himalayas · '):
                    for row in found:row['variant']=sources[label][1]
                rows.extend(found);report.append([label,None,len(found),''])
            except (OSError,ValueError,KeyError,TypeError) as exc:report.append([label,0,0,type(exc).__name__])
        additional,log,_=external.result()
        rows.extend(additional);report.extend(log)
        tree.update(report=report,boards=sum(not x[3] for x in report),more=more,page=page)
    urls=set()
    seen=set()
    output=[]
    for r in sorted(rows,key=lambda x:-(x['score']+100*(norm(x['title'])==norm(title)))):
        k=(norm(r['company']),norm(r['title']),norm(r['loc']))
        if (audit is None and k in seen) or r['url'] in urls:continue
        urls.add(r['url'])
        seen.add(k)
        if r['group']==0:r['group']=3
        if not output and norm(title)==norm(r['title']):r['group']=0
        output.append(r)
    if audit is not None:
        # Preserve source diversity when the first page is dominated by one feed.
        buckets={}
        for row in output:buckets.setdefault(row.get('source','Greenhouse'),[]).append(row)
        output=[items[i] for i in range(max(map(len,buckets.values()),default=0)) for items in buckets.values() if i<len(items)]
    related=[catalog['occupations'][k] for k in catalog['related'].get(code,[])[:3]]
    return dict(tree,total=len(output),merged=len(rows)-len(output),rows=output if audit is not None else output[:36],target=title,related=related,soc=code,checked=datetime.now(timezone.utc).isoformat())

def job_chat(obj):
    tree=search(obj['task'],obj['region'],obj.get('workMode',''),obj.get('boards',[]))
    es=obj['lang']=='es'
    answer=('Resultados de portales. Confirmá las condiciones en cada aviso.' if es else 'Job board matches. Check eligibility on each listing.') if tree['rows'] else ('Sin coincidencias verificables con estos filtros.' if es else 'No verified matches for these filters.')
    return dict(answer=answer,checked=tree['checked'],searched=True,links=[],feeds=tree['boards'],
        direct=[[r['title']+' · '+r['company']+' · '+r.get('source','Greenhouse'),r['url'],r['loc']+' · '+r.get('mode','')] for r in tree['rows'][:12]])
