import {createNpcApi} from '../server/npc-api.mjs';
import {createInterviewApi} from '../server/interview-api.mjs';
import {createAsiProvider} from '../server/asi-provider.mjs';
const asi=createAsiProvider({apiKey:process.env.ASI_JOBTREE,enabled:true});
const npc=createNpcApi({asi}), interview=createInterviewApi(asi);
export const config={api:{bodyParser:false}};
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');
 const route=new URL(req.url,'https://jobtree-ai.vercel.app').searchParams.get('route');
 if(route)req.url='/api/'+route;
 if(req.url==='/api/luxor/dispatch/status')return res.status(200).json({enabled:false});
 return interview(req,res,()=>npc(req,res,()=>res.status(404).end()));
}
