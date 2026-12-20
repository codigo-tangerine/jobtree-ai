# Fetch.ai en JobTree: ¿y si la IA mostrara dónde lo leyó?

**Merry Shipmas 2026 · Detrás de cámaras · Cristian Geerken**

De buscar oportunidades por habilidades a practicar una entrevista en una empresa virtual. Este es el recorrido con ASI:One y Agentverse, desde las primeras pruebas hasta lo que pudimos comprobar en JobTree World. Las cifras identificadas como históricas corresponden a cortes concretos, no al estado actual del servicio.

## 1. Cómo comenzó todo

Quería resolver un problema bastante concreto. Una persona puede haber pasado años reorganizando procesos, formando equipos y automatizando tareas sin saber qué título escribir en un buscador. Si escribe «consultor» y ve una sola oferta, ¿hay poca demanda, eligió mal la palabra o el buscador apenas pudo leer el mercado?

Al principio intentamos responder mejor a la pregunta que escribía la persona. Después cambiamos la pregunta. ¿Qué podríamos descubrir si empezáramos por lo que hizo, buscáramos en varias fuentes y le mostráramos exactamente qué parte de cada oferta coincide con su experiencia?

Esa ambición llevó a usar Fetch.ai de tres maneras distintas. ASI:One aportó modelos para interpretar y revisar información. Agentverse y el protocolo de chat dieron a JobTree una identidad a la que se podía escribir desde afuera. En World, el modelo pasó a interpretar personajes de una empresa virtual. Cada integración tuvo un criterio de éxito diferente.

## 2. Cronología de la experiencia

### Primera etapa — De una frase a un árbol

Las primeras versiones de JobTree combinaban un catálogo con un planificador. ASI1 Mini podía transformar una consulta en términos de búsqueda y sugerir una dirección profesional. El programa resolvía los portales, la región y la presentación. Si la interpretación fallaba, existían rutas locales.

El primer aprendizaje fue incómodo. Una consulta bien redactada podía terminar con muy pocos avisos. En nuestras pruebas aparecieron seis resultados para consultoría de transformación digital en Argentina y, en otra búsqueda, uno relacionado con Business Intelligence Manager. Son observaciones de esas sesiones. Usarlas como estadística de empleo en Argentina habría sido un error.

En Pro se tomó una decisión deliberada. «Descubrir» debía permitir buscar palabras en títulos y descripciones sin gastar una llamada al modelo para reinterpretar cada consulta. El usuario conservó el control de los términos. También se redujo la portada al comenzar la búsqueda porque los resultados crecían más abajo sin que el usuario los viera.

### Segunda etapa — Beginner, perfil y orientación

El modo conversacional permitió empezar por una situación personal, por ejemplo estudiar, tener experiencia o querer cambiar de área. Mini intervino en operaciones diferentes. Podía identificar habilidades de un texto, ordenar opciones ya propuestas y ayudar a formular una orientación a partir del perfil reunido. La interfaz conservaba las preguntas, las opciones y la navegación.

El problema apareció cuando una respuesta plausible se confundía con evidencia. Mencionar una herramienta, haberla visto en un equipo y usarla de forma autónoma son tres afirmaciones diferentes. Por eso importaban tanto el vocabulario permitido, la validación de la respuesta y la posibilidad de corregir el perfil.

El globo de Beginner en Pro y el historial del navegador pertenecen a JobTree. El chat externo de ASI:One lleva otra conversación. No hay base para afirmar que comparten automáticamente el CV o la memoria.

### Tercera etapa — Express y las oleadas

El navegador leía el PDF y conservaba señales, períodos y referencias al texto. La interpretación opcional con Mini podía proponer caminos y relacionar funciones con nombres de puestos. Después de elegir un camino, la búsqueda organizaba lotes y combinaba el índice con Radar y las fuentes disponibles. Una segunda intervención del modelo podía revisar candidatos con el contexto profesional.

El usuario quería ver resultados mientras continuaba la investigación. De ahí nacieron las oleadas, el control para explorar más fuentes y los resultados parciales. La intensidad ×20 era una configuración de esfuerzo. No había evidencia de que multiplicara por veinte las ofertas únicas.

En una sesión, la propia interfaz registró «HTTP 500», cero lotes recibidos de cuatro y cero consultas informadas. El perfil local se había leído. El fallo estaba en la obtención de resultados y esa pantalla no permitía imputárselo al modelo. Se trabajó para que el motor de búsqueda y el historial indexado convivieran. La recuperación observada después fue cualitativa. Falta una prueba repetida de latencia y cobertura por país.

Otro problema fue la segmentación. Una oferta podía ser cercana por tareas y distante por jerarquía, estudios, liderazgo o años. El árbol debía poder mostrar esa distancia en lugar de ocultar automáticamente cada oportunidad imperfecta. La calidad de las recomendaciones de formación y certificaciones siguió siendo un límite. No hay medición que permita declarar resuelta la pertinencia de todas las recomendaciones.

### Cuarta etapa — Separar la lectura de Internet del análisis

Se aislaron los experimentos en empleo.html y laboratorio.html. El laboratorio partió de la lectura del PDF, la credencial de Mini y la investigación geográfica de portales. El objetivo era controlar qué publicación había leído cada agente y evitar que una búsqueda independiente mezclara evidencias.

La propuesta inicial por oleada fue repartir tres portales entre nueve Mini, tres supervisores ASI1 y un Ultra. La demora motivó una simplificación. Se ensayó que los Mini analizaran los avisos y el supervisor se concentrara en la duplicación. Más tarde la revisión profunda se trasladó a la preparación del índice. Esa primera estructura fue una hipótesis de diseño. No debe sumarse a los equipos posteriores como si todos hubieran operado juntos.

Hay una excepción importante. El chat de investigación de recursos de JobTree contiene una ruta con la herramienta web_search de Mini. El laboratorio y la granja usan lectores propios y envían material acotado para analizar. Decir que en todo JobTree se deshabilitó Internet para la IA sería incorrecto.

### Quinta etapa — Investigar por qué faltaban publicaciones

El objetivo de acercarse a diez segundos de espera cambió la arquitectura. Recorrer miles de páginas después de cada CV era costoso y frágil. Se empezó a construir un índice antes de que llegara el usuario. Diez segundos fue una meta de producto, sin garantía global demostrada.

El primer universo de diagnóstico dejó 1.212 registros y 60 identificadores de lector en mini_diag. A partir de las dificultades se trabajó en hipótesis, validaciones, estrategias de rescate, recuperación de enlaces y relectura. Una hipótesis sobre una fuente solo adquiría valor cuando un lector conseguía recuperar una publicación utilizable.

El corte posterior conserva 1.283 referencias geográficas, 1.269 URL distintas y 53 códigos de país no vacíos. Una URL puede servir a más de un país. La prioridad solicitada era país, región, continente y finalmente fuentes anteriores. El inventario por sí solo no certifica que cada búsqueda haya respetado esa prioridad ni que los 53 mercados tuvieran cobertura suficiente.

### Sexta etapa — La granja y el trabajo que quedaba invisible

La granja empezó a dividir tareas que antes se mezclaban en una sola búsqueda.

1. **Descubrimiento.** Procesos locales recorren fuentes y organizan enlaces. Los lectores HTTP recuperan texto. Un fallo de red no demuestra que la vacante haya vencido.
2. **Indexación.** Mini interpreta publicaciones por lotes. El programa controla estructura, fechas, duplicados y persistencia. Un aviso sin fecha explícita no debe adquirir como fecha de publicación el día de la lectura.
3. **Enriquecimiento.** Se vuelve sobre registros incompletos. Se buscan datos de empresa, ubicación, idioma, modalidad, fechas y exigencias. La revisión profunda comparte recursos con otras tareas.
4. **Calidad.** Los Mini separan publicación, vigencia, modalidad y requisitos. Para que un dictamen pueda revisarse debe conservar el fragmento pertinente del aviso.
5. **Supervisión.** ASI1 contrasta los dictámenes. Las reglas locales comprueban citas y estructura. Las salidas se separan en confirmación, rechazo y revisión.
6. **Segunda revisión.** Ultra interviene en los casos escalados y distingue confirmación, discrepancia y evidencia insuficiente.
7. **Retorno a la fuente.** La cola de devolución pide a los lectores buscar información adicional. Una nueva firma de evidencia permite reabrir el caso. La inaccesibilidad y la ausencia de novedades quedan registradas.
8. **Persistencia y mantenimiento.** Hay sincronización del índice base y un circuito para dictámenes validados. El recorrido periódico y las revisitas de vigencia intentan mantener el catálogo. El panel vigila colas, actividad y errores.

Los registros locales de jobs y synced6 contienen 7.977 filas cada uno. Para conocer cuántas ofertas siguen vigentes hoy en Supabase hay que consultar la base remota y sus fechas. Un marcador histórico de sincronización no resuelve esa pregunta.

### Séptima etapa — El tablero en rojo

Pedí ver cuál de los agentes trabajaba más y cuál se quedaba quieto. Lo interesante fue lo que reveló el panel. Podía haber sesenta tarjetas disponibles mientras algunos lectores buscaban evidencia, y los supervisores podían estar al día mientras se acumulaba trabajo en otra etapa.

Se introdujeron tiempos de inactividad, estados de cola, alertas, reintentos y vigilancia local de procesos. El rojo por tiempo transcurrido podía inducir a reinicios innecesarios. Un equipo sin tareas, otro sin señal y otro bloqueado con casos pendientes necesitan respuestas diferentes. También se contempló reducir carga ante errores temporales.

**Límite operativo.** El servicio de la granja depende de la máquina que lo ejecuta. Un lanzador y un vigilante local pueden recuperar procesos mientras el equipo esté encendido. El alojamiento del chat externo no mantiene por sí solo la granja funcionando durante un apagado.

### Octava etapa — JobTree como agente público de Fetch.ai

Se registró una identidad persistente, se publicó el manifiesto del protocolo de chat y se conectó el buzón. El registro técnico del 16 de diciembre consigna éxito en la API de Almanac y un problema de fondos en una operación de contrato separada. El agente llegó a responder en ASI:One.

Una prueba auténtica fue pulsar la sugerencia predeterminada que preguntaba para qué había sido creado. JobTree respondió pidiendo un puesto de catálogo y un país. Técnicamente contestó. Para alguien que acababa de conocer el producto, perdió la primera oportunidad de explicar su utilidad.

Se incorporó una presentación con ejemplos, instrucciones para comparar resultados y un enlace a Express. La portada sumó un acceso visible para buscar sin CV. Quedó pendiente confirmar la propagación pública del alias corto y los accesos sugeridos. El nombre visible del agente y su dirección larga son cosas distintas.

El código del agente incluye interpretación de términos, estado conversacional, búsqueda, ordenamiento y comparación mediante reglas. Que una respuesta viaje por ASI:One no prueba que cada mensaje haya consumido una inferencia de Mini. También se separaron los registros de usuarios web, el transporte de mensajes y la telemetría específica del agente. El contador web funcionando no acredita por sí solo usuarios del chat externo.

### Novena etapa — La V5 lleva Mini a la empresa virtual

La misma familia de modelos llegó a un problema diferente. En JobTree World, el usuario puede hablar con personajes de ventas y depósito o practicar una entrevista. El contexto de un supervisor, una persona de logística y un operario cambia las respuestas que tienen sentido. Los personajes tienen identidades definidas en el código. Esas identidades no equivalen a procesos independientes siempre conectados.

La entrevista usa un servicio de Mini para elaborar un plan, clasificar habilidades, proponer preguntas y ayudar a formular devoluciones. El servidor administra la sesión, los turnos, las aclaraciones, la cobertura de temas y la validación de respuestas estructuradas. Hay tratamiento bilingüe y traducción en caminos concretos. El límite configurado es de 30 respuestas en el servicio verificado.

La geometría, el movimiento y las reglas de la escena pertenecen al motor web. El personaje puede explicar una incidencia, pero la autorización de cargar un lote debe depender del estado operativo del juego. Luxor y Shelled tienen historias de integración diferentes.

En la comprobación de producción de V5 se abrió la Calle y los endpoints de estado de personajes y entrevista respondieron HTTP 200 con ASI habilitado. Ese control no equivale a haber completado una entrevista de treinta turnos en producción. La sesión se conserva en memoria del proceso. Un cambio de instancia o un reinicio puede cortar la continuidad.

## 3. Los tres momentos que merece la pena contar

### El día en que aumentar la intensidad dejó de ser la respuesta

La búsqueda de un director de inteligencia de negocios seguía pareciendo pobre incluso después de subir la intensidad. En otra sesión, el contador mostraba cero resultados porque no había recibido ningún lote. El mismo número en pantalla podía significar cosas opuestas. Había que enseñar cuántas fuentes respondieron, qué sobrevivió a los filtros y qué información seguía pendiente.

### El supervisor más potente también podía decir «falta evidencia»

Ultra recibió 8.231 dictámenes escalados. En 2.760 quedó registrada evidencia insuficiente. El modo de mejorar el resultado era volver a la publicación y buscar una frase nueva. En la propia cola de retornos quedaron 7.555 registros, de los cuales apenas 8 figuran como reenviados. Los universos son diferentes y no permiten afirmar que los 7.555 procedan exclusivamente de aquellos 2.760.

Ese es posiblemente el hallazgo más útil para el producto. Antes de pagar otra lectura de la misma entrada, conviene averiguar si la página cambió, si el lector pudo verla completa y si realmente dice lo que necesitamos.

### Cuando el agente contestó y, aun así, no ayudó

El acceso recomendado del chat público preguntaba por el propósito del agente. La respuesta inicial exigía conocer un cargo del catálogo. El cambio fue enseñarle a explicar qué puede hacer, ofrecer ejemplos y continuar una conversación. Para un estudiante que todavía no conoce los nombres de los puestos, esa primera respuesta determina si puede empezar.

## 4. Balance cuantitativo y límites de interpretación

### Qué usamos y en qué proporción

En un corte local de la granja del 16 al 17 de diciembre de 2026 registré 44.737 entradas de consumo, con 27.924.571 tokens en total. Mini concentró el 88,2 % de los tokens; ASI1 y Ultra se reservaron para revisión. Son cifras de ese circuito de análisis en esa ventana: no incluyen toda la historia de JobTree, el chat público ni toda la V5. Tampoco miden costo facturado ni precisión.

### Cuántos trabajaron a la vez

Se reconstruyeron intervalos locales de inicio y fin. En cada marca de tiempo se descontaron primero las tareas terminadas y luego se sumaron las iniciadas. Se incluyeron también los intentos con error.

| Registro | Intentos | Con error registrado | Pico de intervalos simultáneos |
|---|---:|---:|---:|
| Indexación · calls5 | 27.182 | 732 | 120 |
| Enriquecimiento principal · mini7 | 1.357 | 76 | 120 |
| Calidad · farm8calls | 12.677 | 1.277 | 60 |

**Pico conjunto de esas tres tablas, 140 intervalos.** En un máximo observado coincidieron 120 de indexación y 20 de calidad. Hubo unos 13,76 segundos acumulados con al menos un intervalo de cada una de las tres colas a la vez. No se incluyeron revisión profunda, diagnóstico, supervisión, lectores HTTP ni otras colas. Estos intervalos miden trabajo registrado desde el cliente, con esperas y procesamiento. La concurrencia interna del proveedor es desconocida.

Los lectores web recuperan páginas y los procesos de sincronización escriben datos. Contarlos como inferencias produciría un número engañoso. Tampoco se puede sumar 120 + 120 + 60 y afirmar que hubo 300 modelos ejecutándose permanentemente.

### Qué pasó con la calidad

| Etapa | Estados registrados |
|---|---|
| Mini de calidad | 16.240 tareas listas sobre 7.977 identificadores. Publicación 7.977, vigencia 3.610, requisitos 3.845 y modalidad 808. |
| Supervisor ASI1 | 16.577 dictámenes. Confirmó 7.347, rechazó 999 y derivó 8.231 a revisión. |
| ASI1 Ultra | 8.231 dictámenes. Confirmó 2.132, registró 3.339 discrepancias y encontró evidencia insuficiente en 2.760. |
| Retorno a la publicación | 7.555 registros. Sin novedad 5.698, no accesible 1.236, no verificable 410, bloqueada 203 y reenviado 8. |

Cada etapa conserva información diferente. Una oferta puede tener varios aspectos revisados y distintas firmas de evidencia a lo largo del tiempo. Los totales no forman un embudo de candidatos únicos. «Confirmado» describe un dictamen sobre un aspecto. No implica que un empleador haya verificado personalmente la vacante, ni que toda la oferta esté vigente. Falta una muestra independiente etiquetada por personas para estimar precisión, falsos positivos y omisiones.

### Dos tiempos registrados en el chat público

El informe técnico del 16 de diciembre documentó 6,33 segundos para comparar el primer y tercer resultado en español y 6,78 segundos para una búsqueda de logística remota en Argentina. Se midió desde Enter hasta detectar una respuesta, incluida la automatización. La consulta argentina mostró tres roles relacionados y dejó su vigencia sin confirmar. No conocemos el tiempo fiable del primer mensaje. Dos mediciones no representan un promedio ni garantizan el mismo tiempo en Express.

## 5. Mapa de intervención por flujo

| Flujo | Qué aportó Fetch.ai | Qué hizo JobTree o qué limita la afirmación |
|---|---|---|
| Inicio y selección de idioma | Acceso al agente externo | Navegación, traducciones y video locales. |
| Express · entrada | Mini opcional al interpretar señales | Lectura local de PDF o texto. El análisis remoto recibe información seleccionada si se activa. |
| Express · búsqueda | Mini sugiere caminos y revisa candidatos | Lotes, índices, portales, deduplicación y resultados parciales. |
| Express · perfil de Alex | Sin llamada necesaria para la simulación | Avisos archivados, habilidades elegidas, resaltado y conteo deterministas. |
| Beginner | Mini en orientación y lectura de habilidades | Interfaz guiada, decisiones y persistencia del navegador. |
| Pro · Descubrir | Búsqueda por palabras sin IA | Coincidencias y filtros de mercado. El planificador histórico es otro camino. |
| Pro · perfil, comparación y árbol | Mini puede interpretar habilidades, reordenar caminos y revisar una selección | Catálogo, evidencia, brechas, vistas y simulaciones controladas en la aplicación. |
| Chat de empleo y formación | Mini con búsqueda web en la ruta de investigación | La consulta de empleos filtrada puede ir directamente a Radar. Verificar enlaces y certificados. |
| Laboratorio | Mini sobre textos recuperados, con estrategias de supervisión sucesivas | Los lectores eligen las fuentes y recuperan contenido. |
| Granja | Mini, ASI1 y Ultra según etapa | Colas, reintentos, vigilancia, base de datos y panel propios. |
| Agentverse y ASI:One | Identidad, protocolo, buzón y canal público | Agente JobTree con reglas, memoria de sesión y Radar. |
| World · ventas y depósito | Mini genera diálogo contextual con personajes | El motor decide el estado del escenario y sus reglas operativas. |
| World · entrevista | Mini ayuda a planificar, preguntar, traducir y devolver observaciones | Sesión, validación, cobertura de temas y límites en servidor. |
| Visitas y métricas | Uso de API y señales del agente cuando están disponibles | El contador web de Merry Shipmas es independiente de la facturación y de los mensajes del agente. |

## 6. Qué quedó aprendido y qué falta medir

La mayor ganancia fue poder asignar tareas distintas a cada modelo y registrar cuándo faltaba evidencia. La mayor debilidad fue la distancia entre la cantidad de actividad técnica y la cantidad de decisiones útiles para el usuario.

Para una próxima evaluación elegiría un conjunto fijo de perfiles sintéticos y avisos con respuestas conocidas. Compararía reglas locales, Mini, Mini más ASI1 y el circuito completo con Ultra. Mediría por país y familia profesional el tiempo hasta la primera oferta válida, la proporción de vacantes vencidas, las citas correctas, los requisitos obligatorios confundidos con deseables y el costo por corrección confirmada. En World probaría continuidad de sesión, conversaciones bilingües y coherencia entre lo que dice el personaje y el estado del escenario.

Conviene agregar un grupo de control para los retornos. Si el aviso tiene el mismo contenido y el mismo lector ya falló, registrar la causa y esperar un cambio de fuente. Los ocho reenvíos observados justifican investigar ese circuito antes de ampliar la concurrencia. Por sí solos no demuestran que ocho ofertas se hayan corregido.

## 7. Qué me quedó de Merry Shipmas

Quería que una persona pudiera contar qué sabe hacer sin llegar sabiendo de memoria cómo se llama el puesto que busca. La lección fue que el sistema necesita saber cuándo le falta información, decírselo a la persona y volver a la fuente si vale la pena. El mismo criterio me sirvió cuando llevamos a Batán a la entrevista: la IA puede hacer una buena repregunta, pero no debería inventar experiencia que no está en el CV ni decidir qué ocurre en la escena.
