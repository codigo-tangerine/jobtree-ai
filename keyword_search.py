"""Local keyword discovery. Only public job feeds, never a model or a profile."""
from datetime import datetime, timezone
from functools import lru_cache
import re
import radar_feeds as feeds
import radar_global as radar

GROUPS = (
 'logistica logistico logistic logistics logistik logistique', 'jefe jefa jefatura responsable manager head lead supervisor gerente gerenta',
 'deposito almacen bodega warehouse', 'transporte transport transportation', 'distribucion distribution',
 'operaciones operations operation', 'inventario inventory', 'compras procurement purchasing',
 'analista analyst', 'analisis analysis analizar analyze', 'ventas sales', 'datos data',
 'ingeniero ingeniera engineer', 'software programacion programming', 'developer desarrollador desarrolladora',
 'proyecto project', 'transformacion transformation', 'consultor consultora consultant',
 'diseno design', 'disenador disenadora designer', 'edicion editor editora editing',
 'publicidad advertising', 'finanzas finance', 'automatizacion automatizar automation automate',
 'administracion administration', 'administrativo administrativa administrative',
 'coordinador coordinadora coordinator', 'entregas deliveries delivery', 'cliente customer client',
 'recursos resources', 'humanos human', 'mejora mejorar improvement improve',
 'tareas tasks', 'reportes reports', 'equipos teams', 'soporte support', 'asistente assistant',
 'tecnico tecnica technical technician', 'formacion training', 'inteligencia intelligence', 'ia ai')
STOP=set('de del la el las los y en para a un una por con the and of for in to busco quiero trabajar como'.split())
def stem(word):
    return word[:-1] if len(word)>4 and word.endswith('s') and not word.endswith(('ss','is')) else word
LEX={stem(w):i for i,g in enumerate(GROUPS) for w in g.split()}
def tokens(s):
    return {LEX.get(stem(w),stem(w)) for w in radar.norm(s).split() if w not in STOP}
def matcher(query):
    required=tokens(query)
    phrase=radar.norm(query)
    def evaluate(title,desc):
        if not required:return 0
        missing=required-tokens(title)
        if not missing:return 120 if radar.norm(title)==phrase else 100
        if not missing-tokens(desc):return 65 if len(missing)<len(required) else 40
        return 0
    return evaluate

@lru_cache(maxsize=32)
def plan(title,region,mode,selected):
    initial,_=feeds.select(title,region,mode,list(selected),0)
    first=list(dict.fromkeys([*initial,*selected,*sorted(feeds.DEFAULT)]))
    # Same ranking as Radar, with a single sort for the entire search.
    other=feeds.organizations(title,region)
    seen=set(first)
    return first,[k for k in other if k not in seen]


def search(query,region,mode,selected,page):
    normalized=radar.norm(query)
    equivalents={'jefe de logistica':'Logistics Manager','jefa de logistica':'Logistics Manager',
        'responsable de logistica':'Logistics Manager','gerente de logistica':'Logistics Manager',
        'logistica':'Logistics','analista de datos':'Data Analyst','gerente de proyectos':'Project Manager',
        'edicion de video':'Video Editor','consultor de transformacion digital':'Digital Transformation Consultant'}
    title=equivalents.get(normalized,query)
    first,other=plan(title,region,mode,tuple(selected))
    batch=first if not page else other[(page-1)*20:page*20]
    iso='AR' if region=='Argentina' else region
    external={}
    if not mode or mode=='remote':
        if not iso or iso in radar.countries or iso in radar.AREAS:
            external['Himalayas']=(radar.remote,title,None,iso)
            if iso in radar.countries:external['Himalayas (global)']=(radar.remote,title,None,iso,True)
            if normalized!=radar.norm(title):external['Himalayas (original)']=(radar.remote,query,None,iso)
    if iso in ('','DE','europe'):external['Arbeitnow']=(radar.german,title,None,mode)
    early,early_log=[],[]
    if not page:
        early,early_log,batch=feeds.geographic_pass(title,None,region,mode,selected,batch,keyword=matcher(query))
    pending={} if page else {name:feeds.pool.submit(*args) for name,args in external.items()}
    rows,report,_=feeds.expand(title,None,region,mode,selected,page,batch=batch,keyword=matcher(query))
    rows=early+rows
    report=early_log+report
    for name,task in pending.items():
        try:
            found=task.result(timeout=8)
            rows.extend(found)
            report.append([name,None,len(found),''])
        except Exception as exc:report.append([name,0,0,type(exc).__name__])
    urls=set();seen=set();output=[]
    for row in sorted(rows,key=lambda x:-x['score']):
        key=tuple(radar.norm(row[k]) for k in ('company','title','loc'))
        if row['url'] in urls or key in seen:continue
        urls.add(row['url']);seen.add(key)
        row['keywordMatch']='description' if row['score'] in (40,65) else 'title'
        name=radar.norm(row['title'])
        row['group']=0 if not output and name in (normalized,radar.norm(title)) else 1 if re.search(r'\b(manager|director|head|lead|supervisor|jefe|jefa|gerente|responsable)\b',name) else 2 if re.search(r'\b(analyst|analista|engineer|tecnico|developer)\b',name) else 3
        output.append(row)
    return dict(keyword=True,target=query,rows=output,report=report,boards=sum(not x[3] for x in report),
        planned=len(first)+len(other)+len(external),page=page,more=page*20<len(other),checked=datetime.now(timezone.utc).isoformat())

