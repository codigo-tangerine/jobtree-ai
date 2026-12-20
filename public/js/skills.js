// El perfil y el explorador comparten los quince roles, también al cambiar el idioma.
const trainingRoles=()=>roles;
const trainingRole=id=>roles.find(r=>r.id===id);
const profileEnglishSkills={
  english:'English for meetings',models:'Predictive modeling',basics:'Machine learning basics',
  version:'Git and collaboration',api:'API integration',cloud:'Cloud basics',infra:'AWS architecture',
  llm:'Generative AI',value:'AI strategy',mining:'Process analysis',project:'Project management',
  simulate:'Applying Scrum',product:'Product management',po:'Product decisions',
  adoption:'Change management',service:'Customer service',risk:'Risk management',
  retro:'Meeting facilitation',needs:'Customer interviews'
};
function profileSkillLabel(key){
  if(marketSkills[key])return pick(...marketSkills[key]);
  const name=lessons[key].skill;
  return pick(name,profileEnglishSkills[key]||name);
}
function profileSummary(){
 const best=learning.known.length&&!careerOptions(learning.known).length?relatedRoles().slice(0,3):[];
 return `<div class="myProfile">${learning.coach?.goal?`<span>${pick('Meta','Goal')} · ${html(learning.coach.goal)}${learning.coach.custom?' → '+html(learning.coach.custom):''}</span>`:''}<button type="button" class="textBtn" id="profileEntry" data-do="profile">${icon('people',17)} ${connectedEdition?pick('Mi perfil · PDF de LinkedIn','My profile · LinkedIn PDF'):pick('Mi experiencia','My experience')}</button>
 ${learning.known.length?`<span>${learning.known.length} ${learning.known.length===1?pick('tema confirmado','confirmed skill'):pick('temas confirmados','confirmed skills')}</span>${best.map(({r,n})=>`<button type="button" class="textBtn" data-do="route" data-id="${r.id}">${r.title} (${n})</button>`).join('')}`:''}</div>`;
}
function skillMatch(r){
 const done=baseRoute(r.id).done;
 return done.length?`<small class="skillFit">${pick('En común','Matches')} · ${done.map(profileSkillLabel).join(' · ')}</small>`:'';
}
// Keep the primary recommendation, then use shared skills to order alternatives.
function personalized(items){
 if(!learning.known.length||items.length<3)return items;
 return [items[0],...items.slice(1).sort((a,b)=>baseRoute(b.id).done.length-baseRoute(a.id).done.length)];
}
