'use strict';
// Horas propias para estudiar una selección del recurso y resolver la consigna.
// Los tiempos que informa el proveedor aparecen por separado en la nota.
const msLearn='https://learn.microsoft.com/es-es/training/';
function lesson(skill,hours,name,issuer,url,goal,pattern,note='Lectura y práctica sin certificado.',language='Español'){
  return {skill,hours,name,issuer,url,goal,pattern,note,language};
}
function msLesson(skill,hours,name,path,goal,pattern){
  return lesson(skill,hours,name,'Microsoft Learn',msLearn+path,goal,pattern,'Contenido abierto. Algunos ejercicios guiados pueden requerir cuenta o licencia.');
}
const lessons={
  english:lesson('Inglés en reuniones',2,'Dealing with a problem','British Council','https://learnenglish.britishcouncil.org/free-resources/speaking/b2/dealing-problem','Practicá cómo explicar un problema, confirmar lo entendido y acordar una solución en inglés. Grabá una respuesta de dos minutos.',/ingles (?:avanzado|b2|c1|c2|profesional|fluido)|reuniones en ingles|english (?:b2|c1|c2)/,'Práctica de expresión oral B2 sin certificado. No acredita nivel de idioma.','Inglés'),
  query:msLesson('SQL',6,'Consultas con Transact-SQL','paths/get-started-querying-with-transact-sql/','Filtrá pedidos por zona y uní dos tablas sin duplicar filas.',/sql|t sql|mysql|postgres(?:ql)?/),
  clean:msLesson('Power Query',4,'Limpieza de datos en Power BI','modules/clean-data-power-bi/','Detectá valores nulos y homogeneizá las fechas antes de combinar archivos.',/power ?query|lenguaje m|limpieza de datos/),
  dashboard:msLesson('Power BI',8,'Análisis de datos con Power BI','career-paths/data-analyst','Elegí la sección de modelado y visualización. Armá dos indicadores y explicá una diferencia entre turnos.',/power ?bi|dax/),
  python:lesson('Python',12,'Tutorial de Python','Python Software Foundation','https://docs.python.org/es/3/tutorial/index.html','Trabajá con listas, funciones y archivos. Leé un CSV y generá un resumen con los errores encontrados.',/python|pandas/,'Capítulos seleccionados. Presupone nociones básicas de programación.'),
  models:lesson('Modelos predictivos',12,'Curso intensivo de aprendizaje automático','Google','https://developers.google.com/machine-learning/crash-course?hl=es-419','Elegí regresión, clasificación y evaluación. Compará un modelo con una regla sencilla usando casos nuevos.',/machine learning|aprendizaje automatico|modelos predictivos|scikit learn/,'Lectura abierta. Conviene manejar Python y álgebra.'),
  basics:lesson('Conceptos de ML',1,'Introducción al aprendizaje automático','Google','https://developers.google.com/machine-learning/intro-to-ml?hl=es-419','Distinguí predecir un número de asignar una categoría. Señalá qué dato necesitarías para entrenar.',/machine learning|aprendizaje automatico|modelos predictivos/),
  version:lesson('Git y colaboración',2,'Hello World en GitHub','GitHub','https://docs.github.com/es/get-started/using-github/hello-world','Documentá una modificación, revisala y explicá cómo volver a la versión anterior.',/git|github|gitlab/,'La guía es abierta. Para practicar en GitHub necesitás una cuenta gratuita.'),
  api:lesson('Integración de APIs',8,'Tutorial de FastAPI','FastAPI','https://fastapi.tiangolo.com/es/learn/','Definí los datos de entrada de un reclamo y su respuesta. Probá datos faltantes y repetidos en local.',/apis?|rest api|restful|fastapi|integraciones? (?:con|de) sistemas/,'Guía abierta. Necesitás Python para ejecutar los ejemplos.','Español e inglés'),
  cloud:msLesson('Conceptos de nube',3,'Fundamentos de Azure','paths/microsoft-azure-fundamentals-describe-cloud-concepts/','Diferenciá infraestructura, plataforma y software como servicio. Elegí un modelo para tu caso.',/cloud|nube|azure|aws|gcp/),
  fabric:msLesson('Microsoft Fabric',6,'Introducción a Microsoft Fabric','paths/get-started-fabric/','Dibujá una carga de ventas desde su origen hasta el tablero. Indicá dónde controlar duplicados.',/microsoft fabric|fabric|lakehouse/),
  infra:lesson('Arquitectura AWS',7,'Marco Well-Architected','AWS','https://aws.amazon.com/es/architecture/well-architected/','Revisá fiabilidad, rendimiento y costo. Señalá un punto de falla y cómo recuperar el servicio.',/arquitectura (?:de |en )?aws|well architected|solutions architect/,'Documentación abierta. Podés diseñar el caso en papel, sin activar servicios.'),
  llm:msLesson('IA generativa',3,'Conceptos de IA generativa y agentes','modules/fundamentals-generative-ai','Prepará tres pruebas para detectar respuestas inventadas y definí cuándo derivar a una persona.',/ia generativa|generative ai|agentes de ia|llms?|genai|rag|modelos de lenguaje/),
  value:msLesson('Estrategia de IA',3,'Valor empresarial de la IA','modules/create-business-value/','Elegí un problema real, una métrica inicial y un criterio para abandonar el piloto.',/estrategia de ia|transformacion (?:con |de )?ia|business case|caso de negocio/),
  platform:msLesson('Power Platform',2,'Valor de Microsoft Power Platform','modules/describe-business-value-microsoft-power-platform/','Decidí qué parte de una solicitud necesita un formulario, un flujo o un informe.',/power platform|power apps/),
  flows:msLesson('Power Automate',4,'Creación de flujos en Power Automate','modules/build-microsoft-power-automate-flow/','Definí qué dispara el envío de una alerta y cómo impedir notificaciones repetidas.',/power automate|microsoft flow/),
  mining:msLesson('Análisis de procesos',4,'Minería de procesos con Power Automate','paths/introduction-process-advisor/','Mapeá los tiempos de espera y separá los casos con retrabajo de los que siguen el flujo normal.',/analisis de procesos|mejora (?:continua|de procesos)|process mining|bpmn|mineria de procesos/),
  project:lesson('Gestión de proyectos',1,'KICKOFF','PMI','https://www.pmi.org/es-es/kickoff','Definí el objetivo, el alcance y los responsables de una entrega. Elegí un enfoque ágil o predictivo.',/gestion de proyectos|project manag(?:er|ement)|(?:lidero|liderar|lidere|coordino|coordine|gestiono|gestione|dirigi|dirijo) proyectos|gerente de proyectos/,'PMI indica menos de 1 h y ofrece una insignia gratuita. No cubre por sí solo la formación exigida para PMP o CAPM.'),
  scrum:lesson('Scrum',2,'Guía Scrum','Scrum Guides','https://scrumguides.org/download','Descargá la versión en español latinoamericano. Identificá responsabilidades, eventos y resultado de un sprint.',/scrum|sprints?|scrum master/,'Lectura sin certificado. Elegí el PDF de la traducción.'),
  simulate:lesson('Aplicación de Scrum',3,'Scrum Open','Scrum.org','https://www.scrum.org/open-assessments','Resolvé Scrum Open. Para cada error buscá la regla en la guía y explicala con una situación del equipo.',/scrum open|psm i|psm 1|professional scrum master/,'Autoevaluación sin certificado. La práctica no equivale al examen.','Inglés'),
  product:lesson('Gestión de producto',4,'Gestión ágil de productos','Atlassian','https://www.atlassian.com/es/agile/product-management/','Ordená tres mejoras por valor para el usuario, costo y riesgo. Explicá qué dejarías para después.',/product (?:owner|manager|management)|priorizacion|backlog|gestion de producto/),
  po:lesson('Decisiones de producto',2,'Product Owner Open','Scrum.org','https://www.scrum.org/open-assessments/product-owner-open','Revisá cómo decidir el objetivo del producto y cómo negociar prioridades con el equipo.',/product owner open|pspo i|pspo 1/,'Autoevaluación sin certificado.','Inglés'),
  adoption:lesson('Gestión del cambio',2,'Modelo ADKAR','Prosci','https://www.prosci.com/es/metodologia/adkar','Identificá qué le impide al equipo adoptar una herramienta. Elegí una acción para cada barrera.',/adkar|gestion del cambio|change management|adopcion (?:de|digital)/,'Introducción pública al modelo. La certificación de Prosci es independiente.'),
  service:lesson('Servicio al cliente',3,'Software de Service Hub','HubSpot Academy','https://academy.hubspot.com/es/courses/hubspot-service-software','Clasificá pedidos de ayuda por urgencia y definí cuándo conviene retomar el contacto.',/service hub|soporte al cliente|servicio al cliente|customer success|atencion al cliente/,'Videos de 2 h 44 min con registro gratuito. Confirmá la licencia para ejercicios y certificado antes de empezar.'),
  risk:lesson("Gestión de riesgos", 2, "Análisis pre mortem de un proyecto", "Atlassian", "https://www.atlassian.com/es/team-playbook/plays/pre-mortem", "Anticipá qué podría salir mal y priorizá tres riesgos. Para cada uno, definí una acción, un responsable y un plazo. Preparación de 10 min y taller de 60 min.",/gestionar riesgos|gestion de riesgos|matriz de riesgos|analisis de riesgos|pre mortem/),
  retro:lesson("Facilitación de reuniones", 2, "Retrospectiva de las 4 L", "Atlassian", "https://www.atlassian.com/es/team-playbook/plays/4-ls-retrospective-technique", "Guiá al equipo para repasar hitos, identificar aprendizajes y acordar una mejora concreta para el próximo ciclo. Preparación de 5 min y taller de 60 min.",/retrospectivas?|facilitacion|facilito reuniones|facilite reuniones/),
  needs:lesson("Entrevistas a clientes", 3, "Entrevistas a los clientes", "Atlassian", "https://www.atlassian.com/es/team-playbook/plays/customer-interview", "Definí qué necesitás averiguar, prepará preguntas abiertas y registrá cómo usa el cliente tu producto. Preparación de 90 min y actividad de 90 min.",/entrevistas? (?:a|con) (?:usuarios|clientes)|relevamiento|trato con clientes|relevo necesidades|atencion (?:al cliente|a clientes)|trabajo con clientes/),
};
// Temas ordenados, ejercicio práctico en horas y certificados para explorar.
// Un certificado relevante por afinidad puede no estar en ningún aviso.
const tracks={
  data:      [['clean','query','dashboard'],3,['pl300']],
  science:   [['query','python','basics','models'],5,['gml']],
  ml:        [['python','version','basics','models','api'],6,['gml']],
  analytics: [['query','python','cloud','fabric'],5,['gde']],
  auto:      [['mining','platform','flows'],4,['pl900']],
  ai:        [['python','llm','api','version','english'],6,['az900','gml']],
  arch:      [['needs','cloud','api','infra'],5,['saa','az900']],
  impl:      [['needs','mining','platform','adoption'],4,['pl900','pmp']],
  fde:       [['needs','python','api','llm','version','english'],6,['saa','az900']],
  process:   [['needs','mining','clean','flows'],3,['pl900','capm','pmp','psm']],
  product:   [['needs','product','scrum','po','english'],4,['pspo','pmp']],
  change:    [['needs','adoption','value','project'],4,['ab731','pmp']],
  success:   [['needs','service','adoption','english'],3,[]],
  pm:        [['project','risk','scrum','retro'],4,['pmp','capm','psm','csm']],
  scrum:     [['scrum','retro','risk','simulate','english'],3,['psm','csm']]
};

