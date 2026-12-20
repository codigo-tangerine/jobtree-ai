# JobTree AI V5 + JobTree World

Versión de trabajo: no desplegada. La versión original, su ZIP y su entorno migratorio no fueron alterados.

- El botón existente «¿Qué están tramando?» / «What are they up to?» va directo a /world/sales/index.html, sin pasar por el menu intermedio.
- Noticias incluye el corto de Batán de 32 s en ES y EN, según el idioma de JobTree AI. Se conservan la noticia del telón y las demás novedades.
- Desde el exterior se puede entrar a Entrevista, Depósito, Sala de Ventas y BI. Los chats de la experiencia funcionan en modo local: esta copia web no usa API de OpenAI ni contiene claves.
- Las API de JobTree AI y el flujo de Alex son los de la V5 base. La prueba local ACCESO-WORLD no conecta a fuentes de búsqueda ni modifica datos en vivo.
- En Windows: doble clic en PROBAR-V5.bat. Requiere Python 3. Los flujos de empleo que dependen de la API serverless requieren el despliegue habitual, no este servidor de prueba.
