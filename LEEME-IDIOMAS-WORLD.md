# JobTree World: entradas por idioma

La portada y Noticias eligen la ruta a partir del selector ES/EN de JobTree, no del idioma del navegador. Cada visita carga una sola edición de las escenas. El recorrido en español mantiene su ruta y fuentes; el inglés vive bajo /world/en/. Los recursos visuales compartidos (por ejemplo, geometría, texturas y hojas de estilos sin texto) no se duplican.

- Español: /world/predio/calle/index.html?precarga=ventas
- English: /world/en/predio/calle/index.html?precarga=ventas
- La Sala de Ventas y Depósito mantienen el idioma al regresar al vestíbulo.
- Para probar desde la portada en la máquina local: http://127.0.0.1:4289/
- Si la V5 local estaba encendida antes del cambio, reiniciar solo su servidor para que tome la negociación de idioma en los endpoints de entrevista y chat. El frontend estático se actualiza al recargar.
- Voces inglesas: se usa una voz inglesa local del sistema cuando está disponible. No se reproducen pistas de diálogo en español como respaldo de la edición en inglés; los subtítulos son la referencia.
- No cambia qué usa Luxor ni se agregan procesos, llamadas o credenciales. No se hizo despliegue.

QA de contrato: `node PROBAR-IDIOMAS-WORLD.mjs`. Usa únicamente CV ficticio, respuestas simuladas, puerto efímero, nada de ASI:One real o Luxor. No sustituye el recorrido visual completo.
