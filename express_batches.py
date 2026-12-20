"""Additional Express batches only scan new organization feeds."""
import radar_global as radar
import express_index
from concurrent.futures import ThreadPoolExecutor
import radar_feeds as feeds

FAMILIES = [
    ('Business Intelligence Manager','BI Manager','Gerente de Inteligencia de Negocios',
     'Gerente de Business Intelligence','Gerente de BI','Jefe de BI','Jefa de BI',
     'Jefe de Business Intelligence','Jefa de Business Intelligence','Responsable de BI',
     'Responsable de Inteligencia de Negocios'),
    ('Director of Business Intelligence','Business Intelligence Director','Director BI','BI Director',
     'Head of Business Intelligence','Head of BI','Director de Inteligencia de Negocios','Director de Inteligencia Empresarial'),
    ('Digital Transformation Consultant','Consultor de transformación digital','Consultora de transformación digital','Digital Transformation Advisor','Digital Transformation Specialist','Especialista en transformación digital'),
    ('Business Co-Founder','Business Cofounder','Co-Founder','Cofounder','Business Co Founder','Cofundador','Cofundadora'),
    ('Project Coordinator','Projects Coordinator','Coordinador de proyectos','Coordinadora de proyectos','Coordinador de proyecto','Coordinadora de proyecto'),
    ('Sales Manager','Gerente de ventas','Gerente comercial','Jefe de ventas','Jefa de ventas','Responsable de ventas'),
    ('Creative Trainer','Creative Instructor','Formador creativo','Docente de creatividad'),
    ('AI Instructor','Generative AI Instructor','Generative AI Trainer','Formador en IA','Docente de inteligencia artificial'),
    ('Project Manager','Project Director','Director of Projects','Gerente de proyectos','Jefe de proyecto','Director de proyectos'),
    ('Art Director','Director de arte','Directora de arte'),
    ('Graphic Designer','Diseñador gráfico','Diseñadora gráfica'),
    ('Data Analyst','Analista de datos'),
    ('Video Editor','Editor de video','Editora de video'),
    ('Executive Director','Director ejecutivo','Directora ejecutiva','Chief Executive Officer','CEO','Director General','Directora General'),
    ('Business Operations Manager','Business Operations Lead','BizOps Manager','Gerente de Operaciones Empresariales'),
    ('Operations Manager','Gerente de Operaciones','Jefe de Operaciones'),
    ('Operations Director','Director of Operations','Director de operaciones'),
    ('Marketing Manager','Gerente de marketing','Responsable de marketing'),
    ('Product Designer','Diseñador de producto','Diseñadora de producto'),
    ('Business Intelligence Analyst','Analista de inteligencia de negocios','Analista BI'),
    ('Logistics Analyst','Analista de logística','Analista logístico'),
]

# Adjacent specialties and potential stepping stones. Never infer pay or grade.
PATHS = {
 'Logistics Analyst': (
     ('Operations Analyst','Analista de Operaciones','Supply Chain Analyst','Inventory Analyst','Analista de Inventarios','Analista de Abastecimiento'),
     ('Logistics Assistant','Asistente de Logística','Inventory Clerk','Auxiliar de Logística')),

 'Director of Business Intelligence': (('Director of Analytics','Head of Analytics','Director of Data Analytics'),
                                       ('Business Intelligence Manager','BI Manager','Business Intelligence Lead','BI Lead')),
 'Business Intelligence Manager': (
     ('Head of BI','Business Intelligence Lead','Analytics Manager','Gerente de Analytics','Data Analytics Manager','Reporting Manager'),
     ('BI Analyst','Business Intelligence Analyst','Analista de BI','Coordinador de BI','Reporting Analyst','Analista de inteligencia de negocios')),
 'Digital Transformation Consultant': (
     ('Digital Transformation','Transformación Digital','Business Transformation','Implementation Consultant','Change Management Consultant','Consultor de implementación'),
     ('Business Process Analyst','Analista de procesos','Implementation Specialist','Digital Adoption Specialist','Process Improvement Analyst','Analista de implementación')),
 'Art Director': (('Creative Director','Brand Designer','Visual Designer','Creative Lead','Director creativo','Diseñador visual'),('Associate Art Director','Junior Art Director','Graphic Designer','Diseñador gráfico','Diseñadora gráfica','Production Designer')),
 'Graphic Designer': (('Brand Designer','Visual Designer','Motion Designer'),('Production Artist','Junior Graphic Designer')),
 'Project Manager': (('Program Manager','Delivery Manager','Implementation Manager','Scrum Master','Líder de Proyectos','Responsable de Proyectos'),('Project Coordinator','Project Assistant','PMO Analyst','Coordinador de proyectos')),
 'Data Analyst': (('BI Analyst','Reporting Analyst'),('Junior Data Analyst','Reporting Assistant')),
 'Sales Manager': (('Account Manager','Business Development Manager'),('Sales Coordinator','Sales Representative')),
 'Marketing Manager': (('Growth Manager','Brand Manager'),('Marketing Coordinator','Marketing Assistant')),
 'Video Editor': (('Motion Designer','Video Producer'),('Assistant Editor','Junior Video Editor')),
 'Product Designer': (('UX Designer','UI Designer'),('Junior Product Designer','Design Assistant')),
 'Creative Trainer': (('Instructional Designer','Learning Designer'),('Training Coordinator','Teaching Assistant')),
 'Executive Director': (('Managing Director','General Manager','Gerente General','Country Manager'),('Deputy Director','Operations Manager')),
 'Business Operations Manager': (('Operations Manager','Gerente de Operaciones','Director of Operations','Head of Operations'),('Business Operations Analyst','Operations Specialist','Coordinador de Operaciones')),
 'Operations Manager': (('Business Operations Manager','Operations Lead','Operations Director','Responsable de Operaciones','Líder de Operaciones','Director de Operaciones'),('Operations Coordinator','Operations Specialist','Supervisor de Operaciones','Coordinador de Operaciones')),
 'Operations Director': (('Head of Operations','General Manager'),('Operations Manager','Operations Coordinator')),
}

def branch(title,paths,primary=()):
    text=' '+radar.norm(title)+' '
    if not paths:return ''
    if not primary:
        primary=next(((k,) for k,v in PATHS.items() if v==paths),())
    def includes(terms):
        return any(' '+radar.norm(term)+' ' in text for term in terms)
    if includes(('junior','jr','assistant','associate','asistente')) and not includes(primary[:1] if primary and radar.norm(primary[0]).startswith(('junior ','assistant ','associate ')) else ()):
        return 'step'
    if includes(primary):return ''
    if includes(paths[1]) and not includes(('senior','sr','lead','principal')):return 'step'
    return 'parallel'

def related_paths(value,primary,proposals):
    base=PATHS.get(primary[0] if primary else value,((),()))
    parallel=list(proposals.get('parallel',[]))
    steps=list(proposals.get('step',[]))
    words=set(radar.norm(value).split())
    if words & {'creative','visual','creativo','creativa'} and words & {'ai','ia','genai','generative','generativa'}:
        parallel=['Art Director','Director de Arte','Creative Producer','Productor Audiovisual',*parallel]
        steps=['Visual Designer','Diseñador Gráfico','Video Editor','Editor de Video',*steps]
    # Fall back only to occupations sharing a domain term, never a broad category alone.
    if not parallel and not base[0]:
        title,code=radar.target(value)
        generic={'manager','director','engineer','specialist','assistant','analyst','officer','lead','senior','junior','head','and','the','for','chief'}
        def terms(t):
            return {w.rstrip('s') for w in radar.norm(t).split() if len(w)>3}-generic
        for k in radar.catalog['related'].get(code,[]):
            other=radar.catalog['occupations'][k]
            if terms(title)&terms(other):parallel.append(other)
            if len(parallel)==2:break
    if not steps and not base[1]:
        words=value.split()
        if words and words[0].lower() in ('senior','lead','principal','head','chief'):
            stripped=' '.join(words[1:]).removeprefix('of ')
            if len(stripped.split())>=2:steps.append(stripped)
        if not steps and value.lower().endswith((' engineer',' analyst',' developer',' designer',' consultant',' specialist',' accountant')):
            if not value.lower().startswith(('junior ','assistant ')):steps.append('Junior '+value)
    seen={radar.norm(t) for t in (*primary,value)}
    def unique(items):
        for t in items:
            key=radar.norm(t)
            if key not in seen:
                seen.add(key)
                yield t
    limit=8 if primary and primary[0]=='Digital Transformation Consultant' else 6
    return tuple(unique(parallel+list(base[0])))[:limit],tuple(unique(steps+list(base[1])))[:limit]

def search_batch(value,region,mode,page,progress,ai_training=False,extra=(),semantic=False,proposals=None):
    variants=next((group for group in FAMILIES if radar.norm(value) in map(radar.norm,group)),())
    primary=variants or (value,)
    paths=related_paths(value,primary,proposals or {})
    if paths:variants+=paths[0]+paths[1]
    if ai_training and 'Creative Trainer' in variants:
        variants+=next(g for g in FAMILIES if 'AI Instructor' in g)
    variants=tuple(dict.fromkeys((*variants,*extra)))
    pool_rows=feeds.ReviewPool((proposals or {}).get('functions',[]),variants or primary)
    audit={}
    if hasattr(progress,'stream_rows'):
        progress.stream_rows(lambda title:branch(title,paths,primary) if any(paths) else '')
    merged=trimmed=0
    if not page:
        # Start the index before opening the live portals, even during geographic planning.
        with ThreadPoolExecutor(1) as executor:
            args=(value,region,mode,variants,progress)
            if progress:
                progress.plan(1)
                future=executor.submit(progress.track,express_index.NAME,express_index.search,*args)
            else:
                future=executor.submit(express_index.search,*args)
            try:
                tree=radar.search(value,region,mode,[],progress=progress,variants=variants,audit=audit,pool_rows=pool_rows,index_query=True)
            except Exception as exc:
                tree=dict(rows=[],report=[['Radar',0,0,type(exc).__name__]],more=True)
            indexed,entry=future.result()
        merged=tree.get('merged',0)
        trimmed=max(0,tree.get('total',len(tree['rows']))-len(tree['rows']))
        rows,report,more=tree['rows'],tree['report'],tree['more']
        report.insert(0,entry)
        known={feeds.clean_link(r['url']) or r['url'] for r in rows}
        fresh=[]
        for item in indexed:
            if item['url'] in known:
                merged+=1
                continue
            known.add(item['url'])
            fresh.append(item)
        rows=fresh+rows
    else:
        title,code=radar.target(value)
        initial,_=feeds.select(title,region,mode,[],0)
        keys,more=feeds.select(title,region,mode,[],page)
        batch=[k for k in keys if k not in initial]
        iso='AR' if region=='Argentina' else region
        follow=[]
        if page==4 and (not mode or 'remote' in mode.split('+')) and (not iso or iso in radar.countries or iso in radar.AREAS):
            known={radar.norm(t) for t in (*primary,*paths[0],*paths[1],value)}
            for term in extra:
                if radar.norm(term) not in known:
                    follow.append(term)
                    known.add(radar.norm(term))
        if progress:progress.plan(len(batch)+len(follow))
        def lookup(term):
            label='Himalayas · '+term
            try:
                found=progress.track(label,radar.remote,term,None,iso) if progress else radar.remote(term,None,iso)
                if hasattr(progress,'collect'):progress.collect(found)
                return [dict(r,variant=term) for r in found],[label,None,len(found),'']
            except (OSError,ValueError,KeyError,TypeError) as exc:
                return [],[label,0,0,type(exc).__name__]
        queries=[feeds.pool.submit(lookup,t) for t in follow]
        rows,report,_=feeds.expand(title,code,region,mode,[],page,progress,batch=batch,variants=variants,audit=audit,pool_rows=pool_rows)
        for query in queries:
            found,entry=query.result()
            rows.extend(found)
            report.append(entry)
    for row in rows:
        row['branch']=branch(row['title'],paths,primary) if any(paths) else ''
    hot={r['url'] for r in pool_rows}
    inventory=[r for url,r in pool_rows.inventory.items() if url not in hot]
    return dict(rows=rows,merged=merged,trimmed=trimmed,inventory=inventory,candidates=pool_rows or [],boards=sum(not r[3] for r in report),attempts=sum(r[3]!='provider_paused' for r in report),more=more,
                sources=[dict(name=r[0],read=r[1],hits=r[2],error=r[3],company=feeds.FEATURED.get(r[0],[])[:2]) for r in report],
                failedSources=[r[0] for r in report if r[3] and r[3]!='provider_paused'],variants=variants,audit=audit)
