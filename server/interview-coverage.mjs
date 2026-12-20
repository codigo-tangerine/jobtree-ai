// Internal rotation: measure attention, not competence or a hiring probability.
export function cvCoverage(areas,turns){
 const counts=areas.map(()=>0);
 for(const t of turns)if(Number.isInteger(t.area)&&t.area>=0&&t.area<areas.length)counts[t.area]++;
 const topicTurns=counts.reduce((a,b)=>a+b,0);
 return {totalReplies:turns.length,topicTurns,covered:counts.filter(Boolean).length,totalAreas:areas.length,
  areas:areas.map((a,i)=>({topic:a.topic,turns:counts[i],percent:topicTurns?+(100*counts[i]/topicTurns).toFixed(1):0}))};
}
export function chooseNextArea(areas,active,turns,plan,maxAnswers,skipped=new Set()){ 
 if(areas.length<2||!['aporta','vago','marca_limite'].includes(plan.intent))return null;
 const c=cvCoverage(areas,turns);
 const next=c.areas.map((a,i)=>({...a,i})).filter(a=>a.i!==active&&!skipped.has(a.i)).sort((a,b)=>a.turns-b.turns||a.i-b.i)[0];
 if(!next)return null;
 const run=turns.slice(turns.findLastIndex(t=>t.area!==null&&t.area!==active)+1).filter(t=>t.area===active).length;
 const untouched=c.totalAreas-c.covered;
 const remaining=maxAnswers-turns.length;
 const enough=plan.grounded||plan.coverage==='evidencia_suficiente';
 const disproportion=run>=2&&c.areas[active].percent>50&&c.areas[active].turns>=next.turns+2;
 if(plan.intent==='marca_limite'||((enough||plan.coverage==='sin_novedad')&&run>=2)||run>=4||
    (next.turns===0&&disproportion&&run>=3)||(untouched>0&&next.turns===0&&remaining<=untouched*2&&run>=1))
  return next.i;
 return null;
}
export function openCvArea(a,revisited=false){
 const lead=(revisited?'Volvamos a ':'En el CV también aparece ')+ '«'+a.topic+'». ';
 const q={lidero:'¿Qué decisión te tocó tomar ahí?',asesoro:'¿Qué orientación les diste?',enseno:'¿Cómo llevaste eso a una actividad concreta?',ejecuto:'¿Qué hiciste vos en ese caso?',participo:'¿Qué parte quedó a tu cargo?',sin_precisar:'¿Qué caso concreto te viene a la cabeza?'}[a.scope];
 return lead+q;
}