# Lo que aprendí probando Shelled AI con JobTree

**Merry Shipmas 2026 · Detrás de cámaras · Cristian Geerken**  
**Pruebas del 17 y 18 de diciembre de 2026.**

## 1. Cómo comenzó todo

No empecé buscando otro asistente de programación. Quería descubrir qué podía aportar una plataforma de agentes coordinados a JobTree AI.

En ese momento, exploraba la posibilidad de transformar JobTree World en una empresa virtual donde trabajadores, supervisores y sistemas operativos pudieran generar situaciones laborales realistas.

La idea contemplaba:

- Simulación de productividad y ausentismo.
- Planificación de recursos humanos.
- Decisiones operativas con consecuencias.
- Evaluación de competencias profesionales.
- Integración con información previamente procesada por JobTree AI.
- Posible complementariedad entre Shelled y Luxor.

La pregunta de fondo era si Shelled ofrecía algo diferencial respecto de desarrollar esos mismos sistemas mediante asistentes de programación convencionales.

---

## 2. Cronología de la experiencia

### Primera etapa — Una empresa gestionada por agentes

**Experimento: Aurora Logistics.**

Pedí crear una empresa ficticia con diez trabajadores, tres ausentes, una demanda de 230 pedidos y restricciones de horas extra.

Shelled debía coordinar tres especialistas:

- Supervisor de Operaciones.
- Analista Financiero.
- Auditor de Operaciones.

Cada agente debía producir entregables independientes en Markdown y JSON, y un agente principal debía consolidarlos.

**Resultado:** se registraron archivos correspondientes a Operaciones y Finanzas, pero no se completó el auditor ni el informe consolidado. Tampoco quedó establecida una verificación del contenido de los entregables.

Pedí recuperar el trabajo desde el último checkpoint, sin recrear lo que ya estaba hecho. La recuperación tampoco completó las tareas pendientes.

Fue el primer indicio de una diferencia entre la capacidad de planificar una organización de agentes y la capacidad de hacer que esa organización termine efectivamente su trabajo.

---

### Segunda etapa — JobTree Skill Lab

**Caso 01: desarrollo asistido y orquestación.**

Dejé en pausa la simulación empresarial mediante múltiples agentes y orienté el desarrollo hacia un complemento de evaluación profesional para JobTree AI.

El objetivo era crear experiencias para analistas de datos, supervisores de operaciones y project managers.

Se probaron diferentes configuraciones de modelos, incluyendo GPT-5.5 Pro y Claude Opus para razonamiento.

Shelled produjo cambios de código y su verificador identificó un problema concreto de diseño móvil: una interfaz de 742 píxeles de ancho dentro de una pantalla de 390 píxeles.

El diagnóstico dejó evidencia concreta, aunque no confirmó que el prototipo cumpliera todos los requisitos.

En otros intentos aparecieron errores como:

> Cloud run was not found.

También se activaron mecanismos de recuperación mediante SUPERLOOPER, sin conseguir una finalización verificable.

**Cambio de estrategia:** reducir la dependencia de agentes durante la ejecución del producto y aprovechar Shelled como constructor de un motor computacional autónomo.

---

### Tercera etapa — Un complemento que piense mediante reglas

**Caso 02: Autonomous Skill Lab.**

Definí con mayor precisión el tipo de experiencia que buscaba:

> «Es palabras simple, el usuario ve 2 o 3 botones, el sistema tiene miles de parametrizaciones a fin de garantizar que esos pocos pasos del usuario resuelvan grandes resultados».

*Se conserva la formulación original de esa intervención.*

La propuesta consistía en consumir información estructurada de JobTree AI y generar evaluaciones personalizadas mediante:

- Grafos de competencias.
- Reglas matemáticas.
- Dificultad adaptativa.
- Estimaciones de confianza.
- Generación procedimental.
- Contratos JSON bidireccionales.

Sin agentes ni modelos de lenguaje durante la ejecución.

**Este fue uno de los primeros avances funcionales importantes.**

Pude recorrer una evaluación, completar quince desafíos y obtener un JSON con competencias, puntuaciones, prioridades de aprendizaje y evidencia profesional.

Sin embargo, decidió introducir deliberadamente respuestas irrelevantes para comprobar la capacidad de validación.

Una de sus respuestas fue:

> «nose que poner aca aun, pero digamos que pongo esto como para poner algo».

El sistema terminó registrando:

| Indicador | Resultado |
|---|---:|
| Preparación profesional | 39/100 |
| Confianza de evidencia | 63/100 |
| Competencias etiquetadas como demostradas | 4 |
| Desafíos registrados | 15 |

Aunque existía un motor funcional y reproducible en parte, las respuestas absurdas seguían apareciendo como evidencia de competencias demostradas. Esa etiqueta no debía interpretarse como acreditación profesional válida.

El descubrimiento fue importante: **una evaluación puede producir resultados matemáticos y JSON correctamente estructurados sin que sus conclusiones sean profesionalmente fiables.**

---

### Cuarta etapa — Convertir una evaluación en una experiencia

**Caso 03: Skill Lab Immersive.**

El prototipo anterior todavía no se sentía parte de JobTree AI.

Ahora quería que el usuario ingresara a una oficina como empleado recién contratado, interactuara con monitores, documentos y supervisores, y descubriera información empresarial dentro del entorno.

Shelled recibió instrucciones para construir una experiencia cinematográfica 2.5D.

Se registraron cambios en:

- `App.jsx`
- `App.css`

La sintaxis de ambos archivos pasó la comprobación registrada.

Sin embargo, las verificaciones interactivas quedaron incompletas. El navegador interno seleccionó acciones que no resultaban accionables y no consiguió establecer el cumplimiento de los objetivos.

Pedí una inspección del código existente, sin reconstruir nuevamente la aplicación. La ejecución volvió a presentar el mensaje `Cloud run was not found`.

Finalmente, decidió cerrar el caso y conservar lo conseguido.

**Aprendizaje:** un fallo del verificador no necesariamente implica un defecto de la aplicación. Pero tampoco permite afirmar que la experiencia solicitada quedó completa.

---

### Quinta etapa — Contar una historia dentro de una empresa

**Caso 04: JobTree Skill Lab — First Day.**

La siguiente oportunidad fue más ambiciosa desde el punto de vista narrativo.

Quería que el jugador recorriera físicamente:

- Entrada del edificio.
- Recepción.
- Ascensor.
- Pasillos.
- Oficinas.
- Puesto de trabajo.
- Reunión final.

Los empleados debían tener movimientos naturales, rutinas e interacciones. La evaluación profesional debía permanecer invisible durante el juego.

Así lo pedí:

> «quiero que se cuente una historia mientras va recorriendo oficinas y no que este duro como un muñeco».

Se registraron ocho ejecuciones: siete fallidas y una parcial.

La última ejecución guardó cambios, pero terminó con una vista previa sin verificar.

No consta una experiencia final que permita demostrar el cumplimiento de la narrativa, las animaciones o el recorrido completo.

---

### Sexta etapa — Recrear una experiencia 3D propia

**Caso 05: JobTree World — Último Turno.**

Ya tenía una experiencia tridimensional propia y quería comprobar hasta dónde podía aproximarse Shelled mediante instrucciones.

El primer obstáculo fue el límite del Prompt Wizard:

> Text request exceeds its reserved input budget.

Después de reducir el prompt, Shelled inició el desarrollo, pero apareció un error de ejecución:

`Uncaught ReferenceError: THREE is not defined`

La experiencia no consiguió demostrar la carga funcional del almacén 3D.

Se sucedieron numerosos intentos de recuperación y corrección.

| Indicador | Resultado |
|---|---:|
| Tokens registrados | **852.977** — El mayor consumo de los ocho casos. |
| Ejecuciones registradas | **11** — Ninguna con estado completo. |

Este caso motivó una reconsideración de la estrategia.

Dejé de insistir en aquello que Shelled estaba resolviendo con mayor dificultad y empecé a investigar en qué tipo de desarrollo podía destacar realmente.

---

### Séptima etapa — Darle una oportunidad en sus fortalezas

**Caso 06: JobTree Operations Lab.**

En lugar de exigir una experiencia cinematográfica o tridimensional, pedí una aplicación React de simulación empresarial, centrada en lógica computacional, decisiones operativas e indicadores visuales.

La propuesta consistía en supervisar un centro de distribución, distribuir trabajadores, gestionar horas extra y evaluar consecuencias sobre productividad, rentabilidad, fatiga y servicio.

**Fue uno de los resultados funcionales más prometedores.**

Shelled produjo cuatro archivos registrados:

- `App.jsx`
- `App.css`
- `simulation.mjs`
- `tests.mjs`

El navegador interno consiguió ejecutar un plan, avanzar de ronda y visualizar un reporte parcial.

| Resultado observado | Valor |
|---|---:|
| Primera decisión | 78/100 |
| Nivel de servicio informado | 100% |
| Satisfacción informada | 97,6% |
| Calidad informada | 91,3% |
| Rendimiento después de dos decisiones | 76/100 |

También se registró una ejecución móvil sin errores de runtime ni desbordamiento horizontal en la vista final inspeccionada.

Al revisar el código, detecté estas limitaciones:

- El nivel de servicio podía incrementarse artificialmente mediante un multiplicador de prioridad.
- La prueba de solvencia de escenarios no demostraba la existencia de una estrategia capaz de satisfacer los objetivos.
- Algunos indicadores requerían una mejor fundamentación operativa.
- No constaba la ejecución satisfactoria de todas las pruebas solicitadas.

El producto demostró que Shelled podía construir una simulación interactiva con lógica interna. Lo que aún debía mejorarse era la validez de sus reglas de negocio.

---

### Octava etapa — Llevarlo al terreno empresarial

**Caso 07: JobTree WMS — Operational Workspace.**

Volví a orientar las pruebas hacia las áreas potencialmente favorables para Shelled, especialmente CRM, ERP y WMS.

Solicitó seis módulos interconectados:

1. Recepción.
2. Control de calidad.
3. Inventario.
4. Picking.
5. Despacho.
6. Supervisión.

Se obtuvieron interfaces visualmente consistentes, pero la propuesta me pareció demasiado parecida a aplicaciones que ya podían construirse mediante herramientas de IA anteriores.

Su reacción fue:

> «mmmm... no es algo que no se pueda hacer con ia hace años atras».

La observación no cuestionaba solamente la estética: cuestionaba el valor diferencial de la plataforma.

Detecté problemas concretos de inventario y pedí una segunda oportunidad sobre el mismo proyecto:

- El inventario disponible debía ser de 1.100 unidades, no 1.550.
- El despacho parcial no debía inutilizar el stock aprobado restante.
- Los lotes retenidos requerían procedimientos de reinspección.
- Los indicadores debían derivarse del estado operativo real.

La revisión produjo cambios parciales, pero no quedó establecida la verificación integral del flujo.

**Consumo acumulado conocido:** 157.679 tokens.

---

### Novena etapa — El experimento más inesperado

**Caso 08: generación multimedia.**

Después de investigar las capacidades relacionadas con imágenes y otros recursos multimedia, hice una prueba extremadamente sencilla.

El prompt completo fue:

> «crea una imagen».

Shelled no entregó una imagen independiente como resultado verificable. En su lugar, generó cambios en una aplicación React.

| Indicador | Resultado |
|---|---:|
| Palabras del prompt | 3 |
| Tokens consumidos | 81.474 |
| Llamadas al modelo | 5 |
| Tiempo registrado | 4 min 34 s |
| Archivos modificados | 2 |
| Resultado | Preview sin verificar |

Lo resumí así:

> «queres reirte?».

El caso terminó documentado como un blooper técnico, pero también como un problema relevante de interpretación de intenciones, selección de herramientas y eficiencia computacional.

No demuestra que Shelled carezca de capacidades multimedia nativas. Demuestra que, bajo la configuración ensayada, no quedó establecida su utilización correcta.

---

## 3. Los tres momentos que merece la pena contar

### Momento 1 — Cuando quince respuestas absurdas se convirtieron en competencias profesionales

No intentaba superar la evaluación. Estaba poniendo a prueba la capacidad del prototipo de distinguir entre una respuesta válida y una respuesta sin sentido.

El hecho de obtener un informe estructurado después de introducir textos irrelevantes mostró una limitación que difícilmente habría aparecido en una demostración convencional.

**Qué me mostró:** un informe bien armado no alcanza si no distingue respuestas válidas de texto irrelevante.

### Momento 2 — Cuando dejé de pedirle un videojuego

Después de los problemas de recuperación, animación y ejecución 3D, cambié el enfoque.

Operations Lab surgió de esa decisión: reducir la complejidad visual y exigir mayor profundidad computacional.

Fue una oportunidad genuina de encontrar valor en Shelled, en lugar de continuar acumulando pruebas desfavorables en un mismo ámbito.

**Qué me mostró:** al acotar la escena pude evaluar la lógica y no quedarme empantanado en el 3D.

### Momento 3 — Cuando pedir una imagen consumió más de 81.000 tokens

Es el episodio más sencillo de explicar y probablemente el más memorable.

Contrasta una intención trivial con una respuesta computacionalmente costosa y desviada del objetivo.

**Qué me mostró:** la elección de herramienta importa tanto como el modelo. Si el agente modifica una aplicación cuando le pedí una imagen, el esfuerzo no acerca el resultado.

---

## 4. Balance general de la investigación

| Indicador | Resultado |
|---|---:|
| Casos documentados | **8** |
| Ejecuciones registradas | **49** |
| Consumo mínimo registrado | **1.900.113 tokens** |
| Proyectos con aceptación integral establecida | **0/8** |

### Estados de ejecución

| Estado | Ejecuciones |
|---|---:|
| Completas | 2 |
| Parciales | 18 |
| Fallidas | 20 |
| Pausadas | 8 |
| Canceladas | 1 |

Las dos ejecuciones completas no equivalen a dos proyectos completamente aceptados. Son estados individuales de ejecución.

Además, 21 de las 49 ejecuciones carecían de información detallada de consumo, por lo que la cifra de tokens representa un mínimo registrado, no necesariamente el consumo total.

### KPI globales seleccionados

| Dimensión | Rendimiento observado |
|---|---|
| Prompt Wizard | 🟩🟩🟩🟩🟩🟩🟩🟩🟩⬜ 9/10 |
| Creatividad | 🟩🟩🟩🟩🟩🟩🟩🟩⬜⬜ 8/10 |
| Prototipado visual | 🟩🟩🟩🟩🟩🟩🟩🟩⬜⬜ 8/10 |
| Generación de JSON | 🟨🟨🟨🟨🟨🟨🟨⬜⬜⬜ 7/10 |
| Transparencia | 🟨🟨🟨🟨🟨🟨🟨⬜⬜⬜ 7/10 |
| Diagnóstico técnico | 🟨🟨🟨🟨🟨🟨⬜⬜⬜⬜ 6/10 |
| Gestión de subtareas | 🟧🟧🟧🟧🟧⬜⬜⬜⬜⬜ 5/10 |
| Verificación | 🟧🟧🟧🟧⬜⬜⬜⬜⬜⬜ 4/10 |
| Desarrollo inmersivo | 🟧🟧🟧🟧⬜⬜⬜⬜⬜⬜ 4/10 |
| Orquestación colaborativa | 🟥🟥🟥⬜⬜⬜⬜⬜⬜⬜ 3/10 |
| Validez de reglas de negocio | 🟥🟥🟥⬜⬜⬜⬜⬜⬜⬜ 3/10 |
| Mantenibilidad incremental | 🟥🟥🟥⬜⬜⬜⬜⬜⬜⬜ 3/10 |
| Eficiencia de contexto | 🟥🟥⬜⬜⬜⬜⬜⬜⬜⬜ 2/10 |
| Fiabilidad cloud | 🟥🟥⬜⬜⬜⬜⬜⬜⬜⬜ 2/10 |
| Generación multimedia nativa | ⚪ No establecida |
| Ventaja frente a Codex | ⚪ Sin benchmark equivalente |

Estas puntuaciones son valoraciones cualitativas de nuestra experiencia experimental, no mediciones universales del producto.

---

## 5. Relación real con JobTree AI

Estas pruebas exploraron distintas formas de construir JobTree. No todas terminaron en funcionalidades del producto.

| Elemento | Relación con JobTree |
|---|---|
| Aurora Logistics | Experimento independiente de orquestación. |
| Skill Lab | Prototipo de complemento profesional. |
| Skill Lab Immersive | Exploración de una experiencia complementaria. |
| First Day | Exploración narrativa. |
| Último Turno | Intento de aproximación a una experiencia propia preexistente. |
| Operations Lab | Prototipo de simulación empresarial. |
| WMS Workspace | Investigación de aplicaciones empresariales. |
| Multimedia | Prueba independiente de capacidades. |

**No consta que alguno de estos entregables de Shelled haya sido incorporado íntegramente a la versión final de JobTree AI.**

Su aporte verificable estuvo principalmente en la experimentación, el descubrimiento de posibilidades, la construcción de prototipos y la evaluación de arquitecturas alternativas.

La experiencia 3D original de JobTree no se construyó con Shelled.

---

## 6. Qué pude comprobar

| Prueba | Qué quedó comprobado | Qué no quedó comprobado |
|---|---|---|
| Aurora Logistics | Se registraron entregables parciales de Operaciones y Finanzas. | Auditoría, consolidación y aceptación del conjunto. |
| Skill Lab | Completé 15 desafíos y obtuve un JSON de resultados. | Que evaluara bien: cuatro competencias figuraron como demostradas con respuestas irrelevantes. |
| Skill Lab Immersive y First Day | Hubo cambios de código y verificaciones parciales. | La experiencia narrativa completa y sus interacciones. |
| Último Turno | Observé un fallo de dependencia: `THREE is not defined`. | Que el depósito 3D se pudiera recorrer en ese prototipo. |
| Operations Lab | Ejecuté dos rondas y abrí un reporte parcial. | La validez de todas las reglas y las pruebas de punta a punta. |
| WMS Workspace | Registré entregables de interfaz y correcciones parciales. | El flujo completo de inventario, retención y despacho. |
| Prueba de imagen | Se modificaron dos archivos de una aplicación React. | La entrega de una imagen independiente. |

## 7. Con qué me quedé

No dejé de probar después del primer fallo. Cambié los pedidos, ajusté el alcance y pasé del videojuego a operaciones, donde sí pude jugar rondas y discutir resultados. Ese paso me sirvió para ver el aporte de Shelled: llegar a un prototipo que podía poner a prueba. También me obligó a separar tres cosas que una demo suele mezclar: ver una interfaz, ejecutar una tarea y comprobar que la decisión tenga sentido.

En JobTree, la prueba más útil no fue la más vistosa. Fue darle al simulador una respuesta o un estado que no debía aprobar y ver qué hacía. Eso me dio algo concreto para corregir y para devolver como feedback.
