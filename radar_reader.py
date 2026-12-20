import xml.etree.ElementTree as ET
import datetime, hashlib, http.client, ipaddress, json, os, re, socket, ssl, time, webbrowser
from collections import deque
from html.parser import HTMLParser
from urllib.parse import urlsplit, urljoin, urlunsplit, quote
from urllib.robotparser import RobotFileParser
UA='JobTreeAI/1.0'
LIMIT=1500000
FEED_LIMIT=5000000
TEXT_TYPES={'text/html','application/xhtml+xml','text/plain','application/json','application/javascript','text/javascript'}
ADAPTERS={}
FIXTURES={}
def normalize(url):
    if not isinstance(url,str) or len(url)>4096 or any(ord(c)<32 for c in url):
        raise ValueError('URL inválida.')
    p=urlsplit(url)
    if p.scheme!='https' or not p.hostname or p.username is not None or p.password is not None or p.port not in (None,443):
        raise ValueError('Se requiere HTTPS público sin credenciales ni puerto personalizado.')
    host=p.hostname.encode('idna').decode().lower().rstrip('.')
    if not re.fullmatch(r'[a-z0-9.-]+',host) or '.' not in host or host.endswith(('.local','.internal','.localhost')):
        raise ValueError('Dominio no admitido.')
    try:
        if not ipaddress.ip_address(host).is_global: raise ValueError('Dirección privada o reservada bloqueada.')
    except ValueError as e:
        if 'bloqueada' in str(e): raise
    return urlunsplit(('https',host,quote(p.path or '/',safe="/%:@!$&'()*+,;=-._~"),quote(p.query,safe="%&=+/:;?,-._~"),''))

def public_ip(host):
    addresses={r[4][0] for r in socket.getaddrinfo(host,443,type=socket.SOCK_STREAM)}
    if not addresses or any(not ipaddress.ip_address(ip).is_global or ipaddress.ip_address(ip).is_multicast for ip in addresses):
        raise ValueError('Dirección privada o reservada bloqueada.')
    return sorted(addresses,key=lambda ip: (':' in ip,ip))[0]

class PinnedHTTPS(http.client.HTTPSConnection):
    def __init__(self,host,ip):
        super().__init__(host,timeout=3,context=ssl.create_default_context())
        self.ip=ip
    def connect(self):
        raw=socket.create_connection((self.ip,443),self.timeout)
        try: self.sock=self._context.wrap_socket(raw,server_hostname=self.host)
        except Exception:
            raw.close()
            raise

class FetchResult(tuple):
    def __new__(cls,status,typ,body,url,location=''):
        result=super().__new__(cls,(status,typ,body))
        result.url=url;result.location=location
        return result

def fetch(url):
    p=urlsplit(normalize(url))
    c=PinnedHTTPS(p.hostname,public_ip(p.hostname))
    try:
        c.request('GET',p.path+('?' + p.query if p.query else ''),headers={'User-Agent':UA,'Accept-Encoding':'identity','Accept':'text/html,application/rss+xml,application/atom+xml,application/xml,text/xml,text/plain,application/json'})
        r=c.getresponse()
        typ=r.headers.get_content_type()
        path=p.path.lower().rstrip('/')
        likely_feed=(typ in ('application/rss+xml','application/atom+xml','application/xml','text/xml') or path.endswith(('.rss','.atom','.xml','/feed','/rss','/atom')))
        byte_limit=FEED_LIMIT if likely_feed else LIMIT
        b=r.read(byte_limit+1)
        if len(b)>byte_limit:
            raise ValueError('Supera el máximo de 5 MB por feed.' if likely_feed else 'Supera el máximo de 1,5 MB por página.')
        enc=r.headers.get_content_charset() or 'utf-8'
        if enc.lower() not in ('utf-8','utf8','ascii','iso-8859-1','windows-1252'): enc='utf-8'
        return FetchResult(r.status,typ,b.decode(enc,errors='replace'),url,r.headers.get('Location',''))
    finally: c.close()

class Extractor(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.skip=[]; self.is_title=False; self.title=[]; self.body=[]; self.links=[]; self.date=''
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag in ('script','style','noscript','svg','template','footer','nav'): self.skip.append(tag)
        if tag=='a' and a.get('href') and not any(t not in ('nav','footer') for t in self.skip): self.links.append(a['href'])
        if not self.skip:
            if tag=='title': self.is_title=True
            if tag=='time' and not self.date: self.date=a.get('datetime') or ''
            if tag=='meta' and a.get('property') in ('article:published_time','article:modified_time') and not self.date: self.date=a.get('content') or ''
    def handle_endtag(self,tag):
        if self.skip and tag==self.skip[-1]: self.skip.pop()
        if tag=='title': self.is_title=False
    def handle_data(self,data):
        if self.skip: return
        if self.is_title: self.title.append(data)
        else: self.body.append(data)

def extract(body,typ):
    x=Extractor()
    if typ in ('text/html','application/xhtml+xml'):
        x.feed(body)
        return ''.join(x.title),x.date,' '.join(x.body),x.links
    if typ=='application/json':
        payload=json.loads(body)
        return '', '', json.dumps(payload,ensure_ascii=False,sort_keys=True), []
    return '', '', body, []

def rank_links(url,links,terms,demo=False):
    order={}
    for href in links[:1000]:
        try: candidate=normalize(urljoin(url,href))
        except (ValueError,UnicodeError): continue
        p=urlsplit(candidate)
        if not demo and p.hostname!=urlsplit(url).hostname: continue
        if demo and candidate not in FIXTURES: continue
        if re.search(r'\.(?:png|jpg|jpeg|webp|svg|gif|zip|pdf|mp4|css|js|woff2?)(?:$)',p.path,re.I): continue
        if re.search(r'/(?:login|signin|logout|signout|register|signup)(?:/|$)',p.path,re.I): continue
        score=sum(3 for t in terms if t.lower() in candidate.lower())
        if re.search(r'/(?:docs|releases|changelog|pull|issues|research|index)(?:/|$)',p.path): score+=1
        if p.query: score-=1
        order.setdefault(candidate,score)
    return sorted(order,key=lambda u:-order[u])

class Reader:
    """HTTPS text reader with pinned public DNS, robots checks and per-host pacing."""
    def __init__(self):
        self.robots={};self.last={};self.final_url=''

    def _get_once(self,url):
        url=normalize(url)
        host=urlsplit(url).hostname
        if url not in ADAPTERS:
            if host not in self.robots:
                code,typ,body=fetch('https://'+host+'/robots.txt')
                if code in (404,410): body=''
                elif code!=200: raise ValueError(f'No se pudo comprobar robots.txt (HTTP {code}).')
                if body and '<html' in body[:500].lower(): raise ValueError('robots.txt devolvió una página web; permisos no verificables.')
                rp=RobotFileParser();rp.parse(body.splitlines());self.robots[host]=rp
            rp=self.robots[host]
            if not rp.can_fetch(UA,url): raise ValueError('La fuente no permite esta lectura según robots.txt.')
            delay=max(.6,rp.crawl_delay(UA) or 0)
            rate=rp.request_rate(UA)
            if rate and rate.requests: delay=max(delay,rate.seconds/rate.requests)
            if delay>7: raise ValueError('La pausa exigida por la fuente supera el límite de esta lectura.')
        else: delay=.65
        time.sleep(max(0,delay-(time.monotonic()-self.last.get(host,0))))
        self.last[host]=time.monotonic()
        return fetch(url)

    def get(self,url):
        seen=set()
        for hop in range(4):
            url=normalize(url)
            if url in seen: raise ValueError('La fuente genera un bucle de redirecciones.')
            seen.add(url)
            result=self._get_once(url)
            code,typ,body=result
            if code in (301,302,303,307,308):
                location=getattr(result,'location','')
                if not location: raise ValueError(f'La fuente redirige (HTTP {code}) sin indicar una URL canónica.')
                if hop==3: raise ValueError('La fuente supera el máximo de tres redirecciones.')
                # normalize refuses HTTP downgrades, credentials and private literal IPs.
                # _get_once independently pins DNS and checks robots on the next hop.
                url=normalize(urljoin(url,location));continue
            if code!=200: raise ValueError(f'La fuente respondió HTTP {code}.')
            self.final_url=url
            return code,typ,body
        raise ValueError('No se pudo resolver la URL de la fuente.')

    def read(self,url):
        url=normalize(url)
        code,typ,body=self.get(url)
        if typ not in TEXT_TYPES:
            raise ValueError('Esta lectura admite páginas, texto, JSON y JavaScript público como texto; no ejecuta código.')
        title,date,text,links=extract(body,typ)
        clean=' '.join(text.split())
        if re.search(r'^(just a moment|access denied|attention required|sign in to x)',title.strip(),re.I):
            raise ValueError('La fuente muestra un bloqueo o una pantalla de acceso.')
        if len(clean)<40: raise ValueError('Texto insuficiente; la página puede requerir JavaScript o una sesión.')
        return {'url':self.final_url or url,'requested_url':url,'title':title[:300] or url,'source_date':date[:110],'text':clean[:20000],'excerpt':clean[:1800],'checked_at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'links':rank_links(self.final_url or url,links,[])[:15]}
