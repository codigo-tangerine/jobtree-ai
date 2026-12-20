let language='en';
try { if(localStorage.getItem('jt-language')==='es') language='es'; } catch {}
const tr=text=>language==='en' && Object.hasOwn(translations,text)?translations[text]:text;
const pick=(es,en)=>language==='en'?en:es;
const jobTreeWorldEntry=()=>pick('/world/predio/calle/index.html','/world/en/predio/calle/index.html')+'?precarga=ventas';
Object.assign(translations,{
 '4 años o más':'4+ years','6 años o más':'6+ years','8 años o más':'8+ years','12 años o más de experiencia laboral':'12+ years of work experience',
 'Ambas vías requieren experiencia en asuntos globales, inteligencia o investigaciones.':'Both paths require experience in global affairs, intelligence or investigations.',
 'Análisis de negocio en PLM y desarrollo con Teamcenter.':'PLM business analysis and Teamcenter development.',
 'Hay cláusulas contradictorias sobre el título. Confirmá la condición con la empresa.':'The degree requirements conflict. Confirm them with the employer.',
 'Se acepta un título extranjero equivalente. No se menciona sustitución por experiencia.':'An equivalent international degree is accepted. Experience is not listed as a substitute.',
 'Matriz inicial':'Initial study','Estudio complementario':'Supplemental study','Sin ubicación':'Location unknown',
 'Estudios en curso o previstos':'Current or planned enrollment','Otras vías académicas':'Other academic paths',
 'Proveedor IA':'AI provider','Aplicación':'AI adopter','Mixta o servicios':'Mixed or services','proveedor de IA':'AI provider','empresa usuaria':'AI adopter','servicios mixtos':'Mixed services',
 'no informado':'Not reported','Procesos':'Processes','Adopción':'Adoption','Preventa':'Presales','Proyectos':'Projects','Transformación':'Transformation','Modelos':'Models','Gobierno de modelos':'Model governance','Análisis de negocio':'Business analysis','Ingeniería de IA':'AI engineering','Operaciones':'Operations','Gobierno de IA':'AI governance','Comercial':'Sales','Producto':'Product','Control de gestión':'Management control','Formación':'Education','liderazgo':'Leadership','especialista':'Specialist','coordinación':'Coordinator','responsable':'Lead','Anunciante reservado':'Undisclosed employer','México':'Mexico','España':'Spain','Perú':'Peru','Latinoamérica':'Latin America','Argentina, Chile o Perú':'Argentina, Chile or Peru','España o Latinoamérica':'Spain or Latin America'
});
let roles,escenas,glosario,ejemplos,labels;
function setCopy(){
  document.documentElement.lang=pick('es-AR','en-US');
  document.querySelector('.skip').textContent=pick('Ir al contenido','Skip to content');
  $('tray').setAttribute('aria-label',pick('Selección para comparar','Roles to compare'));
  roles=pick(rolesES,englishRoles);
  escenas=pick(escenasES,englishScenes);
  glosario=pick(glosarioES,englishGlossary);
  ejemplos=pick(ejemplosES,englishExamples);
  labels=groupNames.map(tr);
  setHeaderCopy();setExamples();setCriteria();setJobSignals();
}
function switchLanguage(next){
  if(next===language||!['en','es'].includes(next))return;
  const previous=examples.flat().map(([,title])=>title);
  tutorialOffset=0;language=next;
  try{localStorage.setItem('jt-language',language)}catch{}
  setCopy();
  const current=examples.flat().map(([,title])=>title);
  for(const field of ['draft','query']){
    const i=previous.indexOf(state[field]);
    if(i>=0)state[field]=current[i];
  }
  $('toast').hidden=true;
  if(state.page==='express'&&adventure){
    $('header').innerHTML=welcomeHeader();
    adventure.setLanguage(language);
    if(expressRun?.tasks)drawExpress(expressRun);
  }else paint();
  focusId('language');
}
