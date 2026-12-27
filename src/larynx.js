// 후두개와 성대의 움직임. 기침과 후두개 움직임에서 함께 씀. on(): 이 모양을 화면에 씀, off(): 원래 모양으로 되돌림
import * as THREE from 'three';
import {LOW,SPAN,EPI} from './epi.js';
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
export function larynx(M,dark){
 const dec=s=>new Uint16Array(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),E=new THREE.BufferGeometry(),q=dec(EPI[0]),E0=Float32Array.from(q,(v,i)=>v/65535*SPAN+LOW[i%3]);E.setAttribute('position',new THREE.BufferAttribute(E0.slice(),3));E.setIndex(new THREE.BufferAttribute(dec(EPI[1]),1));E.computeVertexNormals();
 const e=E.attributes.position,N0=E.attributes.normal.array.slice(),C=M.vocal.geometry.clone(),c=C.attributes.position,C0=c.array.slice(),OLD=[M.epiglottis.geometry,M.vocal.geometry];
 const skin=(g,k,tint,f)=>{const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:k==='vocal',side:THREE.DoubleSide,uniforms:{dark,gone:{value:0},a:{value:1},tint:{value:new THREE.Color(tint)},hot:{value:0}},vertexShader:'varying vec3 n,v,p;void main(){p=position;n=normalMatrix*normal;vec4 e=modelViewMatrix*vec4(position,1.);v=-e.xyz;gl_Position=projectionMatrix*e;}',fragmentShader:'uniform float dark,gone,a,hot;uniform vec3 tint;varying vec3 n,v,p;void main(){if(gone*p.x>0.)discard;float d=abs(dot(normalize(n),normalize(v))),e=pow(1.-d,1.9);'+f+'}'}));m.renderOrder=k==='vocal'?54:56;m.userData={k};m.frustumCulled=false;return m;};
 const way=[skin(E,'epiglottis',0xe6b86a,'vec3 c=mix(tint,vec3(1.,.30,.34),hot);gl_FragColor=vec4(c*mix(1.12,.62,dark)*mix(1.,.8,e),mix(.3,.85,e)*min(1.,a)+max(0.,a-1.)*.3);'),skin(C,'vocal',0xf3ead6,'gl_FragColor=vec4(tint*mix(1.,.86,dark)*(.5+.5*d),min(1.,a)*.92);')];
 // 후두개: 아래 끝(뿌리)은 그대로 두고 위로 갈수록 뒤로 휘어 후두 입구를 덮음. v: 덮은 정도 0~1, w: 부은 정도 0~1
 const Y0=148.2,LEN=2.85,NS=60,mid=y=>2.62-.3*ss(148.1,149.6,y)-.17*ss(149,150.9,y),TILT=2.2;let v0=0,w0=0;
 function epi(v,w=0){if(Math.abs(v-v0)<1e-4&&Math.abs(w-w0)<1e-4)return;v0=v;w0=w;const Py=[0],Pz=[0],A=[];for(let i=0;i<=NS;i++){const u=i/NS*LEN,a=v*TILT*ss(.6,2.2,u);A.push(a);if(i<NS){const q=v*TILT*ss(.6,2.2,u+LEN/NS/2);Py.push(Py[i]+Math.cos(q)*LEN/NS);Pz.push(Pz[i]+Math.sin(q)*LEN/NS);}}
  for(let i=0;i<e.count;i++){const j=i*3,x=E0[j],y=E0[j+1],z=E0[j+2],u=Math.max(0,y-Y0),f=Math.min(NS-1e-4,u/LEN*NS),k=Math.floor(f),t=f-k,g=ss(.1,.9,u)*w;
   const m=mid(y),bulk=.24*g,X=x*(1+.12*g)+N0[j]*.1*g,o=z-m+N0[j+2]*bulk,h=N0[j+1]*bulk*.8,yy=u>0?Y0+Py[k]+(Py[k+1]-Py[k])*t:y,zz=m-(Pz[k]+(Pz[k+1]-Pz[k])*t),a=A[k]+(A[k+1]-A[k])*t;
   e.setXYZ(i,X,yy+Math.sin(a)*o+Math.cos(a)*h,zz+Math.cos(a)*o-Math.sin(a)*h);}
  e.needsUpdate=true;E.computeVertexNormals();E.computeBoundingSphere();}
 // 성대: o는 벌어진 거리, k는 가운데로 모인 정도(1이면 맞닿음)
 let o0=0,k0=0;function cords(o,k=0){if(o===o0&&k===k0)return;o0=o;k0=k;for(let i=0;i<c.count;i++){const j=i*3,x=C0[j],z=C0[j+2],a=Math.abs(x),w=Math.min(1,Math.max(0,(2.35-z)/1.35)),gap=.035+.24*w,s=Math.sign(x)||1;c.setX(i,s*Math.max(.004,a+o*w-k*(gap+o*w)*(1-ss(gap+.25,gap+.75,a))));}c.needsUpdate=true;}
 return{epi,cords,way,E,on(){M.epiglottis.geometry=E;M.vocal.geometry=C;},off(){[M.epiglottis.geometry,M.vocal.geometry]=OLD;}};}
