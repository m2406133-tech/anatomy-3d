// 움직임: 코막힘(motion)과 콧물(runny). 진행값 s는 0~4이고 STEPS의 순서와 같음 (사이값은 이어지는 중간 모습)
// 공기, 혈관, 평활근, 신경 말단, 혈장은 직접 그린 것. 혈관 연결은 감기약 강의록 PDF 22쪽과 Part5 교재 11쪽 그림을 따름
import * as THREE from 'three';
import {bi} from './names.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), C3=h=>new THREE.Color(h), mix=(a,b,t)=>a+(b-a)*t;
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
const STEPS={motion:[
['평소','교감신경이 시누소이드와 세동맥을 조입니다. 그래서 시누소이드는 가늘고, 모세혈관은 일부만 열려 있습니다.','Part5 1강, 교재 11, 12쪽. 감기약 강의록 PDF 22쪽'],
['원인','감기에 걸리면 한쪽 코의 교감신경 지배력이 떨어지고, 부교감신경은 흥분합니다.','Part5 1강, 교재 12쪽. 감기약 강의록 PDF 22쪽은 브라디키닌 등의 염증 물질이 시누소이드를 확장시킨다고 설명합니다.'],
['변화','① 교감신경이 약해져 시누소이드에 피가 찹니다. ② 부교감신경 흥분으로 세동맥이 넓어져 모세혈관이 모두 열리고, 염증 물질로 투과성이 높아져 혈장이 샙니다.','Part5 1강, 교재 11, 12쪽. 감기약 강의록 PDF 22쪽'],
['결과','점막이 부풀어 공기길이 좁아지고, 한쪽 코만 막힙니다. 여기에 끈적한 콧물이 차면 완전히 막힌 느낌이 듭니다.','Part5 1강, 교재 12쪽. 감기약 강의록 PDF 22, 23쪽'],
['약','비충혈제거제가 혈관을 다시 수축시켜 공기길을 넓힙니다. 시험에서 확인된 효과는 크지 않습니다. 끈적한 콧물에는 점액 조절제를 따로 씁니다.','Part5 2강, 감기약 강의록 PDF 21, 22쪽. 줄어든 정도는 임의로 그렸습니다.']],
runny:[
['평소','점막의 얇은 점액층을 섬모가 목 쪽으로 보냅니다. 앞으로 흐르는 콧물은 없습니다.','Part5 1강, 교재 8(섬모), 13쪽'],
['자극','감기 바이러스가 코 점막의 삼차신경을 자극하고, 그 신호가 뇌로 갑니다.','Part5 1강, 교재 10쪽. 감기약 강의록 PDF 16, 17쪽. 감기에서는 히스타민이 아니라 키닌이 늘어납니다(감기약 강의록 PDF 17쪽).'],
['반사','뇌를 거쳐 부교감신경이 흥분하고, 그 신호가 코의 분비샘을 자극합니다.','Part5 1강, 교재 10쪽. 감기약 강의록 PDF 16쪽'],
['콧물','분비샘에서 맑은 콧물이 많이 나옵니다. 앞으로는 코 바닥과 코 안뜰을 지나 콧구멍 밖으로, 뒤로는 비인두를 지나 목으로 흐릅니다. 감기 초반의 콧물이며, 며칠 지나면 끈적해집니다.','Part5 1강, 2강, 교재 9, 10, 13, 20쪽. 감기약 강의록 PDF 16~18쪽'],
['약','1세대 항히스타민제가 부교감신경의 신호를 막아 콧물을 줄입니다. 콧물은 일부 줄지만 시험마다 결과가 다릅니다. 감기 전체 증상에 대한 효과는 작고 초기에만 나타납니다. 2세대 항히스타민제는 감기 콧물에 효과가 없습니다.','Part5 1강, 2강, 교재 10, 11, 16, 17쪽. 감기약 강의록 PDF 17~19쪽. 줄어든 정도는 임의로 그렸습니다.']]};
const AIR=['오른쪽 공기(Air)','왼쪽 공기(Air)'];
export const WAY=['cartilage','mucosa','middle','nasopharynx','palate','tongue','oropharynx','hypopharynx','epiglottis','larynx','vocal','trachea']; // 숨이 지나가는 길과 위치를 잡아 주는 혀
export function createMotion({scene,M,cam,ctl,stage,draw,fly,fit,untag,slow,PHONE}){
 const $=q=>document.querySelector(q), root=new THREE.Group(); scene.add(root); root.visible=false;
 let run=false,STEP=STEPS.motion; // run: 콧물 움직임
 const G=M.inferior.geometry,B=G.attributes.position.array.slice(),N0=G.attributes.normal.array.slice();
 // 하비갑개 점막: 환자 오른쪽(x<0)만 부풀고 코 가운데 벽 앞에서 멈춤
 function swell(t){const a=G.attributes.position.array;for(let i=0;i<B.length;i+=3){const x=B[i],w=x<0?t*ss(-1.5,-.95,x):0;let X=x+N0[i]*w*.4,Y=B[i+1]+N0[i+1]*w*(N0[i+1]>0?.12:.03);if(x<0)X=Math.min(X,Math.max(x,-.17));a[i]=X;a[i+1]=Math.max(Y,Math.min(B[i+1],155.12));a[i+2]=B[i+2]+N0[i+2]*w*.1;}G.attributes.position.needsUpdate=true;G.computeVertexNormals();G.computeBoundingSphere();}
 const VS='varying vec3 n,v;varying float s;void main(){s=position.x;n=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);v=-p.xyz;gl_Position=projectionMatrix*p;}', dark={value:0}, bad={value:0}, far={value:1}; // far: 하비갑개에 다가가면 둘레 막을 옅게 함
 const glass=(uniforms,f,o)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{dark,gone:{value:0},...uniforms},vertexShader:VS,fragmentShader:'uniform float dark,b,gone,a,far;uniform vec3 tint;varying vec3 n,v;varying float s;void main(){'+f+'}'});
 const shell=new THREE.Mesh(G,glass({b:bad},'if(gone*s>0.)discard;float e=pow(1.-abs(dot(normalize(n),normalize(v))),1.7);vec3 c=mix(vec3(1.,.70,.70),vec3(1.,.36,.42),s<0.?b:0.);gl_FragColor=vec4(c*mix(1.,.72,dark),mix(mix(.05,.16,dark),mix(.62,.85,dark),e));'));shell.renderOrder=62;shell.userData.k='inferior';root.add(shell);
 // 샘 둘레의 점막 조직: 샘을 덮는 하비갑개 표면을 진하게 해서 샘이 점막 속에 묻혀 보이게 함. 멀어질수록 옅어짐
 const gl={value:[0,1,2,3,4,5].map(()=>V())},tis=new THREE.Mesh(G,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.FrontSide,uniforms:{dark,gl,gone:shell.material.uniforms.gone},vertexShader:'varying vec3 n,p;void main(){p=position;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'uniform float dark,gone;uniform vec3 gl[6];varying vec3 n,p;float g(vec3 a,vec3 b){vec3 e=b-a;return distance(p,a+e*clamp(dot(p-a,e)/dot(e,e),0.,1.));}void main(){if(gone*p.x>0.)discard;float q=p.x<0.?min(g(gl[0],gl[1]),g(gl[1],gl[2])):min(g(gl[3],gl[4]),g(gl[4],gl[5])),a=.36*(1.-smoothstep(.1,.5,q));if(a<.004)discard;gl_FragColor=vec4(mix(vec3(.93,.62,.60),vec3(.62,.27,.28),dark)*(.72+.34*abs(normalize(n).z)),a);}'}));tis.renderOrder=61;tis.frustumCulled=false;root.add(tis);
 // 코 바닥, 코 안뜰, 코문턱: 비강 점막 모델에서 자리로 나누어 칠함. 코문턱의 높이 lim(z)은 콧방울 연골과 그 위 연골이 만나는 곳을 따름
 // 숨에 따라 점막이 움직여도 경계가 미끄러지지 않게 움직이기 전 자리(rest)로 나눔
 const REG=['코 바닥: 입천장의 윗면','코 안뜰: 콧구멍 바로 안쪽, 피부로 덮인 곳','코문턱: 피부가 점막으로 바뀌는 곳'],regName=(i,x)=>(x<0?'오른쪽 ':'왼쪽 ')+bi(REG[i]),MG=M.mucosa.geometry;MG.setAttribute('rest',MG.attributes.position.clone());
 const regOf=({x,y,z})=>{x=Math.abs(x);const t=Math.max(0,(10.7-z)/2),l=156.3-1.2*t**3,k=Math.hypot(1,1.8*t*t);if(z>8.6&&x>.4&&y>155.35&&Math.abs(y-l)/k<.07)return 2;if(z>8.6&&y<l)return 1;return z>4.4&&y<155.52-.3*ss(8.2,9.2,z)+.13*(x<.3||x>.95?1:ss(6.3,7.6,z))?0:-1;};
 const room=new THREE.Mesh(MG,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{dark,off:{value:new THREE.Vector4()},cut:{value:new THREE.Vector2()}},vertexShader:'attribute vec3 rest;varying vec3 n,v,p;void main(){p=rest;n=normalMatrix*normal;vec4 q=modelViewMatrix*vec4(position,1.);v=-q.xyz;gl_Position=projectionMatrix*q;}',fragmentShader:'uniform float dark;uniform vec4 off;uniform vec2 cut;varying vec3 n,v,p;float e(float d){return clamp(.5-d/max(fwidth(d),1e-5),0.,1.);}void main(){float x=abs(p.x),t=max(0.,(10.7-p.z)/2.),g=(p.y-156.3+1.2*t*t*t)/length(vec2(1.,1.8*t*t)),z=step(8.6,p.z),w=z*e(g),h=155.52-.3*smoothstep(8.2,9.2,p.z)+.13*(x<.3||x>.95?1.:smoothstep(6.3,7.6,p.z)),f=(1.-w)*e(p.y-h)*e(4.4-p.z),l=z*e(abs(g)-.016)*smoothstep(.36,.44,x)*step(155.35,p.y);if(p.x<0.){f*=1.-off.x;w*=1.-off.z;l*=1.-cut.x;}else{f*=1.-off.y;w*=1.-off.w;l*=1.-cut.y;}if(f+w+l<.01)discard;float d=abs(dot(normalize(n),normalize(v)));vec3 c=(vec3(1.,.80,.60)*f+vec3(.80,.56,.34)*w)/max(f+w,.01);vec4 o=vec4(c*mix(1.,.78,dark)*(.62+.42*d),(f*.66+w*.52)*(1.-.25*d));gl_FragColor=mix(o,vec4(mix(vec3(1.,.96,.86),vec3(.36,.20,.08),dark),.95),l);}'}));room.renderOrder=57;room.frustumCulled=false;root.add(room);
 // 콧물 막: 하비갑개, 비강, 인두의 표면 가운데 콧물 길(pt)에 가까운 곳을 칠함. w는 길에서의 위치(0~1)이고, 줄어드는 곳에서 선이 끊김
 const FN=27,film={pt:{value:Array.from({length:FN*3},()=>new THREE.Vector4())},t:{value:0},go:{value:0},amt:{value:1},on:{value:new THREE.Vector2(1,1)},dark},wet=['inferior','mucosa','nasopharynx','oropharynx','skin'].map(k=>{const m=new THREE.Mesh(M[k].geometry,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:film,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'uniform vec4 pt[81];uniform float t,go,amt,dark;uniform vec2 on;varying vec3 p;void near(int a,inout float d,inout float w,vec3 q){for(int i=a;i<a+26;i++){vec4 A=pt[i],B=pt[i+1];if(B.w<=A.w)continue;vec3 e=B.xyz-A.xyz;float u=clamp(dot(q-A.xyz,e)/dot(e,e),0.,1.),k=distance(q,A.xyz+e*u);if(k<d){d=k;w=mix(A.w,B.w,u);}}}float lay(float d,float w,float r){float h=smoothstep(.1,.3,w);r*=mix(.5,1.,h);return mix(.5,1.,h)*(1.-smoothstep(r*.55,r,d))*(.8+.2*sin((w-t)*169.646));}void main(){vec3 q=vec3(-abs(p.x),p.yz);float d=9.,w=0.,a;if(p.x>0.){near(54,d,w,q);a=.3*lay(d,w,.07)*on.y;}else{near(0,d,w,q);float g=1.-smoothstep(go-.04,go,w);a=mix(.3,.85*amt,g)*lay(d,w,mix(.07,.12,g));d=9.;near(27,d,w,q);g=1.-smoothstep(go-.04,go,w);a=max(a,.85*amt*g*lay(d,w,mix(.1,.17,smoothstep(.5,.8,w))))*on.x;}if(a<.01)discard;gl_FragColor=vec4(mix(vec3(.62,.95,.92),vec3(.10,.62,.64),dark),a);}'}));m.renderOrder=63;m.frustumCulled=false;root.add(m);return m;});
 // 숨이 지나가는 길의 구조: 윤곽만 보이게 비침
 const way=WAY.map(k=>{const m=new THREE.Mesh(M[k].geometry,glass({tint:{value:M[k].material.color},a:{value:1},far},'if(gone*s>0.)discard;float e=pow(1.-abs(dot(normalize(n),normalize(v))),1.9);gl_FragColor=vec4(tint*mix(1.25,.5,dark),mix(.035,.5,e)*a*far+max(0.,a-2.)*.6*far);'));m.renderOrder=55;m.userData.k=k;root.add(m);return m;});
 // 반투명 얼굴: 법선을 둘레 0.55cm로 평균 내어 이음선이 덜 보이게 함
 const ghost=new THREE.Group();root.add(ghost);{const g=M.skin.geometry.clone(),p=g.attributes.position.array,n=g.attributes.normal.array,H=new Map(),c=.55,o=new Float32Array(n.length),at=(x,y,z)=>x+','+y+','+z;
  for(let i=0;i<p.length;i+=3){const k=at(...[0,1,2].map(j=>Math.floor(p[i+j]/c)));H.has(k)?H.get(k).push(i):H.set(k,[i]);}
  for(let i=0;i<p.length;i+=3){const a=[0,1,2].map(j=>Math.floor(p[i+j]/c)),q=V();for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)for(let z=-1;z<2;z++)for(const e of H.get(at(a[0]+x,a[1]+y,a[2]+z))||[]){const w=1-((p[i]-p[e])**2+(p[i+1]-p[e+1])**2+(p[i+2]-p[e+2])**2)/c/c;if(w>0){q.x+=n[e]*w;q.y+=n[e+1]*w;q.z+=n[e+2]*w;}}q.normalize().toArray(o,i);}
  g.setAttribute('normal',new THREE.BufferAttribute(o,3));
  const pre=new THREE.Mesh(g,new THREE.MeshBasicMaterial({transparent:true,colorWrite:false,side:THREE.DoubleSide}));pre.renderOrder=70;pre.userData.k='skin';pre.material.clippingPlanes=[];ghost.userData.pre=pre.material;
  const f=new THREE.Mesh(g,glass({b:bad},'if(gone*s>0.)discard;vec3 q=normalize(n);float e=pow(1.-abs(dot(q,normalize(v))),1.6),l=max(0.,dot(q,normalize(vec3(-.5,.7,.6))));gl_FragColor=vec4(mix(vec3(.62,.48,.42),vec3(1.,.86,.78),l*.6+e*.5)*mix(1.,.62,dark),mix(.13,.8,e)+l*.06);'));f.renderOrder=71;ghost.add(pre,f);}
 // 공기
 // 공기 통로를 띠로 단순화함: 앞(콧구멍과 코 안뜰), 하비갑개의 위, 옆, 아래 세 갈래, 뒤(비인두부터 기관). 세 갈래는 실제로는 트인 한 공간이고, 굵기는 공기의 양이 아님
 // [이름, 지나는 점, 좌우 반폭, 위아래 반폭]
 const ROAD=[['콧구멍(Nostril)과 코 안뜰(Nasal vestibule)',[[.57,152.6,11.6],[.56,153.9,10.9],[.55,155,10.25],[.5,155.75,9.6],[.42,156.15,8.8],[.33,156.3,8.05]],.15,.2],
  ['하비갑개 위쪽 틈, 중비도(Middle meatus)',[[.33,156.3,8.05],[.36,156.85,7.65],[.42,157.3,6.9],[.42,157.3,6],[.42,157.05,5],[.36,156.5,4.1],[.3,156.15,3.5]],.07,.13],
  ['하비갑개 옆, 비중격과의 틈',[[.33,156.3,8.05],[.24,156.35,7],[.22,156.3,6],[.24,156.2,5],[.3,156.15,3.5]],.05,.13],
  ['하비갑개 아래쪽 틈, 하비도(Inferior meatus)',[[.33,156.3,8.05],[.36,155.95,7.55],[.38,155.72,6.9],[.36,155.66,6],[.38,155.64,5],[.36,155.8,4.2],[.3,156.15,3.5]],.07,.11],
  ['비인두(Nasopharynx)에서 구인두(Oropharynx), 후두(Larynx), 기관(Trachea)으로',[[.3,156.15,3.5],[.3,156,2.8],[.26,155.7,2],[.2,155,1.4],[.18,154.3,1.38],[.15,152.8,1.6],[.12,151,1.5],[.09,149,1.35],[.07,147.4,1.45],[.06,146,1.2],[.05,143.7,.8]],.1,.17]];
 const air=new THREE.Group(),bands=[],AN=60;root.add(air);
 for(const s of[-1,1])ROAD.forEach(([name,L,a,b],j)=>{const c=new THREE.CatmullRomCurve3(L.map(([x,y,z])=>V(s*x,y,z))),P=c.getSpacedPoints(AN),len=c.getLength(),mid=j>0&&j<4,p=[],q=[],o=[],ix=[],K=20,X=V(1,0,0);
  P.forEach((e,i)=>{const t=P[Math.min(AN,i+1)].clone().sub(P[Math.max(0,i-1)]).normalize(),N=t.clone().cross(X).normalize(),u=i/AN,w=mid?1:Math.min(1,.35+(j?AN-i:i)/4);for(let k=0;k<=K;k++){const f=k/K*6.28319,x=X.clone().multiplyScalar(Math.cos(f)*a*w).addScaledVector(N,Math.sin(f)*b*w),m=X.clone().multiplyScalar(Math.cos(f)/a).addScaledVector(N,Math.sin(f)/b).normalize();p.push(e.x+x.x,e.y+x.y,e.z+x.z);o.push(e.x,e.y,e.z);q.push(m.x,m.y,m.z);if(i<AN&&k<K){const h=i*(K+1)+k;ix.push(h,h+1,h+K+1,h+1,h+K+2,h+K+1);}}});
  const g=new THREE.BufferGeometry();for(const [n,v] of[['position',p],['normal',q],['mid',o]])g.setAttribute(n,new THREE.BufferAttribute(new Float32Array(v),3));g.setIndex(ix);
  // thin: 막힌 쪽에서 띠가 가늘어진 정도
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{c:{value:C3(0)},thin:{value:0},al:{value:.4}},vertexShader:'attribute vec3 mid;uniform float thin;varying vec3 n,v;void main(){n=normalMatrix*normal;vec4 q=modelViewMatrix*vec4(mix(position,mid,thin),1.);v=-q.xyz;gl_Position=projectionMatrix*q;}',fragmentShader:'uniform vec3 c;uniform float al;varying vec3 n,v;void main(){float d=abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(c,al*(.75+.75*pow(1.-d,2.)));}'}));m.renderOrder=60;air.add(m);
  // 통로를 따라 움직이는 화살표
  const n=Math.max(2,Math.round(len/1.5)),ar=new THREE.InstancedMesh(new THREE.ConeGeometry(.85,2.9,20),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false}),n);ar.renderOrder=61;ar.frustumCulled=false;air.add(ar);const B={s,j,name,mid,P,len,n,m,ar,b};m.userData.b=ar.userData.b=B;bands.push(B);});
 let hid=[];const D=new THREE.Object3D(),col=C3(0);
 // 들숨 5초, 날숨 5초. 방향이 바뀔 때 막힌 쪽 공기는 잠깐 사라지게 함 (밀리는 자리가 앞뒤로 바뀌므로)
 const IN=[C3(0xf2f7ff),C3(0x2b6ca3)],EX=[C3(0xb9a6ff),C3(0x7a5cf0)],WAYS=['들숨(콧구멍과 성대 사이가 넓어짐): 콧구멍 → 비강(하비갑개의 위, 옆, 아래) → 비인두 → 구인두 → 후두인두 → 후두(성대 사이) → 기관','날숨(콧구멍은 돌아오고 성대 사이는 좁아짐): 기관 → 후두(성대 사이) → 후두인두 → 구인두 → 비인두 → 비강(하비갑개의 위, 옆, 아래) → 콧구멍'];
 // 숨에 따라 움직이는 구조. 콧방울은 들숨에 벌어지면서 살짝 들리고 날숨에 돌아오며(크게 과장), 성대는 뒤쪽이 들숨에 넓어지고 날숨에 좁아짐(넓이 비 약 217:178)
 const mover=(g,w,up=0)=>{const a=g.attributes.position,L=[];for(let i=0;i<a.count;i++){const x=a.getX(i),k=w(Math.abs(x),a.getY(i),a.getZ(i));if(k>.001)L.push([i,x,Math.sign(x)*k,a.getY(i),up*k]);}let old=0;return v=>{if(v===old)return;old=v;for(const [i,x,k,y,h] of L)a.setXY(i,x+k*v,y+h*v);a.needsUpdate=true;};};
 const ala=(x,y,z)=>ss(.25,.9,x)*(1-ss(1.7,2.5,x))*ss(154.2,154.9,y)*(1-ss(155.7,157.2,y))*ss(8.3,9.5,z);
 const nose=[ghost.children[0].geometry,M.cartilage.geometry,M.mucosa.geometry].map(g=>mover(g,ala,1.5)),cord=mover(M.vocal.geometry,(x,y,z)=>Math.min(1,Math.max(0,(2.35-z)/1.35)));
 function body(n,c){for(const f of nose)f(.24*n);cord(c);}
 let out=false,way0='',squeezed=0;
 function flow(time,b){const c=time%10,e=c%5/5,env=Math.min(1,e*7,(1-e)*7);out=c>=5;const go=.6*(1-Math.cos(Math.PI*(out?1-e:e)))/2,w=WAYS[+out];{const t=out?1-ss(0,.6,e):ss(0,.6,e);body(t,mix(-.035,.05,t));} // 들숨에 3초 동안 서서히 벌어져 끝까지 유지하고, 날숨에 3초 동안 서서히 돌아와 끝까지 유지함
  if(way0!==w){way0=w;$('#way').textContent=bi(w);untag();}
  // 막힌 쪽은 콧구멍부터 띠가 가늘어지고 화살표가 작아져 조금만 움직임. 뚫린 쪽은 화살표가 커짐. 목(j=4)은 좌우 공기가 합쳐지는 곳이라 그대로 둠. 옆에서 보면 먼 쪽 콧속은 옅게 하되, 가까운 쪽을 숨기면 그대로 보임(eye)
  const eye=cam.position.clone().sub(ctl.target).normalize().x;for(const B of bands){const k=B.s<0&&B.j<4?b:0,q=B.mid?k:0,L=B.len,ms=go*17*(1-.88*k),big=Math.min(.13,B.b*.8)*env*(1-.6*k)*(B.s>0&&B.j<4?1+.35*b:1);B.m.visible=B.ar.visible=!hid.includes(B.s<0?AIR[0]:AIR[1]);
   col.copy((out?EX:IN)[dark.value]);B.m.material.uniforms.c.value.copy(col);B.m.material.uniforms.thin.value=.72*k;const see=hid.includes(B.s<0?AIR[1]:AIR[0])?1:mix(1,.22,ss(.35,.9,-B.s*eye)*(B.j<4?1:.6));B.m.material.uniforms.al.value=((dark.value?.42:.32)+.4*q)*see;B.ar.material.opacity=see;B.ar.material.color.copy(col);
   for(let i=0;i<B.n;i++){const u=((i+.5)/B.n+ms/L)%1,x=u*AN,a=Math.min(AN-1,Math.floor(x)),t=B.P[a+1].clone().sub(B.P[a]).normalize();D.position.lerpVectors(B.P[a],B.P[a+1],x-a);D.quaternion.setFromUnitVectors(V(0,1,0),out?t.negate():t);D.scale.setScalar(big*Math.min(1,u*7,(1-u)*7)+.0001);D.updateMatrix();B.ar.setMatrixAt(i,D.matrix);}D.quaternion.identity();B.ar.instanceMatrix.needsUpdate=true;B.ar.boundingSphere=null;}
  squeezed=b;}
 // 굵기가 변하는 관
 const ves=new THREE.Group();root.add(ves);
 class Tube{constructor(n,seg,mat,name){this.n=n;this.seg=seg;const g=new THREE.BufferGeometry(),ix=[];for(const k of['position','normal'])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array((n+1)*(seg+1)*3),3));for(let i=0;i<n;i++)for(let j=0;j<seg;j++){const q=i*(seg+1)+j;ix.push(q,q+seg+1,q+1,q+1,q+seg+1,q+seg+2);}g.setIndex(ix);this.m=new THREE.Mesh(g,mat);this.m.userData.t=name;this.m.frustumCulled=false;ves.add(this.m);}
  set(P,r,up){const {n,seg}=this,a=this.m.geometry.attributes,p=a.position.array,q=a.normal.array;let k=0;this.P=P;this.F=[];const N=up.clone();for(let i=0;i<=n;i++){const t=P[Math.min(n,i+1)].clone().sub(P[Math.max(0,i-1)]).normalize();N.addScaledVector(t,-N.dot(t)).normalize();const b=t.clone().cross(N),R=typeof r==='function'?r(i/n):r;this.F.push([N.clone(),b,t]);for(let j=0;j<=seg;j++,k+=3){const c=Math.cos(j/seg*6.28319),s=Math.sin(j/seg*6.28319);for(let e=0;e<3;e++){const d=N.getComponent(e)*c+b.getComponent(e)*s;q[k+e]=d;p[k+e]=P[i].getComponent(e)+d*R;}}}a.position.needsUpdate=a.normal.needsUpdate=true;this.m.geometry.boundingSphere=null;return this;}}
 const curve=(P,n)=>new THREE.CatmullRomCurve3(P).getPoints(n);
 const mat=(c,e=.25)=>new THREE.MeshStandardMaterial({color:c,roughness:.4,emissive:c,emissiveIntensity:e});
 const RED=mat(0xff4a3a),VEIN=mat(0x3f6df2),MUS=mat(0xf0d9b0,.2),NER=new THREE.MeshStandardMaterial({roughness:.58}),WHITE=new THREE.MeshBasicMaterial({color:0xffffff}),YEL=new THREE.MeshBasicMaterial({color:0xffbf9a}),DRUG=new THREE.MeshBasicMaterial({color:0xff7ad9}),GLA=mat(0x1fb7a6,.35),GLT=mat(0x1fb7a6,.35),MUC=new THREE.MeshBasicMaterial({color:0x9df0ea}),PAR=new THREE.MeshStandardMaterial({roughness:.58});
 const rc=new THREE.Raycaster(),hit=()=>rc.intersectObject(M.inferior,false);
 G.computeBoundingSphere();M.inferior.material.side=THREE.DoubleSide;
 // 길이를 따라 색이 변하는 혈관 재질 (점마다 정한 색으로 스스로도 조금 빛남)
 const GRAD=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.4});GRAD.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=vColor.rgb*.28;');};
 const cA=RED.color,cV=VEIN.color,GREY=C3(0x9a8b90);
 Tube.prototype.paint=function(f){const g=this.m.geometry,k=this.seg+1;if(!g.attributes.color)g.setAttribute('color',new THREE.BufferAttribute(new Float32Array((this.n+1)*k*3),3));const a=g.attributes.color;for(let i=0;i<=this.n;i++){const c=f(i/this.n);for(let j=0;j<k;j++)a.setXYZ(i*k+j,c.r,c.g,c.b);}a.needsUpdate=true;};
 // 오른쪽 하비갑개: 표면 바로 안쪽에 혈관을 놓음. 평소 자리(at0)와 부푼 자리(at1)를 미리 구해 사이를 이음
 const dir=V(.72,-.12,-1).normalize(),RT=V().crossVectors(dir,V(0,1,0)).normalize(),UP=V().crossVectors(RT,dir),O=V(-1.15,156.2,6.1),back=dir.clone().negate();
 const spot=(u,v)=>{const x=(u*Math.cos(.3)-v*Math.sin(.3))*.92,y=(u*Math.sin(.3)+v*Math.cos(.3))*.92,o=O.clone().addScaledVector(RT,x).addScaledVector(UP,y);let q=0,n=0;for(const [i,j] of[[0,0],[.12,0],[-.12,0],[0,.12],[0,-.12]]){rc.set(o.clone().addScaledVector(RT,i).addScaledVector(UP,j).addScaledVector(dir,-6),dir);const h=hit()[0];if(h&&h.point.x<.05){q+=h.distance;n++;}}return o.addScaledVector(dir,(n?q/n:6)-5.93);};
 const all=[],pts=(L,d=0)=>L.map(([u,v])=>{const p={u,v,d};all.push(p);return p;});
 // 안쪽 면(비중격 쪽)의 자리: 높이 y와 앞뒤 z
 const SIDE=V(-1,0,0),inner=(L,d=0)=>L.map(([y,z])=>{const p={u:y,v:z,d,m:1};all.push(p);return p;}),spotIn=(y,z)=>{let q=0,n=0;for(const [i,j] of[[0,0],[.1,0],[-.1,0],[0,.1],[0,-.1]]){rc.set(V(-.01,y+i,z+j),SIDE);const h=hit()[0];if(h){q+=h.distance;n++;}}return V(-.01-(n?q/n:.4)-.07,y,z);};
 let sw=0;const put=(L,d=0)=>L.map(p=>p.a.clone().lerp(p.b,sw).addScaledVector(p.m?SIDE:dir,p.d+d));
 const vessel=(L,r,m,name,n=36)=>({L:pts(L),r,t:new Tube(n,14,m,name)});
 // 모세혈관 그물의 매듭 자리. 왼쪽 열이 세동맥 쪽, 오른쪽 열이 세정맥 쪽
 const g=[];for(let j=0;j<3;j++)for(let i=0;i<5;i++)g.push([.62-i*.13+(j%2)*.03,.62-j*.16+Math.sin(i*2.1+j)*.03]);
 // f: 길이를 따라 변하는 굵기. 가지는 줄기 속을 나란히 지나다가(from, to: 줄기의 점 번호) 비스듬히 빠져나와 이음매가 남지 않음
 let dil=0,relax=0,opened=0,drugged=0;const bell=(u,c)=>Math.exp(-(((u-c)/.07)**2)),wide0=()=>mix(.78,1.2,dil),dome=w=>Math.sqrt(Math.min(1,w/.05)),ART=vessel([[.95,-.8],[.97,-.4],[.97,0],[.93,.35],[.78,.58],g[0]],.055,RED,'세동맥',60),AVA=vessel([[.86,-.25],[.6,-.3],[.2,-.3],[-.12,-.14]],.045,GRAD,'동정맥 문합: 모세혈관을 거치지 않는 길',60),
  VE1=vessel([g[4],[0,.52],[-.05,.3],[-.14,.1],[-.24,-.12]],.05,VEIN,'세정맥',48),VE2=vessel([[-.98,-.2],[-1.05,-.35],[-1.05,-.6],[-1.03,-.8]],.055,VEIN,'세정맥');
 ART.f=u=>mix(.055*wide0(),.021,ss(.65,1,u))*(1-.35*drugged*bell(u,.9));VE1.f=u=>mix(.021,.05,ss(0,.6,u))*(1+.35*ss(.75,1,u));AVA.f=u=>mix(.047*wide0(),.042,ss(.2,.45,u))*dome(u)*(1-.5*(1-relax)*bell(u,.5));VE2.f=u=>.055*(1-.2*bell(u,.3));
 AVA.from=[9,11,14];ART.L[0].d=-.26;VE2.L[3].d=-.2; // 두 끝은 바깥쪽으로 돌려 단면이 보이게 함
 const BR=[[[[.86,.27],[.75,.31],g[10]],cA,'세동맥',[24,28,31]],[[[.8,.47],[.72,.485],g[5]],cA,'세동맥',[33,36,39]],[[g[14],[.04,.255]],cV,'세정맥',0,[29,33,37]],[[g[9],[.06,.43]],cV,'세정맥',0,[19,23,27]]].map(([L,c,t,from,to])=>{const v={...vessel(L,0,GRAD,t,30),c,from,to};v.f=u=>{const w=to?1-u:u;return mix(from?.047*wide0():.041,mix(.012,.022,opened),ss(.3,.62,w))*dome(w);};return v;});
 // 신경이 닿는 자리(0~3)와 쿠션 정맥의 평활근 고리(4, 교재 11쪽 그림)
 const GATE=[[BR[0],.74],[BR[1],.74],[ART,.9],[AVA,.5],[VE2,.3]].map(([v,u],i)=>({v,u,i,t:i<4?[]:[-1,1].map(d=>({d,t:new Tube(28,8,MUS)}))}));
 const CAP=[],edge=(p,q,o)=>{const P=g[p],Z=g[q];CAP.push({p,q,L:pts([P,[(P[0]+Z[0])/2+.012,(P[1]+Z[1])/2+.015],Z]),o,d:(CAP.length*.618)%1*.5,t:new Tube(8,10,GRAD,'모세혈관')});};
 for(let j=0;j<3;j++)for(let i=0;i<4;i++)edge(j*5+i,j*5+i+1,j===0);for(let j=0;j<2;j++)for(let i=0;i<5;i++)edge(j*5+i,j*5+i+5,j===0&&i===4);
 const flow3=(u,c)=>c.lerpColors(cA,cV,ss(.6,.14,u)); // 그물 안의 자리에 따라 빨강에서 파랑으로
 const ball=(m,t)=>{const b=new THREE.Mesh(new THREE.SphereGeometry(1,14,10),m);b.userData.t=t;b.frustumCulled=false;ves.add(b);return b;},KNOT=g.map((q,i)=>({i,L:pts([q]),m:ball(mat(0xffffff),'모세혈관')}));
 const PN=14,PS=24,foot=m=>{const g=new THREE.BufferGeometry(),ix=[];g.setAttribute('position',new THREE.BufferAttribute(new Float32Array((PN+1)*PS*3),3));for(let i=0;i<PN;i++)for(let j=0;j<PS;j++){const a=i*PS+j,b=i*PS+(j+1)%PS;ix.push(a,a+PS,b,b,a+PS,b+PS);}g.setIndex(ix);const b=new THREE.Mesh(g,m);b.frustumCulled=false;ves.add(b);return b;};
 const SL=pts([[-.12,-.14],[-.3,-.12],[-.55,-.08],[-.8,-.1],[-.98,-.2]]),SI=new Tube(80,20,VEIN),CAPS=[0,80].map(i=>({i,m:ball(VEIN,'')})),RING=[0,1,2,3,4,5].map(i=>({u:.12+i*.15,t:new Tube(40,8,MUS)})),TIP=[[ART,0,0xffc2b0,0x8c1218,'세동맥이 시작되는 단면'],[VE2,1,0xc3d2ff,0x1b2f86,'세정맥이 이어지는 단면']].map(([v,u,a,b,t])=>({v,u,m:[[new THREE.RingGeometry(.66,1.03,32),a,': 벽'],[new THREE.CircleGeometry(.67,32),b,': 피가 흐르는 속']].map(([g,c,q])=>{const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));m.userData.t=t+q;m.frustumCulled=false;ves.add(m);return m;})})),HS=pts([[.6,-.06]],-.07),HP=pts([[.42,.02]],-.1);
 // 혈장은 모세혈관의 정맥 쪽과 그 뒤 세정맥에서 샘 (Ichimura 2010)
 const PL=[];for(let i=0;i<46;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.013+.0045*((i*7)%3),8,6),YEL);m.userData.t='새어 나온 혈장';ves.add(m);PL.push({m,L:pts([[-.02+((i*.618)%1)*.36,.12+((i*.7549)%1)*.56]],-.05),f:(i*.37)%1});}
 // 점막하샘: 공기가 지나는 하비갑개 안쪽 면(비중격 쪽)에 둠. 점막 속의 꽈리 여섯 개와 표면으로 열리는 관. 콧물(MU, 왼쪽은 ML)은 표면을 따라 뒤로는 비인두 옆벽을 지나 목 뒷벽으로, 앞으로는 코 바닥, 코 안뜰을 지나 콧구멍 밖 윗입술로 흐름
 // 관의 입구: 나팔처럼 벌어진 관 끝을 막지 않고 열어 두고, 테두리(rim)를 두르고, 관 속 깊은 곳(pore)을 어둡게 해서 구멍으로 보이게 함
 const HOLE=new THREE.MeshBasicMaterial({color:0x04211f,side:THREE.DoubleSide}),disc=(g,m)=>{const b=new THREE.Mesh(g,m);b.userData.t='점막하샘';b.frustumCulled=false;ves.add(b);return b;};GLT.side=THREE.DoubleSide;
 const GL=[[156.5,5.05],[156.72,5.7],[156.72,6.35]].map(([y,z],n)=>({c:inner([[y,z]],.13),L:[...inner([[y,z]],.13),...inner([[y-.03,z+.06]],.05),...inner([[y-.05,z+.1]],0)],W:[inner([[y-.14,z],[156.15,4.95],[155.85,4.7]],-.1),inner([[y-.12,z+.14],[156.3,6.6],[156.05,6.75]],-.1)],pore:disc(new THREE.CircleGeometry(1,24),HOLE),rim:disc(new THREE.TorusGeometry(1,.2,10,28),GLA),duct:new Tube(28,16,GLT,'점막하샘'),nerve:new Tube(48,14,PAR,'부교감신경 말단'),end:foot(PAR),b:[0,1,2,3,4,5].map(()=>ball(GLA,'점막하샘')),sig:[0,1].map(i=>({f:i/2+n*.17,m:ball(new THREE.MeshBasicMaterial({color:0xeafff0}),'부교감신경 신호')}))}));
 for(const e of GL){e.drug=ball(DRUG,'1세대 항히스타민제: 부교감신경의 신호를 막음');for(const m of[e.pore,e.rim,e.duct.m,e.nerve.m,e.end,e.drug,...e.b,...e.sig.map(q=>q.m)])m.userData.run=true;} // run: 콧물 움직임에서만 보임
 const TO=[[[-.62,155.48,4.35],[-.66,155.42,3.9],[-.74,155.43,3.4],[-.88,155.52,2.9],[-1.08,155.62,1.9],[-.88,155.45,1.52],[-.7,155,1.37],[-.55,154,1.37],[-.42,153,1.34],[-.32,152.1,1.22],[-.25,151.2,1.05]],[[-.45,155.72,6.95],[-.42,155.53,7.15],[-.44,155.5,7.7],[-.48,155.47,8.3],[-.54,155.36,8.75],[-.62,155.28,9.1],[-.56,155.16,9.55],[-.55,155.07,9.71],[-.55,154.92,9.82],[-.55,154.6,9.85],[-.55,154.3,9.94],[-.55,154.02,10.03],[-.55,153.85,10.02],[-.55,153.68,9.95]]].map(L=>L.map(p=>V(...p))),MN=30,mu=n=>{const m=new THREE.InstancedMesh(new THREE.SphereGeometry(1,12,8),MUC,n*MN);m.frustumCulled=false;m.userData.t='맑은 콧물';m.userData.run=true;ves.add(m);return m;},MU=mu(6),ML=mu(3),LW=[];ML.userData.left=true;
 // 하비갑개 뒤끝과 비인두 사이는 가까운 표면이 없어 콧물 막이 끊기므로, 같은 재질의 가는 관으로 이음
 for(const x of[1,-1]){const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(TO[0].slice(0,6).map(p=>V(p.x*x,p.y,p.z))),50,.045,10),wet[0].material);m.renderOrder=63;root.add(m);wet.push(m);}
 // 마우스를 올린 방울이 지나는 곳
 const mucAt=(m,i)=>{const p=V().setFromMatrixPosition(D.matrix.fromArray(m.instanceMatrix.array,i*16)),fwd=m===MU&&Math.floor(i/MN)%2;return fwd?p.y<155&&p.z>9?'콧구멍 밖으로 나와 윗입술을 타고 흐름':p.z>8.9?'코 안뜰을 지나 콧구멍으로 나옴':p.y<155.62?'코 바닥을 따라 앞으로 흐름':'하비갑개 표면을 따라 앞으로 흐름':(p.z<3.9?'비인두를 지나 목으로 넘어감':'하비갑개 표면을 따라 뒤로 흐름')+(m===ML||last.go<.05?' (평소의 얇은 점액, 섬모가 보냄)':'');};
 const sp=p=>p.m?spotIn(p.u,p.v):spot(p.u,p.v);for(const p of all)p.a=sp(p);swell(1);for(const p of all)p.b=sp(p);swell(0);
 // 교감신경 말단: 모델의 가장 가까운 교감신경에서 갈라져 평활근에 닿음
 // 모델의 신경 끝이 평평해 속이 빈 관처럼 보이므로 둥근 끝을 붙임 (코 안쪽 끝만)
 const round=k=>{const g=M[k].geometry,p=[...g.attributes.position.array],q=[...g.attributes.normal.array],ix=[...g.index.array],n=p.length/3,A=Array.from({length:n},()=>new Set()),W=i=>V(p[i*3],p[i*3+1],p[i*3+2]),seen=new Set(),small=new Map();for(let i=0;i<ix.length;i+=3)for(let j=0;j<3;j++){const a=ix[i+j],b=ix[i+(j+1)%3];A[a].add(b);A[b].add(a);}
  const bfs=(s,m=1e9)=>{const D=new Map([[s,0]]),o=[s];for(const x of o)if(D.get(x)<m)for(const y of A[x])if(!D.has(y)){D.set(y,D.get(x)+1);o.push(y);}return[o,D];},mid=L=>L.reduce((t,i)=>t.add(W(i)),V()).multiplyScalar(1/L.length);
  for(let i=0;i<n;i++){if(seen.has(i))continue;const [o]=bfs(i);o.forEach(x=>seen.add(x));if(o.length<100){const c=mid(o);for(const x of o)small.set(x,W(x).sub(c).multiplyScalar(.42).add(c));continue;}const a=o.at(-1),b=bfs(a)[0].at(-1);for(const e of[a,b]){if(W(e).z<6)continue;const [L,D]=bfs(e,7),far=mid(L.filter(x=>D.get(x)>4)),a0=mid(L.filter(x=>D.get(x)<2)).sub(far).normalize(),tip=Math.max(...L.map(x=>W(x).sub(far).dot(a0))),E=L.filter(x=>W(x).sub(far).dot(a0)>tip-.05),ce=mid(E),ax=ce.clone().sub(far).normalize(),R=Math.max(...E.map(x=>{const d=W(x).sub(ce);return d.addScaledVector(ax,-d.dot(ax)).length();})),s=new THREE.SphereGeometry(R*1.02,16,12),o0=p.length/3,sp=s.attributes.position,sn=s.attributes.normal;for(let j=0;j<sp.count;j++){p.push(sp.getX(j)+ce.x,sp.getY(j)+ce.y,sp.getZ(j)+ce.z);q.push(sn.getX(j),sn.getY(j),sn.getZ(j));}for(const x of s.index.array)ix.push(x+o0);}}
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(p),3));g.userData.big=new Float32Array(p);g.userData.small=new Float32Array(p);for(const [i,v] of small)v.toArray(g.userData.small,i*3);g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(q),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(p.length),3));g.setIndex(ix);g.userData.net=A;g.userData.arrow=small;return g;};
 const sym=round('n_sym'),par=round('n_para'),nearest=(g,e)=>{const p=g.attributes.position.array,o=V(),r=V();let bd=1e9;for(let i=0;i<p.length;i+=3){if(p[i]>=0)continue;const d=o.set(p[i],p[i+1],p[i+2]).distanceToSquared(e);if(d<bd){bd=d;r.copy(o);}}return r;};
 // 줄기의 중심선: 가까운 점 둘레의 법선으로 축 방향 d, 중심 c, 굵기 R을 구함
 const core=(g,e)=>{const p=g.attributes.position.array,q=g.attributes.normal.array,{net,arrow}=g.userData,W=(a,i)=>V(a[i*3],a[i*3+1],a[i*3+2]);let n=0,bd=1e9;for(let i=0;i<net.length;i++){if(p[i*3]>=0||arrow.has(i))continue;const d=W(p,i).distanceToSquared(e);if(d<bd){bd=d;n=i;}}
  const o=W(p,n),seen=new Set([n]);for(const i of seen)for(const j of net[i])if(W(p,j).distanceTo(o)<.13)seen.add(j);
  const L=[...seen].map(i=>[W(p,i),W(q,i)]);let d=V(.3,-.5,.8).normalize();for(let k=0;k<60;k++){const t=d.clone().multiplyScalar(L.length);for(const [,m] of L)t.addScaledVector(m,-m.dot(d));d=t.normalize();}
  if(d.dot(RT)<d.dot(UP))d.negate();const flat=v=>v.clone().addScaledVector(d,-v.dot(d)),mv=V(),mn=V();for(const [v,m] of L){mv.add(flat(v));mn.add(flat(m));}mv.divideScalar(L.length);mn.divideScalar(L.length);let a=0,b=0;for(const [v,m] of L){const x=flat(m).sub(mn);a+=flat(v).sub(mv).dot(x);b+=x.dot(x);}
  const R=a/b;return{c:mv.addScaledVector(mn,-R).addScaledVector(d,e.dot(d)),d,R:Math.abs(R),far:Math.sqrt(bd)};};
 // 가지가 갈라지는 곳: 줄기 중심을 따라 조금 거슬러 올라간 자리에서 시작함
 const fork=(g,e,up)=>{const n=core(g,e),m=core(g,n.c.clone().addScaledVector(n.d,-up/2));const a=core(g,m.c.clone().addScaledVector(m.d,-up/2)),line=[a.c];let q=a;for(let i=0;i<14;i++){q=core(g,q.c.clone().addScaledVector(q.d,.06));if(q.far>q.R*1.6)break;line.push(q.c);}return{...m,line};};
 // 줄기 중심선까지의 거리(q에는 가장 가까운 자리를 담음)
 const near=(S,v,q)=>{const b=V(),w=V();let bd=1e9;for(let j=1;j<S.line.length;j++){const A=S.line[j-1];w.copy(S.line[j]).sub(A);const u=Math.min(1,Math.max(0,b.copy(v).sub(A).dot(w)/w.lengthSq()));b.copy(A).addScaledVector(w,u);const d=b.distanceToSquared(v);if(d<bd){bd=d;q.copy(b);}}return Math.sqrt(bd);};
 // 가지: 줄기 중심에서 비스듬히 나오고, 밑동은 줄기 쪽으로 갈수록 넓게 퍼짐. 닿는 부분은 줄기의 법선을 이어받아 명암의 경계가 보이지 않게 함
 const twig=(t,S,E,r,w,m0=.07)=>{const L=S.c.distanceTo(E),q=E.clone().sub(S.c),o=q.clone().addScaledVector(S.d,-q.dot(S.d)).normalize().addScaledVector(S.d,.9).normalize(),x=V(),k=t.n,P=new THREE.CubicBezierCurve3(S.c,S.c.clone().addScaledVector(o,L*.4),E.clone().addScaledVector(q.normalize(),-L*.12).addScaledVector(w,Math.min(L*.25,m0)),E).getPoints(k),D=P.map(p=>near(S,p,x)/S.R);
  t.set(P,u=>mix(S.R*.8,r,ss(.4,3,D[Math.round(u*k)])**.8),back);const g=t.m.geometry.attributes,p=g.position,n=g.normal,v=V(),m=V();for(let i=0;i<p.count;i++){if(D[Math.floor(i/(t.seg+1))]>5)continue;v.fromBufferAttribute(p,i);const d=near(S,v,x),w=ss(0,S.R*2.4,d-S.R);if(w<1){m.fromBufferAttribute(n,i).multiplyScalar(w).addScaledVector(v.sub(x).divideScalar(d||1),1-w).normalize();n.setXYZ(i,m.x,m.y,m.z);}}n.needsUpdate=true;};
 // 신경 말단: 닿는 면(축 t, 중심 c, 바깥쪽 w, 높이 base)을 감싸며 솟은 작은 봉우리. 가장자리가 면에 접해 이음새가 없음
 const pad=(m,c,w,t,base,B,H,k=1)=>{const b=w.clone().cross(t),p=m.geometry.attributes.position,v=V();for(let i=0,n=0;i<=PN;i++)for(let j=0;j<PS;j++,n++){const f=i/PN,a=j/PS*6.28319,x=B*k*f*Math.cos(a),R=base(x),y=B*f*Math.sin(a)/base(0),h=R+H*(1-ss(0,1,f))**1.6-.0015*ss(.8,1,f);v.copy(c).addScaledVector(t,x).addScaledVector(w,Math.cos(y)*h).addScaledVector(b,Math.sin(y)*h);p.setXYZ(n,v.x,v.y,v.z);}p.needsUpdate=true;m.geometry.computeVertexNormals();m.geometry.boundingSphere=null;return c.clone().addScaledVector(w,base(0)+H*.7);};
 // 모델 신경의 앞쪽 끝
 const endOf=(g,h)=>{const n=nearest(g,h),p=g.attributes.position.array,o=V(),r=n.clone();for(let i=0;i<p.length;i+=3)if(p[i]<0&&o.set(p[i],p[i+1],p[i+2]).distanceTo(n)<.6&&o.dot(RT)>r.dot(RT))r.copy(o);return r.addScaledVector(RT,-.07);};
 // 모세혈관 앞 세동맥의 평활근에 닿는 신경. 교감신경은 동정맥 문합 입구에도 닿음
 const NET=[[NER,fork(sym,endOf(sym,HS[0].a),.1),[0,1,2,3],.036],[PAR,fork(par,endOf(par,HP[0].a),.1),[0,1,2],-.036]].map(([m,S,to,o])=>({m,S,o,b:to.map(i=>({i,t:new Tube(48,14,m),e:foot(m)}))})),SIG=[0,1,2,3,4,5].map(i=>({b:i%3,f:i/6,m:ball(new THREE.MeshBasicMaterial({color:0xeafff0}),'부교감신경 신호')}));
 for(const e of GL){const c=e.c[0].a;e.S=fork(par,c.clone().addScaledVector(UP,-.1),.08);}
 const END=[.12,.42,.57,.87].map(u=>{const m=foot(NER),q=ball(DRUG,'비충혈제거제: 평활근을 수축시킴'),e=curve(SL.map(p=>p.a),20)[Math.round(u*20)],S=fork(sym,e.clone().addScaledVector(RT,u===.57?-.04:-.1).addScaledVector(UP,u===.57?.2:.1),.08);return{u,S,t:new Tube(48,14,NER),m,q};});
 const ARW=[[ART,3],[AVA,2],[VE1,2],[VE2,1]].flatMap(([v,n])=>Array.from({length:n},(_,i)=>{const m=new THREE.Mesh(new THREE.ConeGeometry(.035,.1,12),WHITE);m.userData.g=v.t.m.userData.t;ves.add(m);return{v,o:i/n,m};}));
 const ON=C3(0xffd23a),OFF=C3(0x59616d);
 let s=0,last={},cur=null;
 // 끈적한 콧물: 부은 하비갑개와 비중격 사이, 하비도에 찬 덩어리. 납작한 관을 울퉁불퉁하게 만듦. [중심 x, y, 좌우 반폭, 위아래 반폭]
 const STICK=new THREE.MeshStandardMaterial({color:0xe0d560,roughness:.25,emissive:0xe0d560,emissiveIntensity:.35,transparent:true,opacity:.82});
 const STK=[[-.09,156.25,.08,.48],[-.4,155.6,.27,.13]].map(([x,y,a,b],k)=>{const t=new Tube(60,24,STICK,'끈적한 콧물: 좁아진 틈에 참');t.m.renderOrder=59;ves.remove(t.m);t.m.position.x=x;t.m.scale.x=a/b;return{m:t.m,set:v=>{t.m.visible=v>.02;if(t.m.visible)t.set(Array.from({length:61},(_,i)=>V(0,y+.05*Math.sin(i*.21+k*2),6.05-1.55*Math.cos(Math.PI*i/60))),u=>b*v*Math.sin(Math.PI*Math.min(1,u))**.7*(.84+.16*Math.sin(u*17+k)*Math.cos(u*7)),V(1,0,0));}};});
 function shape(){ // s에 따른 모습. 시간과 무관
  const c0=run?0:1,weak=c0*ss(0,1,s),pa=run?ss(1,1.8,s):weak,wet0=run?ss(2,2.6,s):0,rx=ss(3,4,s),drug=c0*rx;relax=weak*(1-drug);drugged=drug;dil=c0*ss(1,1.6,s)*(1-.7*drug);opened=c0*ss(1.2,1.7,s)*(1-.55*drug);const fill=c0*ss(1,2,s)*(1-.6*drug),leak=c0*ss(1.4,2.2,s)*(1-.35*drug);sw=.65*fill+.35*leak;last={pa,rx,drug,fill,leak,tri:run?ss(0,.8,s):0,go:run?ss(2,3,s)*1.05:0,block:c0*ss(1.6,3,s)*(1-.75*drug)};for(const m of STK)m.set(c0*ss(2.2,3,s));
  swell(sw);bad.value=sw;
  const r=u=>mix(.085*Math.min(1,.6+Math.sin(Math.PI*u)*.6),.05+.25*Math.max(0,Math.sin(Math.PI*u))**.6,fill)*(1+.05*Math.sin(u*26));
  SI.set(curve(put(SL,.12*fill),80),r,back);SI.m.userData.t='시누소이드: '+(drug>.5?'약으로 다시 줄어듦':fill>.5?'피가 차서 부풂':fill>.03?'피가 차는 중':'눌려서 가늘음');
  for(const e of CAPS){e.m.position.copy(SI.P[e.i]);e.m.scale.setScalar(r(e.i/80)*1.02);e.m.userData.t=SI.m.userData.t;}
  // 시누소이드에 닿는 끝은 그 중심에 맞춤
  for(const [v,end,i] of[[ART],[AVA,1,0],[VE1,1,10],[VE2,0,80]]){const p=put(v.L);if(i!==undefined)p[end?p.length-1:0].copy(SI.P[i]);if(v.from)p.unshift(...v.from.map(j=>ART.t.P[j].clone()));v.t.set(curve(p,v.t.n),v.f,back);}
  AVA.t.paint(u=>col.lerpColors(cA,cV,ss(.45,.95,u)));
  const openAt=d=>c0*ss(1.1+d,1.6+d,s)*(1-.55*drug),k0=C3(0),wide=g.map(()=>0);
  for(const b of BR){const o=opened,p=put(b.L);if(b.from)p.unshift(...b.from.map(j=>ART.t.P[j].clone()));if(b.to)p.push(...b.to.map(j=>VE1.t.P[j].clone()));b.t.set(curve(p,30),b.f,back);b.t.paint(u=>col.lerpColors(b.c,GREY,(1-o)*ss(.4,.7,b.to?1-u:u)));}
  for(const e of TIP){const t=e.v.t,i=e.u*t.n,n=t.F[i][2].clone().multiplyScalar(e.u?1:-1);e.m.forEach((m,j)=>{m.position.copy(t.P[i]).addScaledVector(n,.002+j*.001);m.quaternion.setFromUnitVectors(V(0,0,1),n);m.scale.setScalar(e.v.f(e.u));});}
  {const w=drug>.5?'약이 다시 좁힘':opened>.5?'넓어져 모세혈관으로 피가 많이 감':'조여서 모세혈관으로 피가 적게 감';for(const v of[ART,BR[0],BR[1]])v.t.m.userData.t='세동맥: '+w;}
  for(const q of GATE){const t=q.v.t;q.at=t.P[Math.round(q.u*t.n)];q.R=q.v.f(q.u);for(const {d,t:x} of q.t){const u=q.u+d*.02,k=Math.round(u*t.n),[n,b]=t.F[k],R=q.v.f(k/t.n)+.004;x.set(Array.from({length:29},(_,j)=>t.P[k].clone().addScaledVector(n,Math.cos(j/28*6.28319)*R).addScaledVector(b,Math.sin(j/28*6.28319)*R)),.012,t.F[k][2]);
   x.m.userData.t='쿠션 정맥의 평활근: 시누소이드에서 나가는 피를 조절함';}}
  for(const c of CAP){const o=c.o?1:openAt(c.d*.7),R=mix(.009,.021,o),a=g[c.p][0],z=g[c.q][0];wide[c.p]=Math.max(wide[c.p],o);wide[c.q]=Math.max(wide[c.q],o);c.t.set(curve(put(c.L),8),R,back);c.t.paint(u=>col.lerpColors(GREY,flow3(mix(a,z,u),k0),o));c.t.m.userData.t=drug>.5&&!c.o?'모세혈관: 약으로 피가 줄어듦':o>.5?'모세혈관: 열림':'모세혈관: 닫혀 있음';}
  for(const q of KNOT){const o=wide[q.i],m=q.m.material;q.m.position.copy(put(q.L)[0]);q.m.scale.setScalar(mix(.009,.021,o)*1.12);m.color.lerpColors(GREY,flow3(g[q.i][0],k0),o);m.emissive.copy(m.color);}
  const fr=u=>{const i=Math.round(u*80);return[SI.P[i],...SI.F[i],r(i/80)];};
  for(const q of RING){const [p,n,b,t,R]=fr(q.u);q.t.set(Array.from({length:41},(_,j)=>p.clone().addScaledVector(n,Math.cos(j/40*6.28319)*(R+.004)).addScaledVector(b,Math.sin(j/40*6.28319)*(R+.004))),mix(.017,.012,fill),t);q.t.m.userData.t='평활근: '+(drug>.5?'약이 다시 수축시킴':fill>.03?'힘이 풀려 늘어남':'수축해서 시누소이드를 조임');}
  NER.color.lerpColors(ON,OFF,weak);const nt='교감신경 말단: '+(weak>.5?'조이는 힘이 약해짐':'평활근을 수축시킴');
  PAR.color.lerpColors(C3(0x2f8a50),C3(0x3dff86),pa);for(const N of NET){const t=N.m===NER?nt:'부교감신경 말단: '+(pa>.5?'흥분해서 세동맥을 넓힘':'흥분하지 않은 상태');
   for(const b of N.b){const q=GATE[b.i],a=q.v.t.F[Math.round(q.u*q.v.t.n)][2],w=back.clone().multiplyScalar(.7).addScaledVector(UP,-.7),x=N.o*Math.sign(a.dot(RT)),B=Math.min(.034,q.R*1.2);w.addScaledVector(a,-w.dot(a)).normalize();twig(b.t,N.S,pad(b.e,q.at.clone().addScaledVector(a,x),w,a,()=>q.R,B,.028,.034/B),.008,w);b.e.userData.t=b.t.m.userData.t=t;}}
  // 점막하샘과 거기에 닿는 부교감신경 (교재 13쪽: 부교감신경의 지배를 받고 교감신경의 조절은 거의 없음)
  GL.forEach((e,i)=>{gl.value[i].copy(put(e.c)[0]);if(!s||!gl.value[i+3].x){gl.value[i+3].copy(gl.value[i]);gl.value[i+3].x*=-1;}});
  {const w=': '+(run&&rx>.5?'약으로 신호가 막혀 콧물을 덜 내보냄':wet0>.5?'부교감신경 흥분으로 맑은 콧물을 내보냄':'쉬는 상태');for(const e of GL){const c=put(e.c)[0],P=put(e.L);P[2].addScaledVector(SIDE,-.075);const R=u=>mix(.02,.015,u)+.021*ss(.72,1,u)**1.5;e.duct.set(curve(P,28),R,back);for(const [m,i] of[[e.pore,25],[e.rim,28]]){m.position.copy(e.duct.P[i]);m.quaternion.setFromUnitVectors(V(0,0,1),e.duct.F[i][2]);m.scale.setScalar(R(i/28)*(i<28?.94:1));m.userData.t='점막하샘'+w;}e.way=e.W.map((L,k)=>new THREE.CatmullRomCurve3([P[2].clone(),...put(L),...TO[k]]).getSpacedPoints(120));e.duct.m.userData.t='점막하샘'+w;e.b.forEach((m,i)=>{const a=i*1.2566;m.position.copy(c);if(i)m.position.addScaledVector(RT,Math.cos(a)*.045).addScaledVector(UP,Math.sin(a)*.045-.01);m.scale.setScalar(.034);m.userData.t='점막하샘'+w;});
   const z=UP.clone().negate();twig(e.nerve,e.S,pad(e.end,e.b[4].position,z,RT,x=>Math.sqrt(.034**2-x*x),.03,.022),.008,z);e.drug.position.copy(e.b[4].position).addScaledVector(z,.075).addScaledVector(back,.03);e.drug.scale.setScalar(Math.max(.001,rx)*.034);e.drug.visible=run&&rx>.02;e.end.userData.t=e.nerve.m.userData.t='부교감신경 말단: '+(pa>.5?'흥분해서 점막하샘을 자극함':'흥분하지 않은 상태');}}
  if(!LW.length)for(const e of GL)LW.push(e.way[0].map(p=>V(-p.x,p.y,p.z)));
  // 막의 길: 가운데 샘은 끝까지, 나머지 두 샘은 합쳐지는 곳까지
  for(let k=0;k<2;k++){let n=k*FN;const to=(P,a,b)=>{for(let i=0;i<=b;i++){const j=Math.round(a*i/b);film.pt.value[n].set(P[j].x,P[j].y,P[j].z,j/120);if(!k&&!LW.done)film.pt.value[n+54].copy(film.pt.value[n]);n++;}};to(GL[1].way[k],120,16);for(const g of[0,2]){const P=GL[g].way[k],q=put(GL[g].W[k])[k?1:2];let m=0;P.forEach((p,i)=>{if(p.distanceToSquared(q)<P[m].distanceToSquared(q))m=i;});to(P,m,4);}}
  LW.done=true;
  for(const e of END){const [p,,,t,R]=fr(e.u),w=UP.clone().multiplyScalar(.8).sub(dir);w.addScaledVector(t,-w.dot(t)).normalize();const A=mix(.017,.012,last.fill);twig(e.t,e.S,pad(e.m,p,w,t,x=>R+Math.max(0,.004+Math.sqrt(Math.max(0,A*A-x*x))-(Math.abs(x)<A?0:.004)),.042,.028,.6),.009,w,.2);e.m.userData.t=e.t.m.userData.t=nt;const z=back.clone().addScaledVector(UP,-.35);z.addScaledVector(t,-z.dot(t)).normalize();e.q.position.copy(p).addScaledVector(z,R+.035);e.q.scale.setScalar(Math.max(.001,drug)*.03);e.q.visible=drug>.02;}
  const a=sym.attributes.position.array,c=sym.attributes.color.array,k=C3(0).lerpColors(ON,C3(0x59616d),weak);for(let i=0;i<a.length;i+=3)(a[i]<0?k:ON).toArray(c,i);sym.attributes.color.needsUpdate=true;const a2=par.attributes.position.array,c2=par.attributes.color.array,k2=C3(0x2f8a50);for(let i=0;i<a2.length;i+=3)(a2[i]<0?PAR.color:k2).toArray(c2,i);par.attributes.color.needsUpdate=true;}
 for(const m of STK)ves.add(m.m);
 // 왼쪽 하비갑개: 오른쪽의 평소 모습을 좌우로 뒤집어 그대로 둠. 피의 흐름만 계속됨
 shape();for(const o of ves.children.slice()){if(/^(비충혈|새어|맑은 콧물|1세대|부교감신경 신호)/.test(o.userData.t||'')||o.userData.g)continue;const g=o.geometry.clone(),n=o.material===GRAD?GRAD:o.material.clone();o.updateMatrix();g.applyMatrix4(o.matrix);g.scale(-1,1,1);const q=g.attributes.normal;for(let i=0;i<q.count;i++)q.setXYZ(i,-o.geometry.attributes.normal.getX(i),o.geometry.attributes.normal.getY(i),o.geometry.attributes.normal.getZ(i));const x=g.index.array;for(let i=0;i<x.length;i+=3)[x[i],x[i+1]]=[x[i+1],x[i]];const m=new THREE.Mesh(g,n);m.frustumCulled=false;m.userData={t:o.userData.t,left:true,run:o.userData.run};ves.add(m);}
 for(const a of ARW){a.l=new THREE.Mesh(a.m.geometry,WHITE);a.l.userData={g:a.m.userData.g,left:true};a.P=a.v.t.P;a.F=a.v.t.F;ves.add(a.l);}
 // 콧물 움직임의 신호: 삼차신경은 코에서 뇌로(z가 줄어드는 쪽), 부교감신경은 뇌에서 코로 밝은 띠가 지나감. 오른쪽만
 const TRI=M.n_tri.geometry,MED=M.n_med.geometry;for(const g of[TRI,MED])g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(1),3));
 function glow(time){for(const [g,A,B,v,d] of[[TRI,C3(0x8f7010),new THREE.Color(2.6,2.2,.7),last.tri,1],[par,C3(0x1f6a3a),new THREE.Color(.7,3,1.1),last.pa,-1]]){const p=g.attributes.position.array,c=g.attributes.color.array;for(let i=0;i<p.length;i+=3)col.lerpColors(A,B,p[i]<0?v*(.3+.7*(.5+.5*Math.sin(6.2832*(time*.6+d*p[i+2]/3)))**3):0).toArray(c,i);g.attributes.color.needsUpdate=true;}
  const c=MED.attributes.color.array;col.lerpColors(C3(0x8f7fae),C3(0xf3e6ff),last.tri*(.6+.4*Math.sin(time*3.8)));for(let i=0;i<c.length;i+=3)col.toArray(c,i);MED.attributes.color.needsUpdate=true;}
 function beat(time){far.value=mix(.3,1,ss(9,26,cam.position.distanceTo(ctl.target)));flow(time,last.block);
  for(const {v,o,m,l,P,F} of ARW){const u=(time*.22+o)%1,x=u*v.t.n,i=Math.min(v.t.n-1,Math.floor(x)),R=v.f(u),flip=q=>{q.x*=-1;return q;};m.position.lerpVectors(v.t.P[i],v.t.P[i+1],x-i).addScaledVector(dir,-R-.03);m.quaternion.setFromUnitVectors(V(0,1,0),v.t.F[i][2]);m.scale.setScalar(Math.min(1,u*8,(1-u)*8)*Math.min(1,.35+R/.07)+.001);
   flip(l.position.lerpVectors(P[i],P[i+1],x-i).addScaledVector(dir,-R-.03));l.quaternion.setFromUnitVectors(V(0,1,0),flip(F[i][2].clone()));l.scale.copy(m.scale);}
  for(const q of SIG){const P=NET[1].b[q.b].t.P,x=((time*.35+q.f)%1)*48,i=Math.min(47,Math.floor(x));q.m.visible=last.pa>.3;q.m.position.lerpVectors(P[i],P[i+1],x-i);q.m.scale.setScalar(.017*last.pa);}
  if(run){glow(time);const go=last.go,amt=1-.3*last.rx,r=Math.min(.06,Math.max(.022,cam.position.distanceTo(ctl.target)*.0026)),on=m=>+(ves.visible&&m.layers.mask===1),run=(m,n,P,o,k,L)=>{for(let i=0;i<MN;i++){const f=(time*.06+i/MN+o)%1,x=f*120,j=Math.min(119,Math.floor(x)),g=L?0:1-ss(go-.04,go,f);D.position.lerpVectors(P[j],P[j+1],x-j);D.scale.setScalar(r*mix(k?0:.4,amt,g)*Math.min(1,.35+f*8,(1-f)*12)+.0001);D.updateMatrix();m.setMatrixAt(n*MN+i,D.matrix);}};
   GL.forEach((e,g)=>{for(const k of[0,1])run(MU,g*2+k,e.way[k],g*.03+k*.045,k);run(ML,g,LW[g],g*.03,0,true);});for(const m of[MU,ML]){m.instanceMatrix.needsUpdate=true;m.boundingSphere=null;}
   film.t.value=time*.06%1;film.go.value=go;film.amt.value=amt;film.on.value.set(on(MU),on(ML));
   for(const e of GL){
   for(const q of e.sig){const P=e.nerve.P,x=((time*.35+q.f)%1)*48,i=Math.min(47,Math.floor(x));q.m.visible=last.pa>.3;q.m.position.lerpVectors(P[i],P[i+1],x-i);q.m.scale.setScalar(.017*last.pa);}}}
  for(const p of PL){const f=(time*.18+p.f)%1;p.m.visible=last.leak>.02;p.m.position.copy(put(p.L)[0]).addScaledVector(UP,-.13*f);p.m.scale.setScalar(last.leak*Math.min(1,f*5,(1-f)*5)+.001);}}
 const nameOf=o=>{const [n,...w]=(o.userData.g||o.userData.t).split(':');return[(o.userData.left?'왼쪽 ':'오른쪽 ')+bi(n),...w].join(':');};
 const part=t=>t.split(':')[0]; // 이름에서 상태 설명을 뺀 구조 이름
 // 조작판
 let on=false,play=false,goal=null,hold=0,raf=0,prev=0,time=slow?1e4+2.5:1e4,breath=!slow,auto=false; // auto: 원인 단계로 넘어갈 때 하비갑개로 한 번 다가감
 const stepOf=()=>Math.min(5,Math.ceil(s-.02)+1),btn=STEP.map((_,i)=>{const b=document.createElement('button');b.onclick=()=>jump(i);$('#steps').append(b);return b;});
 // 코막힘과 콧물 사이를 바꿈
 function mode(r){run=r;STEP=STEPS[r?'runny':'motion'];s=0;cur=null;play=auto=false;goal=null;btn.forEach((b,i)=>{b.textContent=(i+1)+' '+STEP[i][0];});$('#rng').setAttribute('aria-label',(r?'콧물':'코막힘')+' 진행');document.querySelectorAll('#motion [data-m]').forEach(e=>{e.hidden=e.dataset.m!==(r?'runny':'motion');});}
 function show(){const n=stepOf();$('#rng').value=s*100;$('#rng').setAttribute('aria-valuetext',STEP[n-1][0]);$('#play').textContent=play?'멈춤':s>=4?'처음부터 재생':'재생';$('#breath').textContent=breath?'숨 멈추기':'숨 쉬기';$('#prev').disabled=s<=0;$('#next').disabled=s>=4;if(n!==cur){cur=n;btn.forEach((b,i)=>b.setAttribute('aria-pressed',i===n-1));$('#say').textContent=bi(STEP[n-1][1]);$('#ref').textContent='근거: '+STEP[n-1][2];}}
 // 휴대폰: 문구 길이가 단계마다 달라도 모델 화면의 크기가 바뀌지 않게, 가장 긴 문구의 높이를 비워 둠
 function reserve(){const p=$('#say'),t=p.textContent;p.style.minHeight='';if(!PHONE.matches||$('#motion').hidden)return;let h=0;for(const q of STEP){p.textContent=bi(q[1]);h=Math.max(h,p.offsetHeight);}p.textContent=t;p.style.minHeight=h+'px';}
 addEventListener('resize',reserve);
 function set(x){s=x;if(auto&&x>0){auto=false;look(true,1500);}shape();beat(time);untag();show();draw();}
 function jump(i){play=false;breath=!slow;if(slow)return set(i);goal=i;show();}
 function look(c,ms){if(PHONE.matches){const t=c?O.clone():V(0,154.6,4.6),r=c?7.6:run?32:33;return fly(t.clone().addScaledVector(c?back:(run?V(-1,.05,.45):V(-1,.08,.8)).normalize(),r*fit()),t,ms);} // 휴대폰에서는 설명판이 모델을 가리지 않으므로 가운데에 맞춤
  const w=cam.aspect>1.2;if(run){const t=V(w?.6:0,w?154.6:153.6,w?3.6:4.6);return fly(t.clone().addScaledVector(V(-1,.05,.45).normalize(),(w?30:32)*fit()),t,ms);}const t=c?O.clone().addScaledVector(RT,w?.6:0).addScaledVector(UP,w?-.3:-.45):V(w?1.2:0,152.6,w?3.6:5.5);fly(t.clone().addScaledVector(c?back:V(-1,.08,.8).normalize(),(c?7.6:44)*fit()),t,ms);}
 function tick(now){if(!on)return;const dt=Math.min(.05,Math.max(0,(now-prev)/1000));prev=now;if(breath)time+=dt;
  let x=s;if(goal!==null){const v=dt*Math.max(.7,Math.abs(goal-s)*.9);x=Math.abs(goal-s)<=v?goal:s+Math.sign(goal-s)*v;if(x===goal)goal=null;}
  else if(play){if(hold>0)hold-=dt;else{x=s+dt/3;if(Math.floor(x)>Math.floor(s)){x=Math.floor(x);hold=2.5;}if(x>=4){x=4;play=false;}}}
  if(x!==s)set(x);else if(breath){beat(time);draw();}
  raf=requestAnimationFrame(tick);}
 $('#play').onclick=()=>{goal=null;play=!play;breath=play;if(play){hold=0;if(s>=4)set(0);}show();};
 $('#prev').onclick=()=>jump(Math.max(0,Math.ceil(goal??s)-1));$('#next').onclick=()=>jump(Math.min(4,Math.floor(goal??s)+1));
 // 막대를 끌면 끈 만큼만 숨을 쉼 (한 단계에 9초어치). 뒤로 끌면 거꾸로
 $('#rng').oninput=e=>{play=breath=false;goal=null;const x=e.target.value/100;time+=(x-s)*9;set(x);};
 $('#breath').onclick=()=>{breath=!breath;if(!breath)play=false;show();};
 for(const n of['pointerdown','wheel'])for(const e of[stage,$('#motion')])e.addEventListener(n,()=>{if(e===stage||!PHONE.matches)auto=false;},{passive:true});
 return{part,solid:[...way,shell],face:ghost.children[0],faceOn:()=>ghost.visible,
  start(){cur=null;play=auto=false;breath=!slow;goal=null;set(0);reserve();auto=!run;look(false,450);},
  sync(v,{vis,light,sel}){const swap=v&&run!==(v==='runny')||!btn[0].textContent;if(swap)mode(v==='runny');v=!!v;root.visible=v;for(const k of['n_tri','n_med']){const m=M[k].material;m.vertexColors=v;m.needsUpdate=true;if(v&&sel.sel!==k)m.color.setHex(0xffffff);}$('#motion').hidden=!v;for(const k of['n_sym','n_para']){const m=M[k].material;m.vertexColors=v;m.needsUpdate=true;const g=M[k].geometry,p=g.attributes.position;p.array.set(g.userData[v?'small':'big']);p.needsUpdate=true;if(v&&sel.sel!==k)m.color.setHex(0xffffff);}dark.value=light?1:0;
   if(v){const off=k=>sel.side[k]||0;hid=sel.parts;shell.visible=vis('inferior');shell.material.uniforms.gone.value=off('inferior');for(const w of way){const k=w.userData.k,u=w.material.uniforms;w.visible=vis(k);M[k].visible=false;u.gone.value=off(k);u.a.value=sel.sel===k?1.9:sel.trans&&sel.sel?.25:k==='mucosa'?.5:k==='tongue'?2.2:1;}ves.visible=!sel.iso||sel.sel==='inferior';tis.visible=run&&ves.visible&&vis('inferior');wet.forEach(m=>{m.visible=run&&ves.visible;});room.visible=!sel.iso||sel.sel==='mucosa';room.material.uniforms.off.value.fromArray([0,1].flatMap(i=>[-1,1].map(x=>+sel.parts.includes(part(regName(i,x))))));room.material.uniforms.cut.value.set(...[-1,1].map(x=>+sel.parts.includes(part(regName(2,x)))));ghost.visible=vis('skin');air.visible=!sel.iso;ghost.children[1].material.uniforms.gone.value=off('skin');ghost.userData.pre.clippingPlanes=off('skin')?[new THREE.Plane(V(-off('skin'),0,0),0)]:[];M.inferior.visible=M.skin.visible=false;if(!on){on=true;prev=performance.now();set(s);raf=requestAnimationFrame(tick);}else if(swap)set(0);
    for(const o of ves.children)o.layers.set(!!o.userData.run!==run||sel.parts.includes(part(nameOf(o)))?1:0);}
   else if(on){on=false;cancelAnimationFrame(raf);auto=false;swell(0);body(0,0);}},
  // 마우스 자리의 이름. 가는 구조를 놓치지 않게 둘레 4px까지 살핌
  name(ray,aim,x,y){if(ves.visible)for(const [i,j] of[[0,0],[4,0],[-4,0],[0,4],[0,-4]]){aim(x+i,y+j);const h=ray.intersectObjects(ves.children.filter(m=>m.visible&&m.userData.t),false)[0];if(h)return nameOf(h.object)+(h.object===MU||h.object===ML?': '+mucAt(h.object,h.instanceId):'');}aim(x,y);return'';},
  // 코 바닥이나 코 안뜰. 얼굴, 코연골, 비강 점막은 비쳐 보이므로 건너뛰고, 다른 구조가 앞에 있으면 그 구조를 따름
  room(ray){if(!room.visible)return'';for(const h of ray.intersectObjects([room,shell,...way.filter(m=>!['mucosa','cartilage'].includes(m.userData.k))].filter(m=>m.visible),false)){if(h.object!==room)return'';const at=(n,i)=>V().fromBufferAttribute(MG.attributes[n],i),F=[h.face.a,h.face.b,h.face.c],i=regOf(THREE.Triangle.getInterpolation(h.point,...F.map(j=>at('position',j)),...F.map(j=>at('rest',j)),V()));if(i<0)continue;const t=regName(i,h.point.x);if(!hid.includes(part(t)))return t;}return'';},
  // 공기 통로. 하비갑개나 입천장처럼 앞을 가리는 구조가 있으면 그 구조를 따름
  air(ray){if(!air.visible)return'';const h=ray.intersectObjects([...air.children,shell,...way.filter(m=>['middle','palate','tongue'].includes(m.userData.k))].filter(m=>m.visible),false)[0],B=h?.object.userData.b;return B?(B.s<0?AIR[0]:AIR[1])+(out?': 내쉬는 중, ':': 들이마시는 중, ')+B.name+(B.j<4&&squeezed>.4?B.s>0?'. 막힌 쪽 대신 더 많이 지나감':B.mid?'. 좁아져서 잘 지나가지 못함':'. 안쪽이 막혀 조금만 드나듦':''):'';}};}
