// 공기 띠를 갈림길에서도 이음매가 없는 표면 하나로 만듦. 띠마다의 거리를 부드럽게 더한 값이 같은 곳을 이은 면(surface nets)
// roads: [{P:촘촘한 점들(x>=0), len, a:좌우 반폭, b:위아래 반폭, w:u=>굵기 배수, mid:비갑개 둘레 갈래인지, tail:뒤쪽 길인지}]
// 단면은 모서리가 둥근 납작한 띠: (좌우/a)^4+(위아래/b)^4=1. 타원이면 위아래 끝이 날카로워 가장자리가 울퉁불퉁해짐
// 돌려주는 값은 x>=0 쪽. 가운데(x=0)에서는 반대쪽과 이어지도록 거울에 비친 값도 더함
const ss=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
export function airway(roads){
 const H=[.0287,.045,.045],K=.06,all=roads.flatMap(r=>r.P),lo=[-.3,Math.min(...all.map(p=>p.y))-.4,Math.min(...all.map(p=>p.z))-.4],hi=[Math.max(...all.map(p=>p.x))+.3,Math.max(...all.map(p=>p.y))+.4,Math.max(...all.map(p=>p.z))+.4];
 lo[0]=-Math.ceil(.3/H[0])*H[0];const N=H.map((h,i)=>Math.ceil((hi[i]-lo[i])/h)+1),X0=Math.round(-lo[0]/H[0]),sx=1,sy=N[0],sz=N[0]*N[1],size=sz*N[2],S=new Float32Array(size),T=new Float32Array(size),q=[0,1,2],row=new Uint8Array(N[1]*N[2]),rows=[];
 T.fill(1e9);for(const r of roads){const n=r.P.length-1,mine=[],tag=new Uint8Array(row.length);r.P.forEach((p,i)=>{const w=r.w(i/n),A=r.a*w,B=r.b*w,c=[p.x,p.y,p.z],R=[A*2.2+K,B*2.2+K,B*2.2+K],l=q.map(d=>Math.max(0,Math.ceil((c[d]-R[d]-lo[d])/H[d]))),h=q.map(d=>Math.min(N[d]-1,Math.floor((c[d]+R[d]-lo[d])/H[d])));
   for(let z=l[2];z<=h[2];z++){const dz=((lo[2]+z*H[2]-c[2])/B)**2;for(let y=l[1];y<=h[1];y++){const dy=dz+((lo[1]+y*H[1]-c[1])/B)**2,w=z*N[1]+y;if(dy>8)continue;if(!tag[w]){tag[w]=1;mine.push(w);if(!row[w]){row[w]=1;rows.push(w);}}for(let x=l[0],o=z*sz+y*sy+x;x<=h[0];x++,o++){const e=(lo[0]+x*H[0]-c[0])/A,f=dy*dy+e*e*e*e;if(f<T[o])T[o]=f;}}}});
  const g=Math.sqrt(r.a*r.b)/K;for(const w of mine)for(let o=w*sy,e=o+sy;o<e;o++){if(T[o]<625)S[o]+=Math.exp((1-Math.sqrt(Math.sqrt(T[o])))*g);T[o]=1e9;}}
 // T: 표면에서 0, 안쪽이 음수
 T.fill(14);for(const w of rows)for(let x=0,o=w*sy;x<N[0];x++,o++){const m=2*X0-x,v=S[o]+(m>=0&&m<N[0]?S[o-x+m]:0);T[o]=v>1e-6?-Math.log(v):14;}
 const id=new Int32Array(size).fill(-1),pos=[],ix=[],C=[0,1,sy,sy+1,sz,sz+1,sz+sy,sz+sy+1],E=[];for(let i=0;i<8;i++)for(const b of[1,2,4])if(!(i&b))E.push([i,i|b]);
 rows.sort((a,b)=>a-b);for(const w of rows)for(let y=w%N[1],z=(w-y)/N[1],x=X0-2,o=z*sz+y*sy+x;x<N[0]-1;x++,o++){let k=0;for(let i=0;i<8;i++)if(T[o+C[i]]<0)k|=1<<i;if(!k||k===255)continue;const v=[0,0,0];let n=0;
  for(const [a,b] of E){if((k>>a&1)===(k>>b&1))continue;const u=T[o+C[a]],t=u/(u-T[o+C[b]]);for(const d of q){const A=a>>d&1,B=b>>d&1;v[d]+=A+(B-A)*t;}n++;}
  id[o]=pos.length/3;pos.push(lo[0]+(x+v[0]/n)*H[0],lo[1]+(y+v[1]/n)*H[1],lo[2]+(z+v[2]/n)*H[2]);}
 const st=[sx,sy,sz];for(const w of rows)for(let y=w%N[1],z=(w-y)/N[1],x=X0-1,o=z*sz+y*sy+x;x<N[0]-1;x++,o++)for(const d of q){const a=T[o]<0;if(a===T[o+st[d]]<0)continue;const u=st[(d+1)%3],v=st[(d+2)%3],Q=[id[o-u-v],id[o-v],id[o],id[o-u]];if(Q.some(i=>i<0))continue;const [A,B,G,D]=a?Q:[Q[0],Q[3],Q[2],Q[1]];ix.push(A,B,G,A,G,D);}
 // 칸 때문에 생긴 각을 없앰: 이웃의 평균 쪽으로 옮겼다가 조금 되돌려 굵기는 유지함 (가장자리는 그대로)
 {const n=pos.length/3,near=Array.from({length:n},()=>new Map());for(let i=0;i<ix.length;i+=3)for(const [a,b] of[[0,1],[1,2],[2,0]]){const u=ix[i+a],v=ix[i+b];near[u].set(v,(near[u].get(v)||0)+1);near[v].set(u,(near[v].get(u)||0)+1);}
  const L=near.map(m=>[...m.values()].some(c=>c<2)?[]:[...m.keys()]);for(let k=0;k<12;k++){const f=k%2?-.52:.5,old=pos.slice();for(let i=0;i<n;i++){const l=L[i];if(l.length)for(const d of q){let a=0;for(const j of l)a+=old[j*3+d];pos[i*3+d]+=f*(a/l.length-old[i*3+d]);}}}}
 // 꼭짓점을 정확한 거리로 표면에 맞춤. 법선은 거리가 커지는 쪽
 // mid: 가운데 선, k: [비갑개 둘레 갈래인 정도, 뒤쪽 길인 정도] (갈림길에서 서서히 바뀜)
 for(const r of roads){r.g=Math.sqrt(r.a*r.b)/K;r.box=[1,2].flatMap(d=>{const L=r.P.map(p=>d<2?p.y:p.z);return[Math.min(...L)-.5,Math.max(...L)+.5];});}
 const near=(r,x,y,z)=>{const P=r.P,n=P.length-1,ia=1/r.a**2,ib=1/r.b**2,d2=p=>(x-p.x)**2*ia+((y-p.y)**2+(z-p.z)**2)*ib;let b=0,e=1e9;for(let j=0;j<=n;j+=8){const d=d2(P[j]);if(d<e){e=d;b=j;}}for(let j=Math.max(0,b-8),h=Math.min(n,b+8);j<=h;j++){const d=d2(P[j]);if(d<e){e=d;b=j;}}
  let best=[P[b].x,P[b].y,P[b].z],s=b;for(const j of[b-1,b]){if(j<0||j>=n)continue;const A=P[j],B=P[j+1],u=B.x-A.x,v=B.y-A.y,w=B.z-A.z,t=Math.min(1,Math.max(0,((x-A.x)*u*ia+((y-A.y)*v+(z-A.z)*w)*ib)/(u*u*ia+(v*v+w*w)*ib))),p={x:A.x+u*t,y:A.y+v*t,z:A.z+w*t},d=d2(p);if(d<e){e=d;best=[p.x,p.y,p.z];s=j+t;}}
  const W=r.w(s/n),D=[x-best[0],y-best[1],z-best[2]],X=D[0]**2*ia,Y=(D[1]**2+D[2]**2)*ib,v=Math.max(1e-3,Math.sqrt(Math.hypot(X,Y))),c=r.g/(v**3*W);return{p:best,s:s/n*r.len,e:Math.exp((1-v/W)*r.g),G:[X*D[0]*ia*c,Y*D[1]*ib*c,Y*D[2]*ib*c]};};
 const nor=[],mid=[],kind=[];for(let i=0;i<pos.length;i+=3){let x=pos[i],y=pos[i+1],z=pos[i+2],W,G,m,kk;for(let k=0;k<4;k++){let sum=0;W=0;G=[0,0,0];m=[0,0,0];kk=[0,0];
   for(const r of roads){const O=r.box;if(y<O[0]||y>O[1]||z<O[2]||z>O[3])continue;const h=near(r,x,y,z),w=h.e;sum+=w;W+=w;for(const d of q){G[d]+=w*h.G[d];m[d]+=w*h.p[d];}if(r.mid)kk[0]+=w*ss(0,.9,Math.min(h.s,r.len-h.s));if(r.tail)kk[1]+=w*ss(0,1.2,h.s);
    if(x<.35){const o=near(r,-x,y,z);sum+=o.e;G[0]-=o.e*o.G[0];G[1]+=o.e*o.G[1];G[2]+=o.e*o.G[2];}}
   const f=-Math.log(sum);if(Math.abs(f)<.02)break;if(k<3){const l=(G[0]**2+G[1]**2+G[2]**2)/sum/sum,t=f/Math.max(l,20)/sum,c=Math.min(1,.03/(Math.abs(t)*Math.hypot(...G)+1e-9));x-=t*G[0]*c;y-=t*G[1]*c;z-=t*G[2]*c;}}
  pos[i]=x;pos[i+1]=y;pos[i+2]=z;const l=Math.hypot(...G)||1;nor.push(...G.map(v=>v/l));mid.push(...m.map(v=>v/W));kind.push(kk[0]/W,kk[1]/W);}
 return{pos,nor,mid,kind,ix};}
