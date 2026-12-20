const mapEnglish=(()=>{try{return localStorage.getItem('jt-language')!=='es'}catch{return true}})();
const mapLabels={
 "Iniciar en Windows": "Start on Windows",
 "Servidor local": "Local server",
 "Inicio JobTree AI": "JobTree AI home",
 "Mundo 3D": "3D World",
 "Archivos de Luxor": "Luxor files",
 "Sala de Ventas": "Sales room",
 "Chat simulado": "Simulated chat",
 "API de chat": "Chat API",
 "Respuesta de IA": "AI response",
 "Mostrar mensaje": "Show message",
 "Entrevista 3D": "3D interview",
 "Revisar y autorizar CV": "Review and approve résumé",
 "API de entrevista": "Interview API",
 "Preguntas y devolución": "Questions and feedback",
 "Mostrar a Batán": "Show Batán",
 "Depósito 3D": "3D warehouse",
 "Actos 1 y 2": "Acts 1 and 2",
 "API + WSL": "API + WSL",
 "Conciliar lotes": "Reconcile batches",
 "Mostrar conciliación": "Show reconciliation",
 "Buscar empleo": "Find jobs",
 "API y lotes": "API and batches",
 "Índice y Radar": "Index and Radar",
 "Unificar y enviar": "Merge and send",
 "Comparar ofertas": "Compare jobs",
 "Interpretar perfil": "Read profile",
 "Hasta 300 Mini": "Up to 300 Mini",
 "Revisar avisos": "Review listings",
 "Doble clic en PROBAR-V5": "Double-click PROBAR-V5",
 "Levantar la V5": "Launch V5",
 "Abrir la portada": "Open home",
 "Entrar a JobTree World": "Enter JobTree World",
 "Servir Calle y recursos": "Serve street assets",
 "Aparecer en la calle": "Start on the street",
 "Abrir la puerta y llegar al box": "Open the door and enter",
 "Elegir uno de tres recorridos": "Choose a path",
 "Volver al vestíbulo": "Return to lobby",
 "Luxor empaquetó Ventas": "Luxor packaged Sales",
 "Node verifica archivos de Ventas": "Check Sales files",
 "Luxor empaquetó la Entrevista": "Luxor packaged Interview",
 "Node verifica malla y oficina": "Check mesh and office",
 "Luxor generó el atlas de materiales": "Luxor built the atlas",
 "Guardar el atlas en public/": "Save atlas in public/",
 "Programar la precarga de Ventas": "Schedule Sales preload",
 "Descargar JS y CSS en segundo plano": "Fetch JS and CSS",
 "Servir el CSS de Luxor": "Serve Luxor CSS",
 "Servir el JS vigente con gzip local": "Serve current JS via gzip",
 "Entrar a Sala de Ventas": "Enter Sales",
 "07:10 · Llegada y recorridos": "07:10 · Arrival and routes",
 "07:30 · Matinal por mesas": "07:30 · Team briefing",
 "08:15 · Reunión con el JDV": "08:15 · Sales meeting",
 "08:30 / 08:35 · Preparar y salir": "08:30 / 08:35 · Set out",
 "Guardar registros de práctica": "Save practice logs",
 "08:47 · Puesto de Analista": "08:47 · Analyst desk",
 "Escribir por WhatsApp o Teams": "WhatsApp or Teams",
 "Comprobar si ASI:One está habilitado": "Check ASI:One status",
 "Validar el mensaje del NPC": "Validate NPC message",
 "Volver al monitor y mostrar el chat": "Show chat on monitor",
 "Validar y rotular la respuesta": "Validate and label reply",
 "ASI:One genera una respuesta": "ASI:One replies",
 "Abrir la puerta de Selección": "Open recruiting door",
 "Anticipar la malla de Batán": "Preload Batán mesh",
 "Entregar la malla preparada": "Serve prepared mesh",
 "Cruzar el umbral y dar un alias": "Enter an alias",
 "Entregar el módulo actual de oficina": "Serve office module",
 "Caminar el pasillo y abrir la oficina": "Walk to the office",
 "Sentarse y enfocar a Batán": "Sit facing Batán",
 "Leer el CV y revisar el extracto": "Review résumé excerpt",
 "Consultar estado y habilitar inicio": "Check session status",
 "Enviar extracto consentido": "Send approved excerpt",
 "Leer el extracto y preparar el inicio": "Prepare opening",
 "Mostrar saludo y conversación": "Show greeting and chat",
 "Validar el inicio y abrir sesión": "Start session",
 "Recibir una respuesta de práctica": "Get practice answer",
 "Interpretar el turno cuando hace falta": "Interpret turn if needed",
 "Validar y mostrar el próximo paso": "Validate next step",
 "Pedir la devolución": "Ask for feedback",
 "Evaluar respuestas de práctica": "Assess practice answers",
 "Leer devolución y cerrar sesión": "Read feedback and exit",
 "Entrar al Depósito": "Enter warehouse",
 "Entrar al turno y fichar": "Clock in",
 "Descargar o recuperar el atlas WebP": "Fetch WebP atlas",
 "Aplicar materiales al acto 2": "Apply Act 2 materials",
 "Acto 1 · Cotejar la planilla": "Act 1 · Check sheet",
 "Batán deposita la caja": "Batán sets box down",
 "Autorizar 27, retener 72": "Clear 27, hold 72",
 "Cruzar al piso de trabajo": "Enter work floor",
 "Consultar el manifiesto de cinco lotes": "Read five-batch manifest",
 "Escanear y elegir el ramal": "Scan and choose lane",
 "Seguir la caja y confirmar llegada": "Confirm box arrival",
 "Mostrar la nota de cierre local": "Show local report",
 "Habilitar la instancia de prueba": "Enable test instance",
 "Comprobar si se habilitó conciliación": "Check reconciliation",
 "Pedir la conciliación con un clic": "Request reconciliation",
 "Validar la solicitud local": "Check local request",
 "Encontrar y reanudar el sandbox": "Resume sandbox",
 "Conciliar cinco lotes en Linux": "Reconcile in Linux",
 "Validar el JSON de regreso": "Validate JSON",
 "Pausar la sesión en finally": "Pause in finally",
 "Mostrar el resultado en JobTree": "Show result in JobTree",
 "Iniciar Express": "Start Express",
 "PDF o texto": "PDF or text",
 "Trayectoria y señales": "Career signals",
 "Interpretar el perfil": "Read profile",
 "Elegir un camino": "Choose a path",
 "Chat en ASI:One": "ASI:One chat",
 "Descubrir": "Discover",
 "Puente local": "Local bridge",
 "Ruta de Vercel": "Vercel route",
 "API de empleo": "Jobs API",
 "Organizar lotes": "Organize batches",
 "Radar Global": "Global Radar",
 "Índice de empleos": "Job index",
 "Portales de empresas": "Company sites",
 "Filtrar y unificar": "Filter and merge",
 "Resultados parciales": "Partial results",
 "Revisar ofertas": "Review listings",
 "Clasificar ofertas": "Rank jobs",
 "Comparar y abrir": "Compare and open",
 "Avisos por palabra": "Keyword listings",
 "Destino y modalidad": "Location and work mode",
 "Validar solicitud": "Validate request",
 "Chat de empleo": "Job chat",
 "Control de acceso": "Access check",
 "Elegir ruta": "Choose route",
 "Radar del chat": "Chat radar",
 "Investigar en la web": "Search the web",
 "Comprobar enlaces": "Check links",
 "Responder en el chat": "Reply in chat",
 "Buscar por palabras": "Keyword search",
 "Priorizar fuentes": "Prioritize sources",
 "Consultar portales": "Query sites",
 "Agrupar avisos": "Group listings",
 "Granja de agentes": "Agent farm",
 "Recorrer portales": "Visit sites",
 "Filtrar enlaces": "Filter links",
 "Leer publicaciones": "Read listings",
 "120 Mini · Índice": "120 Mini · Index",
 "Validar vigencia": "Check freshness",
 "Guardar evidencia": "Save evidence",
 "Revisitar avisos": "Recheck listings",
 "Regular la carga": "Manage load",
 "60 Mini · Calidad": "60 Mini · Quality",
 "Separar tareas": "Split tasks",
 "Revisión profunda": "Deep review",
 "120 Mini · Datos": "120 Mini · Data",
 "Leer datos faltantes": "Read missing data",
 "Sincronizar índice": "Sync index",
 "60 lectores web": "60 web readers",
 "1 supervisor ASI1": "1 ASI1 supervisor",
 "Comprobar citas": "Check quotes",
 "Separar dictámenes": "Split verdicts",
 "1 ASI1 Ultra": "1 ASI1 Ultra",
 "Pedir evidencia": "Request evidence",
 "Enviar validados": "Send verified results",
 "Vigilar equipos": "Monitor teams",
 "Vigilar servicios": "Monitor services",
 "Reintentar fallos": "Retry failures",
 "Medir actividad": "Measure activity",
 "Alertar en el panel": "Dashboard alert",
 "Controlar consumo": "Track usage",
 "Panel de operaciones": "Operations panel",
 "Inicio de V5": "V5 start",
 "Calle → vestíbulo": "Street → lobby",
 "Subir a Ventas": "Go up to Sales",
 "Matinal y terminal": "Briefing and desk",
 "Chat de personajes": "Character chat",
 "API de personajes": "Character API",
 "ASI:One": "ASI:One",
 "Vuelve al monitor": "Back to screen",
 "Lucía registra alias": "Lucía logs alias",
 "Oficina de Batán": "Batán’s office",
 "Revisar el CV": "Review résumé",
 "Vuelve a Batán": "Back to Batán",
 "Fichar en Depósito": "Clock in",
 "Acto 1 → acto 2": "Act 1 → Act 2",
 "Clic en Conciliar": "Tap Reconcile",
 "Node + WSL": "Node + WSL",
 "Luxor + Python": "Luxor + Python",
 "Vuelve a la web 3D": "Back to 3D",
 "CSS preparado": "Prepared CSS",
 "Malla preparada": "Prepared mesh",
 "Atlas WebP": "WebP atlas",
 "INICIO Y PUERTAS": "START AND DOORS",
 "VENTAS": "SALES",
 "ENTREVISTA": "INTERVIEW",
 "DEPÓSITO": "WAREHOUSE",
 "BUSCADOR DE EMPLEOS": "JOB SEARCH",
 "GRANJA · REFERENCIA": "FARM · REFERENCE",
 "0 | Entrada y enrutamiento": "0 | Entry and routing",
 "LANZADOR WINDOWS": "WINDOWS LAUNCHER",
 "PORTADA WEB": "HOME PAGE",
 "ENTRADA COMPARTIDA Y BIFURCACIÓN": "SHARED ENTRY AND PATHS",
 "VUELTA DESDE VENTAS": "RETURN FROM SALES",
 "1 | Luxor prepara recursos antes de la partida": "1 | Luxor prepares assets before launch",
 "CSS Y JAVASCRIPT DE VENTAS": "SALES CSS AND JS",
 "MALLA Y OFICINA DE ENTREVISTA": "INTERVIEW MESH AND OFFICE",
 "ATLAS DE PISO Y METAL": "FLOOR AND METAL ATLAS",
 "2A | Ventas — escena y chat simulado": "2A | Sales and simulated chat",
 "PRECARGA Y APERTURA": "PRELOAD AND START",
 "JORNADA EN EL NAVEGADOR": "BROWSER SHIFT",
 "TERMINAL Y CHAT": "TERMINAL AND CHAT",
 "REGISTROS LOCALES": "LOCAL LOGS",
 "2B | Entrevista — espacio 3D y conversación con Batán": "2B | Interview with Batán",
 "RECEPCIÓN, MALLA Y OFICINA": "RECEPTION AND OFFICE",
 "CV Y CONSENTIMIENTO": "RÉSUMÉ AND CONSENT",
 "TURNO DE CONVERSACIÓN": "CONVERSATION",
 "DEVOLUCIÓN Y CIERRE": "FEEDBACK AND EXIT",
 "2C | Depósito — los dos actos corren en el navegador": "2C | Both warehouse acts run in the browser",
 "ENTRADA Y FICHAJE": "ENTRY AND CLOCK-IN",
 "ACTO 1 · CAMIÓN 04": "ACT 1 · TRUCK 04",
 "ACTO 2 · PISO DE TRABAJO": "ACT 2 · WORK FLOOR",
 "RESULTADO LOCAL": "LOCAL RESULT",
 "3 | Cierre de Depósito — Luxor sí ejecuta en vivo, a pedido": "3 | On-demand Luxor reconciliation",
 "HABILITAR Y PEDIR": "ENABLE AND REQUEST",
 "EJECUCIÓN EN LUXOR": "RUN IN LUXOR",
 "VALIDAR, PAUSAR Y VOLVER": "VALIDATE AND RETURN",
 "4 | Buscador de empleo — fuera del 3D": "4 | Job search outside 3D",
 "PRO · Palabras y fuentes externas": "PRO · Keywords and sources",
 "EXPRESS · Perfil, CV y destino": "EXPRESS · Profile and location",
 "CHAT · Consulta dentro de JobTree": "CHAT · JobTree query",
 "API · Rutas local y Vercel": "API · Local and Vercel",
 "BÚSQUEDA · Las fuentes convergen": "SEARCH · Sources",
 "RESULTADOS · Revisión y comparación": "RESULTS · Review and compare",
 "INDEXACIÓN · FUENTES Y VIGENCIA": "INDEX · SOURCES AND FRESHNESS",
 "ENRIQUECIMIENTO · EVIDENCIA": "ENRICHMENT · EVIDENCE",
 "REVISIÓN · DICTÁMENES Y RETORNO": "REVIEW · VERDICTS",
 "SINCRONIZACIÓN": "SYNC",
 "MONITOREO · ESTADO Y CONSUMO": "MONITORING · STATUS AND USAGE",
 "ENTRADA COMÚN": "SHARED ENTRY",
 "SALA DE VENTAS": "SALES ROOM",
 "CSS · malla · atlas": "CSS · mesh · atlas",
 "Validación local": "Local validation",
 "Cierre: botón opcional": "Optional final step",
 "Pausa y resultado": "Pause and results",
 "Entrada alternativa": "Alternate entry",
 "4289 por defecto": "Default 4289",
 "GET /": "GET /",
 "El botón añade precarga": "Includes preload",
 "HTTP local": "Local HTTP",
 "Fachada y controles": "Entrance and controls",
 "Guía y señalización": "Guide and signs",
 "No son pasos sucesivos": "Independent steps",
 "La vuelta conserva el origen": "Return preserves origin",
 "Trabajo previo": "Prebuilt",
 "Contenido + revisión": "Content and review",
 "Solo coincide la malla": "Only mesh matches",
 "WebP estático": "Static WebP",
 "Disponible sin iniciar el sandbox": "No sandbox needed",
 "Entrada abierta o cerca de escalera": "Entry or stairs",
 "Reutiliza caché HTTP": "HTTP cache",
 "gzip válido · 7.691 B": "Valid gzip · 7,691 B",
 "El gzip de Luxor quedó viejo": "Old Luxor gzip",
 "E en planta alta": "E upstairs",
 "NPCs y objetos locales": "Local NPCs and objects",
 "Vendedor o supervisor": "Sales rep or manager",
 "Pantalla, preguntas y opciones": "Screen and questions",
 "Vendedores, vehículos y roles": "Reps and roles",
 "localStorage, no Supabase": "localStorage only",
 "Terminal y aplicaciones simuladas": "Simulated apps",
 "Las interfaces son simuladas": "Simulated UI",
 "GET /api/npc/status": "GET /api/npc/status",
 "POST /api/npc/chat": "POST /api/npc/chat",
 "Resultado en el propio 3D": "In-world result",
 "mode: asi-one": "mode: asi-one",
 "asi1-mini · chat completions": "asi1-mini · chat completions",
 "Seguís en Calle, misma URL": "Same street URL",
 "Vestíbulo o apertura de Selección": "Lobby or recruiting",
 "gzip de Luxor · 1.592 B": "Luxor gzip · 1,592 B",
 "Lucía habilita el pasillo": "Lucía opens hallway",
 "Sin el paquete antiguo": "No old bundle",
 "14,80 m · dos recursos listos": "14.8 m · assets ready",
 "La cámara cambia en la misma escena": "Camera changes",
 "PDF.js o texto, local": "Local PDF.js or text",
 "GET /api/interview/status": "GET /api/interview/status",
 "POST /api/interview/start": "POST /api/interview/start",
 "ASI:One · asi1-mini": "ASI:One · asi1-mini",
 "Enter envía · pensar es gestual": "Enter sends",
 "RAM · 30 respuestas": "RAM · 30 replies",
 "POST /api/interview/answer": "POST /api/interview/answer",
 "ASI:One · análisis condicional": "ASI:One if needed",
 "La web vuelve a tener el control": "Back to browser",
 "POST /api/interview/finish": "POST /api/interview/finish",
 "ASI:One · devolución": "ASI:One feedback",
 "Demostrado ≠ declarado": "Shown ≠ claimed",
 "Escena del depósito": "Warehouse",
 "El turno no espera el atlas": "No atlas wait",
 "GET estático · no hay tarea remota": "Static GET",
 "Aplicación opcional, sin bloquear": "Optional",
 "Código, estado y destino": "Code and destination",
 "Lector, botón y cinta locales": "Local conveyor",
 "Consecuencia visible en el mundo": "Visible result",
 "Acto 2 · misma página": "Act 2 · same page",
 "Omar / Sofi · evidencia de ruta": "Omar / Sofi · evidence",
 "Etiqueta no sustituye manifiesto": "Check manifest",
 "E en el destino correcto": "E at destination",
 "No depende de Luxor": "Works without Luxor",
 "PROBAR-LUXOR-CIERRE.bat · 4291": "PROBAR-LUXOR-CIERRE.bat · 4291",
 "GET /api/luxor/dispatch/status": "GET /api/luxor/dispatch/status",
 "Desde el informe del acto 2": "Act 2 report",
 "POST /api/luxor/dispatch": "POST /api/luxor/dispatch",
 "WSL + Luxor CLI": "WSL + Luxor CLI",
 "Sandbox activo solo para la tarea": "Task only",
 "source: luxor": "source: luxor",
 "No empezar otra máquina": "Reuse machine",
 "La nota local permanece intacta": "Local report retained",
 "Portada o .bat": "Home or .bat",
 "Entrega los archivos": "Serves files",
 "Elegí un recorrido": "Choose a path",
 "Abre la Sala 3D": "Opens 3D room",
 "Jornada local": "Local shift",
 "WhatsApp / Teams": "WhatsApp / Teams",
 "Valida el mensaje": "Checks message",
 "Si se solicita IA": "AI if requested",
 "Muestra la respuesta": "Shows reply",
 "Habilita el pasillo": "Opens hallway",
 "Geometría local": "Local geometry",
 "Consentimiento": "Consent",
 "Sesión en RAM": "Session in RAM",
 "IA según el turno": "AI as needed",
 "Chat y devolución": "Chat and feedback",
 "Empieza el turno": "Shift starts",
 "Cinta y nota locales": "Local conveyor",
 "Paso opcional": "Optional step",
 "Reanuda el sandbox": "Resume sandbox",
 "Concilia cinco lotes": "Five batches",
 "Pausa e informe": "Pause and report",
 "Señales autorizadas": "Authorized signals",
 "Sugerencias": "Suggestions",
 "Análisis local": "Local analysis",
 "Desarrollo": "Development",
 "Despliegue pendiente de verificar": "Deployment unverified",
 "Avisos seleccionados": "Selected listings",
 "Evidencia revisada": "Reviewed evidence",
 "Ciclo de consulta": "Query cycle",
 "Cuando quedan cupos": "When slots are free",
 "Colas de trabajo": "Task queues",
 "Límite dinámico": "Dynamic limit",
 "Sincronización independiente": "Independent sync",
 "Revisión": "Review",
 "Evidencia insuficiente": "Insufficient evidence",
 "Releer el anuncio": "Reopen listing",
 "Material recuperado": "Retrieved material",
 "Aprobado": "Approved",
 "Validado por Ultra": "Verified by Ultra",
 "Incidencias": "Issues",
 "Señales": "Signals",
 "Estado": "Status",
 "Errores pendientes": "Pending errors",
 "Integración V5 pendiente": "V5 integration pending",
 "Sitio externo": "External site",
 "Búsqueda elegida": "Selected search",
 "Pro": "Pro",
 "Chat interno": "Internal chat",
 "Filtros reconocidos": "Recognized filters",
 "Investigación": "Research",
 "Resultados de Radar": "Radar results",
 "Inicia o reutiliza solo esta copia": "Start or reuse this copy only",
 "Sirve la ruta local": "Serve local route",
 "Acceso desde la portada": "From the home page",
 "GET con ?precarga=ventas": "GET with ?precarga=ventas",
 "HTML y recursos": "HTML and assets",
 "E en el acceso": "E at entrance",
 "Box común del edificio": "Shared lobby",
 "Al bajar, vuelve al box": "Return to lobby downstairs",
 "Paquete gzip de una revisión": "Versioned gzip bundle",
 "CSS de Luxor válido": "Valid Luxor CSS",
 "JS vigente: gzip local": "Current JS with local gzip",
 "Paquetes de malla y oficina": "Mesh and office bundles",
 "Malla válida": "Valid mesh",
 "Oficina actual distinta al paquete": "Office differs from bundle",
 "Artefacto guardado antes de jugar": "Saved before launch",
 "Archivo estático disponible": "Static file available",
 "Si se habilitó precarga, ocurre antes de entrar": "Preload before entry if enabled",
 "Escalera a planta alta + E": "Upstairs + E",
 "Pide CSS": "Request CSS",
 "Pide JS": "Request JS",
 "CSS desde caché si llegó": "Cached CSS if available",
 "JS desde caché si llegó": "Cached JS if available",
 "Se puede entrar aunque no termine": "Enter before preload finishes",
 "Inicia de forma autónoma": "Starts independently",
 "Avanza la línea de tiempo": "Advance timeline",
 "Revisión con Batán": "Review with Batán",
 "Salida de los vendedores": "Sales reps leave",
 "Elegir puesto Analista": "Choose Analyst desk",
 "Persiste compromisos del ejercicio": "Save practice commitments",
 "Persiste el resumen del analista": "Save analyst summary",
 "Abrir una aplicación del escritorio": "Open desktop app",
 "Consultar estado": "Check status",
 "Enviar texto si está habilitado": "Send text if enabled",
 "Ficha ficticia + historial permitido": "Fictional profile and allowed history",
 "Respuesta del proveedor": "Provider reply",
 "JSON al cliente": "JSON to client",
 "Modo local o aviso si no hay IA": "Local mode or AI unavailable notice",
 "E o Volver a la escalera": "E or Back to stairs",
 "Puerta de Selección": "Recruiting door",
 "Precarga posible al entrar al vestíbulo": "Optional lobby preload",
 "Si todavía no se pidió": "If not already requested",
 "GET de la malla compartida": "GET shared mesh",
 "Cruzar el marco": "Cross doorway",
 "Alias confirmado": "Alias confirmed",
 "Batán listo": "Batán ready",
 "El usuario responde": "User replies",
 "Solo si se necesita IA": "Only if AI is needed",
 "Validación y devolución a la web": "Validate and return to browser",
 "Sigue localmente en turnos simples": "Handle simple turns locally",
 "Continúa el mismo diálogo": "Continue conversation",
 "Cierre solicitado / tope": "End requested or limit reached",
 "Si hay devolución": "If feedback available",
 "Informe en la oficina": "Office report",
 "/close sin devolución": "/close without feedback",
 "Puerta de Depósito": "Warehouse door",
 "Dispara la carga en paralelo": "Start parallel load",
 "WebP o caché de píxeles": "WebP or pixel cache",
 "Materiales disponibles al acto 2": "Materials for Act 2",
 "Siguiente lote": "Next batch",
 "Nuevo manifiesto": "New manifest",
 "Habilita el estado": "Enable status",
 "Al final del acto 2": "After Act 2",
 "enabled=true muestra el botón": "enabled=true shows the button",
 "POST explícito": "Explicit POST",
 "Validación de filas y origen": "Check rows and origin",
 "sandbox exec con worker fijo": "sandbox exec with fixed worker",
 "JSON por stdout": "JSON via stdout",
 "finally incluso si falla": "finally even on failure",
 "JSON al informe": "JSON to report",
 "Si no está habilitado u ocupado: aviso": "Show notice if disabled or busy",
 "Entrada": "Entry",
 "Luxor previo": "Luxor prep",
 "Ventas": "Sales",
 "Entrevista": "Interview",
 "Depósito": "Warehouse",
 "Luxor en vivo": "Luxor live",
 "Empleo": "Jobs",
 "Granja": "Agent farm",
 "Express · perfil y CV": "Express · profile and résumé",
 "Pro · por palabras": "Pro · keywords",
 "API y búsqueda": "API and search",
 "Resultados": "Results",
 "Indexación": "Indexing",
 "Enriquecimiento": "Enrichment",
 "Revisión y retorno": "Review and feedback",
 "Sincronización": "Synchronization",
 "Monitoreo": "Monitoring",
 "Panorama · La plataforma, la experiencia 3D y la granja de referencia comparten una vista.": "Overview · Explore the platform, 3D world and reference agent farm.",
 "Flujo completo · acercate por grupo con el zoom o abrí una pestaña temática para leer los nodos.": "Full flow · Zoom into a group or select a tab for details.",
 "Seguí las flechas. Tocá un nodo para ver su disparador, archivos y resultado.": "Follow the arrows. Select a node to see its trigger, files and result.",
 "Empleo · Seleccioná una etapa para consultar sus fuentes.": "Jobs · Select a step to see its sources.",
 "Capacidad configurada · hasta 300 tareas Mini · sin datos en vivo": "Configured capacity · Up to 300 Mini tasks · No live data",
 "De la calle al resultado · elegí un recorrido y abrí los nodos para ver archivos, rutas y datos.": "From the street to the result · Choose a path and open nodes to inspect files and results.",
 "Cerrar detalle": "Close details",
 "Trazabilidad técnica": "Technical trace",
 "Conexiones del mapa": "Map connections",
 "Conexión auxiliar u opcional": "Supporting or optional connection",
 "Ir a una sección…": "Jump to section…",
 "previo": "prebuilt",
 "Granja anterior · integración en V5 pendiente de confirmar.": "Earlier agent farm. V5 integration remains unconfirmed.",
 "WhatsApp y Teams son interfaces simuladas. No envían mensajes reales.": "WhatsApp and Teams are simulated. They do not send real messages.",
 "Luxor preparó estos recursos antes de jugar. No es una llamada remota durante la escena.": "Luxor prepared these assets before the session. No remote call is made in this scene.",
 "Ejecución remota solo por solicitud explícita, con el lanzador local habilitado.": "Remote execution requires an explicit request and the local launcher.",
 "El logo Luxor pequeño solo identifica el origen del archivo, no un servicio en ejecución.": "The small Luxor logo indicates file origin, not a running service.",
 "Los chats de Ventas fueron probados con proveedor simulado; la interfaz con proveedor real sigue pendiente.": "Sales chats were tested with a simulated provider. Live provider testing is pending.",
 "PC LOCAL": "LOCAL PC",
 "NAVEGADOR": "BROWSER",
 "NUBE · PREVIO": "CLOUD · PREBUILT",
 "SIMULACIÓN LOCAL": "LOCAL SIMULATION",
 "NUBE · IA": "CLOUD · AI",
 "NAVEGADOR · SIN IA": "BROWSER · NO AI",
 "PC LOCAL · OPCIONAL": "LOCAL PC · OPTIONAL",
 "NUBE · EN VIVO": "CLOUD · LIVE",
 "API · PYTHON": "API · PYTHON",
 "DATOS · WEB": "DATA · WEB",
 "NDJSON": "NDJSON",
 "NUBE · OPCIONAL": "CLOUD · OPTIONAL",
 "GRANJA · VER DETALLE": "FARM · DETAILS",
 "WINDOWS · LOCAL": "WINDOWS · LOCAL",
 "PC LOCAL · NODE.JS": "LOCAL PC · NODE.JS",
 "NAVEGADOR · LOCAL": "BROWSER · LOCAL",
 "LUXOR · PREVIO": "LUXOR · PREBUILT",
 "NUBE · ASI:ONE": "CLOUD · ASI:ONE",
 "PC LOCAL · WSL": "LOCAL PC · WSL",
 "LUXOR · EN VIVO": "LUXOR · LIVE",
 "ENLACE EXTERNO": "EXTERNAL LINK",
 "PRO · SIN IA": "PRO · NO AI",
 "RUTA DECLARADA": "DECLARED ROUTE",
 "NUBE · POSTGRESQL": "CLOUD · POSTGRESQL",
 "API → NAVEGADOR": "API → BROWSER",
 "EXPRESS": "EXPRESS",
 "2 POR PROCESO": "2 PER PROCESS",
 "CHAT INTERNO": "INTERNAL CHAT",
 "RPC · JOBTREE_GATE": "RPC · JOBTREE_GATE",
 "CON FILTROS": "FILTERED",
 "ASI1 MINI · WEB": "ASI1 MINI · WEB",
 "VERIFICACIÓN WEB": "WEB CHECK",
 "PAÍS Y REGIÓN": "COUNTRY AND REGION",
 "POR TANDAS": "BATCHED",
 "TÍTULO Y TEXTO": "TITLE AND TEXT",
 "VER 28 ETAPAS": "VIEW 28 STEPS",
 "CICLO PROGRAMADO": "SCHEDULED CYCLE",
 "COLA LOCAL": "LOCAL QUEUE",
 "HASTA 24 DOMINIOS": "UP TO 24 DOMAINS",
 "HASTA 1.920 AVISOS": "UP TO 1,920 LISTINGS",
 "FECHAS Y CONTENIDO": "DATES AND CONTENT",
 "BASE LOCAL": "LOCAL DB",
 "CICLO DE VIGENCIA": "FRESHNESS CHECK",
 "60 → 30 → 10": "60 → 30 → 10",
 "1 ASPECTO POR TAREA": "1 FIELD PER TASK",
 "4 ÁREAS": "4 AREAS",
 "CUPOS COMPARTIDOS": "SHARED SLOTS",
 "HASTA 1.440 AVISOS": "UP TO 1,440 LISTINGS",
 "SUPABASE": "SUPABASE",
 "HTTP · SIN IA": "HTTP · NO AI",
 "HASTA 32 POR LOTE": "UP TO 32 PER BATCH",
 "REGLAS LOCALES": "LOCAL RULES",
 "3 SALIDAS": "3 OUTCOMES",
 "HASTA 16 POR LOTE": "UP TO 16 PER BATCH",
 "VOLVER A LA FUENTE": "RECHECK SOURCE",
 "LOTES DE 40 O 32": "BATCHES OF 40 OR 32",
 "RELANZAR EN 10 S": "RESTART IN 10 S",
 "RELANZAR EN 12 S": "RESTART IN 12 S",
 "1 REINTENTO · 60 S": "1 RETRY · 60 S",
 "SEÑAL + COLA": "SIGNAL + QUEUE",
 "30 S / MÁS DE 60 S": "30 S / OVER 60 S",
 "TOKENS Y COSTOS": "TOKENS AND COSTS",
 "SERVICIO LOCAL": "LOCAL SERVICE",
 "WEB / WINDOWS": "WEB / WINDOWS",
 "NODE LOCAL": "LOCAL NODE",
 "SIMULADO": "SIMULATED",
 "NUBE · CONDICIONAL": "CLOUD · CONDITIONAL",
 "Archivos / APIs": "Files / APIs",
 "World": "World",
 "Fuera del 3D": "Outside 3D",
 "Recurso previo": "Prebuilt asset",
 "Sincronización V5 por verificar": "V5 sync unverified",
 "Abre la V5": "Open V5",
 "El navegador dibuja el edificio": "Browser renders the building",
 "Escalera a la derecha": "Stairs on the right",
 "Entra a la sala": "Enter the room",
 "Abre el chat del monitor": "Open chat on the monitor",
 "Envía un mensaje": "Send a message",
 "Solo si ASI:One está habilitado": "Only if ASI:One is enabled",
 "Node valida; el chat dibuja la respuesta": "Node validates and chat renders the reply",
 "Sentarse frente a Batán": "Sit across from Batán",
 "Autoriza el extracto": "Approve the excerpt",
 "Cuando el turno necesita IA": "When the turn requires AI",
 "Node valida; vuelve a la misma oficina": "Node validates and returns to the office",
 "Actos locales": "Local acts",
 "Informe y clic opcional": "Report and optional action",
 "Solicitud validada": "Request verified",
 "Reanuda una sesión de prueba existente": "Resume existing test session",
 "Node valida y confirma pausa antes de mostrar": "Node verifies the pause before displaying results",
 "CSS empaquetado antes de jugar": "CSS packaged before play",
 "Malla empaquetada antes de entrar": "Mesh packaged before entry",
 "Atlas creado antes de la partida": "Atlas built before play",
 "Granja en pausa": "Farm paused",
 "Salud del equipo": "Team health",
 "Navegador · acción": "Browser · action",
 "HTTP · archivo": "HTTP · file",
 "HTTP · solicitud": "HTTP · request"
};
const mapDetails={
 "home": [
  "The home page offers separate entry points for job search and the 3D world.",
  "public/index.html · loads public/js/express.js."
 ],
 "bat": [
  "Run PROBAR-V5 to start the local experience on Windows.",
  "PROBAR-V5.bat:6 · server/abrir-jobtree-v5.mjs:15–37, 66–75."
 ],
 "nodeBoot": [
  "Node starts or reuses the local V5 server and serves the browser files.",
  "server/jobtree-v5.mjs:6, 70 · server/world-preview.mjs:51–53, 102."
 ],
 "street": [
  "The street scene loads the building, camera and movement controls.",
  "GET /world/predio/calle/index.html · public/world/predio/calle/scene.js:1077–1090, 2113–2123.",
  "The browser renders the scene locally with public/world/predio/shared/three.min.js."
 ],
 "route": [
  "Choose Sales, Interview or Warehouse from the same lobby.",
  "public/world/predio/calle/scene.js:1644–1646, 1769–1776, 2040."
 ],
 "bakeSales": [
  "Luxor packaged the Sales assets ahead of time. The server checks them before reuse.",
  "server/luxor-sales/manifest.json · index-C_3YZzyW.js.gz · index-DFdr8MeU.css.gz."
 ],
 "bakeInt": [
  "Luxor packaged the interview mesh and office files before the session.",
  "server/luxor-interview/manifest.json · interview-office.mjs.gz · mesh.mjs.gz."
 ],
 "bakeDep": [
  "Luxor built the material atlas for the warehouse floor and metal surfaces.",
  "server/luxor-bake-floor-metal.py · public/world/predio/deposito/luxor-floor-metal.bd90dce8.webp."
 ],
 "sw": [
  "With ?precarga=ventas, streetTick schedules one preload per visit near the entrance or stairs.",
  "public/world/predio/calle/scene.js:1638–1639, 2099–2109 · public/world/predio/ventas/preparar-ventas.mjs.",
  "Preloading is optional. A failure never blocks entry."
 ],
 "ss": [
  "The CSS fingerprint matches. Node can serve the Luxor gzip file to compatible browsers.",
  "public/world/sales/assets/index-DFdr8MeU.css?jtpack=bb5d2a4e36771c3f · server/world-preview.mjs:18–28, 68–99."
 ],
 "si": [
  "Interact at the upstairs door to load the React and Three.js sales room, audio and controls.",
  "/world/sales/index.html · public/world/sales/assets/index-C_3YZzyW.js · public/world/sales/assets/index-DFdr8MeU.css.",
  "This entrance does not use /world/predio/ventas/."
 ],
 "slocal": [
  "Practice records stay in the local browser, separate from Supabase.",
  "public/world/sales/assets/sales-records.mjs:1–36 · index-C_3YZzyW.js.",
  "Record types: compromisos_mesa_sur, vespertina_pendiente, turno_analista_resumen."
 ],
 "sc": [
  "The simulated messaging apps let you talk to characters without contacting real people.",
  "public/world/sales/assets/index-C_3YZzyW.js · helper um(npcId, message, history, signal, channel)."
 ],
 "sn": [
  "Node validates npcId, channel, message and history. Messages are limited to 600 characters with up to six previous turns.",
  "server/npc-api.mjs:35–85 · server/world-asi-policy.mjs · server/npc-world.mjs.",
  "Each WhatsApp character has a separate summary. Private chats are not shared. Batán uses batan:world and only receives client-supplied history, not the interview résumé."
 ],
 "sf": [
  "When enabled, ASI:One receives the fictional character profile, permitted history and message.",
  "server/npc-api.mjs:83–86 · server/asi-provider.mjs · POST https://api.asi1.ai/v1/chat/completions.",
  "Sales was tested with a simulated provider. A real conversation from this interface remains unverified."
 ],
 "sr": [
  "Node checks the reply and assigns mode asi-one only to valid model responses.",
  "server/npc-api.mjs:80–87 · the client checks JSON and mode before rendering."
 ],
 "sout": [
  "The simulated monitor displays the reply in the selected conversation.",
  "public/world/sales/assets/index-C_3YZzyW.js · /world/predio/calle/index.html?desde=ventas."
 ],
 "iw": [
  "The recruiting wing opens in the same street scene without a page change.",
  "public/world/predio/calle/scene.js · streetAct() and makeJobTreeInterviewRoom() · interview-room.js:119–125."
 ],
 "ins": [
  "Node serves mesh.mjs, using the verified gzip copy when supported. This is a prebuilt asset.",
  "server/world-preview.mjs:38–48, 73–81 · public/world/predio/deposito/mesh.mjs."
 ],
 "iroom": [
  "Walk through the hallway to the interview office.",
  "public/world/predio/calle/interview-room.js:7, 97–111, 124, 139–147 · scene.js:1749–1760."
 ],
 "icv": [
  "Read the résumé locally, review the excerpt and choose what to share.",
  "public/world/predio/calle/interview-ui.js:4, 38–66, 83–86, 128–131 · public/vendor/pdf.min.mjs · public/vendor/pdf.worker.min.mjs."
 ],
 "ia": [
  "Node validates local origin, explicit consent, text length and sensitive data before processing the excerpt.",
  "server/interview-api.mjs:259–269 · public/world/predio/calle/interview-ui.js:203."
 ],
 "ifetch": [
  "The first ASI:One request asks for a language, evidence from the excerpt and an opening question or greeting.",
  "server/interview-api.mjs:127–162, 267–291 · server/asi-provider.mjs · POST https://api.asi1.ai/v1/chat/completions."
 ],
 "ib": [
  "Node checks the response against the excerpt and keeps the practice session in memory.",
  "server/interview-api.mjs:5–6, 113–118, 270–295 · interview-career.mjs · interview-coverage.mjs."
 ],
 "io": [
  "The interface displays a greeting and waits for your answer. Press Enter to send.",
  "public/world/predio/calle/interview-ui.js:113, 172–207 · scene.js:1749–1760."
 ],
 "d1": [
  "Enter the warehouse to practice a dispatch shift.",
  "public/world/predio/deposito/index.html · boot.mjs:1–11 · game.js · three.js."
 ],
 "dx": [
  "Fetch the WebP atlas or reuse the cached copy.",
  "public/world/predio/deposito/luxor-textures.mjs:37–59 · luxor-floor-metal.bd90dce8.webp."
 ],
 "d2": [
  "Apply the prepared floor and metal materials to Act 2 without blocking the shift.",
  "public/world/predio/deposito/luxor-textures.mjs:28–59 · boot.mjs:5–9 · game.js:59–75, 748.",
  "Markers: jt-depot-act2-textures-requested / jt-depot-act2-textures-applied."
 ],
 "dgame": [
  "Enter the work floor for Act 2 in the same page.",
  "public/world/predio/deposito/game.js:2659 · openAct2Door() · setPhase() · NPC adjustments by area and distance."
 ],
 "launch": [
  "The local launcher enables optional live Luxor reconciliation.",
  "PROBAR-LUXOR-CIERRE.bat:4–5 · server/jobtree-v5.mjs."
 ],
 "dw": [
  "Request reconciliation from the Act 2 report.",
  "public/world/predio/deposito/game.js:3228–3239 · showAct2Report()."
 ],
 "da": [
  "Validate the local dispatch request before starting remote work.",
  "server/world-preview.mjs:51–53, 102 · server/luxor-audit.mjs:18–25, 46–64."
 ],
 "cli": [
  "Use the Luxor CLI through WSL to find and resume the existing sandbox.",
  "server/luxor-audit.mjs:13–17, 26–34."
 ],
 "dl": [
  "The Linux task reconciles five batches against the manifest.",
  "server/luxor-audit.mjs:34–40 · sandbox exec -- … python3."
 ],
 "dr": [
  "Validate the returned JSON before displaying the result.",
  "server/luxor-audit.mjs:34–40, 62–64."
 ],
 "dc": [
  "Show the reconciliation result alongside the local shift score.",
  "public/world/predio/deposito/game.js:3237–3249 · Test ID 31/45/58/63/77.",
  "The API → WSL → sandbox → Node path was tested. Full browser walkthrough verification is pending."
 ],
 "jf": [
  "Upload a PDF or paste experience. Keyword search and chat are separate entry points.",
  "public/js/express.js · public/js/modes.js"
 ],
 "jn": [
  "Python runs Express. Node bridges local requests, with Vercel as an alternative route.",
  "api/agent.py · POST /api/agent?op=express"
 ],
 "jd": [
  "Supabase RPC reads the job index and available publication, expiry and observation dates.",
  "express_index.py · jobtree_express_index"
 ],
 "ja": [
  "ASI1 Mini reviews selected listings and evidence and may add candidates to the results.",
  "POST /api/agent?op=express-ai · career_agent.py · review_candidates",
  "Requires PDF signals. Sends the role and selected listings, with extra context if authorized.",
  "api/agent.py · jobtree_gate · op=express-ai"
 ],
 "jr": [
  "Compare requirements and open original listings to check availability.",
  "public/js/express.js"
 ],
 "external": [
  "The external link opens the JobTree agent on ASI:One.",
  "public/js/modes.js · Fetch.ai / Agentverse"
 ],
 "cv": [
  "Extract PDF text locally or use pasted text.",
  "public/js/express.js · readLocalCV",
  "vendor/pdf.worker.min.mjs"
 ],
 "hist": [
  "Detect language, dates, tasks and tools. Results depend on document formatting.",
  "public/js/express.js · expressProfile, workHistory"
 ],
 "advice": [
  "When enabled, ASI1 Mini suggests paths using résumé signals and any authorized professional context.",
  "POST /api/agent?op=express-ai",
  "api/agent.py · career_agent.py · express_advice",
  "Requires sufficient evidence and consent. Pasted text does not trigger this step.",
  "express_history.py · validate_context · jobtree_gate"
 ],
 "routes": [
  "Combine suggestions with local analysis and let the user choose a role.",
  "public/js/express.js"
 ],
 "keyword": [
  "Select keywords, location, work mode and sources. The browser requests pages in sequence.",
  "public/js/recommend.js · op=discover"
 ],
 "local": [
  "The local Node bridge forwards search requests to Python.",
  "server/jobtree-v5.mjs · server/world-preview.mjs · server/agent-preview.py"
 ],
 "prod": [
  "The Vercel route provides an alternative to the local bridge.",
  "vercel.json · api/agent.py"
 ],
 "batch": [
  "Split the search into batches for independent processing.",
  "express_batches.py · search_batch",
  "If Radar fails, index results can survive. The index reports its own errors."
 ],
 "radar": [
  "Global Radar queries available job sources.",
  "radar_global.py · search"
 ],
 "feeds": [
  "Read employer career sites where coverage permits.",
  "radar_feeds.py · select, expand · express_batches.py"
 ],
 "merge": [
  "Apply filters and merge duplicate listings across sources.",
  "express_batches.py · radar_feeds.py",
  "The browser also merges results across batches and applies limits."
 ],
 "stream": [
  "Send partial results to the browser as batches finish.",
  "api/agent.py · public/js/express.js · application/x-ndjson"
 ],
 "class": [
  "Group jobs by relevance and available evidence.",
  "public/js/express.js"
 ],
 "words": [
  "Show a tree, collapsed tree or list. Keyword search remains independent of résumé analysis.",
  "public/js/recommend.js · keyword_search.py"
 ],
 "scan": [
  "Select sources due for review and distribute queries by domain.",
  "refresh16.py · run, discover"
 ],
 "read": [
  "Up to 60 web workers reread original listings and return fresh evidence to quality review. They are not additional Mini agents.",
  "readers13.py · returns11.py"
 ],
 "enrich": [
  "Up to 120 requests per batch handle up to 12 listings each, checking publication and closure events.",
  "mini7.py · ask, fleet14.py · loop(enrich)"
 ],
 "quality": [
  "Review publication, availability, work mode or requirements against the evidence, including follow-up reads.",
  "farm8.py · returns11.py"
 ],
 "super": [
  "ASI1 supervises quality decisions. Local rules validate each decision before upload.",
  "supervisor9.py · run, request9"
 ],
 "ultra": [
  "Ultra reviews uncertain cases and requests another read if evidence is insufficient.",
  "ultra10.py · run10, returns11.py"
 ],
 "sync": [
  "Sync changes and validated decisions independently. HTTP 401, 402 or 403 interrupts synchronization.",
  "cycle15.py · sync, sync_radar.py"
 ],
 "ops": [
  "Track usage separately from official balances and charges. Cost estimates are approximate.",
  "costs19.py · saldo20.py"
 ],
 "dates": [
  "Check dates and flag active votes with a missing title or fewer than 80 characters of body text.",
  "judge5.py · refresh16.py"
 ],
 "queue": [
  "Check the listing and queue for existing URLs and avoid sending unchanged pages to the model.",
  "refresh16.py · save, cycle15.py · route"
 ],
 "webidx": [
  "Indexing and enrichment readers coordinate access to avoid concurrent requests to the same domain.",
  "fleet14.py · loop(index)"
 ],
 "index": [
  "Up to 120 requests per batch review up to 16 listings each for title, employer, dates and excerpts.",
  "fleet14.py · judge5.py · judge"
 ],
 "save": [
  "Store listings and date evidence so downstream teams can work independently.",
  "jobs · dates5 · live5"
 ],
 "revisit": [
  "Reschedule checks and process expirations. A plausible date alone does not prove a job is open.",
  "refresh16.py · revisit, deadlines"
 ],
 "limit": [
  "Count HTTP 503 errors over 15 seconds. Five to nine errors reduce capacity to 30 and ten or more reduce it to 10.",
  "farm8.py · run"
 ],
 "fields": [
  "Create tasks by listing and field. Evidence signatures distinguish new information from earlier reviews.",
  "farm8.py · backfill13.py"
 ],
 "deep": [
  "Use spare enrichment slots to research dates, work mode and requirements without adding another 120 Mini agents.",
  "fleet14.py · deep14"
 ],
 "webenr": [
  "Look for missing evidence on source sites independently of model requests.",
  "fleet14.py · mini7.py"
 ],
 "check": [
  "Verify categories, exact quotes and date order against the source.",
  "supervisor9.py · validate"
 ],
 "decision": [
  "Approve, reject or escalate the decision. Rejected decisions do not update the listing.",
  "supervisor9.py · sup9"
 ],
 "return": [
  "Request a new source read. Reconsider the case once fresh evidence is available.",
  "returns11.py · refresh, fetch"
 ],
 "approved": [
  "Sync up to 40 ASI1 decisions or 32 Ultra decisions per upload. These limits differ from review batch sizes.",
  "supervisor9.py · ultra10.py"
 ],
 "watch": [
  "Log exceptions and restart a stopped team loop after 10 seconds. A blocked thread may still need attention.",
  "fleet14.py · watch"
 ],
 "cycle": [
  "Monitor supporting services. With --cycle this includes sync, ASI1 and Ultra.",
  "cycle15.py · supervise, start"
 ],
 "retry": [
  "Schedule one delayed retry for eligible temporary failures including HTTP 502, 503, 504 and timeouts.",
  "cycle15.py · repair19, retry18"
 ],
 "pulse": [
  "Measure activity, heartbeat, pending errors and backlog. An empty queue can wait without restarting.",
  "health17.py · sample, measure"
 ],
 "alert": [
  "Green indicates activity. Gray indicates a pause or short wait. Yellow starts at 30 seconds and red after 60 seconds.",
  "health17.py · classify, measure"
 ],
 "panel": [
  "The local dashboard tracks activity and cost. Configured capacity does not prove that jobs are currently being processed.",
  "iniciar_granja.py · 127.0.0.1:44012"
 ],
 "kwapi": [
  "Validate terms and limited aliases. Keyword search and Express share two concurrent requests per process.",
  "api/agent.py · express_slots · keyword_search.py"
 ],
 "geo": [
  "Rank sources by country, subregion and continent. The first page includes a geographic pass.",
  "radar_geo.py · radar_feeds.py · priority_groups, geographic_pass"
 ],
 "kwfeed": [
  "Search job sites, including Himalayas and Arbeitnow when applicable. Later pages process up to 20 planned sources each.",
  "keyword_search.py · search, radar_feeds.py · expand"
 ],
 "kwmatch": [
  "Match titles or descriptions and return a grouped tree for each page.",
  "keyword_search.py · matcher, search"
 ],
 "chatin": [
  "Send the query, mode, language, filters and conversation context to JobTree. ASI:One is a separate external service.",
  "public/js/chat.js · op=chat"
 ],
 "chatgate": [
  "Check access for chat and express-ai. Express and Discover have a separate concurrency limit.",
  "api/agent.py · gate"
 ],
 "chatroute": [
  "Send recognized job filters to job_chat or use web research for other requests.",
  "api/agent.py · filtered"
 ],
 "chatradar": [
  "Query Radar with the recognized terms and filters.",
  "radar_global.py · job_chat"
 ],
 "chatweb": [
  "Request web_search. Result availability depends on the provider.",
  "radar_chat.py · investigate"
 ],
 "verify": [
  "Try direct links, label unverified sources and look for alternatives when necessary.",
  "radar_chat.py · discover, lookup"
 ],
 "reply": [
  "Display results from the chosen route. A working link does not guarantee an open job.",
  "public/js/chat.js"
 ],
 "filters": [
  "Submit role, region, work mode and search variants.",
  "public/js/express.js · op=express"
 ],
 "guard": [
  "Check variants, paths and page number. Express shares two slots per process with Discover.",
  "api/agent.py · express_slots"
 ],
 "ctaWorld": [
  "The home page link enters the 3D world with Sales preloading enabled.",
  "public/js/express.js:159 · attribute data-jobtree-world-entry."
 ],
 "serveStreet": [
  "Serve the street page and its assets locally.",
  "server/world-preview.mjs · handler files() · public/world/predio/calle/index.html."
 ],
 "entryDoor": [
  "Open the main entrance and step into the shared lobby.",
  "public/world/predio/calle/scene.js · streetNear(), streetAct(), streetTick(), guideLobbyWayfinding()."
 ],
 "returnHub": [
  "Return from Sales to the lobby with the previous location preserved.",
  "public/world/sales/index.html · public/world/predio/calle/scene.js:2117–2123 · public/world/predio/recepcion/index.html."
 ],
 "prepSalesGate": [
  "Compare the Sales files with their packaged originals and verify decompression. The CSS matches but the JavaScript has changed.",
  "server/world-preview.mjs:18–35. Checks file provenance without calling Luxor."
 ],
 "prepIntGate": [
  "Verify the interview mesh and office separately. Only the mesh matches the prepared bundle.",
  "server/world-preview.mjs:38–48. Verified revisions: mesh ee42d92cff2ab8c2, office 88a5b07cbdcce0a7."
 ],
 "prepDepPublish": [
  "Publish the prepared WebP atlas as a static asset without starting a sandbox.",
  "public/world/predio/deposito/luxor-floor-metal.bd90dce8.webp · server/world-preview.mjs · files()."
 ],
 "salesCache": [
  "Reuse cached Sales resources if available. Entry does not depend on preload completion.",
  "public/world/predio/ventas/preparar-ventas.mjs:1–11 · matching ?jtpack= values in /world/sales/index.html."
 ],
 "salesJS": [
  "Serve the current JavaScript with local gzip compression instead of the older Luxor archive.",
  "public/world/sales/assets/index-C_3YZzyW.js?jtpack=92e0166e68866e6e · server/world-preview.mjs:29–36."
 ],
 "salesArrival": [
  "The sales team arrives at 07:10. Explore the room and choose a route.",
  "public/world/sales/assets/sales-arrival.mjs · sales-cast.mjs · sales-office.mjs · index-C_3YZzyW.js."
 ],
 "salesMorning": [
  "The 07:30 team briefing covers the morning plan.",
  "public/world/sales/assets/sales-clock.mjs:1–31 · sales-briefing.mjs · sales-voices.mjs · sales-dialogue/*.ogg."
 ],
 "salesJdv": [
  "At 08:15 the sales manager reviews performance and asks questions.",
  "public/world/sales/assets/index-C_3YZzyW.js · UI #sales-voice-cue and timeline in public/world/sales/index.html."
 ],
 "salesRoute": [
  "Prepare for departure at 08:30 and follow the sales team at 08:35.",
  "public/world/sales/assets/sales-tomas-kit.mjs · sales-moto.mjs · index-C_3YZzyW.js."
 ],
 "salesDesk": [
  "At 08:47 the analyst desk opens simulated business and messaging apps.",
  "public/world/sales/assets/index-C_3YZzyW.js · appTitle, biSplash, deskApp."
 ],
 "salesStatus": [
  "Check whether ASI:One is enabled before sending a character message.",
  "server/npc-api.mjs:35–41 · index-C_3YZzyW.js · fetch cache:no-store."
 ],
 "intMeshAsk": [
  "Preload the Batán mesh near the interview entrance.",
  "public/world/predio/calle/scene.js:472–495, 1729, 2102 · import(\"../deposito/mesh.mjs\")."
 ],
 "intLucia": [
  "Register an alias with Lucía to unlock the hallway.",
  "public/world/predio/calle/scene.js:2051–2078, 2089 · interview-room.js:113–123 · interview-ui.js.",
  "The alias stays local. It is not a sign-in or a required identifier for the AI."
 ],
 "intOfficeModule": [
  "Use the current office module instead of the outdated package.",
  "public/world/predio/calle/interview-room.js:97–106, 113–117 · interview-office.mjs · server/world-preview.mjs:38–48."
 ],
 "intSeat": [
  "Sit down to focus the camera on Batán without leaving the scene.",
  "public/world/predio/calle/interview-room.js:125 · scene.js:1754–1756, 1778–1782 · interview-ui.js."
 ],
 "intStatus": [
  "Check interview provider status before starting.",
  "public/world/predio/calle/interview-ui.js:145–162 · server/interview-api.mjs:242–257."
 ],
 "intTurn": [
  "Receive the next practice answer for the current session.",
  "server/interview-api.mjs:298–332, 342–385 · interview-career.mjs · interview-coverage.mjs."
 ],
 "intFetchTurn": [
  "Request model interpretation only when the turn needs it.",
  "server/interview-api.mjs · planTurn(), translateReply(), structured() · server/asi-provider.mjs."
 ],
 "intReturn": [
  "Validate the response and return control to the browser.",
  "server/interview-api.mjs · state() · public/world/predio/calle/interview-ui.js:162–202."
 ],
 "intFinish": [
  "Request feedback at the end of the interview.",
  "public/world/predio/calle/interview-ui.js:87, 225–229 · server/interview-api.mjs · finish/close."
 ],
 "intFetchFinish": [
  "Evaluate practice answers against the evidence provided.",
  "server/interview-api.mjs · finish branch · server/asi-provider.mjs."
 ],
 "intReport": [
  "Read the feedback, distinguish demonstrated skills from claims and close the session.",
  "public/world/predio/calle/interview-ui.js:208–229 · server/interview-api.mjs:253–255."
 ],
 "depStart": [
  "Clock in and start the shift without waiting for the texture atlas.",
  "public/world/predio/deposito/game.js:68–75, 875 · local game controls."
 ],
 "depSheet": [
  "Check the dispatch sheet for each batch number, status and destination.",
  "public/world/predio/deposito/game.js:853 and interaction selectors."
 ],
 "depBatan": [
  "Batán places the box on the conveyor for inspection.",
  "public/world/predio/deposito/game.js · phase transitions and controls · batan-chat.mjs is not linked here."
 ],
 "depChoice": [
  "Release batch 27 and hold batch 72. The decision changes the scene.",
  "public/world/predio/deposito/game.js:952 · showDispatchClose() · register()."
 ],
 "depManifest": [
  "Read the five-batch manifest and check the routing evidence.",
  "public/world/predio/deposito/game.js:2536–2562, 3043–3088 · batches 31, 45, 58, 63 and 77."
 ],
 "depScan": [
  "Scan the label and compare it with the manifest before selecting a conveyor branch.",
  "public/world/predio/deposito/game.js:3057–3163 · openScanPanel(), states scan/choose/follow."
 ],
 "depConfirm": [
  "Follow the box and confirm arrival at the correct destination.",
  "public/world/predio/deposito/game.js:2901–2902, 3163–3173 · keys confirm-{seed}-{batch}."
 ],
 "depGrade": [
  "Calculate the local shift score from accuracy, safety and task completion.",
  "public/world/predio/deposito/game.js:3219–3225, 3251–3269."
 ],
 "depLiveStatus": [
  "Check whether live reconciliation is enabled with a 4.5-second timeout.",
  "public/world/predio/deposito/game.js:3226–3227, 3261–3262 · server/luxor-audit.mjs:46–53."
 ],
 "luxPause": [
  "Attempt to pause the existing sandbox after success or failure.",
  "server/luxor-audit.mjs:41–43 · pause_unconfirmed."
 ]
};
function mapText(text){return mapEnglish?(mapLabels[text]??text):text}
function localizeMap(){
 if(!mapEnglish)return;
 document.documentElement.lang='en';
 const legend={'Navegador':'Browser','IA remota':'Remote AI','Datos':'Data','Flujo':'Flow','Previo / opcional':'Prebuilt / optional'};
 document.querySelectorAll('.legend .key').forEach(key=>{
  const label=legend[key.textContent.trim()];
  if(label)key.lastChild.textContent=label;
 });
 for(const [id,label] of Object.entries({tabs:'Diagram views',stage:'Interactive map. Drag to pan. Pinch or use the mouse wheel to zoom.',inspector:'Node details',search:'Find a technology or node'}))document.getElementById(id)?.setAttribute('aria-label',label);
 document.getElementById('search').placeholder='Find a technology or node';
 document.title='JobTree AI · Technology map';
 for(const [id,node] of Object.entries(D.nodes)){
  node.short=mapText(node.short);
  node.label=mapDetails[id]||node.label;
 }
 for(const view of Object.values(D.layouts)){
  view.note=mapText(view.note);
  for(const {node:n} of Object.values(view.items)){
   n.short=mapText(n.short);n.hint=mapText(n.hint);n.env=mapText(n.env);
   n.diagramLabel=n.short;n.diagramEnv=n.env;n.diagramHint=n.hint;
  }
  for(const c of view.callouts||[])c.text=mapText(c.text);
 }
 for(const [id,text] of Object.entries({fit:'Fit',full:'Full screen'}))document.getElementById(id).textContent=text;
 for(const [id,text] of Object.entries({minus:'Zoom out',plus:'Zoom in'}))document.getElementById(id).title=text;
 document.getElementById('map-zones').setAttribute('aria-label','Jump to section');
}
window.addEventListener('jobtree-language',()=>{
 try{sessionStorage.setItem('jt-map-language-view',JSON.stringify([current,selected]))}catch{}
 location.reload();
});
window.addEventListener('DOMContentLoaded',()=>{
 try{
  const view=sessionStorage.getItem('jt-map-language-view');
  if(!view)return;
  sessionStorage.removeItem('jt-map-language-view');
  const [id,key]=JSON.parse(view);
  if(!Object.hasOwn(D.layouts,id))return;
  render(id);
  if(key && Object.hasOwn(D.layouts[id].items,key))requestAnimationFrame(()=>inspect(key));
 }catch{}
});

function mobileNodePicker(){
 const box=document.querySelector('.floating');
 if(!box)return;
 let list=document.getElementById('jump-node');
 if(stage.clientWidth>700){list?.remove();return}
 if(!list){
  list=document.createElement('select');list.id='jump-node';list.className='control';
  list.style.cssText='width:100%;max-width:100%;min-width:0';
  list.onchange=()=>{if(list.value)centerKey(list.value);else fit()};
  box.prepend(list);
 }
 const label=mapEnglish?'Find a node':'Ir a un nodo';
 list.setAttribute('aria-label',label);
 list.replaceChildren(new Option(label,''));
 for(const [id,item] of Object.entries(layout.items))list.add(new Option(item.node.short,id));
}
