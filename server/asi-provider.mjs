// Shared, server-only ASI:One client. No transcript, logging or cross-feature state.
const providerError=(code)=>Object.assign(Error(code),{code});
export function createAsiProvider({apiKey,model='asi1-mini',enabled=false,fetchImpl=globalThis.fetch}={}){
 const modelConfigured=typeof model==='string'&&!!model.trim();
 const active=enabled===true&&typeof apiKey==='string'&&!!apiKey.trim()&&modelConfigured;
 let pending=0;
 async function chat(messages,{schema,maxTokens=180,timeoutMs=7000}={}){
  if(!active)throw Error('asi_unavailable');
  if(pending>=4)throw Error('busy');
  const controller=new AbortController();
  let timer;pending++;
  try{
   const request=(async()=>{
    let response;
    try{response=await fetchImpl('https://api.asi1.ai/v1/chat/completions',{
     method:'POST',redirect:'error',signal:controller.signal,
     headers:{Authorization:'Bearer '+apiKey,'Content-Type':'application/json'},
     body:JSON.stringify({model,enable_thinking:false,max_tokens:maxTokens,stream:false,messages,
      ...(schema?{response_format:{type:'json_schema',json_schema:{name:schema.name,strict:true,schema:schema.shape}}}:{})})
    });
    }catch{throw providerError(controller.signal.aborted?'asi_timeout':'asi_network');}
    if(!response.ok){const n=response.status;throw providerError(n===429||n===408||n>=500?'asi_temporary':'asi_rejected');}
    let data;try{data=await response.json();}catch{throw providerError('asi_invalid_response');}
    const content=data.choices?.[0]?.message?.content;
    if(typeof content!=='string'||!content.trim())throw providerError('asi_invalid_response');
    return content.trim();
   })();
   return await Promise.race([request,new Promise((_,reject)=>{timer=setTimeout(()=>{controller.abort();reject(providerError('asi_timeout'));},timeoutMs);})]);
  }finally{clearTimeout(timer);pending--;}
 }
 return Object.freeze({active,modelConfigured,chat});
}
