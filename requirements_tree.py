"""Conservative extraction of published requirements. Keep the supporting text."""
import re
from html import unescape

YEAR=re.compile(r'(?<![\d.])(\d{1,2})\s*(?:[+＋]|(?:-|–|—|to|a)\s*\d{1,2})?\s*(?:years?|yrs?\.?|años?)\b',re.I)
LEVELS=[('doctorate',r'ph\.?d\b|doctorate|doctorado'),('master',r"master[’']?s? degree|master[’']s|maestría|\bmba\b"),('bachelor',r"bachelor|licenciatura|grado universitario|título universitario|university degree|college degree|\bb\.?[as]\.?\s+(?:in|or)"),('secondary',r'high school (?:diploma|degree)|secundario completo')]
OPTION=r'prefer(?:red|able|ably)|desirable|nice.to.have|bonus (?:if|points)|is a plus|ideally|deseable|valorable'
ALT=r'equivalent.{0,55}(?:experience|work|combination)|experience.{0,50}(?:instead|in lieu|substitut)|experiencia equivalente|or comparable experience'
def requirements(content):
    text=re.sub(r'<(?:br\b[^>]*|/?(?:li|p|h[1-6]|div|tr|section)\b[^>]*)>','\n',unescape(content),flags=re.I)
    lines=[' '.join(unescape(s).split())[:900] for s in re.sub('<[^>]+>',' ',text).splitlines()]
    lines=[s for s in lines if len(s)>2]
    start=next((i for i,l in enumerate(lines) if len(l)<110 and re.match(r"what you.ll do|about the (job|role)|your role|responsibilities|job description|about this role",l,re.I)),0)
    end=next((i for i,l in enumerate(lines) if i>start and len(l)<120 and re.match(r'compensation|benefits|about (us|doordash)|our benefits|explore our benefits|salary range|us salary|equal employment|our commitment|protecting yourself',l,re.I)),len(lines))
    evidence={};metrics={};optional=False;core=[];all_lines=[]
    for line in lines[start:end]:
        if re.search('equal opportunity|discrimination|protected veteran|privacy policy|years? (?:ago|of age|old)|paid leave',line,re.I):continue
        if len(line)<75 and not YEAR.search(line):
            if re.match(r'preferred (qualifications|skills|experience)|nice.to.have|bonus points|desirable skills|what would be great',line,re.I):
                optional=True;continue
            if re.match(r'required|minimum|qualifications|responsibilities|what you.ll|what we offer',line,re.I):optional=False
        all_lines.append(line)
        if optional or re.search(OPTION,line,re.I):
            if len(line)>18:evidence.setdefault('preferred',line)
            continue
        core.append(line)
        levels=[k for k,pat in LEVELS if re.search(pat,line,re.I)]
        if (levels or re.search(r'\bdegree\b',line,re.I)) and 'education' not in evidence:
            evidence['education']=line
            metrics['level']=levels[-1] if levels else 'unknown'
            metrics['alternative']=bool(re.search(ALT,line,re.I))
        years=YEAR.findall(line)
        if years and re.search(r'experience|experiencia|working|leading|managing|as an? |in (?:a |an |the )?|hands.on|professional',line,re.I) and not re.search(r'we.ve|our company|we have|since our|ago|last \d+ years|for over',line,re.I):
            if 'experience' not in evidence:
                evidence['experience']=line
                if len(years)==1 and not re.search(r'up to|less than|at most|within|previous \d+|past \d+',line,re.I) and 0<int(years[0])<=40:
                    metrics['months']=12*int(years[0])
    return dict(excerpt='\n'.join(all_lines)[:16000],core='\n'.join(core)[:16000],evidence=evidence,metrics=metrics)
