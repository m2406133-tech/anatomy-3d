// 벌린 입의 안쪽: 거울로 보듯 앞에서 구인두와 구개편도를 볼 수 있게, 아래턱과 아랫입술과 혀를 내리고 입안의 표면을 이어 그림
// 이, 혀, 피부는 모델의 것을 움직인 것이고, 입천장, 구개활, 목젖, 구인두 뒤벽, 잇몸, 볼 안쪽은 구인두 모델의 치수에 맞춰 직접 그린 것. 구개편도의 자리는 감기약 강의록 PDF 35쪽 그림을 따름
import * as THREE from 'three';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
const HY=157.2,HZ=.6,ANG=.385,FWD=1.05; // 턱관절의 자리, 벌어지는 각도, 앞으로 나오는 거리
const jaw=(p,o,w=1)=>{const a=ANG*o*w,c=Math.cos(a),n=Math.sin(a),y=p.y-HY,z=p.z-HZ;p.y=HY+y*c-z*n;p.z=HZ+z*c+y*n+FWD*o*w;return p;};
const LINE=152.7,EYE=V(0,153.2,7.5); // 다문 입술이 만나는 높이
const arch=x=>Math.sqrt(Math.max(0,1-(x/2.42)**2));
// 피부와 입술: 윗입술은 조금 올리고, 아랫입술부터 턱까지는 턱을 따라 내림. 입꼬리에서는 둘이 만남
const low=(x,y)=>mix(arch(x),1,ss(LINE,150.5,y));
const skin=(p,o,up)=>{if(up){const k=arch(p.x)*(1-ss(LINE,154.7,p.y))*o;p.y+=.42*k;p.z+=.16*k*ss(.4,1.3,Math.abs(p.x));return p;}return jaw(p,o,low(p.x,p.y));};
const comps=(P,x)=>{const n=P.count,R=Int32Array.from({length:n},(_,i)=>i),at=i=>{while(R[i]!==i)i=R[i]=R[R[i]];return i;},H=new Map();for(let i=0;i<n;i++){const k=[P.getX(i),P.getY(i),P.getZ(i)].map(v=>v.toFixed(3)).join();if(H.has(k))R[at(i)]=at(H.get(k));else H.set(k,i);}for(let i=0;i<x.length;i+=3){R[at(x[i])]=at(x[i+1]);R[at(x[i+1])]=at(x[i+2]);}const L=new Map();for(let i=0;i<n;i++){const k=at(i);L.has(k)?L.get(k).push(i):L.set(k,[i]);}return{at,L:[...L.values()]};};
// 칸으로 이은 표면. f(u,v,점)은 자리를, 넷째 인수 o는 벌린 정도를 받음. 안쪽(보는 사람 쪽)만 그려 옆에서는 가까운 벽이 비침
function sheet(nu,nv,f,flip){const g=new THREE.BufferGeometry(),n=(nu+1)*(nv+1),p=V(),ix=[];g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));const uv=new Float32Array(n*2);
 for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const h=i*(nv+1)+j;uv[h*2]=i/nu;uv[h*2+1]=j/nv;if(i<nu&&j<nv)ix.push(...(flip?[h,h+nv+1,h+1,h+1,h+nv+1,h+nv+2]:[h,h+1,h+nv+1,h+1,h+nv+2,h+nv+1]));}
 g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(ix);g.userData.set=o=>{const a=g.attributes.position;for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){f(i/nu,j/nv,p,o);a.setXYZ(i*(nv+1)+j,p.x,p.y,p.z);}a.needsUpdate=true;g.computeVertexNormals();};g.userData.set(0);return g;}
const curve=L=>{const c=new THREE.CatmullRomCurve3(L.map(p=>V(...p)),false,'centripetal');return(t,p)=>c.getPoint(t,p);};
// 표: 가운데(u=0)에서 바깥으로 가는 줄마다 [뒤로 말린 가장자리, 가장자리, …, 바깥] 점. 오른쪽과 왼쪽은 대칭
function patch(T){const n=T[0].length,m=T.length,C=Array.from({length:n},(_,j)=>curve([...T.slice(1).reverse().map(r=>[-r[j][0],r[j][1],r[j][2]]),...T.map(r=>r[j])])),q=Array.from({length:n},()=>V());
 return(u,v,p)=>{for(let j=0;j<n;j++)C[j](u,q[j]);const x=v*(n-1),i=Math.min(n-2,Math.floor(x)),t=x-i,a=q[Math.max(0,i-1)],b=q[i],c=q[i+1],d=q[Math.min(n-1,i+2)],h=(k)=>{const A=i?(c[k]-a[k])/2:c[k]-b[k],B=i<n-2?(d[k]-b[k])/2:c[k]-b[k],t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*b[k]+(t3-2*t2+t)*A+(3*t2-2*t3)*c[k]+(t3-t2)*B;};return p.set(h('x'),h('y'),h('z'));};}
const back=(r,z=.3)=>[[r[0][0]*1.03+(r[0][0]?.05:0),r[0][1]+.14,r[0][2]-z],...r];
const PAL=[
 [[0,153.92,1.86],[0,154.72,2.2],[0,155.22,3.5],[0,155.2,5.5],[0,154.3,7.9]],
 [[.19,154.03,1.84],[.24,154.78,2.15],[.3,155.22,3.5],[.35,155.18,5.5],[.4,154.3,7.85]],
 [[.29,154.4,1.82],[.44,154.88,2.15],[.62,155.2,3.5],[.7,155.1,5.4],[.8,154.3,7.6]],
 [[.58,154.6,2],[.76,154.94,2.3],[1,155.12,3.5],[1.15,154.95,5.1],[1.25,154.3,7]],
 [[1.03,154.4,2.35],[1.2,154.74,2.65],[1.45,154.95,3.55],[1.6,154.75,4.6],[1.7,154.3,5.9]],
 [[1.4,153.88,2.7],[1.6,154.2,3.02],[1.88,154.45,3.6],[2.35,154.48,3.95],[3.6,154.45,4.2]],
 [[1.57,153.2,2.95],[1.83,153.35,3.3],[2.2,153.5,3.6],[2.62,153.55,3.85],[3.65,153.6,4.25]],
 [[1.6,152.5,3.1],[1.87,152.55,3.45],[2.22,152.6,3.5],[2.65,152.7,3.55],[3.65,152.7,3.9]],
 [[1.56,151.7,3.15],[1.84,151.7,3.4],[2.18,151.7,3.45],[2.6,151.7,3.4],[3.6,151.7,3.7]],
 [[1.5,150.8,3.15],[1.78,150.8,3.38],[2.12,150.8,3.4],[2.5,150.8,3.3],[3.5,150.8,3.6]]].map(r=>back(r));
const ARC=[ // 뒤구개활: 구개편도의 뒤
 [[0,154.75,1.5],[0,155,1.7],[0,155.2,1.9]],[[.4,154.68,1.55],[.5,154.95,1.75],[.6,155.2,2]],[[.78,154.35,1.66],[.98,154.6,1.9],[1.2,154.8,2.2]],[[1.02,153.75,1.76],[1.28,153.9,2],[1.65,154,2.3]],[[1.12,153,1.82],[1.4,153.05,2.05],[1.8,153.1,2.35]],[[1.1,152.2,1.8],[1.38,152.2,2.02],[1.75,152.2,2.3]],[[1.02,151.2,1.72],[1.3,151.2,1.95],[1.6,151.2,2.2]]].map(r=>back(r,.16));
const WALL=curve([[0,0,1.17],[.3,0,1.19],[.6,0,1.25],[.95,0,1.42],[1.3,0,1.72],[1.6,0,2.1],[1.84,0,2.55],[2,0,3],[2.1,0,3.5]]);
// 볼과 입술의 안쪽: 입술의 안쪽 가장자리에서 잇몸 둘레까지. 아래 절반은 턱을 따라 내려감
const RING=curve([[0,154.75,8.75],[1,154.75,8.5],[1.9,154.7,7.9],[2.6,154.6,6.9],[3.05,154.4,5.7],[3.15,154,4.7],[3.12,153.2,4.2],[3.1,152.4,4.2],[3.08,151.7,4.6],[2.95,151.1,5.8],[2.5,150.75,6.9],[1.8,150.5,7.7],[1,150.35,8.1],[0,150.3,8.25]]);
export const TON={x:1.66,y:153.08,z:2.52,a:.52,b:.95,c:.58}; // 구개편도: 연구개 아래 양옆, 앞구개활과 뒤구개활의 사이
export function oral({M,face,dark}){
 const geo={},list=[],reg=(k,g)=>{geo[k]=g;list.push(g);return g;},Q=V(),O=V();
 reg('palate',sheet(88,36,patch(PAL),true));{const A=patch(ARC);reg('arch',sheet(64,14,A,true));}
 reg('wall',sheet(44,26,(u,v,p)=>{const k=u*2-1;WALL(Math.abs(k),p);p.x*=Math.sign(k);p.y=mix(149.6,156,v);return p;},true));
 // 안쪽 고리: t 0은 입술 가장자리, 1은 잇몸 둘레
 reg('cheek',sheet(112,14,(u,v,p,o)=>{const f=u*2,sg=f>1?-1:1,h=f>1?2-f:f;RING(h,O);const lo=h>.5,x=2.42*Math.sin(Math.PI*h);Q.set(x,LINE+(lo?-.02:.04),9.12-.25*x*x);skin(Q,o,!lo);const w=ss(.42,.6,h);jaw(O,o,w);p.lerpVectors(Q,O,v);const b=Math.sin(Math.PI*v);p.x+=.42*b*Math.sin(Math.PI*h);p.y+=(lo?-.2:.2)*b*Math.abs(Math.cos(Math.PI*h));p.x*=sg;return p;},false));
 // 이: 윗니는 그대로, 아랫니는 아래턱뼈 모델에 들어 있는 이를 떼어 턱을 따라 움직임. 잇몸은 이를 따라 그림
 const teeth=(g,n,lower)=>{const P=g.attributes.position,x=g.index.array,c=comps(P,x),L=c.L.filter(l=>!lower||l.length<1500),cen=L.map(l=>{const b=new THREE.Box3();for(const i of l)b.expandByPoint(Q.fromBufferAttribute(P,i));return b;}),out=[[],[]],id=new Map(),low=new Map();/* 아랫니의 뿌리는 이의 가운데 아래로 모아 잇몸 밖으로 나오지 않게 함. 값은 이의 가운데 x, z와 꼭대기 y */const mid=L.map((l,j)=>{let a=0,b=0,n=0;const y=cen[j].max.y;for(const i of l)if(Math.abs(y-.85-P.getY(i))<.25){a+=P.getX(i);b+=P.getZ(i);n++;}return n?[a/n,b/n,y]:undefined;});L.forEach((l,j)=>{for(const i of l){id.set(i,cen[j].min.x+cen[j].max.x<0?0:1);if(lower)low.set(i,mid[j]);}});for(let i=0;i<x.length;i+=3){const s=id.get(x[i]);if(s!==undefined)out[s].push(x[i],x[i+1],x[i+2]);}
  return{cen,g:out.map(ix=>{const map=new Map(),pos=[],I=[];for(const i of ix){const k=[P.getX(i),P.getY(i),P.getZ(i)].map(v=>v.toFixed(3)).join();if(!map.has(k)){map.set(k,pos.length/3);const m=low.get(i),f=m?ss(.75,1.1,m[2]-P.getY(i)):0;pos.push(mix(P.getX(i),m?.[0]??0,f),m?Math.max(P.getY(i),m[2]-1.2):P.getY(i),mix(P.getZ(i),m?.[1]??0,f));}I.push(map.get(k));}const q=new THREE.BufferGeometry(),base=Float32Array.from(pos);q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));q.setIndex(I);q.computeVertexNormals();q.userData.set=o=>{if(!lower)return;const a=q.attributes.position;for(let i=0;i<a.count;i++){jaw(Q.fromArray(base,i*3),o);a.setXYZ(i,Q.x,Q.y,Q.z);}a.needsUpdate=true;q.computeVertexNormals();};return q;})};};
 const UT=teeth(M.teeth.geometry),LT=teeth(M.b_mandible.geometry,0,true);UT.g.forEach((g,i)=>reg('upper'+i,g));LT.g.forEach((g,i)=>reg('lower'+i,g));
 const gum=(T,lower)=>{const L=T.cen.map(b=>{const c=b.getCenter(V());c.y=lower?b.max.y-mix(.66,.8,ss(6,8,c.z)):b.min.y+mix(.66,.98,ss(6,8,c.z));return c;}).sort((a,b)=>Math.atan2(a.x,a.z-4.2)-Math.atan2(b.x,b.z-4.2)),e=L.map(p=>[p.x,p.y,p.z]);for(const [i,f] of[[0,'unshift'],[e.length-1,'push']])e[f]([e[i][0]*1.02,e[i][1],e[i][2]-.85]);const c=new THREE.CatmullRomCurve3(e.map(p=>V(...p)),false,'centripetal');c.arcLengthDivisions=400;const t=V(),n=V();
  // u: 이가 늘어선 방향, v: 둘레. 이의 목 둘레에서 얇고 뿌리 쪽으로 두꺼움
  return sheet(120,18,(u,v,p,o)=>{c.getPointAt(u,p);c.getTangentAt(u,t);n.set(-t.z,0,t.x).normalize();const q=Math.max(0,(Math.abs(u*2-1)-.93)/.07),k=Math.sqrt(Math.max(0,1-q*q)),f=v*6.28319,C=Math.cos(f),W=Math.sin(f),h=(W+1)/2,bk=ss(6.4,8.2,p.z);
   p.addScaledVector(n,C*mix(.62,.5,bk)*k);p.y+=lower?-1.5*(1-h)*k-.1*(1-k):1.1*(1-h)*k+.1*(1-k);if(lower)jaw(p,o);return p;},lower);};
 reg('gumU',gum(UT,false));reg('gumL',gum(LT,true));
 // 혀: 턱을 따라 내려가고, 뒤쪽은 더 눌려 구인두가 보이게 됨
 {const g=M.tongue.geometry.clone(),b=g.attributes.position.array.slice();g.setAttribute('position',new THREE.BufferAttribute(b.slice(),3));g.userData.set=o=>{const a=g.attributes.position;for(let i=0;i<a.count;i++){Q.fromArray(b,i*3);const h=ss(150.2,153.9,Q.y),z=Q.z,x=Q.x;jaw(Q,o,ss(2.2,5.6,z));Q.y-=o*h*(.95*ss(2.2,3.4,z)*(1-ss(5.2,7.4,z))+.12);Q.x=x*(1+.3*o*ss(3,4.6,z));Q.y-=.1*o*h*Math.exp(-((x/.22)**2));a.setXYZ(i,Q.x,Q.y,Q.z);}a.needsUpdate=true;g.computeVertexNormals();};reg('tongue',g);}
 reg('floor',sheet(40,24,(u,v,p,o)=>{const z=mix(3.1,7.9,v),w=2.5*Math.sqrt(Math.max(.02,1-((z-3.1)/5.2)**2.6));p.set((u*2-1)*w,151.55-.25*Math.cos((u*2-1)*1.57),z);return jaw(p,o,ss(2.6,5,z));},false));
 // 얼굴 피부와 입술. 피부 조각은 입술 사이에서 갈라져 있어, 그 선의 위아래로 나누어 움직임
 const FP=face.attributes.position,FN=face.attributes.normal,fb=FP.array.slice(),nb=FN.array.slice(),up=new Uint8Array(FP.count),act=[];{const c=comps(FP,face.index.array);for(const l of c.L){let t=-9,b=999,xm=0;for(const i of l){t=Math.max(t,FP.getY(i));b=Math.min(b,FP.getY(i));xm=Math.max(xm,Math.abs(FP.getX(i)));}const lip=b>LINE-.1&&t<154;for(const i of l)up[i]=lip||FP.getY(i)>153.05?1:0;}for(let i=0;i<FP.count;i++)if(FP.getY(i)<157)act.push(i);}
 // 입술의 붉은 부분: 정점마다 0~1
 {const k=new Float32Array(FP.count);for(let i=0;i<FP.count;i++){const X=Math.abs(FP.getX(i)),y=FP.getY(i),z=FP.getZ(i);if(X>2.75||z<7.3)continue;const h=y<LINE?(LINE-y)/(.66*(1-.6*(X/2.7)**2)):(y-LINE)/(.66*(1-.55*(X/2.7)**2)+.12*Math.exp(-(((X-.42)/.3)**2)));k[i]=(1-ss(.82,1.08,h))*(1-ss(2.3,2.62,X));}face.setAttribute('lip',new THREE.BufferAttribute(k,1));}
 let now=-1;const setFace=o=>{const m=V();for(const i of act){Q.fromArray(fb,i*3);const y=Q.y,x=Q.x;skin(Q,o,up[i]);FP.setXYZ(i,Q.x,Q.y,Q.z);if(!up[i]){const a=ANG*o*low(x,y),c=Math.cos(a),n=Math.sin(a);m.fromArray(nb,i*3);FN.setXYZ(i,m.x,m.y*c-m.z*n,m.z*c+m.y*n);}}FP.needsUpdate=FN.needsUpdate=true;};
 return{geo,jaw,WALL,open(o){if(Math.abs(o-now)<1e-4)return;now=o;for(const g of list)if(g.userData.set){g.userData.set(o);g.boundingSphere=null;}setFace(o);},off(){now=-1;FP.array.set(fb);FN.array.set(nb);FP.needsUpdate=FN.needsUpdate=true;}};}
