// Extracción conservadora y local. Las marcas son propuestas sujetas a revisión.
// Sincronizar las claves con los catálogos, nunca persistir el texto de entrada.
'use strict';
const chatReading=(()=>{
  const words='cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho diecinueve veinte'.split(' ');
  const en='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ');
  const alternates={un:1,una:1,treinta:30,thirty:30,cuarenta:40,forty:40,cincuenta:50,fifty:50,sesenta:60,sixty:60,cien:100,hundred:100};
  function numeric(text){
    const cleaned=String(text??'').slice(0,4000)
      .replace(/(?:u\$s|us\$)/ig,' usd ')
      .replace(/\b(\d{1,3})[.,](\d{3})\b/g,'$1$2')
      .replace(/\d+[.,]\d+|\b\d+\s*(?:-|a|o|or|to)\s*\d+\b|(?:^|\s)-\d+/gi,' cantidadambigua ')
      .replace(/(\d)(?=[a-z])/gi,'$1 ').replace(/\busd(?=\d)/gi,'usd ');
    return normalizar(cleaned).split(' ').map(k=>{
      if(words.includes(k))return words.indexOf(k);
      if(en.includes(k))return en.indexOf(k);
      return Object.hasOwn(alternates,k)?alternates[k]:k;
    }).join(' ');
  }
  const first=(text,re,max,min=0)=>{
    const m=text.match(re);
    if(!m)return null;
    const n=Number(m[1]);
    return n>=min&&n<=max?n:null;
  };
  const h='(?:h|hrs?|hs|horas?|hours?)';
  const hourPattern=new RegExp('\\b(\\d+) *'+h+'\\b');
  function weekly(text,direct){
    // El tiempo que lleva el empleo no equivale al disponible para estudiar.
    const t=numeric(text).replace(/\b(?:trabajo|laburo|trabajaba|trabaje|work|worked|working|jornada (?:laboral )?de|turno de|contrato de) (?:unas? |hasta |about |around |de )?\d+ (?:hs?|hrs?|horas?|hours?)(?: (?:por semana|semanales|a week|per week|weekly))?\b/g,' ');
    if(/\b(?:horas? y media|and a half hours?|no tengo \d+ (?:hs?|horas?)|no (?:puedo|quiero) dedicar)\b/.test(t))return null;
    if(/\b(?:cantidadambigua|diari[ao]s?|al dia|por dia|mensual(?:es)?|al mes|por mes|per day|a day|daily|monthly|per month)\b/.test(t)&&!/\b(?:semana|semanales|weekly|week)\b/.test(t))return null;
    const perWeek=new RegExp('\\b(\\d+) *(?:'+h+' )?(?:(?:a la |en la |a |por |cada |x |la |per |a )?(?:semana|semanales?|weekly|week))\\b');
    const n=first(t,perWeek,60,1);
    if(n!==null)return n;
    if(direct&&/^(?:(?:unas?|hasta|alrededor de|aprox|about|around|up to) )?\d+$/.test(t))return first(t,/(\d+)$/,60,1);
    const slots=t.split(/\b(?:y|and|pero|but|ademas)\b/);
    for(const s of slots){
      if(/\b(?:elegibles?|eligible|formacion|training|curso|course|capacitacion|pmi|pmp|capm|hice|complete[ds]?|acredito|aprobe|took|worked|trabaj\w*|labur\w*|no|not|never|media)\b/.test(s))continue;
      if(direct||/\b(?:dispon\w*|dedic\w*|estudi\w*|puedo|spare|study|available|commit|dedicate|tengo|i have|seman\w*|week\w*)\b/.test(s)){
        const value=first(s,hourPattern,60,1);
        if(value!==null)return value;
      }
    }
    return null;
  }
  function budget(text,direct){
    const t=numeric(text);
    if(/\b(?:sin presupuesto|no tengo presupuesto|no voy a (?:gastar|pagar|invertir)|no (?:puedo|quiero) (?:pagar|gastar|invertir)|costo cero|costo 0|sin costo|sin gastar|solo (?:lo )?grat(?:is|uito\w*)|free only|only free|no budget|cannot (?:pay|spend)|can t (?:pay|spend)|don t want to (?:pay|spend))\b/.test(t))return 0;
    if(direct&&/^(?:gratis|gratuit[oa]|nada|nada por ahora|ninguno|nothing|free|none|zero|no money)$/.test(t))return 0;
    if(/\b(?:pesos?|ars|euros?|eur|salari\w*|sueldo|salary|cobro|mi ingreso|earn|cuesta|costs?)\b/.test(t)||/€/.test(text))return null;
    if(direct&&/^(?:(?:unos?|hasta|alrededor de|aprox|about|around|up to) )?\d+$/.test(t))return first(t,/(\d+)$/,100000);
    if(/\b(?:no tengo|no puedo gastar|no pienso gastar|i don t have) (?:usd )?\d+ (?:usd|dolares?|dollars?)\b/.test(t))return null;
    const amount=first(t,/\b(?:usd|dolares?|dollars?) *(\d+)\b/,100000)??first(t,/\b(\d+) *(?:usd|dolares?|dollars?)\b/,100000);
    if(amount!==null)return amount;
    return first(t,/\b(?:presupuesto|tope|gastar|pagar|invertir|budget|spend|invest|pay|limit)(?: (?:de|es|is|of|hasta|up to|maximo|max|en|para certificar)){0,3} (\d+)\b(?! (?:horas?|h|hs|hrs?|hours?|meses|months|anos|years))/,100000);
  }
  function region(t){
    if(/\b(?:alemania|germany|deutschland|berlin|munich|hamburgo)\b/.test(t))return 'DE';
    if(typeof regions!=='undefined'&&regions){
      const exact=Object.keys(regions).find(k=>k.length===2&&normalizar(regions[k])===t);
      if(exact)return exact;
    }
    if(/\b(?:otra latam|resto de (?:latam|latinoamerica)|other latam|latam sin argentina|latam except argentina)\b/.test(t))return 'Otra LATAM';
    if(/\b(?:latam|latinoamerica|latin america|america latina)\b/.test(t))return 'LATAM';
    if(/\b(?:ee uu|eeuu|estados unidos|usa|u s(?: a)?|united states|(?:in the|en|jobs in) us|us (?:jobs|only|roles))\b/.test(t)||/^(?:us|in the us|the us)$/.test(t))return 'US';
    if(/\b(?:mexico|peru|brasil|brazil|chile|colombia|uruguay|ecuador|paraguay|bolivia|venezuela|costa rica|panama)\b/.test(t))return 'Otra LATAM';
    if(/\b(?:exterior|abroad|otros paises|other countries|espana|spain|europe|europa|canada|uk|reino unido)\b/.test(t))return 'Exterior';
    if(/\b(?:argentina|buenos aires|caba|gba|amba)\b/.test(t)||t==='ar')return 'Argentina';
    return '';
  }
  // La antigüedad general sirve para elegir el recorrido. No suma meses para PMI.
  function hasWorkHistory(t){
    const n=numeric(t);
    if(/\b(?:no (?:trabaje|labure|llevo|estuve)|nunca (?:trabaje|labure)|didn t work|haven t worked)\b/.test(t))return false;
    if(/\b(?:(?:trabaje|labure|vengo trabajando|vengo laburando|i worked|i ve worked|i have worked) (?:durante |por |for |hace |mas de |unos )?[1-9]\d* (?:anos?|mes(?:es)?|years?|months?)|hace [1-9]\d* (?:anos?|mes(?:es)?) (?:que )?(?:trabajo|laburo)|[1-9]\d* (?:anos?|mes(?:es)?) de (?:experiencia|antiguedad|trayectoria laboral))\b/.test(n))return true;
    // Con «llevo X años en…», evitamos confundir residencia o estudios con un empleo.
    const field=n.match(/\b(?:llevo|estuve) (?:mas de |unos )?[1-9]\d* (?:anos?|mes(?:es)?) (?:trabajando |laburando )?(?:en|como) (.+)/)?.[1];
    return !!field&&!/^(?:(?:el |la |una? )?(?:facu(?:ltad)?|universidad|colegio|secundari[oa]|escuela|carrera|curso|pais|ciudad|provincia)|casa|estudio\w*|busca de)\b/.test(field)&&!region(field.split(' y ')[0]);
  }
  function persona(t){
    if(!/\b(?:no (?:quiero|busco|pienso) cambiar|not changing|don t want to switch)\b/.test(t)&&/\b(?:reconvert\w*|reconversion|cambi(?:ando|o|ar) (?:de )?(?:area|rubro|carrera|sector|profesion|trabajo)|dar un giro|migram\w* a|career (?:switch\w*|chang\w*|transition)|(?:chang\w*|switch\w*) (?:my )?(?:career\w*|industr\w*|field\w*)|reskill\w*)\b/.test(t))return 'switcher';
    if(!/\b(?:no soy principiante|not a beginner|no es mi primer|not my first)\b/.test(t)&&/\b(?:sin experiencia|recien (?:empiezo|arranco|termino|me recibi)|primer (?:trabajo|empleo|laburo|puesto)|(?:recien )?estoy (?:arrancando|empezando)|(?:busco|quiero) mi primera (?:chamba|experiencia laboral|oportunidad laboral)|arranc\w* de cero|empez\w* de cero|principiante|nunca (?:trabaje|labure)|no tengo experiencia|starter|beginner|first job|no (?:work )?experience|just starting|never worked|entry level|starting out|new to work)\b/.test(t))return 'starter';
    if(hasWorkHistory(t))return 'expert';
    if(/\b(?:me dedico a|soy (?:analista|consultor[a]?|especialista|gerente|responsable|docente|profesor[a]?|ingenier[oa]|programador[a]?|desarrollador[a]?|arquitect[oa]|jef[ea]|director[a]?|coordinador[a]?|administrativ[oa]|tecnic[oa]|project manager|scrum master|fde|lider))\b/.test(t)&&!/\b(?:no soy|no me dedico)\b/.test(t))return 'expert';
    if(/\b(?:tengo (?:mucha |bastante |algo de |varios anos de )?experiencia|con experiencia|ya (?:trabajo|trabaje|laburo|labure)|experiencia laboral|soy profesional|trabaj(?:o|e) (?:de|en|como|con|hace)|labur(?:o|e) (?:de|en|como|con|hace)|senior|profesional con|experienced|work experience|i (?:have |ve )?(?:work|worked) (?:as|in|with|for)|\d+ (?:anos|years?) (?:de experiencia|trabajando|laburando|working|of experience|experience))\b/.test(t)&&!/\b(?:no (?:trabajo|laburo|tengo (?:mucha |bastante |algo de )?experiencia)|no soy profesional|no soy senior|not experienced|not senior)\b/.test(t))return 'expert';
    if(/\b(?:estudiante|estoy estudiando|estudio (?:en|una|para)|student|in college|still studying|currently studying)\b/.test(t)&&!/\b(?:no soy estudiante|not a student)\b/.test(t))return 'starter';
    return '';
  }
  const intent=/\b(?:me gustaria|estoy buscando|me (?:interesa|gusta|encanta)|quisiera|quiero|busco|apunto a|mi (?:objetivo|meta|interes)|planeo|prefiero|sueno con|aprender|convertirme en|i (?:d )?(?:want|like|hope|plan|love|enjoy)|want to|interested in|looking (?:to|for)|aspiring|aiming (?:to|for)|my (?:goal|target)|would like|become|learn)\b/;
  const negative=/\b(?:no|nunca|tampoco|ni|sin|todavia no|me falta|desconozco|not|never|neither|without|don t|haven t|didn t|can t|cannot|lack)\b/;
  const experience=/\b(?:soy|fui|tengo|uso|use|se usar|manejo|conozco|domino|experiencia|trabaj(?:o|e|aba|ando)|labur(?:o|e|aba|ando)|coordino|coordine|dirigi|lidero|lidere|gestione|gestiono|utilizo|utilice|cuento con|obtuve|aprobe|s[eé]|ya hice|aprendi|i am|i m|i have|i know|i use|i used|i work\w*|i manage\w*|experience with|proficient in|skilled in)\b/;
  const supplement={
    project:/\b(?:project leadership|managing projects|managed projects|project planning|(?:dirigiendo|liderando|gestionando|gestiono|coordino|dirijo|llevo|llevaba) proyectos|liderazgo de proyectos|direccion de proyectos)\b/,
    english:/\b(?:b2|c1|c2|fluent|advanced) english\b|\b(?:english meetings|meetings in english)\b/,
    service:/\b(?:customer (?:service|support)|soporte a clientes|atiendo clientes)\b/,
    needs:/\b(?:client facing|customer interviews?|interview(?:ing|ed) (?:clients|users|customers)|entrevist[eo] clientes)\b/,
    risk:/\b(?:risk (?:management|analysis)|manage risks|gestiono riesgos)\b/,
    llm:/\b(?:generative ai|ai agents|language models?)\b/,
    product:/\b(?:prioritization|product strategy)\b/,
    retro:/\b(?:retrospectives?|meeting facilitation|facilitat(?:ing|ed) meetings|facilitando reuniones)\b/,
    clean:/\b(?:data cleaning|data cleansing)\b/,
    mining:/\b(?:process analysis|continuous improvement|process mapping|process improvement)\b/
  };
  const codeAliases={
    pmp:/\b(?:pmp|project management professional)\b/,capm:/\b(?:capm|certified associate in project management)\b/,
    psm:/\b(?:psm|professional scrum master) ?(?:1|i)\b/,pspo:/\b(?:pspo|professional scrum product owner) ?(?:1|i)\b/,
    csm:/\b(?:csm|certified scrum ?master)\b/,saa:/\b(?:aws saa|saa c0[0-9]|aws (?:certified )?solutions architect associate)\b/,
    gde:/\b(?:google (?:cloud )?(?:professional )?data engineer)\b/,
    gml:/\b(?:google (?:cloud )?(?:professional )?(?:machine learning|ml) engineer)\b/
  };
  function certificates(s,continuation=false){
    if(/\b(?:venci\w*|caduc\w*|inactiv\w*|expired|lapsed|pending|pendiente|prepar\w*|studying|por rendir|voy a rendir|para rendir|quiero|me gustaria|busco|piden|exigen|requiere\w*|requires?|my boss|mi (?:amigo|amiga|jefe|empresa|equipo|pareja|hermano|hermana)|su certificacion|(?:mi |el |un )?curso (?:de |para )?|i need|i want|i plan|quiero sacar|rendir|a futuro|training for|exam prep)\b/.test(s))return [];
    if(!continuation&&!/\b(?:tengo|obtuve|aprobe|saque|consegui|logre|poseo|cuento con|me certifique|certificad[oa] en|vigentes?|activ[ao]s?|i (?:have|hold|earned|passed|got)|i ve (?:earned|passed|got)|certified in|certified|active|current|valid|my certification)\b/.test(s))return [];
    return Object.keys(exams).filter(k=>{
      const pattern=codeAliases[k]||new RegExp('\\b'+normalizar(exams[k].code).replaceAll(' ',' ?')+'\\b');
      return pattern.test(s);
    });
  }
  const extraTargets=[
    ['fde',/\b(?:fde|forward deployed|(?:implementar|integrar|desplegar|crear|desarrollar|deploy|implement|integrate|deliver|build|develop) (?:la |una? |soluciones? de |soluciones? con |a |an )?(?:ia|ai|inteligencia artificial)\b.*\b(?:clientes?|customers?|clients?))\b/],
    ['scrum',/\b(?:scrum ?master|facilitador(?:a)? de (?:equipos )?scrum|facilitar scrum|facilitate scrum|destrabar equipos)\b/],
    ['pm',/\b(?:project manag(?:er|ement)|(?:lider|gerente|director|jefe|responsable|coordinador|gestion|direccion) de proyectos?|(?:gestionar|coordinar|liderar|dirigir|manejar|administrar|planificar) (?:un |los )?proyectos?|(?:manage|coordinate|lead|run|managing|leading|coordinating) (?:a )?projects?)\b/],
    ['science',/\b(?:ciencia de datos|data science)\b/],
    ['analytics',/\b(?:ingenieria de datos|data engineering|data engineer)\b/],
    ['data',/\b(?:data analyst|data analytics|data analysis|analista de datos|analitica de datos|business intelligence|power bi)\b/],
    ['ml',/\b(?:machine learning|ml engineer)\b/],
    ['auto',/\b(?:automatizar|automation|automatizacion|automate|automating)\b/],
    ['product',/\b(?:product owner|product manager|lider de producto)\b/]
  ];
  function targetOf(s,explicit){
    if(!s||/^(?:aprender |obtener |rendir |certificarme en )?(?:pmp|capm|psm i|pspo i|csm|pl ?300|az ?900)$/.test(s))return '';
    if(/^(?:(?:ser|be|a|be a|un|una) )?(?:pm|p m)$/.test(s))return 'pm';
    const alias=extraTargets.find(([id,re])=>Object.hasOwn(tracks,id)&&re.test(s));
    if(alias)return alias[0];
    if(/^(?:mi )?(?:presupuesto|budget|gastar|invertir|spend|pay|certificarme|rendir|comprar|tengo|puedo|have|i can|ahorrar|pagar)\b/.test(s))return '';
    if(!explicit&&/\b(?:experiencia|meses|anos|years?|months?|horas|hours|presupuesto|budget|usd)\b/.test(s))return '';
    return buscarTarea(s)[0]?.id||'';
  }
  function intro(text){
    const raw=String(text??'').slice(0,4000);
    const t=normalizar(raw),numbers=numeric(raw);
    const out={persona:persona(t),region:region(t)||raw.split(/[,;\n]+/).map(s=>region(normalizar(s))).find(Boolean)||'',known:[],held:[],weekly:weekly(raw,false),budget:budget(raw,false),months:null,training:null,degree:'',target:''};
    const known=new Set(),held=new Set();
    const pieces=raw.split(/[,;.!?\n]+/).flatMap(x=>normalizar(x).split(/\b(?:pero|aunque|but|however|y ahora|and now|(?:y|and) (?=(?:yo |i )?(?:quiero|busco|me |tengo|no |nunca|se |uso|manejo|trabajo|ya |use|know|have|want|don t|would|looking|enjoy)))\b/)).map(x=>x.trim()).filter(Boolean);
    let pending=false,continuation=false;
    for(const s of pieces){
      const wants=intent.exec(s);
      const neg=negative.exec(s);
      const stop=Math.min(wants?.index??s.length,neg?.index??s.length);
      const facts=s.slice(0,stop).trim();
      if(experience.test(facts)||/\b(?:vigentes?|valid|active|titulo de grado|(?:finished|completed) high school|graduated (?:from )?high school|high school diploma|secundario completo|(?:termine|finalice) (?:el |la )?secundari[oa])\b/.test(facts))pending=false;
      if(neg||wants)continuation=false;
      const direct=!wants&&!neg&&!experience.test(s)&&!pending;
      const goal=wants&&(!neg||neg.index>wants.index)?s.slice(wants.index+wants[0].length,neg?.index).trim():'';
      const directTask=direct&&/^(?:[a-z]+(?:ar|er|ir)|manage|analy[sz]e|automat\w+|lead|help|build|deploy|coordinate|train|organize|plan|integrate|connect|improve|create|find|make|predict|reduce|run) /.test(s);
      const directRole=direct&&(/^(?:pm|fde|scrum ?master|project manager|gerente de proyectos|forward deployed engineer)$/.test(s)||rolesES.some(r=>[r.title,r.alias].map(normalizar).includes(s)));
      if(goal){out.target=targetOf(goal,true)||out.target;}
      else if((directTask||directRole)&&!out.target)out.target=targetOf(s,false);
      if(!pending&&facts&&!directTask&&!directRole){
        for(const k of detectExperience(facts))known.add(k);
        for(const [k,pattern] of Object.entries(supplement))if(Object.hasOwn(lessons,k)&&pattern.test(facts))known.add(k);
        const credentials=certificates(facts,continuation);
        for(const k of credentials)held.add(k);
        continuation=credentials.length>0&&!neg&&!wants;
      }
      if(!facts||directTask||directRole||neg||wants)continuation=false;
      if(neg||wants)pending=true;
      if(!facts||pending)continue;
      if(/\b(?:cursando|en curso|incomplet\w*|in progress|studying|pursuing|estudiando|me faltan|necesito)\b/.test(facts))continue;
      if(/\b(?:titulo (?:universitario|de grado)|grado universitario|grado completo|licenciad[oa]|licenciatura|universitari[oa] complet[oa]|bachelor s?|master s degree|masters degree|posgrado|doctorado|phd|graduate degree|college degree|grado o superior)\b/.test(facts))out.degree='degree';
      if(!out.degree&&/\b(?:secundari[oa] complet[oa]|(?:termine|finalice|complete) (?:el |la )?secundari[oa]|bachiller|high school diploma|(?:finished|completed) high school|graduated (?:from )?high school|high school graduate)\b/.test(facts))out.degree='secondary';
      if(/\b(?:acreditad\w* por (?:el )?gac|gac accredited)\b/.test(facts))out.degree='gac';
      if(/\b(?:terciario corto reconocido|associate s? degree|terciario reconocido por pmi)\b/.test(facts))out.degree='short';
    }
    // Un número aislado o años genéricos de experiencia no acreditan experiencia de dirección.
    const pm='(?:dirigiendo|gestionando|liderando|coordinando|(?:de |en )?(?:gestion|direccion|liderazgo) de|(?:como )?(?:gerente|director|lider) de) proyectos?|(?:como |as a |in |of )?project manag(?:er|ement)|(?:leading|managing|directing) projects?';
    const span='(\\d+) (meses?|anos?|months?|years?)';
    const duration=numbers.match(new RegExp('\\b'+span+' (?:de experiencia en |de experiencia |of experience in |of experience )?(?:'+pm+')\\b'))||
      numbers.match(new RegExp('\\b(?:'+pm+'|(?:dirigi|lidere|gestione|maneje) proyectos|managed projects) (?:durante |por |for )?'+span+'\\b'));
    if(duration&&!/\b(?:no (?:tengo|llevo|dirigi)|sin experiencia|me faltan|necesito|faltan|necesitaria|need|missing|don t have)\b/.test(t)){
      const n=Number(duration[1])*(/^(?:ano|year)/.test(duration[2])?12:1);
      if(n<=120)out.months=n;
    }
    const eligible='(?:elegibles?|acreditables?|eligible|de formacion elegible|de capacitacion elegible|de formacion (?:en gestion de proyectos|para pmi)|de capacitacion en gestion de proyectos|of eligible training|of project management education|of project management training|pmi training)';
    if(!/\b(?:me faltan|faltan|pendientes?|necesito|quiero hacer|necesitaria|need|missing|don t have|no tengo|me quedan)\b/.test(t)){
      out.training=first(numbers,new RegExp('\\b(\\d+) '+h+' (?:'+eligible+')\\b'),500)??first(numbers,/\b(\d+) (?:eligible training|eligible|project management training) hours?\b/,500);
    }
    out.known=[...known];
    out.held=[...held];
    return out;
  }
  return {intro,weekly,budget,numeric};
})();
function readIntro(text){return chatReading.intro(text);}
function readWeekly(text){return chatReading.weekly(text,true);}
function readBudget(text){return chatReading.budget(text,true);}
