import {impact} from '../server/impact.mjs';
export default function handler(req,res){
 if(req.method!=='GET' && req.method!=='HEAD'){
  res.setHeader('Allow','GET, HEAD');
  res.writeHead(405);
  return res.end();
 }
 return impact(res);
}
