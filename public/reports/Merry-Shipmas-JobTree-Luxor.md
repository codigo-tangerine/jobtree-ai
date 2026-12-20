# Luxor en JobTree World: del visor remoto a la auditoría del turno

**Merry Shipmas 2026 · Detrás de cámaras · Cristian Geerken**  
**Pruebas del 17 al 19 de diciembre de 2026.** Así probamos Luxor en JobTree World: qué corrió dentro del sandbox, qué siguió haciendo el navegador y qué no llegamos a comprobar en la versión pública.

## 1. La pregunta con la que arrancamos

No quería poner Luxor en un diagrama solo porque figuraba entre los power-ups. La pregunta era qué trabajo tenía sentido **sacar de la web** y mandar a una computadora Linux en la nube. Si el jugador elige una opción y JobTree guarda el resultado, un navegador y un servidor normal ya resuelven eso.

Exploramos una empresa simulada con ausencias, feriados, trabajadores y decisiones de cobertura. También discutimos una máquina madre para no arrancar un Linux por persona, y la posibilidad de retomar o bifurcar una operación desde un punto común. Eso ayudó a pensar el producto; **no quedó implementado** como simulador de nóminas, sistema multiusuario ni prueba de bifurcación de Aurora.

## 2. Primera prueba: levantar Aurora dentro de Luxor

Usé la CLI de Luxor desde WSL para trabajar con un sandbox de prueba de **1 vCPU, 1 GiB de RAM y 5 GiB de disco**, con límite de **10 minutos de cómputo** en esa configuración. Serví `aurora.html` en el Linux del sandbox y comprobé la integridad del archivo servido. El motor corrió, registró un conteo y obtuve una imagen PNG de la escena.

**La imagen no resolvía la interacción.** En nuestra prueba, el visor remoto tenía demasiada latencia para la navegación que pretendíamos y no llegué a verificar que reconociera los clics de forma usable. El entorno también tenía red restringida: no pude resolver o alcanzar Shelled desde esa máquina. Eso describe **esa configuración y esa prueba**, no una limitación universal del servicio. Luxor sí funcionó por separado; la conexión con Shelled no quedó demostrada.

El cambio de criterio fue concreto: **el jugador no iba a entrar a Ubuntu**. Calle, oficina, cámara, controles y simulación iban a correr como páginas de JobTree World en el navegador. El sandbox podía hacer un trabajo puntual y devolver un archivo o un resultado. No había motivo para dejar una VM abierta por visitante ni para poner una llamada remota delante de cada interacción.

## 3. Segunda prueba: preparar antes, cargar cuando haga falta

Dividimos Depósito en dos actos. El primero arranca con materiales que el navegador puede construir localmente. Para el segundo, preparé en Luxor un atlas con el piso y el metal, exportado como WebP sin pérdida y servido después como un archivo estático de JobTree.

| Medición del atlas de piso y metal | Resultado |
| --- | ---: |
| Dimensiones | 576 × 384 px |
| PNG equivalente | 217.412 bytes |
| WebP sin pérdida usado | 137.610 bytes |
| Reducción del tamaño del archivo | 79.802 bytes, aproximadamente **36,7 %** |
| Comparación de imagen | Igualdad de píxeles verificada |

El artefacto es `luxor-floor-metal.bd90dce8.webp`. Al entrar al turno, el navegador inicia su carga sin bloquear el juego. En Acto 2 lo aplica si está disponible; si no, conserva los materiales procedurales. Verifiqué la obtención del recurso desde el inicio y probé la aplicación de texturas en un entorno aislado. **No medí una mejora de segundos de carga en una partida completa con caché fría.**

También probé el empaquetado previo para otras áreas. En el corte de código que revisé:

| Área | Aporte previo de Luxor | Qué sigue haciendo JobTree |
| --- | --- | --- |
| Ventas | El CSS vigente en ese corte coincidía con el paquete gzip preparado antes. El JS vigente ya no coincidía con el paquete histórico. | La precarga la solicita el navegador. El servidor Node genera la compresión del JS nuevo en local. La escena no depende de una VM activa. |
| Entrevista | El gzip de la malla compartida de Batán coincidía con el archivo comprobado. La versión vigente del módulo de la oficina no coincidía con la preparación anterior. | Al registrarse con Lucía, el navegador prepara la oficina y el personaje durante el recorrido. La geometría se construye localmente. |
| Depósito | Atlas WebP de piso y metal para Acto 2 preparado antes de jugar. | El navegador descarga, ajusta y aplica el recurso; conserva los materiales locales si no llega. |

**Lo que esto demuestra:** que un activo se haya generado o comprimido en Luxor no significa que Luxor sirva la página, cargue el mapa durante esa partida o dibuje la escena. Tampoco equivale a una mejora de rendimiento medida.

## 4. Tercera prueba: que Luxor haga una comprobación al cierre

El caso más claro fue una **conciliación opcional** al terminar el segundo acto del depósito. JobTree mueve la cinta y decide localmente qué pasa en el juego. La auditoría remota compara resultados; no puede autorizar una carga ni reescribir el puntaje.

Flujo de la copia local de demostración:

1. La pantalla de cierre ofrece **Conciliar con Luxor** cuando se usa el lanzador que habilita esa función.
2. La app envía cinco registros ficticios a `POST /api/luxor/dispatch`: lote, destino esperado, llegada confirmada y conteo de desvíos. No envía CV, alias, chat ni datos comerciales reales.
3. Node valida la solicitud y usa WSL y la CLI para reanudar el sandbox de prueba.
4. Dentro de Linux se ejecuta un script Python acotado: compara destino esperado y llegada, distingue lo conciliado de lo pendiente y cuenta los desvíos.
5. El servicio valida el resultado obtenido por la salida del comando y lo devuelve con origen Luxor. En el cierre del proceso intenta pausar la máquina y comprobar su estado. Si la llamada no devuelve un informe válido, no simula que la conciliación se hizo.

### Resultado que sí vi en la prueba

Probamos la conexión desde la API local hasta un **sandbox real de Luxor**, con un manifiesto sintético. La respuesta fue:

| Observación | Resultado |
| --- | --- |
| Lotes evaluados | **5** |
| Conciliados | **4** |
| Sin llegada confirmada | **Lote 63** |
| Desvíos registrados | **3** |
| Estado del sandbox al finalizar | **Pausa confirmada** |

Los desvíos son eventos o intentos registrados, no un conteo adicional de lotes rechazados. La prueba demuestra el trayecto **API local → CLI → sandbox → API local**. **No** demuestra que se haya jugado el Acto 2 completo hasta pulsar el botón en la interfaz final, ni que Vercel ejecute la auditoría.

## 5. Qué permite comprobar cada pieza

Estos puntos corresponden a la copia local de demostración, no al sitio publicado:

| Archivo o punto de entrada | Para qué sirve como evidencia |
| --- | --- |
| `server/luxor-bake-floor-metal.py` | Generador del atlas de piso y metal. |
| `public/world/predio/deposito/luxor-textures.mjs` y `game.js` | Descarga del activo, aplicación al Acto 2 y alternativa local. Las marcas de diagnóstico distinguen la solicitud de la aplicación. |
| `server/luxor-sales/manifest.json` y `server/luxor-interview/manifest.json` | Identidad de los paquetes previos; no asumir vigencia sin comparar con los archivos actuales. |
| `server/world-preview.mjs` | Qué archivo se sirve, qué paquete se valida y dónde queda montado el servicio local. |
| `server/luxor-audit.mjs` | Contrato de cinco lotes, validación, ejecución vía CLI, salida del sandbox y pausa. |
| `GET /api/luxor/dispatch/status` y `POST /api/luxor/dispatch` | Estado de configuración y solicitud de conciliación. El estado habilitado, solo, no prueba que se haya corrido una auditoría. |
| `PROBAR-LUXOR-CIERRE.bat` | Arranque optativo para la demostración local, normalmente en el puerto 4291. No es el lanzador común `PROBAR-V5.bat`. |

## 6. Qué no le atribuiría a Luxor

- No renderiza en vivo la calle, la entrevista, la sala de ventas ni el depósito.
- No controla el fichaje, la cinta, los brazos del personaje, la autorización de las cajas ni la nota del turno. Esas ideas se discutieron; no describen el código probado.
- No se verificó que se conecte con Shelled, ni que gestione los chats de Batán. Los diálogos con IA tienen otra integración.
- No se concluyó que sea imposible interactuar con 3D remoto en cualquier sandbox; el visor no sirvió para **nuestro** recorrido en las condiciones ensayadas.
- No hay un costo real por usuario o por turno medido, ni una garantía de latencia. Las estimaciones de máquina encendida orientaron la decisión de evitar una VM por persona, no son una factura.

## 7. Con qué me quedé

**La web simula el turno; Luxor comprueba el resultado.** Antes de jugar también puede preparar un recurso que la web sirva después. Son dos trabajos distintos y vale la pena mostrarlos por separado.
