import array, gzip, hashlib, json, math, sys, time
N=192
def bake(kind,seed,base,rough):
 m=kind=='metal'
 h=array.array('f',[0])*(N*N); a=array.array('f',[0])*(N*N)
 gx=[math.cos(x/N*math.tau*7) for x in range(N)]
 sy=[math.sin(y/N*math.tau) for y in range(N)]
 for y in range(N):
  v=y/N
  for x in range(N):
   i=y*N+x; u=x/N
   seed=(seed*1664525+1013904223)&0xffffffff
   grain=seed/4294967296-.5
   if m: hh=.5+.33*gx[x]+grain*.09; aa=25*gx[x]+5*grain+6*sy[y]
   else:
    speck=math.sin(u*math.tau*7+math.cos(v*math.tau*4))*math.cos(v*math.tau*5+math.sin(u*math.tau*6))
    hh=.53+.048*speck+grain*.15; aa=speck*14+grain*19
    if min(x,y,N-1-x,N-1-y)<2: aa-=26; hh-=.16
    if grain<-.462: aa+=17
   h[i]=hh; a[i]=aa
 def byte(x):return max(0,min(255,round(x)))
 c=bytearray(N*N*4); normal=bytearray(N*N*4); orm=bytearray(N*N*4)
 for y in range(N):
  for x in range(N):
   i=y*N+x;k=i*4
   c[k:k+4]=bytes([*(byte(z+a[i]) for z in base),255])
   normal[k:k+4]=bytes([byte(128+(h[y*N+(x-1)%N]-h[y*N+(x+1)%N])*(146 if m else 72)),byte(128+(h[((y+1)%N)*N+x]-h[((y-1)%N)*N+x])*(50 if m else 72)),249,255])
   orm[k:k+4]=bytes([237,byte(rough+(h[i]-.5)*24),108 if m else 10,255])
 return c+normal+orm
start=time.monotonic()
raw=bake('floor',29,(75,91,97),201)+bake('metal',97,(67,93,108),150)
ms=round((time.monotonic()-start)*1000)
with open(sys.argv[1],'wb') as out: out.write(gzip.compress(raw,compresslevel=8,mtime=0))
print(json.dumps({'algorithm':'jobtree-floor-metal-v1','maps':6,'dimensions':[N,N],'build_ms':ms,'bytes':len(raw),'sha256':hashlib.sha256(raw).hexdigest()}))
