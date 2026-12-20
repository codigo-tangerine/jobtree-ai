// Buscador local y determinista. Las reglas son editoriales, independientes de los avisos.
function normalizar(text) {
  return String(text ?? '').toLowerCase().normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}

// Cada expresión se evalúa con límites de palabra, sin tildes ni puntuación.
// Una acción aporta más información que el tema. Las opciones en cada fila
// van del enfoque principal al alternativo. El orden no mide afinidad personal.
const pistasTarea = [
  [25, /f ?d ?e|forward deployed(?: engineer(?:ing)?)?|ingenier[oa] de despliegue|(?:desplegar|integrar|implementar|instalar|poner en produccion|llevar a produccion) (?:una? |la |soluciones? de |modelos? de |sistemas? de )?(?:ia|inteligencia artificial|modelos? de ia)(?: (?:para|en|con) (?:los |mis |el |un )?clientes?)?|despliegue de (?:ia|modelos) en clientes|desarrollar (?:soluciones|software) (?:junto al|con el) cliente/, 'fde'],
  [8, /desplegar|despliegue|pasar a produccion|poner en produccion|integrar sistemas del cliente/, 'fde impl'],
  [23, /project manag(?:er|ement)|project mananger|pm|pmp|capm|pmo|(?:gestion|gerente|responsable|lider|direccion|director|directora|jefe|jefa|coordinador|coordinadora) de proyectos?|(?:gestionar|dirigir|planificar|coordinar|liderar|organizar|administrar) (?:un |el |los |mis |mi )?proyectos?|cronogramas?|gestion de riesgos|coordinar plazos|planificar (?:los )?recursos/, 'pm'],
  [5, /proyectos?/, 'pm scrum'],
  [25, /scrum ?master|scrum|psm(?: i| 1)?|csm|sprints?|retrospectivas?|(?:resolver|quitar|eliminar|remover|destrabar|levantar) (?:los )?(?:bloqueos?|impedimentos?)|desbloquear (?:al |a un )?equipo|facilitar equipos? agiles?/, 'scrum'],
  [7, /metodologias? agiles?|agilidad|equipos? agiles?|facilitar reuniones/, 'scrum pm'],
  [26, /(?:deploy|build|integrate|implement|roll out|ship)(?:ing)? (?:an? |the )?(?:ai|machine learning|ml)(?: solutions?| systems?| models?)? (?:for|at|with|to) (?:a |the |our )?(?:customers?|clients?)|customer facing engineer(?:ing)?|client facing engineer(?:ing)?|forward deployment engineer/, 'fde'],
  [8, /deploy(?:ing)? (?:an? |the )?(?:ai|machine learning|ml)|take models? to production|production deployment/, 'fde ml'],
  [23, /(?:manag(?:e|ing)|lead(?:ing)?|runn?ing|run|coordinat(?:e|ing)|plan(?:ning)?|organiz(?:e|ing)) (?:a |the |my |our )?projects?|project (?:plans?|planning|leaders?|lead|timelines?|milestones?|budgets?|delivery|coordination|coordinators?)|risk management|manage deadlines|coordinate deadlines/, 'pm'],
  [5, /projects?/, 'pm scrum'],
  [25, /retrospectives?|(?:remove|resolve|clear|address) (?:team |the )?(?:blockers?|impediments?)|facilitate (?:the |an? )?agile teams?|unblock (?:the |a )?teams?/, 'scrum'],
  [7, /agile teams?|agile methods?|agile facilitation|facilitate meetings/, 'scrum pm'],
  [14, /bottlenecks?|improve processes|optimize processes|process mapping|reduce delays|streamline|why orders are late/, 'process data auto'],
  [12, /predict\w*|forecast\w*|anticipate|estimate risk|customer churn/, 'science ml'],
  [12, /train(?:ing)? (?:a |an )?(?:model|classifier)|neural networks?|classify|classification/, 'ml science'],
  [14, /automat(?:e|ing|ion)|repetitive tasks?|alerts?|reminders?|notifications?/, 'auto process'],
  [14, /chatbots?|ai assistants?|build an assistant|language models?|generative ai/, 'ai auto'],
  [12, /analy[sz](?:e|ing)|reports?|reporting|dashboards?|metrics?|visuali[sz]e|measure|charts?/, 'data analytics'],
  [12, /data pipelines?|clean data|merge data|combine data|cleaning data|data quality|etl/, 'analytics data'],
  [12, /connect systems|system design|integrat(?:e|ions?)|architecture|sync inventory/, 'arch impl'],
  [12, /configure|implement|roll out|set up|deploy software/, 'impl change'],
  [12, /train staff|training|adoption|organize teams?|manage teams?|change management|coordinate/, 'change process product'],
  [12, /prioriti[sz]e|roadmap|product feature|product strategy|product management/, 'product success'],
  [11, /help customers?|customer support|onboarding|customer service|retention|support clients?/, 'success impl'],
  [4, /deliver(?:y|ies)|late|delays?|orders?|shipping|shipments?|logistics/, 'process auto science data'],
  [4, /complaints?|support tickets?|refunds?|returns?|inquiries/, 'success ai process ml'],
  [4, /customers?|clients?|users?/, 'success product'],
  [4, /sales|revenue|invoices?|profits?|expenses?|budget/, 'data analytics product'],
  [4, /data|spreadsheets?|tables?|databases?|records?/, 'data analytics'],
  [4, /inventory|warehouse|suppliers?/, 'arch process data'],
  [4, /products?|features?|applications?/, 'product success'],
  [4, /processes|workflows?|operations|efficiency/, 'process auto'],
  // Acciones o herramientas específicas
  [9, /predecir|prediccion(?:es)?|predigo|anticipar|anticiparme|pronostic(?:ar|os?)|estimar (?:la |el )?(?:riesgo|demanda|ventas)|prever|proyecciones|proyectar ventas/, 'science ml'],
  [9, /entrenar (?:un |mi )?modelos?|machine learning|aprendizaje automatico|clasificacion de textos|redes neuronales|clasificador(?:es)?/, 'ml science'],
  [15, /chat ?bots?|asistentes? (?:de ia|virtuales?|para)|agentes? (?:de ia|inteligentes?)|respuestas? automaticas?|inteligencia artificial generativa|ia generativa|llms?|gpt|procesamiento de texto/, 'ai auto'],
  [12, /clasific(?:ar|o)|categorizar|etiquetar|separar (?:los )?reclamos/, 'ml ai'],
  [9, /automatiz(?:ar|o|acion|aciones|ados?|adas?)|automatic(?:os?|as?|amente)|sin codigo|low code|no code|power automate|n8n|macros?|tareas? (?:repetitivas?|manuales?)|dejar de copiar|ahorrar tiempo/, 'auto impl'],
  [9, /avis(?:ar|os?)|alertas?|notific(?:ar|aciones|acion)|recordatorios?|enviar (?:un )?(?:mail|correo|mensaje)s?|mandar (?:un )?(?:mail|correo|mensaje)s?/, 'auto impl'],
  [12, /unir|uno datos|unificar|juntar|junto datos|depurar|limpiar (?:los )?(?:datos|registros|archivos|planillas)|consolidar|combinar|cruzar|eliminar duplicados|duplicad[oa]s?|etl|power query|migrar datos/, 'analytics data'],
  [9, /integr(?:ar|acion|aciones)|interconectar|conect(?:ar|o)|sincronizar|arquitectura de sistemas|apis?|intercambiar datos/, 'arch impl auto'],
  [9, /analiz(?:ar|o|amos)|analisis|medir|comparar|calcular|visualizar|interpretar|detectar patrones|entender por que|saber por que|graficar|graficos?|dashboards?|tableros?|reportes?|informes?|indicadores?|kpis?|power bi|tableau/, 'data science'],
  [9, /prioriz(?:ar|o|acion)|(?:elegir|decidir) que (?:mejoras?|funcion|funciones|productos?|lanzar|desarrollar|priorizar|hacer primero)|lanzar|hoja de ruta|roadmap|funcionalidades?|investigar usuarios|entrevistar usuarios|disenar (?:un )?producto/, 'product process'],
  [13, /capacit(?:ar|o|acion|aciones)|ensen(?:ar|o)|formar equipos?|acompanar (?:el |un )?cambio|facilitar talleres|adopcion|transformacion digital|gestion del cambio|cambiar la forma de trabajar/, 'change impl'],
  [9, /organiz(?:ar|o|acion) (?:a |de )?(?:mi |al |el |los )?(?:equipos?|tareas?|trabajo|proyectos?)|coordin(?:ar|o|acion)|liderar|gestionar (?:un |mi )?equipos?|asignar tareas/, 'change process product'],
  [9, /ayud(?:ar|o)|atend(?:er|iendo)|atiendo|asesor(?:ar|o)|responder|contestar|acompanar|retener|fidelizar|hacer seguimiento|soporte al cliente|atencion al cliente/, 'success impl'],
  [9, /configur(?:ar|o|acion)|poner en marcha|implement(?:ar|o|acion)|instalar (?:un )?sistema|probar (?:un )?sistema/, 'impl change'],
  [13, /optimiz(?:ar|o|acion)|mape(?:ar|o)|documentar procesos|simplificar|redisenar|reducir tiempos|cuellos? de botella|donde se (?:traba|frena|demora|atrasa)n?|por que se (?:traba|frena|demora|atrasa)n?|mejora continua|mejorar procesos/, 'process data auto'],
  [16, /pagos?|vencimientos?|cobranzas?|saldos?|cuentas? por cobrar/, 'auto data process'],
  // Temas abiertos. Ofrecen varios caminos si todavía falta el verbo.
  [4, /entregas?|atras(?:ar|an|os?|ados?|adas?)|demor(?:as?|ados?|adas?)|retrasos?|llegan? tarde|pedidos?|repartos?|envios?|logistica|paquetes?/, 'process auto science data'],
  [4, /reclamos?|quejas?|consultas?|devoluciones?|tickets? de soporte/, 'success ai process ml'],
  [4, /clientes?|usuarios?|retencion|cuentas? de clientes?/, 'success product'],
  [4, /ventas?|compras?|facturacion|facturas?|ingresos?|costos?|gastos?|presupuesto|rentabilidad|negocio/, 'data analytics product'],
  [4, /stock|depositos?|inventarios?|proveedores?|reservas?/, 'arch process data'],
  [4, /procesos?|procedimientos?|operaciones|circuitos?|plazos?|flujos?|tramites?/, 'process auto'],
  [4, /datos|planillas?|hojas? de calculo|excel|sql|bases? de datos|tablas?|registros?|archivos? csv/, 'data analytics'],
  [4, /estadistica|probabilidad|tendencias?|riesgos?|fraude|python/, 'science ml data'],
  [4, /programar|programacion|codigo|inteligencia artificial|ia|ai|modelos? de ia/, 'ai ml auto'],
  [4, /herramientas? nuevas?|nuevas? herramientas?|sistemas?|software|crm|erp|plataformas? digitales?/, 'impl arch'],
  [4, /equipos? de trabajo|equipos de personas|capacitaciones?|personal de ventas|colaboradores?/, 'change process'],
  [4, /productos?|aplicaciones?|apps?|experiencia de usuario|necesidades de usuarios/, 'product success']
].map(([peso, patron, opciones]) => ({
  peso, patron: new RegExp('\\b(?:' + patron.source + ')\\b'), ids: opciones.split(' ')
}));

// Cada rol ofrece una forma distinta de intervenir, aunque la tarea sea ambigua.
const enfoquesTarea = {
  data: 'Medir y explicar resultados',
  science: 'Anticipar lo que puede pasar',
  ml: 'Entrenar y evaluar modelos',
  analytics: 'Unificar y depurar datos',
  auto: 'Automatizar pasos repetidos',
  ai: 'Integrar IA en una herramienta',
  arch: 'Diseñar conexiones entre sistemas',
  impl: 'Configurar y probar herramientas',
  process: 'Encontrar trabas en el trabajo',
  product: 'Decidir qué mejora priorizar',
  change: 'Guiar al equipo en un cambio',
  success: 'Acompañar a cada cliente',
  fde: 'Integrar y probar IA con el cliente',
  pm: 'Coordinar el proyecto de principio a fin',
  scrum: 'Facilitar acuerdos y resolver bloqueos'
};

function buscarTarea(query) {
  const texto = normalizar(query);
  if (!texto) return [];
  const resultados = [];
  let reglas = pistasTarea.filter(regla => regla.patron.test(texto));
  // Los verbos de uso general por sí solos llevarían a sugerencias arbitrarias.
  if (reglas.length && reglas.every(({ patron }) =>
    /^(?:unir|juntar|combinar|cruzar|conectar|conecto|integrar|acompanar|ayudar|ayudo|ensenar|enseno|atender|medir|calcular|comparar|lanzar|clasificar|ahorrar tiempo|responder|contestar)$/
      .test(patron.exec(texto)[0]))) reglas = [];
  for (const rol of roles) {
    const titulo = [rol.title, rol.alias].map(normalizar)
      .some(nombre => nombre && (' ' + texto + ' ').includes(' ' + nombre + ' '));
    const tarea = [rolesES,englishRoles].some(set=>normalizar(set.find(r=>r.id===rol.id).task)===texto);
    let puntos = titulo || tarea ? 40 : 0;
    for (const { peso, ids } of reglas) {
      const orden = ids.indexOf(rol.id);
      if (orden !== -1) puntos += peso - orden * (peso > 4 ? 3 : 1);
    }
    if (puntos && typeof learning!=="undefined") puntos+=Math.min(6,2*baseRoute(rol.id).done.length);
    if (puntos) resultados.push({ id: rol.id, puntos, reason: language==="en" ? rol.task : enfoquesTarea[rol.id] || rol.task });
  }
  return resultados.sort((a, b) => b.puntos - a.puntos).slice(0, 6)
    .map(({ id, reason }) => ({ id, reason }));
}
