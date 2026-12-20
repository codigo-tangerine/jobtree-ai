const worker=String.raw`import json,sys
rows=json.loads(sys.argv[1])
findings=[]
for lot,expected,arrived,attempts in rows:
    verdict="unconfirmed" if arrived<0 else "ok" if expected==arrived else "wrong"
    findings.append([lot,verdict,attempts])
print(json.dumps({"findings":findings,"ok":sum(x[1]=="ok" for x in findings),"contained":sum(x[2] for x in findings)}))
`;
const lotIds=[31,45,58,63,77];
function valid(rows){
 return Array.isArray(rows)&&rows.length===5&&new Set(rows.map(r=>r?.[0])).size===5&&rows.every(r=>Array.isArray(r)&&r.length===4&&r.every(Number.isInteger)&&lotIds.includes(r[0])&&r[1]>=0&&r[1]<4&&r[2]>=-1&&r[2]<4&&r[3]>=0&&r[3]<=100);
}
export {worker,valid};
