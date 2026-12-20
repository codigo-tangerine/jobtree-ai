import {npcRole,npcPrompt} from './npc-world.mjs';
// AI personas are keyed by internal character id, never visible display name.
export function worldConversation(id,channel,lang='es'){
 if(!npcRole(id))return null;
 if(channel!=='whatsapp'&&!(id==='batan'&&['teams','deposito'].includes(channel)))return null;
 const conversationKey=id==='batan'?'batan:world':'whatsapp:'+id;
 const privacy='Solo conocés el intercambio que se te entrega y los hechos ficticios de tu ficha. No atribuyas a nadie mensajes privados de otro chat ni inventes memorias. No tenés acceso a CV, respuestas ni resultados de entrevistas.';
 return {conversationKey,prompt:npcPrompt(npcRole(id))+' Canal actual: '+channel+'. '+privacy+(lang==='en'?' Language override only: write all user-facing dialogue in concise and natural English, even if the player writes in Spanish. Keep the same character, facts, and privacy rules. Do not switch to Spanish.':'')};
}
