
export function createJdvRound({step, data, intro, epoch=0, now}) {
 let phase='intro', at=now, outcome=null, selected=null, paused=null, previousRole=null, advanced=false;
 const ttl=10, rows={10:4,11:3,12:6}[step], [ask,good,bad,timeout,ines,close,standIn]=data.lines;
 const lines={intro,ask,ines,close,standIn};
 function enter(next,t){phase=next;at=t;}
 function decide(row,t,kind){selected=row;outcome=kind??(row===data.correct?'correct':'wrong');enter('feedback',t);}
 function pick(row,t){
  if(phase!=='wait'||previousRole!=='supervisor'||paused!==null||!Number.isInteger(row)||row<0||row>=rows)return false;
  // The answer has to reach us strictly inside the window, even between animation frames.
  if(t-at>=ttl)return false;
  decide(row,t);return true;
 }
 function pause(t){if(paused===null)paused=t;}
 function tick(t,role){
  if(paused!==null){at+=Math.max(0,t-paused);paused=null;}
  if(phase==='wait'&&previousRole!==null&&previousRole!==role)at=t;
  previousRole=role;
  const spoken=()=>phase==='feedback'?(outcome==='timeout'?timeout:outcome==='wrong'?bad:good):lines[phase];
  let piece=spoken();
  if(piece&&t-at>=piece.length+.22){
   if(phase==='intro')enter('ask',t);
   else if(phase==='ask')enter('wait',t);
   else if(phase==='standIn')decide(data.correct,t,'simulated');
   else if(phase==='feedback')enter('ines',t);
   else if(phase==='ines')enter('close',t);
   else if(phase==='close')enter('done',t);
  }else if(phase==='wait'){
   if(role==='supervisor'&&t-at>=ttl)decide(null,t,'timeout');
   else if(role==='seller'&&t-at>=1.25)enter('standIn',t);
  }
  piece=spoken();
  const waiting=phase==='wait'&&role==='supervisor', remain=waiting?Math.min(ttl,Math.max(0,ttl-(t-at))):null;
  const advance=phase==='done'&&!advanced&&t-at>=.5;
  if(advance)advanced=true;
  return {step, epoch, phase, outcome, selected, correct:outcome===null?null:data.correct, remain, waiting, advance,
    audio:piece&&t-at<=piece.length+.22?{...piece,offset:t-at}:null, prompt:waiting?ask:null};
 }
 return {step,epoch,tick,pick,pause};
}

export const JDV_ROUNDS={"10":{"correct":3,"lines":[{"text":"¿A quién acompañás primero hoy, Mesa Sur? Marcámelo en el tablero.","id":"batan","clip":"jdv-live-10-0","length":4.9065},{"text":"Eso. Tomás, y la primera visita es Puente.","id":"batan","clip":"jdv-live-10-1","length":4.1065},{"text":"Ese dato explica la foto. Yo te pregunté a quién acompañás. Es Tomás: hoy abre en Puente.","id":"batan","clip":"jdv-live-10-2","length":7.2065},{"text":"Se nos va la mañana. Marcá a Tomás: Puente es la primera visita.","id":"batan","clip":"jdv-live-10-3","length":5.0065},{"text":"En Centro hacemos lo mismo. Primero el comercio que no recibió visita.","id":"ines","clip":"jdv-live-10-4","length":5.1065},{"text":"Bien, Inés. Una visita pendiente y una venta perdida no son el mismo problema.","id":"batan","clip":"jdv-live-10-5","length":5.6065},{"text":"Marco a Tomás. Arranca en Puente, que quedó sin visita.","id":"spv","clip":"jdv-live-10-6","length":4.7065}]},"11":{"correct":1,"lines":[{"text":"Te piden la botella de quinientos. ¿Qué chequeás antes de comprometer al cliente? Marcá la fila.","id":"batan","clip":"jdv-live-11-0","length":6.9065},{"text":"Bien. La de quinientos está agotada. Ofrecé lo que tengas en stock.","id":"batan","clip":"jdv-live-11-1","length":5.6065},{"text":"Esa fila no te da el stock. Mirá Core quinientos: agotado. Ofrecé una alternativa disponible.","id":"batan","clip":"jdv-live-11-2","length":7.4065},{"text":"Anotá esto: Core quinientos, sin stock. No se promete. Seguimos.","id":"batan","clip":"jdv-live-11-3","length":6.2065},{"text":"¿Y si a los clientes grandes se la prometemos y confirmamos después?","id":"ines","clip":"jdv-live-11-4","length":4.0065},{"text":"No, Inés. Grande o chico, no le prometas lo que el depósito no puede entregar.","id":"batan","clip":"jdv-live-11-5","length":5.6065},{"text":"Core de quinientos figura sin stock. Ofrezco un formato disponible.","id":"spv","clip":"jdv-live-11-6","length":4.8065}]},"12":{"correct":1,"lines":[{"text":"Mesa Sur, ¿qué foco tiene una media necesaria del ciento dieciocho por ciento? Fijalo en pantalla.","id":"batan","clip":"jdv-live-12-0","length":6.3065},{"text":"Above Core, correcto. Y en los locales de rotación: exhibición en frío.","id":"batan","clip":"jdv-live-12-1","length":5.5065},{"text":"Ese no. El ciento dieciocho está en Above Core. Atalo a exhibición en frío.","id":"batan","clip":"jdv-live-12-2","length":6.1065},{"text":"Voy cerrando. Es Above Core. El foco se trabaja con exhibición en frío.","id":"batan","clip":"jdv-live-12-3","length":5.9065},{"text":"En Centro alineamos la exhibición con la visita. Y la dejamos registrada, no alcanza con avisar por chat.","id":"ines","clip":"jdv-live-12-4","length":7.3065},{"text":"Bien. Sur visita Puente primero. Las dos mesas salen con responsable y acción.","id":"batan","clip":"jdv-live-12-5","length":6.2065},{"text":"Foco dos, Above Core. En los locales de rotación lo trabajamos con exhibición en frío.","id":"spv","clip":"jdv-live-12-6","length":5.6065}]}};
