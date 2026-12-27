// 여러 관을 이음매 없이 이은 표면 하나로 만듦 (둥근 관. 납작한 공기 띠는 air.js)
// ways: [{P:점들(Vector3), A:점마다의 값 배열[]}], r: 반지름, h: 칸의 크기, k: 갈림목이 부드러운 정도
// 돌려주는 값: pos, nor, mid(가운데 선), val(A를 이어지는 곳에서 섞은 값), ix. 굵기는 mid에서 pos로 가는 길이를 늘이고 줄여 바꿈
import * as THREE from 'three';
export function net(ways,r,h,k=r*.35){
 // 칸 번호가 양수가 되도록 좌표를 첫 점 둘레로 옮겨 계산하고 끝에서 되돌림
 const o0=ways[0].P[0].clone();ways=ways.map(w=>({P:w.P.map(p=>p.clone().sub(o0)),A:w.A}));
 const C=.16,key=(x,y,z)=>x+y*2048+z*4194304,cell=v=>Math.floor(v/C)+1024;
 for(const w of ways){const c=new THREE.CatmullRomCurve3(w.P),n=Math.max(8,Math.ceil(c.getLength()/(h*1.2))),m=w.P.length-1;w.Q=[];w.B=[];for(let i=0;i<=n;i++){const t=i/n*m,j=Math.min(m-1,Math.floor(t)),f=t-j;w.Q.push(c.getPoint(i/n));w.B.push(w.A[j].map((v,e)=>v+(w.A[j+1][e]-v)*f));}
  w.H=new Map();w.Q.forEach((p,i)=>{const q=key(cell(p.x),cell(p.y),cell(p.z));w.H.has(q)?w.H.get(q).push(i):w.H.set(q,[i]);});}
 // 한 관의 가운데 선에서 가장 가까운 자리
 const near=(w,x,y,z)=>{let b=-1,e=1e9;const a=cell(x),d=cell(y),g=cell(z);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(let l=-1;l<2;l++)for(const n of w.H.get(key(a+i,d+j,g+l))||[]){const p=w.Q[n],q=(p.x-x)**2+(p.y-y)**2+(p.z-z)**2;if(q<e){e=q;b=n;}}if(b<0)return null;
  let o={d:Math.sqrt(e),p:[w.Q[b].x,w.Q[b].y,w.Q[b].z],i:b,f:0};for(const j of[b-1,b]){const A=w.Q[j],B=w.Q[j+1];if(!A||!B)continue;const u=B.x-A.x,v=B.y-A.y,t=B.z-A.z,f=Math.min(1,Math.max(0,((x-A.x)*u+(y-A.y)*v+(z-A.z)*t)/(u*u+v*v+t*t))),p=[A.x+u*f,A.y+v*f,A.z+t*f],q=Math.hypot(p[0]-x,p[1]-y,p[2]-z);if(q<o.d)o={d:q,p,i:j,f};}return o;};
 const field=(x,y,z,full)=>{let S=0;const m=[0,0,0],G=[0,0,0],v=ways[0].A[0].map(()=>0);for(const w of ways){const o=near(w,x,y,z);if(!o)continue;const e=Math.exp((r-o.d)/k);S+=e;if(full){const D=[x-o.p[0],y-o.p[1],z-o.p[2]],l=o.d||1e-6,B=w.B[o.i],N=w.B[Math.min(w.B.length-1,o.i+1)];for(let i=0;i<3;i++){m[i]+=e*o.p[i];G[i]+=e*D[i]/l;}for(let i=0;i<v.length;i++)v[i]+=e*(B[i]+(N[i]-B[i])*o.f);}}
  const T=S>1e-9?-k*Math.log(S):1;return full?{T,G,m:m.map(q=>q/S),v:v.map(q=>q/S)}:T;};
 const T=new Map(),id=new Map(),R=Math.ceil((r+k)/h)+1,K=(x,y,z)=>x+y*4096+z*16777216,at=(x,y,z)=>{const q=K(x,y,z);let t=T.get(q);if(t===undefined){t=field((x-2048)*h,(y-2048)*h,(z-2048)*h);T.set(q,t);}return t;},cells=new Set();
 for(const w of ways)for(const p of w.Q){const c=[p.x,p.y,p.z].map(v=>Math.floor(v/h)+2048);for(let i=-R;i<=R;i++)for(let j=-R;j<=R;j++)for(let l=-R;l<=R;l++)if(i*i+j*j+l*l<=R*R+1)cells.add(K(c[0]+i,c[1]+j,c[2]+l));}
 const pos=[],ix=[],un=q=>[q%4096,Math.floor(q/4096)%4096,Math.floor(q/16777216)],O=[0,1,2,3,4,5,6,7].map(i=>[i&1,i>>1&1,i>>2&1]),E=[];for(let i=0;i<8;i++)for(const b of[1,2,4])if(!(i&b))E.push([i,i|b]);
 for(const q of cells){const [x,y,z]=un(q),t=O.map(o=>at(x+o[0],y+o[1],z+o[2]));let s=0;t.forEach((v,i)=>{if(v<0)s|=1<<i;});if(!s||s===255)continue;const v=[0,0,0];let n=0;for(const [a,b] of E){if((s>>a&1)===(s>>b&1))continue;const u=t[a]/(t[a]-t[b]);for(let d=0;d<3;d++)v[d]+=O[a][d]+(O[b][d]-O[a][d])*u;n++;}id.set(q,pos.length/3);pos.push((x-2048+v[0]/n)*h,(y-2048+v[1]/n)*h,(z-2048+v[2]/n)*h);}
 const step=[1,4096,16777216];for(const q of id.keys()){const [x,y,z]=un(q),a=at(x,y,z)<0;for(let d=0;d<3;d++){const e=O[1<<d];if(a===at(x+e[0],y+e[1],z+e[2])<0)continue;const u=step[(d+1)%3],v=step[(d+2)%3],Q=[q-u-v,q-v,q,q-u].map(i=>id.get(i));if(Q.some(i=>i===undefined))continue;const [A,B,G,D]=a?Q:[Q[0],Q[3],Q[2],Q[1]];ix.push(A,B,G,A,G,D);}}
 // 칸 때문에 생긴 각을 고르게 한 뒤 정확한 거리로 표면에 맞춤
 const L=Array.from({length:pos.length/3},()=>new Set());for(let i=0;i<ix.length;i+=3)for(let a=0;a<3;a++){const u=ix[i+a],v=ix[i+(a+1)%3];L[u].add(v);L[v].add(u);}
 for(let n=0;n<6;n++){const old=pos.slice(),f=n%2?-.5:.5;L.forEach((s,i)=>{if(!s.size)return;for(let d=0;d<3;d++){let a=0;for(const j of s)a+=old[j*3+d];pos[i*3+d]+=f*(a/s.size-old[i*3+d]);}});}
 const nor=[],mid=[],val=[];for(let i=0;i<pos.length;i+=3){let g;for(let n=0;n<4;n++){g=field(pos[i],pos[i+1],pos[i+2],true);const l=Math.hypot(...g.G)||1;g.N=g.G.map(v=>v/l);if(n===3)break;const t=Math.max(-h*.6,Math.min(h*.6,g.T));for(let d=0;d<3;d++)pos[i+d]-=g.N[d]*t;}nor.push(...g.N);mid.push(...g.m);val.push(...g.v);}
 const back=a=>a.map((v,i)=>v+o0.getComponent(i%3));return{pos:back(pos),nor,mid:back(mid),val,ix,n:ways[0].A[0].length};}
