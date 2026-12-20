"""Geographic planning only. Never request URLs or execute code from the research package."""
import csv, hashlib, zipfile
from collections import defaultdict, deque
from pathlib import Path

PACKAGE = Path(__file__).with_name('radar_data')/'JobTree-Radar-Geografico.zip'
with zipfile.ZipFile(PACKAGE) as archive:
    for line in archive.read('SHA256SUMS.txt').decode().splitlines():
        digest, filename = line.split()
        if hashlib.sha256(archive.read(filename)).hexdigest() != digest:
            raise ValueError(filename)
    tables = {Path(n).stem:list(csv.DictReader(archive.read(n).decode('utf-8-sig').splitlines()))
              for n in archive.namelist() if n.endswith('.csv')}

countries = sorted(tables['paises'],key=lambda p:(int(p['ranking']),p['iso']))
zones = {'south-america':'SA','north-america':'NA','central-america':'CA',
         'caribbean':'CB','asia':'AS','europe':'EU','africa':'AF'}
aliases = {'Argentina':'AR','SUR':'south-america','NORTE':'north-america','CENTRO':'central-america',
           'CARIBE':'caribbean','AFRICA':'africa','EUROPA':'europe','ASIA':'asia','LATAM':'LAT'}

def markets(region):
    region=aliases.get(region,region)
    groups={'CENTRO10':('CA','CB'),'LAT':('SA','CA','CB')}.get(region,(zones.get(region),))
    return [p['iso'] for p in countries if region in ('','ALL','WORLD',p['iso'])
            or p['region'] in groups or region=='LAT' and p['iso']=='MX']

def order(rows):
    buckets=defaultdict(deque)
    for r in sorted(rows,key=lambda r:(-int(r['prioridad']),r['id'])):
        buckets['review' if r['modo']=='revisar' else 'company' if r['tipo']=='Empresa' else 'portal'].append(r)
    ready=[]
    while buckets['company'] or buckets['portal']:
        for q in sorted([buckets['company'],buckets['portal']],key=lambda q:-int(q[0]['prioridad']) if q else 0):
            if q: ready.append(q.popleft())
    return ready,list(buckets['review'])

by_country={c:order([r for r in tables['fuentes'] if r['iso']==c]) for c in markets('')}
def plan(region):
    yield from rotate(markets(region))

def rotate(codes):
    for phase in (0,1):
        queues=[deque(by_country[c][phase]) for c in codes]
        while any(queues):
            for q in queues:
                if q: yield q.popleft()

def directory(region):
    level,codes=fallback(region)
    queries={row['ref']:row['consulta'] for row in tables['consultas']}
    def identity(row):
        return row['iso'],row['dominio']
    controls={identity(row):row for row in tables['controles']}
    history={identity(row):row for row in tables['historico']}
    vendors={row['proveedor'].lower():row['documentacion'] for row in tables['tecnologias']}
    reasons=defaultdict(list)
    for item in tables['pendientes']:
        reasons[identity(item)].append(item['motivo'])
    return dict(level=level,scope=scopes(region),countries=codes,international=tables['internacionales'],
        coverage=[r for r in tables['cobertura'] if r['iso'] in codes],
        sources=[dict(id=r['id'],priority=int(r['prioridad']),iso=r['iso'],name=r['nombre'],url=r['url'],status=r['estado'],
                      mode=r['modo'],kind=r['tipo'],ats=r['ats_posible'],ref=r['ref'],
                      query=queries.get(r['ref'],''),pending=reasons[identity(r)],
                      observed=r['utc'],control=controls.get(identity(r)),history=history.get(identity(r)),
                      documentation=vendors.get(r['ats_posible'].lower()))
                 for r in rotate(codes)])

def country_feeds(region,direct):
    # Only adapters already in the application, with server-defined country filters.
    codes=markets(region)
    return [vendor+iso for vendor in ('amazon','pepsi') for iso in codes if vendor+iso in direct]

# A source's scope determines when to try it, never where a person can work.
SUBREGIONS = {
    'north-america': 'US CA MX BM GL PM', 'central-america':'BZ CR GT HN NI PA SV',
    'south-america':'AR BO BR CL CO EC FK GF GY PE PY SR UY VE',
    'caribbean':'AG AI AW BB BL BQ BS CU CW DM DO GD GP HT JM KN KY LC MF MQ MS PR SX TC TT VC VG VI',
    'northern-europe':'AX DK EE FI FO GB GG IE IM IS JE LT LV NO SE SJ',
    'western-europe':'AT BE CH DE FR LI LU MC NL',
    'southern-europe':'AD AL BA ES GI GR HR IT ME MK MT PT RS SI SM VA XK',
    'eastern-europe':'BG BY CZ HU MD PL RO RU SK UA',
    'southern-asia':'AF BD BT IN IR LK MV NP PK','eastern-asia':'CN HK JP KP KR MN MO TW',
    'western-asia':'AE AM AZ BH CY GE IL IQ JO KW LB OM PS QA SA SY TR YE',
    'central-asia':'KG KZ TJ TM UZ','southeastern-asia':'BN ID KH LA MM MY PH SG TH TL VN',
    'northern-africa':'DZ EG EH LY MA SD TN','southern-africa':'BW LS NA SZ ZA',
    'western-africa':'BF BJ CI CV GH GM GN GW LR ML MR NE NG SH SL SN TG',
    'eastern-africa':'BI DJ ER ET IO KE KM MG MU MW MZ RE RW SC SO SS TZ UG YT ZM ZW',
    'middle-africa':'AO CD CF CG CM GA GQ ST TD',
    'australasia':'AU NZ NF CX CC','melanesia':'FJ NC PG SB VU',
    'micronesia':'FM GU KI MH MP NR PW UM','polynesia':'AS CK NU PF PN TK TO TV WF WS'
}
CONTINENTS = {
    'americas':'north-america south-america central-america caribbean',
    'europe':'northern-europe western-europe southern-europe eastern-europe',
    'asia':'southern-asia eastern-asia western-asia central-asia southeastern-asia',
    'africa':'northern-africa southern-africa western-africa eastern-africa middle-africa',
    'oceania':'australasia melanesia micronesia polynesia'
}

def scopes(region):
    code=aliases.get(region,region)
    sub=next((name for name,group in SUBREGIONS.items() if code==name or code in group.split()),None)
    continent=next((name for name,groups in CONTINENTS.items() if name==code or sub in groups.split()),None)
    if code=='LAT':return None,'LAT','americas'
    return (code if len(code)==2 and code.isupper() else None,sub,continent)

def fallback(region):
    """Nearest available atlas. Keep the original destination for matching."""
    if markets(region):return 'selected',markets(region)
    iso,sub,continent=scopes(region)
    for level,groups in [('region',[sub]),('continent',CONTINENTS.get(continent,'').split())]:
        allowed={c for group in groups for c in SUBREGIONS.get(group,'').split()}
        codes=[c for c in markets('') if c in allowed]
        if codes:return level,codes
    return 'general',[]
