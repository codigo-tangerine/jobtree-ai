"""Local timeline and constrained ASI context. No documents are stored."""
import re
import unicodedata
from datetime import date

MONTHS = ('january enero januar','february febrero februar','march marzo marz',
          'april abril','may mayo mai','june junio juni','july julio juli',
          'august agosto','september septiembre setiembre','october octubre oktober',
          'november noviembre','december diciembre dezember')
MONTH = {name:i for i,group in enumerate(MONTHS) for name in group.split()}
PERIOD = re.compile(r'^(?:([a-z]+) (?:de )?)?((?:19|20)\d\d)\s*[-–—]\s*(?:(present|actualidad|presente|hoy|heute|current|ahora)|(?:([a-z]+) (?:de )?)?((?:19|20)\d\d))\b')
ACTIVITIES = {
 'lead':r'led|managed|supervised|directed|dirigi|lidere|gestione|coordine|supervise|liderazgo|direccion de equipos',
 'build':r'designed|developed|created|built|implemented|desarrolle|implemente|disene|construi|cree',
 'teach':r'taught|trained|facilitated|imparti|capacite|dicte|ensenanza|teaching',
 'analyze':r'analyzed|analysed|evaluated|analice|evalue|investigue|researched',
 'improve':r'reduced|improved|increased|optimized|optimice|mejore|reduje|aumente',
 'advise':r'advised|consulted|asesore|asesoramiento|consultoria'
}
BANDS=('unknown','<1y','1-3y','3-5y','5y+')

def fold(text):
    return ' '.join(''.join(c for c in unicodedata.normalize('NFD',text.lower()) if not unicodedata.combining(c)).split())

def timeline(pages,signals,today=None):
    today=today or date.today()
    now=today.year*12+today.month-1
    lines=[dict(line,page=n) for n,page in enumerate(pages,1) for line in page]
    positions=[]
    occupied=set()
    for i,line in enumerate(lines):
        if not i or line['section']!='work':continue
        m=PERIOD.match(fold(line['text']))
        if not m:continue
        a,y,current,b,z=m.groups()
        if (a and a not in MONTH) or (b and b not in MONTH):continue
        k=i-1
        if lines[k]['section']!='work' or PERIOD.match(fold(lines[k]['text'])):continue
        if k and lines[k-1]['section']=='work' and (len(lines[k-1]['text'])>=55 or lines[k-1]['text'].endswith((' y',' and'))):k-=1
        months=set()
        if a and (current or b):
            start=int(y)*12+MONTH[a]
            end=now if current else int(z)*12+MONTH[b]
            if start<=end<=now:months.update(range(start,end+1))
        occupied.update(months)
        title=' '.join(x['text'] for x in lines[k:i])
        positions.append(dict(start=k,index=i,page=lines[k]['page'],title=title[:180],period=line['text'].split('(')[0].strip(),months=len(months),current=bool(current)))
    context=[]
    for n,pos in enumerate(positions):
        stop=positions[n+1]['start'] if n+1<len(positions) else len(lines)
        span=[x for x in lines[pos['start']:stop] if x['section']=='work']
        ids=lambda rows:sorted({j for x in rows for j,s in enumerate(signals) if s['label'] in x['terms']})
        titles=ids(lines[pos['start']:pos['index']])
        topics=ids(span)
        actions=[]
        for x in span:
            t=fold(x['text'])
            if re.search(r'\b(never|not|no|nunca|sin experiencia)\b',t):continue
            for key,pattern in ACTIVITIES.items():
                if re.search(r'\b(?:'+pattern+r')\b',t) and key not in [r['key'] for r in actions]:
                    actions.append(dict(key=key,page=x['page'],line=x['text'][:180]))
        pos['actions']=actions
        pos['titles']=titles
        pos['topics']=topics
        band=sum(pos['months']>=limit for limit in (1,12,36,60))
        context.append(dict(title=titles,topics=topics,activities=[x['key'] for x in actions],duration=BANDS[band],current=pos['current']))
    for pos in positions:
        del pos['start'],pos['index']
    return dict(positions=positions,months=len(occupied),context=context)

def validate_context(context,size):
    if not isinstance(context,list) or len(context)>150:raise ValueError()
    for item in context:
        if not isinstance(item,dict) or set(item)!={'title','topics','activities','duration','current'}:raise ValueError()
        if item['duration'] not in BANDS or type(item['current'])!=bool:raise ValueError()
        for field in ('title','topics'):
            v=item[field]
            if not isinstance(v,list) or len(v)>size or any(type(i)!=int or not 0<=i<size for i in v):raise ValueError()
        acts=item['activities']
        if not isinstance(acts,list) or len(acts)>len(ACTIVITIES) or any(type(a)!=str or a not in ACTIVITIES for a in acts):raise ValueError()
    return context
