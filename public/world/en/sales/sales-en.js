(() => {
'use strict';
const extra={
   'SALA COMERCIAL':'SALES ROOM','PB · DEPÓSITO':'GROUND FLOOR · WAREHOUSE',
   'SALA DE OPERACIONES COMERCIALES':'SALES OPERATIONS ROOM',
   'AGUARDÁ':'WAIT','A LA RUTA':'ON THE ROAD',
   'Entrevista':'Interview','Depósito':'Warehouse','DEPÓSITO':'WAREHOUSE',
   'AYUDA DEL TURNO':'SHIFT HELP','RESPUESTA':'ANSWER','HISTORIAL':'HISTORY',
   'ESTADO':'STATUS','E · Usar':'E · Use','Reunión':'Meeting','por mesas':'by team',
   'en reposo':'idle','Siguiente → quedó habilitado, al costado de la pantalla.':'Next → is now enabled beside the screen.',
   'Todavía no avanzamos: hacé clic en la fila del peor KPI de Resultados, el de menor % MTD del monitor.':'Not yet. Select the weakest results KPI, the lowest MTD percentage on the monitor.',
   'Todavía no avanzamos: hacé clic en la fila del peor KPI de Medios, el de menor % MTD del monitor.':'Not yet. Select the weakest activity KPI, the lowest MTD percentage on the monitor.',
   'La mesa espera tu criterio: hacé clic en la fila de Puente, Farol o Core, directo en el monitor.':'The team needs your decision. Select Puente, Farol, or Core directly on the monitor.',
   'Antes de la JDV, registrá los compromisos con el botón de este globo.':'Before the meeting with the Head of Sales, use this prompt to log the commitments.',
   'Matinal por mesas':'Morning team briefings','Reunión con Batán':'Meeting with Batán',
   'Preparación de salida':'Get ready to go','Salida a ruta':'Head out',
   'Compromisos':'Commitments','Registrar compromisos':'Log commitments',
   'Cocina':'Kitchen','Checklist de salida':'Departure checklist',
   'Sin stock':'Out of stock','sin stock':'out of stock','agotado':'sold out',
   'Sigue · ':'Next · ','En curso · ':'In progress · ',
   'Arrastrá para mirar':'Drag to look around','Entrar':'Enter','Salir':'Exit',
   'Importar':'Import','Obtener datos':'Get data','Consultar':'Query',
   'Publicar':'Publish','Sugerencias':'Suggestions','Archivo':'File',
   'Aplicar medida':'Apply measure','Confirmar':'Confirm','Limpiar':'Clear',
   'Vista de informe':'Report view','Tasa':'Rate','Observaciones':'Notes',
   'Vencido':'Expired','Vigente':'Current','VIEJO':'OLD','VIGENTE':'CURRENT',
   'Objetivos':'Objectives','Minimizar explorador':'Minimize Explorer','Cerrar explorador':'Close Explorer',
   'Reemplazar':'Replace','Cambiar':'Change','Avanzar':'Move forward',
   'En tránsito':'In transit','Volver a la sala':'Back to the room',
   'Batán · Jefe de Ventas':'Batán · Head of Sales',
   'TOMÁS · CABECERA DE VENTAS':'TOMÁS · SALES OVERVIEW',
   'Usuario de muestra':'Demo user','Actualizar':'Refresh','Etiquetas':'Labels'
};
const raw=[...(window.__salesLocalePairs||[]),...Object.entries(extra)];
delete window.__salesLocalePairs;
const map=new Map(),fold=new Map();
for(const [a,b] of raw){
 if(!a||typeof b!=='string')continue;
 map.set(a.trim(),b.trim());fold.set(a.trim().toLocaleLowerCase('es'),b.trim());
}
const phrase=new Map();
for(const [a,b] of map){
 if(a.length>6 && (/\s|[áéíóúñ¿¡]/i.test(a)||/^[A-Z]+$/u.test(a)))phrase.set(a.toLocaleLowerCase('es'),b);
}
const esc=s=>s.replace(/[.*+?^\${}()|[\]\\]/g,'\\$&');
const alternatives=[...phrase.keys()].sort((a,b)=>b.length-a.length).map(esc).join('|');
const embedded=new RegExp('(?<![\\p{L}\\p{N}_])(?:'+alternatives+')(?![\\p{L}\\p{N}_])','giu');
const prefixes=[
 ['Acomodándose en las mesas:', 'Taking seats:'],
 ['♪ Sound sí','♪ Sound on'], ['♪ Sound no','♪ Sound off'],
 ['faltan ', 'remaining: '], ['Escribí a ', 'Message '], ['hoy ', 'today '],
 ['Actualizado ', 'Updated '], ['precio Above Core 473 ', 'Above Core 473 price · '],
 ['Urgente: ', 'Urgent: '], ['obj. ', 'target '], [' mes ', ' month '], ['jornada ', 'day '],
 ['Esperá que salgan los 6 en orden: van ', 'Wait for all six to leave in order. Out: '],
 [' de 6. Sin atravesar mesas ni caminar de espaldas.', ' of 6. They use the aisles and face forward.'],
 ['Salen en orden por la puerta: van ', 'They leave through the door in order. Out: '],
 [' de 6.', ' of 6.'], ['Eso está en ERP', 'That is in ERP'],
 ['Puesto de análisis', 'Analyst desk'], ['PUESTO DE ANÁLISIS', 'ANALYST DESK'],
 ['Lote ', 'Batch '],['Elegí una fila ·','Select a row ·'],
 ['Tocá una fila del ', 'Select a row on the '], [' para elegir.', ' to choose it.'],
 ['E · ', 'E · '], ['▲ Tu turno', '▲ Your turn']
];
function translate(value) {
 if(typeof value!=='string'||!value.trim()||value.length>4000)return value;
 const q=value.trim(), direct=map.get(q)??fold.get(q.toLocaleLowerCase('es'));
 if(direct!=null)return value.slice(0,value.indexOf(q))+direct+value.slice(value.indexOf(q)+q.length);
 let out=value;for(const [a,b] of prefixes)if(out.includes(a))out=out.split(a).join(b);
 return out.replace(embedded,m=>phrase.get(m.toLocaleLowerCase('es'))??m);
}
window.jtTranslateSales=translate;
window.jtTranslateSalesExact=value=>typeof value==='string'?(map.get(value.trim())??fold.get(value.trim().toLocaleLowerCase('es'))??value):value;
const wrap=(P)=>{if(!P)return;for(const s of ['fillText','strokeText','measureText']){
 const f=P[s];if(typeof f==='function')P[s]=function(value,...args){return f.call(this,translate(value),...args);};
}};
wrap(window.CanvasRenderingContext2D?.prototype);wrap(window.OffscreenCanvasRenderingContext2D?.prototype);
const attrs=['title','aria-label','placeholder','alt'];
const ignore='script,style,textarea,code,pre,[contenteditable=true],.userMessage,.teamsPost.own,.own';
function update(n){
 if(n.nodeType===Node.TEXT_NODE){
   if(n.parentElement?.closest(ignore))return;
   const a=translate(n.data);if(a!==n.data)n.data=a;return;
 }
 if(n.nodeType!==Node.ELEMENT_NODE&&n.nodeType!==Node.DOCUMENT_FRAGMENT_NODE)return;
 if(n.nodeType===Node.ELEMENT_NODE){
   if(n.matches(ignore))return;
   for(const k of attrs){const v=n.getAttribute(k);if(v!=null){const a=translate(v);if(v!==a)n.setAttribute(k,a);}}
 }
 for(const child of n.childNodes)update(child);
}
const observer=new MutationObserver(records=>{
 for(const r of records){
  if(r.type==='characterData')update(r.target);
  else if(r.type==='attributes'){
    const v=r.target.getAttribute(r.attributeName);if(v!=null&&!r.target.matches(ignore)){
     const a=translate(v);if(v!==a)r.target.setAttribute(r.attributeName,a);
    }
  }else for(const n of r.addedNodes)update(n);
 }
});
const watch=root=>observer.observe(root,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attrs});
watch(document.documentElement);update(document.documentElement);
const shadow=Element.prototype.attachShadow;
Element.prototype.attachShadow=function(opts){const root=shadow.call(this,opts);watch(root);return root;};
})();
