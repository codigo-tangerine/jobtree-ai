(function(J){
'use strict';
J.issues={
 unreadable:['We couldn’t find readable text. Try a text PDF or paste your experience.','No encontramos texto legible. Probá con un PDF con texto o pegá tu experiencia.','11'],
 protected:['This PDF is protected. Choose a copy you can open without a password.','Este PDF está protegido. Elegí una copia que puedas abrir sin clave.','09'],
 'wrong-file':['Choose a PDF file, or paste plain text.','Elegí un PDF o pegá el texto.','03'],
 insufficient:['Add a role or project and the tasks you handled.','Sumá un puesto o proyecto y las tareas que hiciste.','12'],
 delayed:['The analysis is taking longer. You can keep waiting or return to your profile.','El análisis está demorando. Podés esperar o volver a tu perfil.','02'],
 retry:['Retrying the last step. Your choices are still here.','Volvemos a intentar el último paso. Conservamos tus elecciones.','24'],
 portal:['One source is unavailable. The other results are still available.','Una fuente no responde. Podés ver los demás resultados.','27'],
 offline:['Connection lost. Retry when you’re back online.','Se perdió la conexión. Reintentá cuando vuelva.','09'],
 empty:['This search found no openings. Explore another path or broaden the search.','Esta búsqueda terminó sin ofertas. Probá otro camino o ampliá la búsqueda.','21'],
 few:['A few openings turned up. Broaden your search for more options.','Encontramos pocas ofertas. Ampliá tu búsqueda para ver más opciones.','21'],
 cancelled:['The task was cancelled. Your choices are still here.','Cancelaste la tarea. Conservamos tus elecciones.','01'],
 expanded:['Exploring additional sources. Your results stay available.','Exploramos más fuentes. Tus resultados siguen disponibles.','27'],
 country:['The destination has changed.','Cambiaste el destino.','15'],
 profession:['Choose another professional path.','Elegí otro camino profesional.','04'],
 success:['Confirmed. Time to celebrate!','¡Confirmado! A festejar.','08'],
 failed:['The search could not finish. Retry to check the missing sources.','La búsqueda no pudo terminar. Reintentá para verificar las fuentes pendientes.','12']
};
J.drawIssue=function(c,v){
 const code=v.issue;if(!code)return;
 if((v.scene==='upload'||v.scene==='analysis')&&['cancelled','unreadable','wrong-file','protected','delayed','retry','insufficient'].includes(code))return;
 const q=v.still?1:J.ease(v.pulse.age*2.8),t=v.t,ink='#101327',green='#cefb51',amber='#ffd08b';
 c.save();c.globalAlpha=q;
 if(code==='offline'){c.fillStyle='#080c25aa';c.fillRect(0,0,1000,700);c.restore();return}
 if(code==='cancelled'&&['crossroads','expedition'].includes(v.scene)){c.restore();return}
 if(code==='cancelled'){
   if(v.pulse.age<1.15&&!v.still){c.globalAlpha=1-J.ease((v.pulse.age-.58)/.57);v.cast.draw(c,v,{x:510-300*q,y:644,mode:'riding',scale:.78,angle:-32*q,tilt:-9*(1-q),speed:1-q,dog:true,dogAction:'brace'})}
   c.restore();return
 }
 if(code==='success'){
  if(v.pulse.age<3&&!v.still)for(let i=0;i<48;i++){c.fillStyle=[green,'#b383ff','#67f3fa',amber][i%4];const p=(i*.283+v.pulse.age*.37)%1;c.fillRect(50+(i*357)%890,660*p,4+(i%3),7)}
  c.restore();return
 }
 if(['country','profession','expanded','empty','few','insufficient'].includes(code)){c.restore();return}
 c.translate(137,123+Math.sin(t*2)*4);c.scale(.5+.5*q,.5+.5*q);
 c.fillStyle='#0d142ce8';c.strokeStyle='#a58aef';c.lineWidth=2;c.beginPath();c.roundRect(-62,-53,124,106,21);c.fill();c.stroke();
 c.lineWidth=5;c.lineCap='round';c.lineJoin='round';c.strokeStyle=amber;c.fillStyle='#504675';
 function path(pts){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}
 function circle(x,y,r){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke()}
 if(code==='protected'){c.beginPath();c.roundRect(-22,-7,44,36,5);c.fill();c.stroke();c.beginPath();c.arc(0,-8,14,Math.PI,2*Math.PI);c.stroke();path([[0,6],[0,16]])}
 else if(code==='delayed'||code==='retry'){
  if(code==='retry'){c.rotate(t*2);c.strokeStyle=green;c.beginPath();c.arc(0,0,24,.2,5.3);c.stroke();path([[6,-20],[16,-18],[18,-30]])}
  else{circle(0,0,27);path([[0,-17],[0,0],[12,9]])}
 }else if(code==='portal'||code==='failed'){
   path([[-21,30],[-21,-27],[19,-27],[19,30],[-28,30],[27,30]]);path([[-33,-10],[33,-10],[33,7],[-33,7],[-33,-10]]);path([[-14,-10],[-25,7]]);path([[10,-10],[-1,7]])
 }else if(code==='unreadable'){
   c.translate(0,-10*q);path([[-24,-20],[-9,-28],[21,-18],[26,-1],[12,24],[-5,15],[-26,24],[-21,1],[-24,-20]]);path([[-16,-13],[-3,-2],[14,-10]]);path([[-4,1],[6,12]])
 }else{J.robot(c,{x:0,y:0,size:88,role:'assistant',state:'reviewing',pose:'magnifier',t})}
 c.restore()
};
})(window.JT);
