import assert from 'node:assert/strict';
import {createImpact} from './impact.mjs';
let time=Date.now()-3600000, calls=0;
const impact=createImpact(async()=>{
 calls++;
 if(calls===3)throw Error('offline');
 return {jobs:calls,markets:1,courses:2,measured:new Date(time).toISOString(),latest:null,extra:'private'};
},()=>time);
async function request(){
 const headers={};
 let result;
 await impact({setHeader(k,v){headers[k]=v},end(v){result=JSON.parse(v)},writeHead(status){headers.status=status}});
 assert(!('extra' in result));
 return [result.jobs,headers['X-JobTree-Source'],headers.status];
}
await Promise.all(Array.from({length:10},request));
assert.equal(calls,1);
time+=299999;
assert.equal((await request())[0],1);
time++;
assert.deepEqual(await request(),[2,'supabase',undefined]);
time+=300000;
assert.deepEqual(await request(),[2,'fallback',undefined]);
time+=30000;
assert.equal((await request())[0],4);
console.log('OK cache, concurrency, refresh, fallback, recovery, output whitelist');
