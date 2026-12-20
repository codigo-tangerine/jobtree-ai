"""Read the private index through the existing server gate. Never send the CV."""
import hashlib, json, os
from urllib.request import Request, build_opener
from urllib.error import URLError
from radar_feeds import NoRedirect
from radar_chat import clean_link
from requirements_tree import requirements
from radar_global import AREAS, relevant, norm

NAME='JobTree · Supabase'
RPC='https://dtcczgogkgpvqiukgoff.supabase.co/rest/v1/rpc/jobtree_express_index'

def read(terms,markets,modes):
    data=dict(proof=os.environ['JT_GATE'].strip(),keywords=terms,markets=markets,modes=modes)
    req=Request(RPC,json.dumps(data).encode(),{'Content-Type':'application/json','apikey':os.environ['JT_PUBLISHABLE'].strip()})
    with build_opener(NoRedirect).open(req,timeout=4) as response:
        records=json.load(response)
    if not isinstance(records,list):raise ValueError('index')
    return records

def search(value,region,mode,variants,progress):
    iso='AR' if region=='Argentina' else region
    markets=AREAS.get(iso,[iso] if iso else [])
    modes=mode.split('+') if mode else []
    terms=list(dict.fromkeys([value,*variants]))[:32]
    try:
        records=read(terms,markets,modes)
        rows=[]
        for job in records:
            url=clean_link(job.get('link') or '')
            title=job.get('title') or ''
            company=job.get('company') or job.get('source') or ''
            if not url or not company.strip() or not norm(title):continue
            country=job.get('country')
            loc=job.get('location') or country or ''
            m=job.get('modality') or ''
            world=not country and m=='remote' and loc.lower().strip() in ('global','worldwide','remote worldwide','worldwide remote')
            if markets and country not in markets and not world:continue
            if modes and m not in modes:continue
            alias=next((v for v in terms if relevant(title,v,None)),None)
            if not alias:continue
            rows.append(dict(title=title,company=company,url=url,variant=alias,mode=m,loc=loc,
                scope='Worldwide' if world else '',source=NAME+' · '+(job.get('source') or ''),
                id=int(hashlib.sha256(url.encode()).hexdigest()[:12],16),group=3,score=76,
                indexed=True,companyUnknown=not job.get('company'),seenAt=job.get('seen_at'),publishedAt=job.get('published_at'),expiresAt=job.get('expires_at'),
                checkedAt=job.get('checked_at'),**requirements(job.get('body') or '')))
        if hasattr(progress,'collect'):progress.collect(rows)
        return rows,[NAME,len(records),len(rows),'']
    except (OSError,URLError,ValueError,KeyError,TypeError,AttributeError) as e:
        return [],[NAME,0,0,'HTTP '+str(e.code) if hasattr(e,'code') else type(e).__name__]
